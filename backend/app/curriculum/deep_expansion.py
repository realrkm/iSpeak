"""Deep A2-C2 curriculum expansion units (u2) across curated languages: EN, ES, JA, ZH, SW, FR.

Gives every learner a thorough multi-unit bridge from Elementary (A2) through Intermediate (B1-B2)
to Professional (C1) and Expert Mastery (C2), with rich flashcards, gloss tokens, quizzes,
F0 prosody drills, guided speaking, and executive roleplays.
"""
from __future__ import annotations

from typing import Any

from app.config import SUPPORTED_LANGUAGES

# Curated multi-language packs for A2-u2, B1-u2, B2-u2, C1-u2, C2-u2
_EXPANSION_SPECS: dict[str, dict[str, dict[str, Any]]] = {
    "es": {
        "A2": {
            "title": "Pharmacy, Clinic & Everyday Problem Solving",
            "description": "Describe symptoms clearly, ask a pharmacist for advice, and resolve everyday snags politely.",
            "domain": "Health & Problem Solving",
            "grammar_note": "Use 'Me duele + singular' ('Me duele la cabeza') and 'Me duelen + plural' ('Me duelen los pies'). Pair 'desde hace' to say how long a symptom has lasted.",
            "items": [
                {
                    "target": "Me duele la garganta desde ayer y necesito algo para la fiebre.",
                    "phonetic": "me DWE-le la gar-GAN-ta DES-de a-YER i ne-se-SI-to AL-go PA-ra la FYE-bre",
                    "english": "My throat has hurt since yesterday and I need something for fever.",
                    "tokens": [
                        {"text": "Me duele", "phonetic": "me DWE-le", "meaning": "hurts me (singular)", "pos": "verb"},
                        {"text": "la garganta", "phonetic": "la gar-GAN-ta", "meaning": "throat", "pos": "noun"},
                        {"text": "desde ayer", "phonetic": "DES-de a-YER", "meaning": "since yesterday", "pos": "time"},
                    ],
                },
                {
                    "target": "¿Cada cuántas horas debo tomar estas pastillas con comida?",
                    "phonetic": "¿KA-da KWAN-tas O-ras DE-bo to-MAR ES-tas pas-TI-yas kon ko-MI-da?",
                    "english": "Every how many hours should I take these pills with food?",
                    "tokens": [
                        {"text": "Cada cuántas horas", "phonetic": "KA-da KWAN-tas O-ras", "meaning": "every how many hours", "pos": "question"},
                        {"text": "pastillas", "phonetic": "pas-TI-yas", "meaning": "pills / tablets", "pos": "noun"},
                    ],
                },
                {
                    "target": "Perdí mi tarjeta en el autobús; ¿dónde puedo reportarlo?",
                    "phonetic": "per-DÍ mi tar-HE-ta en el aw-to-BÚS; ¿DON-de PWE-do re-por-TAR-lo?",
                    "english": "I lost my card on the bus; where can I report it?",
                    "tokens": [
                        {"text": "Perdí", "phonetic": "per-DÍ", "meaning": "I lost (preterite)", "pos": "verb"},
                        {"text": "reportarlo", "phonetic": "re-por-TAR-lo", "meaning": "to report it", "pos": "verb"},
                    ],
                },
            ],
            "quiz_q": "How do you say 'My eyes hurt' (plural) in Spanish?",
            "quiz_opts": ["Me duele los ojos", "Me duelen los ojos", "Yo duelo los ojos", "Estoy duele ojos"],
            "quiz_ans": 1,
            "persona": "Elena, a caring neighborhood pharmacist in Bogotá/Madrid",
            "opening": "Buenas tardes, ¿qué síntomas tiene hoy y desde cuándo se siente así?",
            "opening_en": "Good afternoon, what symptoms do you have today and since when have you felt this way?",
        },
        "B1": {
            "title": "Storytelling, Comparisons & Cultural Recommendations",
            "description": "Compare cities, recommend books or restaurants, and weave vivid past narratives with Imperfect vs. Preterite.",
            "domain": "Culture & Narrative",
            "grammar_note": "Use Imperfect ('hacía sol, caminaba') to paint background scenery, and Preterite ('llegó, descubrí') for completed plot events.",
            "items": [
                {
                    "target": "Mientras caminábamos por el centro histórico, descubrimos una librería increíble.",
                    "phonetic": "MYEN-tras ka-mi-NÁ-ba-mos por el SEN-tro is-TÓ-ri-ko, des-ku-BRI-mos U-na li-bre-RÍ-a",
                    "english": "While we were walking through the historic center, we discovered an incredible bookstore.",
                    "tokens": [
                        {"text": "Mientras caminábamos", "phonetic": "imperfect background", "meaning": "while we were walking", "pos": "verb"},
                        {"text": "descubrimos", "phonetic": "preterite event", "meaning": "we discovered", "pos": "verb"},
                    ],
                },
                {
                    "target": "Te recomiendo que pruebes el ceviche porque es mucho más fresco que el otro plato.",
                    "phonetic": "te re-ko-MYEN-do ke PRWE-bes el se-BI-che POR-ke es MU-cho más FRES-ko",
                    "english": "I recommend you try the ceviche because it is much fresher than the other dish.",
                    "tokens": [
                        {"text": "Te recomiendo que", "phonetic": "+ subjunctive", "meaning": "I recommend that you", "pos": "clause"},
                        {"text": "más fresco que", "phonetic": "comparative", "meaning": "fresher than", "pos": "comparison"},
                    ],
                },
            ],
            "quiz_q": "Which tense sets the background scene ('It was raining when I arrived')?",
            "quiz_opts": ["Imperfect (Llovía cuando llegué)", "Future (Lloverá)", "Infinitive (Llover)", "Command"],
            "quiz_ans": 0,
            "persona": "Sofía, a food & travel podcaster asking for your city recommendations",
            "opening": "¡Hola! Cuéntame sobre un viaje inolvidable y qué lugar me recomiendas visitar.",
            "opening_en": "Hi! Tell me about an unforgettable trip and which place you recommend I visit.",
        },
        "B2": {
            "title": "Data Presentations, KPIs & Stakeholder Q&A",
            "description": "Present quarterly growth metrics, explain root causes, and field executive questions smoothly.",
            "domain": "Analytics & Presentations",
            "grammar_note": "Link cause and effect sharply with 'debido a que', 'lo cual explica', and 'en comparación con el trimestre anterior'.",
            "items": [
                {
                    "target": "La retención de clientes aumentó un dieciocho por ciento debido a la mejora en el soporte.",
                    "phonetic": "la re-ten-SYÓN de KLYEN-tes aw-men-TÓ un dye-SYO-cho por SYEN-to de-BI-do a la me-HO-ra",
                    "english": "Customer retention rose 18% due to the improvement in support.",
                    "tokens": [
                        {"text": "retención de clientes", "phonetic": "re-ten-SYÓN", "meaning": "customer retention", "pos": "metric"},
                        {"text": "debido a", "phonetic": "de-BI-do a", "meaning": "due to / owing to", "pos": "connector"},
                    ],
                },
                {
                    "target": "En comparación con el trimestre pasado, logramos reducir el tiempo de respuesta a la mitad.",
                    "phonetic": "en kom-pa-ra-SYÓN kon el tri-MES-tre pa-SA-do, lo-GRA-mos re-du-SIR el TYEM-po",
                    "english": "Compared to last quarter, we managed to cut response time in half.",
                    "tokens": [
                        {"text": "En comparación con", "phonetic": "connector", "meaning": "compared to", "pos": "phrase"},
                        {"text": "a la mitad", "phonetic": "a la mi-TAD", "meaning": "in half", "pos": "idiom"},
                    ],
                },
            ],
            "quiz_q": "Which connector cleanly introduces a cause in a B2 business presentation?",
            "quiz_opts": ["debido a que", "aunque nunca", "quizás ayer", "para nada"],
            "quiz_ans": 0,
            "persona": "Carlos, CFO reviewing your Q3 performance deck",
            "opening": "Gracias por presentar los datos. ¿A qué atribuyes el repunte de este trimestre?",
            "opening_en": "Thanks for presenting the data. What do you attribute this quarter's rebound to?",
        },
        "C1": {
            "title": "Crisis Leadership, Compliance & Risk Mitigation",
            "description": "Lead high-stakes incident briefings, regulatory audits, and cross-border governance calls.",
            "domain": "Compliance & Crisis Leadership",
            "grammar_note": "Deploy formal passive 'se' and precision verbs ('subsanar', 'dictaminar', 'mitigar') for C1 corporate governance.",
            "items": [
                {
                    "target": "Se han adoptado medidas cautelares inmediatas a fin de subsanar cualquier vulnerabilidad normativa.",
                    "phonetic": "se an a-dop-TA-do me-DI-das kaw-te-LA-res a fin de sub-sa-NAR",
                    "english": "Immediate precautionary measures have been adopted in order to remedy any regulatory vulnerability.",
                    "tokens": [
                        {"text": "medidas cautelares", "phonetic": "legal/compliance", "meaning": "precautionary measures", "pos": "noun phrase"},
                        {"text": "subsanar", "phonetic": "sub-sa-NAR", "meaning": "to remedy / rectify", "pos": "verb"},
                    ],
                },
                {
                    "target": "Conviene escalar el incidente al comité de auditoría antes de emitir un comunicado oficial.",
                    "phonetic": "kom-BYE-ne es-ka-LAR el in-si-DEN-te al ko-mi-TÉ de aw-di-to-RÍ-a",
                    "english": "It is advisable to escalate the incident to the audit committee before issuing an official statement.",
                    "tokens": [
                        {"text": "Conviene escalar", "phonetic": "formal recommendation", "meaning": "it is advisable to escalate", "pos": "clause"},
                        {"text": "comunicado oficial", "phonetic": "ko-mu-ni-KA-do", "meaning": "official press/public statement", "pos": "noun phrase"},
                    ],
                },
            ],
            "quiz_q": "What does the formal C1 verb 'subsanar' mean in compliance Spanish?",
            "quiz_opts": ["To ignore", "To remedy or rectify a defect", "To postpone indefinitely", "To celebrate"],
            "quiz_ans": 1,
            "persona": "Lic. Herrera, General Counsel leading an urgent compliance review",
            "opening": "Tenemos veinticuatro horas para responder al regulador. ¿Cuál es su plan de mitigación?",
            "opening_en": "We have 24 hours to respond to the regulator. What is your mitigation plan?",
        },
        "C2": {
            "title": "Mastery Debate, Refranes & Subtle Irony",
            "description": "Command native idioms, proverbs (refranes), and nimble unscripted rhetorical wit.",
            "domain": "Expert Rhetoric & Idioms",
            "grammar_note": "C2 speakers calibrate register effortlessly—weaving classical refranes like 'No hay mal que por bien no venga' into elevated argument.",
            "items": [
                {
                    "target": "A decir verdad, esa lectura peca de simplista; conviene desentrañar los matices estructurales del problema.",
                    "phonetic": "a de-SIR ber-DAD, E-sa lek-TU-ra PE-ka de sim-PLIS-ta; kom-BYE-ne de-sen-tra-ÑAR",
                    "english": "Truth be told, that reading errs on the side of oversimplification; we ought to unravel the structural nuances.",
                    "tokens": [
                        {"text": "peca de simplista", "phonetic": "elevated critique", "meaning": "errs on the side of oversimplification", "pos": "idiom"},
                        {"text": "desentrañar", "phonetic": "de-sen-tra-ÑAR", "meaning": "to unravel / get to the bottom of", "pos": "verb"},
                    ],
                },
            ],
            "quiz_q": "What does 'pecar de simplista' convey in C2 Spanish debate?",
            "quiz_opts": ["To be overly simplistic", "To be completely accurate", "To speak too fast", "To agree enthusiastically"],
            "quiz_ans": 0,
            "persona": "Dra. Campos, renowned columnist debating AI ethics live",
            "opening": "¿No le parece que la regulación frena inevitablemente el progreso científico?",
            "opening_en": "Don't you think regulation inevitably slows down scientific progress?",
        },
    },
    "ja": {
        "A2": {
            "title": "Clinic Visits, Pharmacy & Everyday Requests",
            "description": "Explain symptoms with ~ga itai, ask for medicine, and handle daily troubleshooting politely.",
            "domain": "Health & Problem Solving",
            "grammar_note": "Use '[body part] が痛いです (ga itai desu)' for pain and '〜ほうがいいですよ' for friendly medical advice.",
            "items": [
                {
                    "target": "昨日から喉が痛くて、少し熱があります。",
                    "phonetic": "きのう から のど が いたくて、すこし ねつ が あります (Kinō kara nodo ga itakute, sukoshi netsu ga arimasu)",
                    "english": "My throat has been sore since yesterday, and I have a slight fever.",
                    "tokens": [
                        {"text": "喉が痛くて", "phonetic": "のどがいたくて", "meaning": "throat hurts and...", "pos": "phrase"},
                        {"text": "熱があります", "phonetic": "ねつがあります", "meaning": "I have a fever", "pos": "phrase"},
                    ],
                },
                {
                    "target": "この薬は食後に一日三回飲んでください。",
                    "phonetic": "この くすり は しょくご に いちにち さんかい のんで ください",
                    "english": "Please take this medicine three times a day after meals.",
                    "tokens": [
                        {"text": "食後に", "phonetic": "しょくごに · shokugo ni", "meaning": "after meals", "pos": "time"},
                        {"text": "一日三回", "phonetic": "いちにちさんかい", "meaning": "three times a day", "pos": "frequency"},
                    ],
                },
            ],
            "quiz_q": "Which Japanese verb is used for 'taking medicine' (薬)?",
            "quiz_opts": ["食べます (tabemasu)", "飲みます (nomimasu)", "見ます (mimasu)", "聞きます (kikimasu)"],
            "quiz_ans": 1,
            "persona": "Tanaka-san, a helpful pharmacist in Tokyo",
            "opening": "いらっしゃいませ。今日はどのような症状でお困りですか。",
            "opening_en": "Welcome. What symptoms are troubling you today?",
        },
        "B1": {
            "title": "Storytelling, Comparisons & Travel Recommendations",
            "description": "Compare destinations with 〜より〜のほうが and narrate memorable experiences fluently.",
            "domain": "Culture & Narrative",
            "grammar_note": "Compare cleanly with 'AよりBのほうが〜' (B is more ~ than A), and recommend with 'ぜひ〜てみてください' (definitely try doing ~).",
            "items": [
                {
                    "target": "京都は東京より静かで、伝統的なお寺がたくさんあります。",
                    "phonetic": "きょうと は とうきょう より しずか で、でんとうてき な おてら が たくさん あります",
                    "english": "Kyoto is quieter than Tokyo and has many traditional temples.",
                    "tokens": [
                        {"text": "東京より静か", "phonetic": "Tōkyō yori shizuka", "meaning": "quieter than Tokyo", "pos": "comparison"},
                        {"text": "伝統的な", "phonetic": "でんとうてきな", "meaning": "traditional", "pos": "adjective"},
                    ],
                },
                {
                    "target": "秋に行くなら、ぜひ嵐山の紅葉を見てみてください。",
                    "phonetic": "あき に いく なら、ぜひ あらしやま の こうよう を みて みて ください",
                    "english": "If you go in autumn, definitely try seeing the autumn leaves in Arashiyama.",
                    "tokens": [
                        {"text": "行くなら", "phonetic": "iku nara", "meaning": "if you're going", "pos": "conditional"},
                        {"text": "見てみてください", "phonetic": "mite mite kudasai", "meaning": "please try seeing", "pos": "recommendation"},
                    ],
                },
            ],
            "quiz_q": "What does '〜てみてください (te mite kudasai)' express?",
            "quiz_opts": ["Please try doing ~", "Please stop doing ~", "I already did ~", "You must not ~"],
            "quiz_ans": 0,
            "persona": "Mika, a friend planning her first autumn trip across Japan",
            "opening": "次の休みに旅行したいんですが、おすすめの場所と食べ物を教えてもらえますか。",
            "opening_en": "I want to travel next holiday—could you tell me recommended places and foods?",
        },
        "B2": {
            "title": "Data Presentations & Stakeholder Reviews",
            "description": "Explain KPI trends (増加・減少), root causes, and answer sharp review questions.",
            "domain": "Analytics & Presentations",
            "grammar_note": "Use '〜に伴い (ni tomonai — accompanying/as)' and '〜の結果 (no kekka — as a result of)' to present data professionally.",
            "items": [
                {
                    "target": "オンボーディングの改善に伴い、継続率が前年比で十八パーセント向上しました。",
                    "phonetic": "オンボーディング の かいぜん に ともない、けいぞくりつ が ぜんねんひ で じゅうはち パーセント こうじょう しました",
                    "english": "Following onboarding improvements, retention improved 18% year-over-year.",
                    "tokens": [
                        {"text": "改善に伴い", "phonetic": "かいぜんにともない", "meaning": "accompanying improvements", "pos": "connector"},
                        {"text": "継続率", "phonetic": "けいぞくりつ · keizokuritsu", "meaning": "retention rate", "pos": "metric"},
                    ],
                },
            ],
            "quiz_q": "What does '前年比 (zennenhi)' mean in Japanese business presentations?",
            "quiz_opts": ["Year-over-year comparison", "Next month's budget", "Daily average", "Staff headcount"],
            "quiz_ans": 0,
            "persona": "Yamada-buchō, Finance Director reviewing your quarterly deck",
            "opening": "数字の伸びは素晴らしいですね。この改善の最大の要因は何だと分析していますか。",
            "opening_en": "The growth numbers are impressive. What do you analyze as the biggest driver of this improvement?",
        },
        "C1": {
            "title": "Incident Response, Compliance & Executive Keigo",
            "description": "Deliver composed apology briefings (お詫び申し上げます) and risk-mitigation plans.",
            "domain": "Compliance & Crisis Leadership",
            "grammar_note": "In Japanese crisis communication, open immediately with sincere responsibility ('深くお詫び申し上げます') before detailing root cause and recurrence prevention ('再発防止策').",
            "items": [
                {
                    "target": "この度は多大なるご迷惑をおかけいたしましたこと、深くお詫び申し上げます。",
                    "phonetic": "このたび は ただいなる ごめいわく を おかけ いたしました こと、ふかく おわび もうしあげます",
                    "english": "We deeply apologize for the tremendous inconvenience we have caused on this occasion.",
                    "tokens": [
                        {"text": "多大なるご迷惑", "phonetic": "ただいなるごめいわく", "meaning": "great inconvenience (formal)", "pos": "noun phrase"},
                        {"text": "お詫び申し上げます", "phonetic": "おわびもうしあげます", "meaning": "we humbly apologize (Kenjōgo)", "pos": "keigo"},
                    ],
                },
                {
                    "target": "原因を徹底的に究明し、抜本的な再発防止策を講じてまいります。",
                    "phonetic": "げんいん を てっていてき に きゅうめい し、ばっぽんてき な さいはつ ぼうしさく を こうじて まいります",
                    "english": "We will thoroughly investigate the root cause and implement fundamental recurrence-prevention measures.",
                    "tokens": [
                        {"text": "再発防止策", "phonetic": "さいはつぼうしさく", "meaning": "recurrence prevention plan", "pos": "noun"},
                        {"text": "講じてまいります", "phonetic": "こうじてまいります", "meaning": "we will enact (humble formal)", "pos": "keigo"},
                    ],
                },
            ],
            "quiz_q": "What does '再発防止策 (saihatsu bōshisaku)' refer to?",
            "quiz_opts": ["Recurrence prevention measures", "Sales expansion plan", "Holiday schedule", "New hire orientation"],
            "quiz_ans": 0,
            "persona": "Kuroda-torishimariyaku, Executive Board Member during an incident review",
            "opening": "顧客への影響範囲と、今後の再発防止策について簡潔にご報告ください。",
            "opening_en": "Please report concisely on customer impact scope and future recurrence prevention measures.",
        },
        "C2": {
            "title": "Expert Debate, Classical Nuance & Rapid Q&A",
            "description": "Handle subtle implicit critique, literary expressions, and live broadcast panels.",
            "domain": "Expert Rhetoric & Idioms",
            "grammar_note": "C2 Japanese blends concise classical connectors ('〜ざるを得ない' — cannot help but) with warm consensus diplomacy.",
            "items": [
                {
                    "target": "短絡的な二項対立を超え、多角的な視点から本質を見極める姿勢が問われています。",
                    "phonetic": "たんらくてき な にこう たいりつ を こえ、たかくてき な してん から ほんしつ を みきわめる しせい が とわれています",
                    "english": "What is called for is a stance that transcends simplistic binary opposition and discerns the essence from multifaceted perspectives.",
                    "tokens": [
                        {"text": "二項対立", "phonetic": "にこうたいりつ", "meaning": "binary opposition", "pos": "noun"},
                        {"text": "本質を見極める", "phonetic": "ほんしつをみきわめる", "meaning": "discern the true essence", "pos": "collocation"},
                    ],
                },
            ],
            "quiz_q": "What does '多角的な視点 (takakuteki na shiten)' mean?",
            "quiz_opts": ["Multifaceted perspective", "Single narrow view", "Financial profit", "Quick shortcut"],
            "quiz_ans": 0,
            "persona": "Anchor Sato, hosting a live NHK-style policy debate",
            "opening": "効率化を追求するあまり、人間らしさが失われるという批判にどう応えますか。",
            "opening_en": "How do you respond to criticism that pursuing efficiency risks losing humanity?",
        },
    },
    "zh": {
        "A2": {
            "title": "Pharmacy, Clinic & Everyday Problem Solving",
            "description": "Describe symptoms clearly, ask for medicine dosage, and resolve daily hiccups in Mandarin.",
            "domain": "Health & Problem Solving",
            "grammar_note": "Use '有点儿 (yǒudiǎnr)' before uncomfortable adjectives ('有点儿发烧' = a bit feverish) and '一天吃三次' for dosage.",
            "items": [
                {
                    "target": "我从昨天开始嗓子疼，而且有点儿发烧。",
                    "variant_alt": "我從昨天開始嗓子疼，而且有點兒發燒。",
                    "phonetic": "wǒ cóng zuótiān kāishǐ sǎngzi téng, érqiě yǒudiǎnr fāshāo",
                    "english": "My throat has hurt since yesterday, and I have a slight fever.",
                    "tokens": [
                        {"text": "嗓子疼", "phonetic": "sǎngzi téng", "meaning": "sore throat", "pos": "phrase"},
                        {"text": "发烧", "phonetic": "fāshāo (T1+T1)", "meaning": "have a fever", "pos": "verb"},
                    ],
                },
                {
                    "target": "这种药需要饭后吃，一天三次，每次两片。",
                    "variant_alt": "這種藥需要飯後吃，一天三次，每次兩片。",
                    "phonetic": "zhè zhǒng yào xūyào fànhòu chī, yìtiān sāncì, měicì liǎng piàn",
                    "english": "This medicine should be taken after meals, three times a day, two tablets each time.",
                    "tokens": [
                        {"text": "饭后吃", "phonetic": "fànhòu chī", "meaning": "take after meals", "pos": "phrase"},
                        {"text": "每次两片", "phonetic": "měicì liǎng piàn", "meaning": "two tablets each time", "pos": "dosage"},
                    ],
                },
            ],
            "quiz_q": "How do you say 'take medicine' in natural Mandarin?",
            "quiz_opts": ["吃药 (chī yào)", "看药 (kàn yào)", "听药 (tīng yào)", "走药 (zǒu yào)"],
            "quiz_ans": 0,
            "persona": "Doctor Lin at a friendly neighborhood pharmacy in Beijing",
            "opening": "您好，请问您哪里不舒服？这种情况持续几天了？",
            "opening_en": "Hello, where are you feeling unwell? How many days has this lasted?",
        },
        "B1": {
            "title": "Storytelling, Comparisons (比) & Recommendations",
            "description": "Compare cities and cuisines with 比 (bǐ), narrate travel stories with 了/过, and recommend favorites.",
            "domain": "Culture & Narrative",
            "grammar_note": "Use 'A 比 B + Adjective' for comparisons ('成都比北京暖和多了') and '过 (guo)' for life experiences ('我去过云南').",
            "items": [
                {
                    "target": "我去过很多城市，但是成都的生活节奏比上海慢得多。",
                    "variant_alt": "我去過很多城市，但是成都的生活節奏比上海慢得多。",
                    "phonetic": "wǒ qùguo hěn duō chéngshì, dànshì Chéngdū de shēnghuó jiézòu bǐ Shànghǎi màn de duō",
                    "english": "I've been to many cities, but Chengdu's pace of life is much slower than Shanghai's.",
                    "tokens": [
                        {"text": "去过", "phonetic": "qùguo", "meaning": "have been to (experience)", "pos": "verb"},
                        {"text": "比…慢得多", "phonetic": "bǐ… màn de duō", "meaning": "much slower than", "pos": "comparison"},
                    ],
                },
            ],
            "quiz_q": "Which particle expresses past life experience ('I have visited Hangzhou')?",
            "quiz_opts": ["过 (guo)", "吗 (ma)", "吧 (ba)", "呢 (ne)"],
            "quiz_ans": 0,
            "persona": "Xiao Mei, a travel blogger asking for your favorite destination tips",
            "opening": "你去过最有意思的城市是哪里？那里和上海比有什么不一样？",
            "opening_en": "What is the most interesting city you've visited? How does it compare to Shanghai?",
        },
        "B2": {
            "title": "Data Reviews, KPI Metrics & Executive Q&A",
            "description": "Explain growth metrics (同比增长), root causes, and handle stakeholder questions fluently.",
            "domain": "Analytics & Presentations",
            "grammar_note": "Present metrics sharply with '同比增长 (year-over-year growth)' and '主要得益于 (primarily thanks to)'.",
            "items": [
                {
                    "target": "本季度用户留存率同比增长百分之十八，主要得益于产品体验的优化。",
                    "variant_alt": "本季度用戶留存率同比增長百分之十八，主要得益於產品體驗的優化。",
                    "phonetic": "běn jìdù yònghù liúcúnlǜ tóngbǐ zēngzhǎng bǎifēnzhī shíbā, zhǔyào déyìyú chǎnpǐn tǐyàn de yōuhuà",
                    "english": "This quarter user retention grew 18% YoY, mainly thanks to product experience optimization.",
                    "tokens": [
                        {"text": "同比增长", "phonetic": "tóngbǐ zēngzhǎng", "meaning": "year-over-year growth", "pos": "metric"},
                        {"text": "主要得益于", "phonetic": "zhǔyào déyìyú", "meaning": "primarily thanks to", "pos": "connector"},
                    ],
                },
            ],
            "quiz_q": "What does '同比增长 (tóngbǐ zēngzhǎng)' mean in Chinese business analytics?",
            "quiz_opts": ["Year-over-year growth", "Daily loss", "Staff count", "Office rent"],
            "quiz_ans": 0,
            "persona": "CFO Wang reviewing your quarterly operations report",
            "opening": "这份季度数据很亮眼，请问留存率提升的核心驱动力是什么？",
            "opening_en": "This quarterly data looks strong—what was the core driver behind the retention lift?",
        },
        "C1": {
            "title": "Crisis Governance, Compliance & Cross-Border Leadership",
            "description": "Lead incident briefings, regulatory alignment, and executive risk communication in Mandarin.",
            "domain": "Compliance & Crisis Leadership",
            "grammar_note": "Formal C1 Chinese pairs concise four-character action verbs: '及时止损 (stop loss promptly)', '溯源排查 (trace root cause)', '合规治理 (compliance governance)'.",
            "items": [
                {
                    "target": "我们已第一时间启动应急预案，全面排查隐患并完善合规治理机制。",
                    "variant_alt": "我們已第一時間啟動應急預案，全面排查隱患並完善合規治理機制。",
                    "phonetic": "wǒmen yǐ dìyī shíjiān qǐdòng yìngjí yù'àn, quánmiàn páichá yǐnhuàn bìng wánshàn héguī zhìlǐ jīzhì",
                    "english": "We activated the contingency plan immediately to inspect all risks and strengthen compliance governance.",
                    "tokens": [
                        {"text": "应急预案", "phonetic": "yìngjí yù'àn", "meaning": "emergency contingency plan", "pos": "noun"},
                        {"text": "合规治理", "phonetic": "héguī zhìlǐ", "meaning": "compliance governance", "pos": "noun phrase"},
                    ],
                },
            ],
            "quiz_q": "What does '启动应急预案' mean in C1 corporate Mandarin?",
            "quiz_opts": ["Activate the emergency contingency plan", "Cancel the holiday", "Launch an ad campaign", "Print business cards"],
            "quiz_ans": 0,
            "persona": "Chief Legal Officer Zhao chairing an urgent compliance committee",
            "opening": "监管部门要求二十四小时内提交整改方案，您的团队准备如何落实？",
            "opening_en": "Regulators require a remediation plan within 24 hours—how will your team execute it?",
        },
        "C2": {
            "title": "Expert Debate, Classical Allusions & Media Wit",
            "description": "Master literary precision, classical idioms (典故), and composed unscripted panel debates.",
            "domain": "Expert Rhetoric & Idioms",
            "grammar_note": "C2 Mandarin elevates persuasion with classical symmetry such as '居安思危 (think of danger in times of safety)' and '兼听则明 (listen to both sides to gain clarity)'.",
            "items": [
                {
                    "target": "面对技术浪潮，唯有居安思危、兼听则明，方能在变革中把握先机。",
                    "variant_alt": "面對技術浪潮，唯有居安思危、兼聽則明，方能在變革中把握先機。",
                    "phonetic": "miànduì jìshù làngcháo, wéiyǒu jū'ān-sīwēi, jiāntīng-zémíng, fāngnéng zài biàngé zhōng bǎwò xiānjī",
                    "english": "Facing technological waves, only by staying vigilant in calm times and listening broadly can one seize the initiative.",
                    "tokens": [
                        {"text": "居安思危", "phonetic": "jū'ān-sīwēi", "meaning": "stay prepared for risk during peace", "pos": "idiom"},
                        {"text": "把握先机", "phonetic": "bǎwò xiānjī", "meaning": "seize the early opportunity", "pos": "collocation"},
                    ],
                },
            ],
            "quiz_q": "What wisdom does the classical idiom '居安思危 (jū'ān-sīwēi)' express?",
            "quiz_opts": ["Prepare for danger even in times of safety", "Sleep late on weekends", "Spend money quickly", "Avoid all travel"],
            "quiz_ans": 0,
            "persona": "Host Li moderating a live Beijing intellectual debate",
            "opening": "您认为全球化正在倒退，还是正在以一种全新的形态重构？",
            "opening_en": "Do you think globalization is retreating, or restructuring into a brand-new form?",
        },
    },
    "sw": {
        "A2": {
            "title": "Clinic, Pharmacy & Everyday Problem Solving",
            "description": "Describe symptoms with 'ninaumwa', ask for medicine instructions, and resolve daily issues politely.",
            "domain": "Health & Problem Solving",
            "grammar_note": "Use 'Ninaumwa na + body part' ('Ninaumwa na kichwa' = I have a headache) and 'mara tatu kwa siku' (three times a day).",
            "items": [
                {
                    "target": "Ninaumwa na koo tangu jana na nina homa kidogo.",
                    "phonetic": "ni-na-U-mwa na KO-o TA-ngu JA-na na NI-na HO-ma ki-DO-go",
                    "english": "My throat has been sore since yesterday and I have a slight fever.",
                    "tokens": [
                        {"text": "Ninaumwa na koo", "phonetic": "ni-na-U-mwa na KO-o", "meaning": "I have a sore throat", "pos": "phrase"},
                        {"text": "homa kidogo", "phonetic": "HO-ma ki-DO-go", "meaning": "a slight fever", "pos": "noun phrase"},
                    ],
                },
                {
                    "target": "Meza tembe mbili baada ya chakula, mara tatu kwa siku.",
                    "phonetic": "ME-za TE-mbe MBI-li ba-A-da ya cha-KU-la, MA-ra TA-tu kwa SI-ku",
                    "english": "Take two tablets after meals, three times a day.",
                    "tokens": [
                        {"text": "baada ya chakula", "phonetic": "ba-A-da ya cha-KU-la", "meaning": "after food/meals", "pos": "time"},
                        {"text": "mara tatu kwa siku", "phonetic": "MA-ra TA-tu kwa SI-ku", "meaning": "three times a day", "pos": "frequency"},
                    ],
                },
            ],
            "quiz_q": "How do you say 'I have a headache' naturally in Kiswahili?",
            "quiz_opts": ["Ninaumwa na kichwa", "Ninakula kichwa", "Ninasoma kichwa", "Kichwa kwaheri"],
            "quiz_ans": 0,
            "persona": "Daktari Grace, a welcoming pharmacist in Nairobi",
            "opening": "Karibu duka la dawa. Unajisikiaje leo na dalili zilianza lini?",
            "opening_en": "Welcome to the pharmacy. How are you feeling today and when did symptoms start?",
        },
        "B1": {
            "title": "Storytelling, Comparisons & Kenyan Travel Tips",
            "description": "Compare destinations with 'kuliko', narrate memorable journeys, and share local recommendations.",
            "domain": "Culture & Narrative",
            "grammar_note": "Use 'kuliko' (more than) to compare ('Diani ni tulivu kuliko jiji'), and 'nakushauri' (I advise/recommend you) for friendly tips.",
            "items": [
                {
                    "target": "Nimetembelea miji mingi, lakini Pwani ya Diani ni tulivu zaidi kuliko Nairobi.",
                    "phonetic": "ni-me-te-mbe-LE-a MI-ji MI-ngi, la-KI-ni PWA-ni ya di-A-ni ni tu-LI-vu za-I-di ku-LI-ko",
                    "english": "I have visited many cities, but Diani Coast is more peaceful than Nairobi.",
                    "tokens": [
                        {"text": "Nimetembelea", "phonetic": "-me- perfect tense", "meaning": "I have visited", "pos": "verb"},
                        {"text": "zaidi kuliko", "phonetic": "za-I-di ku-LI-ko", "meaning": "more than", "pos": "comparison"},
                    ],
                },
            ],
            "quiz_q": "Which Kiswahili word means 'more than' when comparing two places?",
            "quiz_opts": ["kuliko", "sifuri", "asubuhi", "kwaheri"],
            "quiz_ans": 0,
            "persona": "Juma, a Kenyan travel vlogger asking for your East African travel tips",
            "opening": "Ni sehemu gani nchini Kenya uliyofurahia zaidi na kwa nini unanishauri niende huko?",
            "opening_en": "Which place in Kenya did you enjoy most and why do you recommend I visit there?",
        },
        "B2": {
            "title": "Data Presentations, KPIs & Stakeholder Q&A",
            "description": "Report quarterly growth metrics, explain drivers, and answer finance/product questions in Kiswahili.",
            "domain": "Analytics & Presentations",
            "grammar_note": "Link metrics to causes cleanly with 'kutokana na' (due to) and 'ikilinganishwa na robo iliyopita' (compared to last quarter).",
            "items": [
                {
                    "target": "Idadi ya wateja wa kudumu imeongezeka kwa asilimia kumi na nane kutokana na huduma bora.",
                    "phonetic": "i-DA-di ya wa-TE-ja wa ku-DU-mu i-me-o-nge-ZE-ka kwa a-si-li-MI-a KU-mi na NA-ne",
                    "english": "Retained customers grew by 18% due to improved customer service.",
                    "tokens": [
                        {"text": "asilimia", "phonetic": "a-si-li-MI-a", "meaning": "percent (%)", "pos": "metric"},
                        {"text": "kutokana na", "phonetic": "ku-to-KA-na na", "meaning": "due to / resulting from", "pos": "connector"},
                    ],
                },
            ],
            "quiz_q": "What does 'asilimia' mean in Kiswahili business reports?",
            "quiz_opts": ["Percent (%)", "Monday", "Contract", "Meeting"],
            "quiz_ans": 0,
            "persona": "Bwana Kipchoge, Finance Lead reviewing your quarterly presentation",
            "opening": "Asante kwa takwimu hizi. Unadhani ni sababu ipi kuu iliyochochea ukuaji huu?",
            "opening_en": "Thank you for these figures. What do you think was the main driver behind this growth?",
        },
        "C1": {
            "title": "Crisis Governance, Compliance & Regional Leadership",
            "description": "Lead regulatory compliance briefings and incident-response plans in polished Kiswahili Sanifu.",
            "domain": "Compliance & Crisis Leadership",
            "grammar_note": "Formal C1 governance uses 'hatua za dharura' (emergency measures), 'ufuatiliaji wa sheria' (regulatory compliance), and 'uwazi' (transparency).",
            "items": [
                {
                    "target": "Tumechukua hatua za haraka za udhibiti ili kulinda data za wateja na kuzingatia sheria zote.",
                    "phonetic": "tu-me-chu-KU-a ha-TU-a za ha-RA-ka za u-dhi-BI-ti i-li ku-LI-nda DA-ta",
                    "english": "We have taken swift control measures to protect customer data and comply with all regulations.",
                    "tokens": [
                        {"text": "hatua za udhibiti", "phonetic": "ha-TU-a za u-dhi-BI-ti", "meaning": "control/remediation measures", "pos": "noun phrase"},
                        {"text": "kuzingatia sheria", "phonetic": "ku-zi-nga-TI-a she-RI-a", "meaning": "comply with regulations", "pos": "verb phrase"},
                    ],
                },
            ],
            "quiz_q": "What does 'kuzingatia sheria' mean in C1 Kiswahili?",
            "quiz_opts": ["To comply with / observe the law", "To break a rule", "To take a vacation", "To lower prices"],
            "quiz_ans": 0,
            "persona": "Wakili Wambui, Chief Compliance Officer leading an urgent audit",
            "opening": "Mamlaka inahitaji taarifa rasmi ndani ya saa ishirini na nne. Mpango wako wa uwazi ni upi?",
            "opening_en": "The authority needs an official report within 24 hours. What is your transparency plan?",
        },
        "C2": {
            "title": "Expert Debate, Methali Mastery & Broadcast Poise",
            "description": "Debate complex social and economic issues with classical Methali, Nahau idioms, and effortless fluency.",
            "domain": "Expert Rhetoric & Idioms",
            "grammar_note": "C2 orators weave timeless proverbs like 'Mvumilivu hula mbivu' (The patient person eats ripe fruit) seamlessly into strategic argument.",
            "items": [
                {
                    "target": "Mvumilivu hula mbivu; mageuzi ya kweli ya kiuchumi yanahitaji dira ya muda mrefu na uadilifu.",
                    "phonetic": "m-vu-mi-LI-vu HU-la MBI-vu; ma-ge-U-zi ya KWE-li ya ki-u-CHU-mi ya-na-hi-TA-ji DI-ra",
                    "english": "The patient person eats ripe fruit; true economic transformation requires long-term vision and integrity.",
                    "tokens": [
                        {"text": "Mvumilivu hula mbivu", "phonetic": "classic Methali", "meaning": "Patience yields the best reward", "pos": "proverb"},
                        {"text": "dira ya muda mrefu", "phonetic": "DI-ra ya MU-da m-RE-fu", "meaning": "long-term vision/compass", "pos": "noun phrase"},
                    ],
                },
            ],
            "quiz_q": "What does the famous Swahili Methali 'Mvumilivu hula mbivu' teach?",
            "quiz_opts": ["Patience and perseverance bring the best rewards", "Always hurry", "Never share fruit", "Avoid long journeys"],
            "quiz_ans": 0,
            "persona": "Mwandishi Otieno, veteran moderator of a live East African policy debate",
            "opening": "Je, maendeleo ya kasi ya teknolojia yanatishia ajira au yanafungua fursa mpya kwa vijana?",
            "opening_en": "Does rapid tech progress threaten jobs or open new opportunities for youth?",
        },
    },
    "fr": {
        "A2": {
            "title": "Pharmacy, Clinic & Everyday Problem Solving",
            "description": "Describe symptoms with 'J'ai mal à...', ask dosage advice, and solve travel hiccups politely.",
            "domain": "Health & Problem Solving",
            "grammar_note": "Use 'J'ai mal au / à la / aux + body part' ('J'ai mal à la gorge' = sore throat, 'J'ai mal à la tête' = headache).",
            "items": [
                {
                    "target": "J'ai mal à la gorge depuis hier et j'ai un peu de fièvre.",
                    "phonetic": "zhé mal a la GORZH də-PWEE yèr é zhé œ̃ pø də FYÈ-vrə",
                    "english": "My throat has hurt since yesterday and I have a slight fever.",
                    "tokens": [
                        {"text": "J'ai mal à la gorge", "phonetic": "zhé mal a la GORZH", "meaning": "I have a sore throat", "pos": "phrase"},
                        {"text": "depuis hier", "phonetic": "də-PWEE yèr", "meaning": "since yesterday", "pos": "time"},
                    ],
                },
                {
                    "target": "Prenez ces comprimés deux fois par jour pendant les repas.",
                    "phonetic": "prə-NÉ sè kõ-pree-MÉ dø fwa par zhoor pã-DÃ lè rə-PA",
                    "english": "Take these tablets twice a day during meals.",
                    "tokens": [
                        {"text": "deux fois par jour", "phonetic": "dø fwa par zhoor", "meaning": "twice a day", "pos": "frequency"},
                        {"text": "pendant les repas", "phonetic": "pã-DÃ lè rə-PA", "meaning": "during meals", "pos": "time"},
                    ],
                },
            ],
            "quiz_q": "How do you say 'I have a headache' in French?",
            "quiz_opts": ["J'ai mal à la tête", "Je suis mal tête", "J'ai tête douleur", "Ma tête est pas bien"],
            "quiz_ans": 0,
            "persona": "Nathalie, a warm neighborhood pharmacist in Paris",
            "opening": "Bonjour ! Quels sont vos symptômes et depuis combien de jours cela dure-t-il ?",
            "opening_en": "Hello! What are your symptoms and for how many days has this lasted?",
        },
        "B1": {
            "title": "Storytelling, Comparisons & Cultural Recommendations",
            "description": "Paint vivid past narratives with Imparfait vs. Passé Composé and recommend favorite spots.",
            "domain": "Culture & Narrative",
            "grammar_note": "Pair Imparfait ('il faisait beau, nous marchions') for scenery with Passé Composé ('nous avons découvert') for sudden events.",
            "items": [
                {
                    "target": "Pendant que nous visitions Lyon, nous avons découvert un bouchon extraordinaire.",
                    "phonetic": "pã-DÃ kə noo vee-zee-TYÕ LYÕ, noo-za-VÕ dé-koo-VÈR œ̃ boo-SHÕ",
                    "english": "While we were visiting Lyon, we discovered an extraordinary traditional bistro.",
                    "tokens": [
                        {"text": "Pendant que", "phonetic": "pã-DÃ kə", "meaning": "while (+ imparfait)", "pos": "conjunction"},
                        {"text": "nous avons découvert", "phonetic": "passé composé", "meaning": "we discovered", "pos": "verb"},
                    ],
                },
            ],
            "quiz_q": "Which tense describes ongoing background action ('While we were walking...')?",
            "quiz_opts": ["Imparfait", "Futur simple", "Impératif", "Infinitif"],
            "quiz_ans": 0,
            "persona": "Émilie, a French travel podcast host asking for your city recommendations",
            "opening": "Racontez-moi un voyage mémorable et un endroit que vous recommandez vivement !",
            "opening_en": "Tell me about a memorable trip and one place you strongly recommend!",
        },
        "B2": {
            "title": "Data Presentations, KPIs & Stakeholder Q&A",
            "description": "Present quarterly KPIs, explain drivers with 'grâce à / en raison de', and answer CFO questions.",
            "domain": "Analytics & Presentations",
            "grammar_note": "Use 'grâce à' for positive causes ('thanks to') and 'en raison de' for neutral/negative causes ('due to').",
            "items": [
                {
                    "target": "La fidélisation des clients a progressé de dix-huit pour cent grâce à l'amélioration du support.",
                    "phonetic": "la fee-dé-lee-za-SYÕ dè klee-Ã a pro-grè-SÉ də deez-üee poor sã gras a la-mé-lyo-ra-SYÕ",
                    "english": "Customer retention rose 18% thanks to support improvements.",
                    "tokens": [
                        {"text": "fidélisation", "phonetic": "fee-dé-lee-za-SYÕ", "meaning": "customer retention", "pos": "metric"},
                        {"text": "grâce à", "phonetic": "gras a", "meaning": "thanks to (positive cause)", "pos": "connector"},
                    ],
                },
            ],
            "quiz_q": "Which connector introduces a POSITIVE cause ('thanks to') in French?",
            "quiz_opts": ["grâce à", "à cause de", "malgré", "sans"],
            "quiz_ans": 0,
            "persona": "Directeur Moreau reviewing your quarterly KPI slides",
            "opening": "Très beaux résultats ce trimestre. À quoi attribuez-vous principalement cette hausse ?",
            "opening_en": "Great results this quarter. What do you primarily attribute this rise to?",
        },
        "C1": {
            "title": "Crisis Governance, Compliance & Executive Leadership",
            "description": "Lead incident briefings, RGPD/regulatory alignment, and executive escalation calls in French.",
            "domain": "Compliance & Crisis Leadership",
            "grammar_note": "Formal C1 French governance relies on precision terms: 'mesures conservatoires', 'mise en conformité', and 'transparence totale'.",
            "items": [
                {
                    "target": "Des mesures conservatoires ont été déployées sur-le-champ afin d'assurer une mise en conformité irréprochable.",
                    "phonetic": "dè mə-ZÜR kõ-sèr-va-TWAR õ-té-TÉ dé-plwa-YÉ sür-lə-SHÃ",
                    "english": "Precautionary measures were deployed immediately to ensure impeccable regulatory compliance.",
                    "tokens": [
                        {"text": "sur-le-champ", "phonetic": "sür-lə-SHÃ", "meaning": "immediately / on the spot", "pos": "adverb"},
                        {"text": "mise en conformité", "phonetic": "meez ã kõ-for-mee-TÉ", "meaning": "regulatory compliance alignment", "pos": "noun phrase"},
                    ],
                },
            ],
            "quiz_q": "What does 'mise en conformité' mean in C1 corporate French?",
            "quiz_opts": ["Bringing into regulatory compliance", "Launching a sale", "Taking a coffee break", "Closing an office"],
            "quiz_ans": 0,
            "persona": "Maître Bernard, Chief Legal Officer leading an urgent RGPD compliance call",
            "opening": "L'autorité de contrôle attend notre réponse sous vingt-quatre heures. Quel est votre plan d'action ?",
            "opening_en": "The regulatory authority expects our response within 24 hours. What is your action plan?",
        },
        "C2": {
            "title": "Expert Debate, Idiomatic Mastery & Live Media Wit",
            "description": "Debate nuanced policy questions with elevated idioms, rhetorical poise, and rapid unscripted fluency.",
            "domain": "Expert Rhetoric & Idioms",
            "grammar_note": "C2 French combines sharp rhetorical nuance ('à y regarder de plus près' — upon closer inspection) with effortless idiomatic mastery.",
            "items": [
                {
                    "target": "À y regarder de plus près, opposer innovation et souveraineté relève d'un faux dilemme.",
                    "phonetic": "a ee rə-gar-DÉ də plü PRÈ, o-po-ZÉ ee-no-va-SYÕ é soov-rèn-TÉ rə-LÈV dœ̃ fo dee-LÈM",
                    "english": "Upon closer inspection, pitting innovation against sovereignty is a false dilemma.",
                    "tokens": [
                        {"text": "À y regarder de plus près", "phonetic": "elevated pivot", "meaning": "Upon closer inspection", "pos": "rhetorical frame"},
                        {"text": "faux dilemme", "phonetic": "fo dee-LÈM", "meaning": "false dilemma", "pos": "noun phrase"},
                    ],
                },
            ],
            "quiz_q": "What does 'À y regarder de plus près' mean in C2 French debate?",
            "quiz_opts": ["Upon closer inspection", "Without looking at all", "At the very end", "In a hurry"],
            "quiz_ans": 0,
            "persona": "Claire Chazal-style anchor moderating a live Paris policy roundtable",
            "opening": "Ne craignez-vous pas que l'accélération de l'IA creuse les inégalités plutôt qu'elle ne les réduise ?",
            "opening_en": "Aren't you afraid AI acceleration widens inequalities rather than reducing them?",
        },
    },
}


def build_expansion_units(language_code: str) -> list[dict[str, Any]]:
    """Build complete 4-stage u2 expansion units for A2, B1, B2, C1, and C2 for a language."""
    specs = _EXPANSION_SPECS.get(language_code, {})
    exam_map = SUPPORTED_LANGUAGES[language_code]["exam_map"]
    out: list[dict[str, Any]] = []
    xp_by_level = {"A2": 40, "B1": 45, "B2": 50, "C1": 60, "C2": 65}

    for level in ("A2", "B1", "B2", "C1", "C2"):
        sp = specs.get(level)
        if not sp:
            continue
        uid = f"{language_code}-{level.lower()}-u2"
        xp = xp_by_level[level]
        first_item = sp["items"][0]
        out.append(
            {
                "id": uid,
                "language_code": language_code,
                "cefr_level": level,
                "exam_badge": exam_map[level],
                "order": 2,
                "title": sp["title"],
                "description": sp["description"],
                "domain": sp["domain"],
                "lessons": [
                    {
                        "id": f"{uid}-l1",
                        "stage_type": "vocab_builder",
                        "title": f"{sp['domain']} Mastery Cards & Quiz",
                        "subtitle": "Three.js 3D Flashcards, Arcade Games & Interactive Quiz",
                        "xp_reward": xp,
                        "grammar_note": sp["grammar_note"],
                        "items": sp["items"],
                        "quizzes": [
                            {
                                "question": sp["quiz_q"],
                                "audio_text": first_item["target"],
                                "options": sp["quiz_opts"],
                                "correct_index": sp["quiz_ans"],
                                "explanation": sp["grammar_note"],
                            }
                        ],
                    },
                    {
                        "id": f"{uid}-l2",
                        "stage_type": "phonetics_lab",
                        "title": f"{level} Prosody & Articulation Lab",
                        "subtitle": "Mirror native pitch contour and phrasing at 1.0x and 0.7x speed",
                        "xp_reward": xp,
                        "focus_feature": f"{level} Natural Cadence & Stress",
                        "items": [
                            {
                                "target": first_item["target"],
                                "phonetic": first_item["phonetic"],
                                "english": first_item["english"],
                                "tip": sp["grammar_note"],
                                "expected_contour": [0.48, 0.68, 0.62, 0.55, 0.76, 0.34],
                            }
                        ],
                    },
                    {
                        "id": f"{uid}-l3",
                        "stage_type": "guided_speaking",
                        "title": f"Guided {sp['domain']} Speaking Drill",
                        "subtitle": "Respond aloud with natural register and fluency",
                        "xp_reward": xp + 5,
                        "prompts": [
                            {
                                "prompt_target": sp["opening"],
                                "prompt_phonetic": "",
                                "prompt_english": sp["opening_en"],
                                "expected_target": first_item["target"],
                                "expected_phonetic": first_item["phonetic"],
                                "expected_english": first_item["english"],
                            }
                        ],
                    },
                    {
                        "id": f"{uid}-l4",
                        "stage_type": "voice_roleplay",
                        "title": f"Boss Mission: {sp['title']}",
                        "subtitle": f"Live {level} voice scenario with Google Gemma MoE coaching",
                        "xp_reward": xp + 25,
                        "scenario": {
                            "persona": sp["persona"],
                            "opening_target": sp["opening"],
                            "opening_phonetic": "",
                            "opening_english": sp["opening_en"],
                            "objectives": [
                                f"Respond accurately in {level} register",
                                f"Use a key expression from {sp['domain']}",
                                "Ask a natural follow-up question and conclude politely",
                            ],
                        },
                    },
                ],
            }
        )
    return out
