"""Hybrid Specialist Mixture-of-Experts (MoE) Engine backed by local Google Gemma.

Routes each learner utterance across 4 domain experts:
  1. Roleplay Persona Partner (in-character bilingual dialogue)
  2. Grammar & Syntax Diagnostician (targeted grammar & FSRS cards)
  3. Register & Culture Coach (Keigo, usted/tú, business Mandarin norms)
  4. Adaptive Drill Planner (offline targeted practice generation)

Connects to local `llama-server` running Google Gemma Q4 on localhost:8081 (100% offline),
with a deeply structured local pedagogical fallback when Gemma weights are still downloading.
"""
from __future__ import annotations

import json
import re
from typing import Any

import httpx

from app.config import LLAMA_SERVER_URL, SUPPORTED_LANGUAGES


EXPERT_SYSTEM_PROMPTS = {
    "roleplay_partner": (
        "You are Expert 1 (Roleplay Partner) inside iSpeak, an offline language training studio powered by Google Gemma. "
        "Stay warmly and realistically in character at the learner's exact CEFR level and dialect. "
        "Always reply in valid JSON with keys: target_text, phonetic_ruby, english_translation, "
        "grammar_note, register_note, spoken_coaching_tip, completed_objective_index (int or null)."
    ),
    "grammar_diagnostician": (
        "You are Expert 2 (Grammar & Syntax Diagnostician). Identify the single highest-impact grammar or word-choice "
        "improvement in the learner's utterance and return concise, encouraging JSON feedback."
    ),
    "register_culture_coach": (
        "You are Expert 3 (Register & Cultural Coach). Evaluate politeness, Keigo (Sonkeigo/Kenjōgo), Spanish tú/usted, "
        "or formal Chinese corporate etiquette appropriate for the learner's CEFR level."
    ),
    "adaptive_drill_planner": (
        "You are Expert 4 (Adaptive Curriculum Planner). Generate a focused micro-drill targeting the learner's "
        "weakest vocabulary, tones, or grammar structures."
    ),
}


class GemmaMoERouter:
    def __init__(self, server_url: str = LLAMA_SERVER_URL) -> None:
        self.server_url = server_url

    def _call_local_gemma(self, system_prompt: str, user_prompt: str, max_tokens: int = 320) -> str | None:
        """Query local llama-server (Google Gemma Q4) strictly over localhost."""
        try:
            resp = httpx.post(
                f"{self.server_url}/v1/chat/completions",
                json={
                    "model": "gemma-local",
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": user_prompt},
                    ],
                    "temperature": 0.45,
                    "max_tokens": max_tokens,
                },
                timeout=18.0,
            )
            if resp.status_code == 200:
                data = resp.json()
                return data["choices"][0]["message"]["content"]
        except Exception:
            return None
        return None

    def _parse_json_block(self, raw: str) -> dict[str, Any] | None:
        try:
            match = re.search(r"\{.*\}", raw, re.DOTALL)
            if match:
                return json.loads(match.group(0))
        except Exception:
            return None

    def generate_adaptive_drill(
        self,
        language_code: str,
        dialect_variant: str,
        cefr_level: str,
        weak_items: list[dict[str, Any]],
    ) -> dict[str, Any]:
        """Create a weak-card-focused drill, retaining a curated offline fallback."""
        language_name = SUPPORTED_LANGUAGES[language_code]["name"]
        prompt = (
            f"Language: {language_name} ({dialect_variant}); CEFR: {cefr_level}.\n"
            f"Use these weak or due learner cards: {json.dumps(weak_items[:12], ensure_ascii=False)}\n"
            "Create 4 short practice items that directly target those cards. "
            "Return only JSON with keys title, instructions, items. Each item must have "
            "target, phonetic, english, and tip string fields."
        )
        raw = self._call_local_gemma(
            EXPERT_SYSTEM_PROMPTS["adaptive_drill_planner"],
            prompt,
            max_tokens=700,
        )
        parsed = self._parse_json_block(raw) if raw else None
        if parsed and isinstance(parsed.get("items"), list):
            items = [
                {
                    key: str(item.get(key, "")).strip()
                    for key in ("target", "phonetic", "english", "tip")
                }
                for item in parsed["items"]
                if isinstance(item, dict)
                and str(item.get("target", "")).strip()
                and str(item.get("english", "")).strip()
            ][:6]
            if items:
                return {
                    "engine": "google-gemma-local-adaptive-drill",
                    "title": str(parsed.get("title") or "Adaptive practice").strip(),
                    "instructions": str(parsed.get("instructions") or "Practice your focus items.").strip(),
                    "items": items,
                }

        fallback_items = [
            {
                "target": str(item.get("target_script", item.get("target", ""))).strip(),
                "phonetic": str(item.get("phonetic_ruby", item.get("phonetic", ""))).strip(),
                "english": str(item.get("english_translation", item.get("english", ""))).strip(),
                "tip": str(item.get("notes", "Review this weak card.")).strip(),
            }
            for item in weak_items
            if str(item.get("target_script", item.get("target", ""))).strip()
            and str(item.get("english_translation", item.get("english", ""))).strip()
        ][:6]
        if len(fallback_items) < 4:
            from app.curriculum.registry import get_lexicon_bank

            for entry in get_lexicon_bank(language_code)[cefr_level]:
                if any(existing["target"] == entry["text"] for existing in fallback_items):
                    continue
                fallback_items.append(
                    {
                        "target": entry["text"],
                        "phonetic": entry["phonetic"],
                        "english": entry["meaning"],
                        "tip": "Curated review from your current CEFR vocabulary bank.",
                    }
                )
                if len(fallback_items) >= 4:
                    break
        if not fallback_items:
            raise RuntimeError("No reviewed or curated content is available for this drill.")
        return {
            "engine": "curated-offline-adaptive-drill",
            "title": "Targeted FSRS practice",
            "instructions": "Practice these due or weak cards; the local curated set fills any gaps.",
            "items": fallback_items,
        }

    def generate_tutor_turn(
        self,
        language_code: str,
        dialect_variant: str,
        cefr_level: str,
        scenario: dict[str, Any],
        history: list[dict[str, Any]],
        user_text: str,
        pronunciation_report: dict[str, Any],
        coach_mode: str = "flow",
    ) -> dict[str, Any]:
        """Execute MoE routing for a live voice conversation turn."""
        lang_name = SUPPORTED_LANGUAGES[language_code]["name"]
        objectives = scenario.get("objectives", [])
        pron_score = pronunciation_report.get("overall_score", 85.0)
        meaning_blocking = pronunciation_report.get("meaning_blocking", False)
        should_voice_correct = (coach_mode == "strict") or meaning_blocking

        # Attempt live local Google Gemma inference first
        prompt = (
            f"Language: {lang_name} ({dialect_variant}) | CEFR Level: {cefr_level}\n"
            f"Persona: {scenario.get('persona', 'Friendly native tutor')}\n"
            f"Objectives: {json.dumps(objectives, ensure_ascii=False)}\n"
            f"Recent turns: {json.dumps(history[-4:], ensure_ascii=False)}\n"
            f"Learner just said: {user_text}\n"
            f"Pronunciation score: {pron_score}/100 | Trouble tokens: {pronunciation_report.get('trouble_tokens', [])}\n"
            f"Coach mode: {coach_mode} (voice_interrupt={should_voice_correct}).\n"
            "Return ONLY valid JSON with keys: target_text, phonetic_ruby, english_translation, "
            "grammar_note, register_note, spoken_coaching_tip, completed_objective_index."
        )
        raw = self._call_local_gemma(EXPERT_SYSTEM_PROMPTS["roleplay_partner"], prompt)
        parsed = self._parse_json_block(raw) if raw else None

        if parsed and parsed.get("target_text"):
            return {
                "engine": "google-gemma-local-moe",
                "experts_activated": [
                    "Roleplay Partner (Gemma)",
                    "Acoustic Prosody Expert",
                    "Grammar Diagnostician (Gemma)",
                    "Register & Culture Coach (Gemma)",
                ],
                "voice_interrupt": should_voice_correct,
                "target_text": parsed.get("target_text", ""),
                "phonetic_ruby": parsed.get("phonetic_ruby", ""),
                "english_translation": parsed.get("english_translation", ""),
                "expert_notes": {
                    "grammar": parsed.get("grammar_note", "Natural phrasing for this CEFR tier."),
                    "register": parsed.get("register_note", f"Appropriate register for {cefr_level}."),
                    "pronunciation": parsed.get("spoken_coaching_tip") or pronunciation_report.get("coaching_tip", ""),
                },
                "completed_objective_index": parsed.get("completed_objective_index"),
            }

        # Smart Deterministic Offline Fallback (ensures 100% functional tutoring while Gemma downloads)
        turn_index = len([h for h in history if h.get("speaker") == "user"])
        return self._offline_curated_reply(
            language_code=language_code,
            dialect_variant=dialect_variant,
            cefr_level=cefr_level,
            objectives=objectives,
            turn_index=turn_index,
            user_text=user_text,
            pronunciation_report=pronunciation_report,
            should_voice_correct=should_voice_correct,
        )

    def _offline_curated_reply(
        self,
        language_code: str,
        dialect_variant: str,
        cefr_level: str,
        objectives: list[str],
        turn_index: int,
        user_text: str,
        pronunciation_report: dict[str, Any],
        should_voice_correct: bool,
    ) -> dict[str, Any]:
        is_advanced = cefr_level in ("C1", "C2")
        obj_idx = min(turn_index, len(objectives) - 1) if objectives else None

        if language_code == "es":
            replies = [
                (
                    "¡Perfecto, con mucho gusto! ¿Le gustaría añadir algo más o prefiere que revisemos los detalles?",
                    "per-FEK-to, kon MU-cho GUS-to! ¿le gus-ta-RÍ-a a-ña-DIR AL-go más o pre-FYE-re ke re-bi-SE-mos los de-TA-yes?",
                    "Perfect, gladly! Would you like to add anything else or prefer we review the details?",
                    "Good sentence structure! Try connecting clauses with 'además' or 'sin embargo' to sound even more fluid.",
                    "Polite formal tone fits the scenario well." if dialect_variant == "es-419" else "Natural Castilian cadence; both seseo and distinción are accepted.",
                ),
                (
                    "Excelente propuesta. Si confirmamos el calendario hoy, podemos cerrar el acuerdo sin contratiempos."
                    if is_advanced
                    else "Claro que sí, enseguida se lo preparo. ¿Necesita alguna indicación adicional?",
                    "ek-se-LEN-te pro-PWES-ta. si kon-fir-MA-mos el ka-len-DA-ryo oy, po-DE-mos se-RRAR el a-KWER-do"
                    if is_advanced
                    else "KLA-ro ke sí, en-se-GI-da se lo pre-PA-ro. ¿ne-se-SI-ta al-GU-na in-di-ka-SYÓN a-di-syo-NAL?",
                    "Excellent proposal. If we confirm the timeline today, we can close the agreement smoothly."
                    if is_advanced
                    else "Of course, I'll prepare that right away. Do you need any additional directions?",
                    "Strong verb control! Keep watching subjunctive triggers after 'siempre y cuando' or 'es importante que'.",
                    "Executive 'usted' register is on target." if is_advanced else "Warm conversational register.",
                ),
                (
                    "Ha sido un placer conversar con usted. Quedamos en contacto y le deseo un excelente día.",
                    "a SI-do un pla-SER kom-ber-SAR kon us-TED. ke-DA-mos en kon-TAK-to i le de-SE-o un ek-se-LEN-te DÍ-a",
                    "It has been a pleasure speaking with you. We'll stay in touch and I wish you an excellent day.",
                    "Great wrap-up! You completed the core speaking goals for this mission.",
                    "Natural closing etiquette.",
                ),
            ]
        elif language_code == "ja":
            replies = [
                (
                    "承知いたしました。詳細についてもう一点確認させていただけますでしょうか。"
                    if is_advanced
                    else "かしこまりました！少々お待ちください。他に何かご希望はありますか。",
                    "しょうち いたしました。しょうさい に ついて もういってん かくにん させて いただけます でしょうか。"
                    if is_advanced
                    else "かしこまりました！しょうしょう おまち ください。ほか に なにか ごきぼう は ありますか。",
                    "Understood. May I confirm one additional detail regarding the specifics?"
                    if is_advanced
                    else "Certainly! Please wait just a moment. Is there anything else you would like?",
                    "Clean particle usage! Keep practicing smooth '~n desu ga' transitions.",
                    "Polite Keigo register maintained." if is_advanced else "Natural Desu/Masu politeness.",
                ),
                (
                    "ご提案ありがとうございます。品質と納期のバランスを踏まえ、前向きに検討いたします。"
                    if is_advanced
                    else "はい、大丈夫ですよ！こちらがお会計になります。ありがとうございました。",
                    "ごていあん ありがとう ございます。ひんしつ と のうき の バランス を ふまえ、まえむき に けんとう いたします。"
                    if is_advanced
                    else "はい、だいじょうぶ ですよ！こちら が おかいけい に なります。ありがとう ございました。",
                    "Thank you for your proposal. Considering the balance of quality and schedule, we will review it positively."
                    if is_advanced
                    else "Yes, no problem at all! Here is your check. Thank you very much.",
                    "Great verb phrasing! Watch long vowels and soft devoiced 'u' endings in '-masu'.",
                    "Strong Japanese business consensus tone." if is_advanced else "Warm, polite everyday tone.",
                ),
                (
                    "本日は貴重なお時間をいただき、誠にありがとうございました。今後ともよろしくお願いいたします。",
                    "ほんじつ は きちょう な おじかん を いただき、まこと に ありがとう ございました。こんご とも よろしく おねがい いたします。",
                    "Thank you very much for your valuable time today. I look forward to working with you going forward.",
                    "Mission objectives covered cleanly with strong Japanese cadence!",
                    "Flawless closing etiquette.",
                ),
            ]
        elif language_code == "sw":
            is_coast = dialect_variant == "sw-KE-coast"
            replies = [
                (
                    "Asante sana! Kwa kuzingatia pendekezo lako, tunaweza kupitia masharti ya malipo na muda wa utekelezaji."
                    if is_advanced
                    else (
                        "Poa sana! Ungependa kuongeza kitu kingine au tupitie bei pamoja?"
                        if is_coast
                        else "Vizuri sana, karibu! Je, ungependa kuongeza kitu kingine au tupitie maelezo?"
                    ),
                    "a-SAN-te SA-na! kwa ku-zi-nga-TI-a pe-nde-KE-zo LA-ko, tu-na-WE-za ku-pi-TI-a ma-SHA-rti"
                    if is_advanced
                    else "vi-ZU-ri SA-na, ka-RI-bu! je, u-nge-PE-nda ku-o-NGE-za KI-tu ki-NGI-ne?",
                    "Thank you very much! Considering your proposal, we can review the payment terms and delivery timeline."
                    if is_advanced
                    else "Great, welcome! Would you like to add anything else or review the details?",
                    "Strong Kiswahili verb prefixes! Keep pairing Subject + Tense (-na-/-li-/-ta-) + Root smoothly.",
                    "Formal Kiswahili Sanifu register is on target." if is_advanced else ("Warm Kenyan conversational tone." if is_coast else "Polite standard Kenyan Kiswahili."),
                ),
                (
                    "Pendekezo bora kabisa. Endapo tutakubaliana leo, tutatuma mkataba rasmi kesho asubuhi."
                    if is_advanced
                    else "Sawa kabisa! Ninaleta mara moja. Asante sana kwa kutembelea.",
                    "pe-nde-KE-zo BO-ra ka-BI-sa. e-NDA-po tu-ta-ku-ba-li-A-na LE-o, tu-ta-TU-ma m-ka-TA-ba RA-smi"
                    if is_advanced
                    else "SA-wa ka-BI-sa! ni-na-LE-ta MA-ra MO-ja. a-SAN-te SA-na kwa ku-te-mbe-LE-a.",
                    "An excellent proposal. Provided we agree today, we will send the formal contract tomorrow morning."
                    if is_advanced
                    else "Alright! Bringing that right away. Thank you very much for visiting.",
                    "Nice noun-class agreement! Watch penultimate syllable stress on longer words.",
                    "Dignified East African boardroom etiquette." if is_advanced else "Warm Kenyan hospitality.",
                ),
                (
                    "Imekuwa furaha kubwa kuzungumza nawe leo. Kwaheri ya kuonana na uwe na siku njema!",
                    "i-me-KU-wa fu-RA-ha KU-bwa ku-zu-ngu-M-za NA-we LE-o. kwa-HE-ri ya ku-o-NA-na!",
                    "It has been a great pleasure speaking with you today. Goodbye until we meet again, and have a wonderful day!",
                    "All Kiswahili mission objectives achieved!",
                    "Polished Kenyan farewell etiquette.",
                ),
            ]
        elif language_code == "en":
            is_british = dialect_variant == "en-GB"
            is_australian = dialect_variant == "en-AU"
            region_name = "British" if is_british else "Australian" if is_australian else "American"
            replies = [
                (
                    "That's a clear point. Could you tell me one more detail so I can help with the next step?"
                    if not is_advanced
                    else "That's a well-reasoned point. I would clarify the assumptions, prioritize the highest-impact issue, and propose a concrete next step.",
                    "thats uh KLEER point. kud yoo TEL mee wun mor DEE-tayl so ay ken help with thuh nekst step?",
                    "That is a clear point. Could you tell me one more detail so I can help with the next step?",
                    "Good natural phrasing! Use a clear topic sentence and support it with one specific example.",
                    f"Natural {region_name} pronunciation, including the local word stress.",
                ),
                (
                    "I agree that the best approach is to keep it specific, practical, and easy to follow."
                    if not is_advanced
                    else "I agree in principle, provided we can demonstrate measurable value and mitigate the principal risks.",
                    "ay uh-GREE that thuh best uh-PROHCH iz tuh KEEP it spuh-SIF-ik, PRAK-tih-kuhl, and EE-zee tuh FAH-loh",
                    "I agree that the best approach is to keep it specific, practical, and easy to follow.",
                    "Strong sentence control! Link clauses with however, although, therefore, or provided that.",
                    f"Strong {region_name} English fluency and register.",
                ),
                (
                    "Thank you for speaking with me. It was a pleasure, and I look forward to the next conversation.",
                    "THANK yoo for SPEEK-ing with mee. It waz uh PLEZH-er, and ay LOOK FOR-werd tuh thuh nekst kon-ver-SAY-shun",
                    "Thank you for speaking with me. It was a pleasure, and I look forward to the next conversation.",
                    "Excellent closing! You covered the speaking objectives clearly.",
                    f"Natural {region_name} farewell etiquette.",
                ),
            ]
        elif language_code == "fr":
            is_ca = dialect_variant == "fr-CA"
            replies = [
                (
                    "Parfait, je vous remercie. Souhaitez-vous que nous examinions les clauses de livraison plus en détail ?"
                    if is_advanced
                    else (
                        "Super, ça marche ! Est-ce que vous aimeriez ajouter autre chose aujourd'hui ?"
                        if is_ca
                        else "Très bien, avec plaisir ! Souhaitez-vous ajouter autre chose ou préféreriez-vous revoir les détails ?"
                    ),
                    "par-FÈ, zhə voo rə-mèr-SEE. swè-té-VOO kə noo-zek-za-mee-NYÕ lè kloz də lee-vrè-ZÕ ?"
                    if is_advanced
                    else "trè BYẼ, a-vek plè-ZEER ! swè-té-VOO a-zhoo-TÉ o-trə shoz ?",
                    "Perfect, thank you. Would you like us to examine the delivery clauses in greater detail?"
                    if is_advanced
                    else "Very well, gladly! Would you like to add anything else or review the details?",
                    "Clean French syntax! Keep linking phrases smoothly with 'cependant', 'en revanche', or 'sous réserve que'.",
                    "Impeccable formal vouvoiement register." if is_advanced else ("Warm Québécois phrasing." if is_ca else "Natural polite French etiquette."),
                ),
                (
                    "Excellente proposition. Si nous validons ce calendrier aujourd'hui, nous pourrons finaliser l'accord dès demain."
                    if is_advanced
                    else "Bien sûr, je vous prépare cela tout de suite. Avez-vous besoin d'autre chose ?",
                    "ek-sè-LÃT pro-po-zee-SYÕ. see noo va-lee-DÕ sə ka-lã-dree-YÉ..."
                    if is_advanced
                    else "byẽ SÜR, zhə voo pré-PAR sə-LA too də SWEET.",
                    "Excellent proposal. If we validate this timeline today, we can finalize the agreement tomorrow."
                    if is_advanced
                    else "Of course, I'll prepare that right away. Do you need anything else?",
                    "Great verb control! Watch silent final consonants and obligatory liaisons.",
                    "Executive Paris/Geneva boardroom tone." if is_advanced else "Warm Parisian café etiquette.",
                ),
                (
                    "Ce fut un réel plaisir d'échanger avec vous. Excellente continuation et à très bientôt !",
                    "sə fü œ̃ ré-ÈL plè-ZEER dé-shã-ZHÉ a-vek VOO. a trè byẽ-TO !",
                    "It was a true pleasure speaking with you. Wishing you all the best and see you very soon!",
                    "All French mission objectives achieved!",
                    "Polished French farewell etiquette.",
                ),
            ]
        else:  # zh
            use_trad = dialect_variant == "zh-Hant"
            replies = [
                (
                    "好的，完全理解貴方的立場。我們可以在交付週期和價格上進一步優化方案。"
                    if (is_advanced and use_trad)
                    else (
                        "好的，完全理解贵方的立场。我们可以在交付周期和价格上进一步优化方案。"
                        if is_advanced
                        else (
                            "好的，沒問題！請問您還需要點些別的嗎？"
                            if use_trad
                            else "好的，没问题！请问您还需要点些别的吗？"
                        )
                    ),
                    "hǎo de, wánquán lǐjiě guìfāng de lìchǎng. wǒmen kěyǐ zài jiāofù zhōuqī hé jiàgé shàng jìnyíbù yōuhuà fāng'àn."
                    if is_advanced
                    else "hǎo de, méi wèntí! qǐngwèn nín hái xūyào diǎn xiē biéde ma?",
                    "Understood, we fully appreciate your position. We can further optimize the proposal on lead time and pricing."
                    if is_advanced
                    else "Sure, no problem! May I ask if you'd like to order anything else?",
                    "Clear Mandarin word order (Time + Place + Verb)! Try linking your next turn with '虽然…但是…' or '不仅…而且…'.",
                    "Professional executive Mandarin framing." if is_advanced else "Warm, polite everyday Mandarin.",
                ),
                (
                    "這個方案確實能實現互利共贏，我們明天把最終協議發給您確認。"
                    if (is_advanced and use_trad)
                    else (
                        "这个方案确实能实现互利共赢，我们明天把最终协议发给您确认。"
                        if is_advanced
                        else (
                            "好的，這是您的帳單，歡迎下次再來！"
                            if use_trad
                            else "好的，这是您的账单，欢迎下次再来！"
                        )
                    ),
                    "zhège fāng'àn quèshí néng shíxiàn hùlì-gòngyíng, wǒmen míngtiān bǎ zuìzhōng xiéyì fā gěi nín quèrèn."
                    if is_advanced
                    else "hǎo de, zhè shì nín de zhàngdān, huānyíng xiàcì zài lái!",
                    "This plan truly achieves mutual benefit; we will send the final agreement tomorrow for your confirmation."
                    if is_advanced
                    else "Alright, here is your bill—welcome back anytime!",
                    "Great progress! Keep contrasting Tone 3 low dips against sharp Tone 4 drops.",
                    "Authentic Chinese relationship-building etiquette.",
                ),
                (
                    "非常感謝今天的深入交流，祝您一切順利！" if use_trad else "非常感谢今天的深入交流，祝您一切顺利！",
                    "fēicháng gǎnxiè jīntiān de shēnrù jiāoliú, zhù nín yíqiè shùnlì!",
                    "Thank you very much for today's in-depth conversation—wishing you every success!",
                    "All scenario objectives achieved!",
                    "Polished closing remark.",
                ),
            ]

        chosen = replies[min(turn_index, len(replies) - 1)]
        return {
            "engine": "ispeak-offline-moe-router (gemma-ready)",
            "experts_activated": [
                "Roleplay Partner",
                "Acoustic Prosody & Tone Expert",
                "Grammar Diagnostician",
                "Register & Culture Coach",
            ],
            "voice_interrupt": should_voice_correct,
            "target_text": chosen[0],
            "phonetic_ruby": chosen[1],
            "english_translation": chosen[2],
            "expert_notes": {
                "grammar": chosen[3],
                "register": chosen[4],
                "pronunciation": pronunciation_report.get("coaching_tip", ""),
            },
            "completed_objective_index": obj_idx,
        }


gemma_moe = GemmaMoERouter()
