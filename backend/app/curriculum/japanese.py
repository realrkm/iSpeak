"""Curated Japanese (Standard Tokyo, Polite -> Business Keigo) curriculum from A1/N5 to C2/N1+."""
from __future__ import annotations

JAPANESE_UNITS = [
    # ===================== A1 / JLPT N5 =====================
    {
        "id": "ja-a1-u1",
        "language_code": "ja",
        "cefr_level": "A1",
        "exam_badge": "JLPT N5",
        "order": 1,
        "title": "Tokyo Introductions & Izakaya Ordering",
        "description": "Master crisp Japanese mora timing, polite Desu/Masu greetings, and ordering naturally.",
        "domain": "Daily Life",
        "lessons": [
            {
                "id": "ja-a1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Polite Greetings & Ordering",
                "subtitle": "Kanji, Furigana, and Romaji foundations",
                "xp_reward": 30,
                "grammar_note": "Add 'をください (o kudasai)' after an item to order politely. 'すみません (sumimasen)' works for both 'excuse me' and calling a server.",
                "items": [
                    {
                        "target": "すみません、緑茶を一つください。",
                        "phonetic": "すみません、りょくちゃ を ひとつ ください (Sumimasen, ryokucha o hitotsu kudasai)",
                        "english": "Excuse me, one green tea please.",
                        "tokens": [
                            {"text": "すみません", "phonetic": "su-mi-ma-se-n (LHHHL)", "meaning": "Excuse me", "pos": "expression"},
                            {"text": "緑茶", "phonetic": "りょくちゃ · ryokucha (LHH)", "meaning": "green tea", "pos": "noun"},
                            {"text": "一つ", "phonetic": "ひとつ · hitotsu (LHL)", "meaning": "one (general counter)", "pos": "counter"},
                            {"text": "ください", "phonetic": "ku-da-sa-i (LHHL)", "meaning": "please give me", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "はじめまして、アレックスです。よろしくお願いします。",
                        "phonetic": "はじめまして、アレックス です。よろしく おねがいします (Hajimemashite, Arekkusu desu. Yoroshiku onegaishimasu)",
                        "english": "Nice to meet you, I'm Alex. Pleased to make your acquaintance.",
                        "tokens": [
                            {"text": "はじめまして", "phonetic": "ha-ji-me-ma-shi-te", "meaning": "How do you do (first meeting)", "pos": "greeting"},
                            {"text": "よろしくお願いします", "phonetic": "yo-ro-shi-ku o-ne-ga-i-shi-ma-su", "meaning": "Please treat me kindly / Nice to meet you", "pos": "expression"},
                        ],
                    },
                ],
            },
            {
                "id": "ja-a1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Pitch Accent & Long Vowel Morae",
                "subtitle": "Master High/Low pitch drops and double-beat vowels",
                "xp_reward": 35,
                "focus_feature": "Japanese Pitch Accent (H/L) & Mora Timing",
                "items": [
                    {
                        "target": "はし (橋 LH) / はし (箸 HL)",
                        "phonetic": "ha-SHI (bridge: L→H) / HA-shi (chopsticks: H→L)",
                        "english": "bridge / chopsticks",
                        "tip": "Japanese uses pitch height rather than English stress loudness. Start low and rise for 'bridge'; start high and drop for 'chopsticks'.",
                        "expected_contour": [0.35, 0.78, 0.8, 0.34],
                    },
                    {
                        "target": "おばさん / おばあさん",
                        "phonetic": "o-ba-sa-n (4 beats) / o-ba-a-sa-n (5 beats)",
                        "english": "aunt / grandmother",
                        "tip": "Hold the long vowel 'aa' for two full equal beats (morae) so 'aunt' doesn't become 'grandmother'!",
                        "expected_contour": [0.4, 0.65, 0.65, 0.45, 0.4, 0.68, 0.68, 0.68, 0.42],
                    },
                ],
            },
            {
                "id": "ja-a1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Ordering at a Ramen Counter",
                "subtitle": "Reply politely to a Tokyo chef's welcome",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "いらっしゃいませ！ご注文はお決まりですか。",
                        "prompt_phonetic": "いらっしゃいませ！ごちゅうもん は おきまり ですか (Irasshaimase! Go-chūmon wa okimari desu ka?)",
                        "prompt_english": "Welcome! Have you decided on your order?",
                        "expected_target": "はい、醤油ラーメンを一つと、お水をください。",
                        "expected_phonetic": "はい、しょうゆラーメン を ひとつ と、おみず を ください (Hai, shōyu rāmen o hitotsu to, omizu o kudasai)",
                        "expected_english": "Yes, one soy sauce ramen and water please.",
                    }
                ],
            },
            {
                "id": "ja-a1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Shibuya Café & Ramen Shop",
                "subtitle": "Order food, ask for recommendations, and request the check by voice",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Kenji, warm owner of a cozy ramen shop in Shibuya, Tokyo",
                    "opening_target": "いらっしゃいませ！お一人様ですか。今日はとても寒いですね。何になさいますか。",
                    "opening_phonetic": "いらっしゃいませ！おひとりさま ですか。きょう は とても さむい ですね。なに に なさいますか。",
                    "opening_english": "Welcome! Table for one? It's quite cold today, isn't it. What would you like?",
                    "objectives": [
                        "Confirm party size politely",
                        "Order one main dish and one drink using 'o kudasai'",
                        "Ask for the bill using 'o-kaikei onegaishimasu'",
                    ],
                },
            },
        ],
    },
    # ===================== A2 / JLPT N4 =====================
    {
        "id": "ja-a2-u1",
        "language_code": "ja",
        "cefr_level": "A2",
        "exam_badge": "JLPT N4",
        "order": 1,
        "title": "Shinkansen Travel & Te-Form Requests",
        "description": "Ask for favors smoothly with ~te kudasai, navigate transfers, and narrate plans.",
        "domain": "Travel & Mobility",
        "lessons": [
            {
                "id": "ja-a2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Transfers & Polite Requests",
                "subtitle": "Connect actions cleanly with the Japanese Te-form",
                "xp_reward": 35,
                "grammar_note": "'〜ていただけますか (te itadakemasu ka)' is a courteous step up from '〜てください' when asking station staff for help.",
                "items": [
                    {
                        "target": "京都行きの新幹線は何番線から出ますか。",
                        "phonetic": "きょうと ゆき の しんかんせん は なんばんせん から でますか (Kyōto-yuki no shinkansen wa nanbansen kara demasu ka?)",
                        "english": "Which platform does the Kyoto-bound Shinkansen depart from?",
                        "tokens": [
                            {"text": "京都行き", "phonetic": "きょうとゆき · Kyōto-yuki", "meaning": "bound for Kyoto", "pos": "noun"},
                            {"text": "何番線", "phonetic": "なんばんせん · nanbansen", "meaning": "which platform number", "pos": "noun"},
                        ],
                    }
                ],
            },
            {
                "id": "ja-a2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Geminate Consonants (Sokuon っ)",
                "subtitle": "Hold crisp silent stops for double consonants",
                "xp_reward": 35,
                "focus_feature": "Sokuon (っ) Silent Mora Hold",
                "items": [
                    {
                        "target": "きって (切手) / きて (来て)",
                        "phonetic": "ki-[hold]-te (stamp) / ki-te (come)",
                        "english": "postage stamp / please come",
                        "tip": "Pause cleanly for one full silent beat before releasing the 't' in 'kitte'.",
                        "expected_contour": [0.38, 0.72, 0.72, 0.36, 0.7],
                    }
                ],
            },
            {
                "id": "ja-a2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Buying a Reserved Seat Ticket",
                "subtitle": "Specify window seat and departure window aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "指定席と自由席、どちらがよろしいですか。",
                        "prompt_phonetic": "していせき と じゆうせき、どちら が よろしい ですか (Shiteiseki to jiyūseki, dochira ga yoroshii desu ka?)",
                        "prompt_english": "Would you prefer a reserved seat or non-reserved seat?",
                        "expected_target": "指定席で、窓側の席をお願いします。",
                        "expected_phonetic": "していせき で、まどがわ の せき を おねがいします (Shiteiseki de, madogawa no seki o onegaishimasu)",
                        "expected_english": "A reserved window seat, please.",
                    }
                ],
            },
            {
                "id": "ja-a2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Tokyo Station Ticket Counter",
                "subtitle": "Book a Kyoto Shinkansen ticket and ask about luggage rules",
                "xp_reward": 65,
                "scenario": {
                    "persona": "Haruka, JR ticket counter attendant at Tokyo Station",
                    "opening_target": "こんにちは。JRみどりの窓口です。どちらまで行かれますか。",
                    "opening_phonetic": "こんにちは。JRみどりのまどぐち です。どちら まで いかれますか。",
                    "opening_english": "Hello, welcome to the JR ticket office. Where are you traveling to?",
                    "objectives": [
                        "Request a Shinkansen ticket to Kyoto",
                        "Choose reserved window seating",
                        "Ask which platform and departure time applies",
                    ],
                },
            },
        ],
    },
    # ===================== B1 / JLPT N3 =====================
    {
        "id": "ja-b1-u1",
        "language_code": "ja",
        "cefr_level": "B1",
        "exam_badge": "JLPT N3",
        "order": 1,
        "title": "Japanese Office Etiquette & Opinions",
        "description": "Navigate Hou-Ren-So workplace reporting, soft disagreement, and natural transitions.",
        "domain": "Workplace & Communication",
        "lessons": [
            {
                "id": "ja-b1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Reporting & Soft Suggestions",
                "subtitle": "Sound collaborative with ~n desu ga and ~to omoimasu",
                "xp_reward": 40,
                "grammar_note": "Ending a preface with '〜んですが (n desu ga)' invites the listener in and softens requests dramatically in Japanese teams.",
                "items": [
                    {
                        "target": "少し相談があるんですが、今お時間よろしいでしょうか。",
                        "phonetic": "すこし そうだん が あるんですが、いま おじかん よろしい でしょうか (Sukoshi sōdan ga aru n desu ga, ima o-jikan yoroshii deshō ka?)",
                        "english": "I have something I'd like to consult you on—do you have a moment right now?",
                        "tokens": [
                            {"text": "相談", "phonetic": "そうだん · sōdan", "meaning": "consultation / discussion", "pos": "noun"},
                            {"text": "お時間よろしいでしょうか", "phonetic": "o-jikan yoroshii deshō ka", "meaning": "would you have a moment? (polite)", "pos": "expression"},
                        ],
                    }
                ],
            },
            {
                "id": "ja-b1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Devoiced Vowels & Soft Sentence Endings",
                "subtitle": "Produce natural Tokyo vowel devoicing in 'desu' and 'masu'",
                "xp_reward": 40,
                "focus_feature": "High Vowel Devoicing (i/u)",
                "items": [
                    {
                        "target": "確認しましたので、共有いたします。",
                        "phonetic": "かくにん しました ので、きょうゆう いたします (Kakunin sh(i)mash(i)ta node, kyōyū itash(i)mas(u))",
                        "english": "I have verified it, so I will share it now.",
                        "tip": "Lightly whisper the 'i' in 'shita' and final 'u' in 'masu'—never over-pronounce 'ma-SOO'.",
                        "expected_contour": [0.42, 0.72, 0.65, 0.45, 0.68, 0.3],
                    }
                ],
            },
            {
                "id": "ja-b1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Giving a Mid-Project Status Update",
                "subtitle": "Report progress and ask for design sign-off",
                "xp_reward": 45,
                "prompts": [
                    {
                        "prompt_target": "新しい資料の進捗はいかがですか。",
                        "prompt_phonetic": "あたらしい しりょう の しんちょく は いかが ですか (Atarashii shiryō no shinchoku wa ikaga desu ka?)",
                        "prompt_english": "How is the progress on the new presentation materials?",
                        "expected_target": "八割ほど完成していますが、明日までに最終確認をお願いしたいです。",
                        "expected_phonetic": "はちわり ほど かんせい しています が、あした まで に さいしゅう かくにん を おねがいしたい です",
                        "expected_english": "It's about 80% complete, and I'd like to ask for your final review by tomorrow.",
                    }
                ],
            },
            {
                "id": "ja-b1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Tokyo Team Check-In",
                "subtitle": "Deliver a Hou-Ren-So update and flag a subtle schedule risk",
                "xp_reward": 75,
                "scenario": {
                    "persona": "Takahashi-san, your supportive Japanese team lead in Tokyo",
                    "opening_target": "お疲れ様です。来週のクライアント発表の準備、順調に進んでいますか。",
                    "opening_phonetic": "おつかれさま です。らいしゅう の クライアント はっぴょう の じゅんび、じゅんちょう に すすんでいますか。",
                    "opening_english": "Good work today. Are preparations for next week's client presentation going smoothly?",
                    "objectives": [
                        "Open with 'Otsukaresama desu'",
                        "Report completed progress clearly",
                        "Flag one dependency politely using '~n desu ga'",
                    ],
                },
            },
        ],
    },
    # ===================== B2 / JLPT N2 =====================
    {
        "id": "ja-b2-u1",
        "language_code": "ja",
        "cefr_level": "B2",
        "exam_badge": "JLPT N2",
        "order": 1,
        "title": "Cross-Functional Problem Solving",
        "description": "Use N2 logical connectors, passive/causative structures, and nuanced consensus building.",
        "domain": "Workplace & Strategy",
        "lessons": [
            {
                "id": "ja-b2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Nuanced Trade-Offs & Consensus",
                "subtitle": "Deploy '〜を踏まえて' and '〜一方で' like a fluent colleague",
                "xp_reward": 45,
                "grammar_note": "'〜を踏まえて (o fumaete)' means 'taking X into account'—a staple in Japanese business meetings.",
                "items": [
                    {
                        "target": "ユーザーからの要望を踏まえた上で、優先順位を見直すべきだと思います。",
                        "phonetic": "ユーザー から の ようぼう を ふまえた うえ で、ゆうせん じゅんい を みなおす べき だ と おもいます",
                        "english": "Based on user feedback, I think we should reconsider our priorities.",
                        "tokens": [
                            {"text": "踏まえた上で", "phonetic": "ふまえたうえで · fumaeta ue de", "meaning": "based on / taking into account", "pos": "grammar"},
                            {"text": "優先順位", "phonetic": "ゆうせんじゅんい · yūsen jun'i", "meaning": "order of priority", "pos": "noun"},
                        ],
                    }
                ],
            },
            {
                "id": "ja-b2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Compound Noun Pitch Accent",
                "subtitle": "Keep long Sino-Japanese business compounds crisp and rhythmic",
                "xp_reward": 45,
                "focus_feature": "Compound Pitch Cohesion",
                "items": [
                    {
                        "target": "費用対効果を慎重に検討する必要があります。",
                        "phonetic": "ひよう たい こうか を しんちょう に けんとう する ひつよう が あります (Hiyō-tai-kōka o shinchō ni kentō suru hitsuyō ga arimasu)",
                        "english": "We need to carefully evaluate the cost-effectiveness.",
                        "tip": "Avoid pausing inside 'hiyō-tai-kōka'; flow across the compound with one smooth pitch contour.",
                        "expected_contour": [0.4, 0.72, 0.7, 0.65, 0.52, 0.6, 0.3],
                    }
                ],
            },
            {
                "id": "ja-b2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Proposing an Architecture Pivot",
                "subtitle": "Balance pros and cons diplomatically",
                "xp_reward": 50,
                "prompts": [
                    {
                        "prompt_target": "現行システムをそのまま拡張する案についてはどう考えますか。",
                        "prompt_phonetic": "げんこう システム を そのまま かくちょう する あん に ついて は どう かんがえますか",
                        "prompt_english": "What do you think of the proposal to simply expand the current system?",
                        "expected_target": "短期的には効率的な一方で、長期的には保守コストが増える懸念があります。",
                        "expected_phonetic": "たんきてき には こうりつてき な いっぽう で、ちょうきてき には ほしゅ コスト が ふえる けねん が あります",
                        "expected_english": "While efficient in the short term, there is concern that maintenance costs will grow in the long term.",
                    }
                ],
            },
            {
                "id": "ja-b2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Tokyo Product Review",
                "subtitle": "Debate roadmap priorities with Engineering & Sales leads",
                "xp_reward": 85,
                "scenario": {
                    "persona": "Sato-buchō, Engineering Manager reviewing Q4 roadmap trade-offs",
                    "opening_target": "営業側からは新機能の早期リリースを求められていますが、品質面とのバランスをどう取るべきでしょうか。",
                    "opening_phonetic": "えいぎょうがわ から は しんきのう の そうき リリース を もとめられています が、ひんしつめん と の バランス を どう とる べき でしょうか。",
                    "opening_english": "Sales is requesting an early launch of the new feature, so how should we balance that with quality?",
                    "objectives": [
                        "Acknowledge Sales' urgency constructively",
                        "Contrast short-term and long-term impact with '〜一方で'",
                        "Propose a phased rollout compromise",
                    ],
                },
            },
        ],
    },
    # ===================== C1 / JLPT N1 PROFESSIONAL =====================
    {
        "id": "ja-c1-u1",
        "language_code": "ja",
        "cefr_level": "C1",
        "exam_badge": "JLPT N1",
        "order": 1,
        "title": "Executive Keigo & Client Negotiations",
        "description": "Command Sonkeigo (respectful) and Kenjōgo (humble) accurately in high-stakes meetings.",
        "domain": "Executive Business & Keigo",
        "lessons": [
            {
                "id": "ja-c1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Sonkeigo vs. Kenjōgo Precision",
                "subtitle": "Elevate the client's actions while humbling your own company's actions",
                "xp_reward": 55,
                "grammar_note": "Never mix up 'おっしゃる' (respectful: client says) with '申し上げる' (humble: we say). Use '拝見いたしました' for 'I reviewed your document'.",
                "items": [
                    {
                        "target": "先ほどお送りいただいた契約書を拝見いたしました。一点確認させていただきたい箇所がございます。",
                        "phonetic": "さきほど おおくり いただいた けいやくしょ を はいけん いたしました。いってん かくにん させて いただきたい かしょ が ございます",
                        "english": "I have humbly reviewed the contract you kindly sent earlier. There is one point I would like permission to confirm.",
                        "tokens": [
                            {"text": "拝見いたしました", "phonetic": "はいけんいたしました · haiken itashimashita", "meaning": "I reviewed (humble Kenjōgo)", "pos": "verb"},
                            {"text": "確認させていただきたい", "phonetic": "kakunin sasete itadakitai", "meaning": "I would like permission to confirm", "pos": "keigo"},
                        ],
                    }
                ],
            },
            {
                "id": "ja-c1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Composed Formal Keigo Intonation",
                "subtitle": "Deliver polite honorifics with unhurried, respectful cadence",
                "xp_reward": 55,
                "focus_feature": "Honorific Register Prosody",
                "items": [
                    {
                        "target": "恐れ入りますが、詳細につきまして改めてご説明申し上げます。",
                        "phonetic": "おそれいります が、しょうさい に つきまして あらためて ごせつめい もうしあげます (Osoreirimasu ga, shōsai ni tsukimashite aratamete go-setsumei mōshiagemasu)",
                        "english": "I beg your pardon, but I will humbly explain the details again.",
                        "tip": "Keep 'osoreirimasu ga' warm and level, avoiding abrupt pitch drops that can sound impatient.",
                        "expected_contour": [0.46, 0.65, 0.6, 0.55, 0.66, 0.34],
                    }
                ],
            },
            {
                "id": "ja-c1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Declining a Term Gracefully in Keigo",
                "subtitle": "Say 'no' to a client without causing loss of face",
                "xp_reward": 60,
                "prompts": [
                    {
                        "prompt_target": "納期を二週間前倒ししていただくことは可能でしょうか。",
                        "prompt_phonetic": "のうき を にしゅうかん まえだおし して いただく こと は かのう でしょうか",
                        "prompt_english": "Would it be possible for you to move the delivery deadline up by two weeks?",
                        "expected_target": "大変心苦しいのですが、品質保証の観点から二週間の前倒しは致しかねます。",
                        "expected_phonetic": "たいへん こころぐるしい のですが、ひんしつ ほしょう の かんてん から にしゅうかん の まえだおし は いたしかねます",
                        "expected_english": "I am very sorry to say this, but from a quality assurance standpoint we are unable to move it up by two weeks.",
                    }
                ],
            },
            {
                "id": "ja-c1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Marunouchi Executive Briefing",
                "subtitle": "Present partnership terms to a senior Japanese VP in flawless Keigo",
                "xp_reward": 100,
                "scenario": {
                    "persona": "Watanabe-senmu, Managing Director of a Tokyo enterprise partner",
                    "opening_target": "本日はお忙しい中お越しいただき、ありがとうございます。早速ですが、今回の提携案の条件をお聞かせ願えますか。",
                    "opening_phonetic": "ほんじつ は おいそがしい なか おこし いただき、ありがとう ございます。さっそく ですが、こんかい の ていけいあん の じょうけん を おきかせ ねがえますか。",
                    "opening_english": "Thank you for coming despite your busy schedule today. Right away, could we hear the terms of this partnership proposal?",
                    "objectives": [
                        "Open with appropriate Kenjōgo gratitude",
                        "Explain value and timeline using formal honorifics",
                        "Handle a tough condition politely with 'itashikanemasu' or cushion phrases",
                    ],
                },
            },
        ],
    },
    # ===================== C2 / JLPT N1+ MASTERY =====================
    {
        "id": "ja-c2-u1",
        "language_code": "ja",
        "cefr_level": "C2",
        "exam_badge": "JLPT N1+ Executive",
        "order": 1,
        "title": "Boardroom Diplomacy & Four-Character Idioms",
        "description": "Wield Yojijukugo idioms, implicit context (Kuuki o yomu), and executive keynote precision.",
        "domain": "Leadership & Rhetoric",
        "lessons": [
            {
                "id": "ja-c2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Executive Idioms & High-Context Nuance",
                "subtitle": "Integrate Yojijukugo naturally into strategic discourse",
                "xp_reward": 60,
                "grammar_note": "C2 fluency weaves classical four-character compounds like '臨機応変 (flexible adaptation)' and '抜本的 (fundamental/root-level)' effortlessly.",
                "items": [
                    {
                        "target": "市場環境の激変に対し、抜本的な構造改革と臨機応変な意思決定が不可欠です。",
                        "phonetic": "しじょう かんきょう の げきへん に たいし、ばっぽんてき な こうぞう かいかく と りんきおうへん な いし けってい が ふかけつ です",
                        "english": "In response to rapid market shifts, fundamental structural reform and agile decision-making are indispensable.",
                        "tokens": [
                            {"text": "抜本的", "phonetic": "ばっぽんてき · bapponteki", "meaning": "fundamental / sweeping", "pos": "adjective"},
                            {"text": "臨機応変", "phonetic": "りんきおうへん · rinki-ōhen", "meaning": "adapting flexibly to circumstances", "pos": "yojijukugo"},
                        ],
                    }
                ],
            },
            {
                "id": "ja-c2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Keynote Authority & Breath Control",
                "subtitle": "Deliver formal Japanese addresses with poise and clarity",
                "xp_reward": 60,
                "focus_feature": "Executive Rhetoric Cadence",
                "items": [
                    {
                        "target": "持続可能な未来を築くため、業界の垣根を越えた共創を推進してまいります。",
                        "phonetic": "じぞく かのう な みらい を きずく ため、ぎょうかい の かきね を こえた きょうそう を すいしん して まいります",
                        "english": "To build a sustainable future, we will promote co-creation transcending industry boundaries.",
                        "tip": "Deliver 'suishin shite mairimasu' with steady breath support and a calm, resolute final pitch fall.",
                        "expected_contour": [0.5, 0.7, 0.62, 0.55, 0.72, 0.28],
                    }
                ],
            },
            {
                "id": "ja-c2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Responding to an Indirect Boardroom Objection",
                "subtitle": "Read between the lines and resolve unspoken hesitation",
                "xp_reward": 65,
                "prompts": [
                    {
                        "prompt_target": "ご提案の趣旨は理解いたしましたが、現場への影響については今一度精査が必要かもしれませんね。",
                        "prompt_phonetic": "ごていあん の しゅし は りかい いたしましたが、げんば へ の えいきょう に ついて は いまいちど せいさ が ひつよう かもしれませんね",
                        "prompt_english": "We understand the intent of your proposal, though the operational impact may require closer scrutiny.",
                        "expected_target": "ご懸念はもっともでございます。まずは限定的なパイロット導入で影響を検証し、リスクを最小限に抑える所存です。",
                        "expected_phonetic": "ごけねん は もっとも で ございます。まずは げんていてき な パイロット どうにゅう で えいきょう を けんしょう し、リスク を さいしょうげん に おさえる しょぞん です",
                        "expected_english": "Your concern is entirely valid. We intend to first verify the impact via a limited pilot rollout to minimize risk.",
                    }
                ],
            },
            {
                "id": "ja-c2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Tokyo Industry Summit Panel",
                "subtitle": "Field rapid C2 moderator questions on AI governance and global strategy",
                "xp_reward": 120,
                "scenario": {
                    "persona": "Prof. Fujimoto, moderator at the Tokyo Global Leadership Forum",
                    "opening_target": "パネリストの皆様、本日はありがとうございます。急速な技術革新と信頼性の両立について、御社の長期的な展望をお聞かせいただけますか。",
                    "opening_phonetic": "パネリスト の みなさま、ほんじつ は ありがとう ございます。きゅうそく な ぎじゅつ かくしん と しんらいせい の りょうりつ に ついて、おんしゃ の ちょうきてき な てんぼう を おきかせ いただけますか。",
                    "opening_english": "Thank you panelists for joining today. Could you share your company's long-term vision on balancing rapid innovation with trustworthiness?",
                    "objectives": [
                        "Address the audience and moderator in polished formal register",
                        "Incorporate at least one high-register compound or idiom accurately",
                        "Conclude with a crisp, persuasive closing statement",
                    ],
                },
            },
        ],
    },
]
