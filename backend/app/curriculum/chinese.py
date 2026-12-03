"""Curated Mandarin Chinese (Simplified & Traditional + Tone-Marked Pinyin) curriculum A1-C2."""
from __future__ import annotations

CHINESE_UNITS = [
    # ===================== A1 UNIT 0: PINYIN & NUMBERS =====================
    {
        "id": "zh-a1-u0",
        "language_code": "zh",
        "cefr_level": "A1",
        "exam_badge": "HSK 1–2",
        "order": 1,
        "title": "Pinyin Sound System & Mandarin Numbers 0–100",
        "description": "Master Pinyin initials, finals, tricky 'j/q/x' & 'zh/ch/sh' sounds, and pronounce numbers 0–100 with crisp tones.",
        "domain": "Foundations: Pinyin & Numbers",
        "lessons": [
            {
                "id": "zh-a1-u0-l1",
                "stage_type": "vocab_builder",
                "title": "Pinyin Letters & Numbers 0–100",
                "subtitle": "3D Flashcards & Quiz for Pinyin pronunciation and Mandarin numbers",
                "xp_reward": 35,
                "grammar_note": "In Pinyin, 'q' sounds like a crisp 'ch' with tongue flat, 'x' like a light 'sh' smiling, and 'zh/ch/sh' curl the tongue tip back. In phone/room numbers, '1' is spoken as 'yāo (幺)' so it never gets confused with '7 (qī)'!",
                "items": [
                    {
                        "target": "a · o · e · i · u · ü (六大单韵母)",
                        "variant_alt": "a · o · e · i · u · ü (六大單韻母)",
                        "phonetic": "ā · ō · ē · ī · ū · ǖ (6 core Pinyin vowels)",
                        "english": "The 6 core Mandarin Pinyin vowels (including rounded 'ü')",
                        "tokens": [
                            {"text": "e (ē)", "phonetic": "uh/er hybrid", "meaning": "Relaxed back-throat vowel", "pos": "final"},
                            {"text": "ü (ǖ)", "phonetic": "say 'ee' with rounded 'oo' lips", "meaning": "Used in 女 (nǚ, woman) & 绿 (lǜ)", "pos": "final"},
                        ],
                    },
                    {
                        "target": "j · q · x (舌面音) vs. zh · ch · sh · r (卷舌音)",
                        "variant_alt": "j · q · x (舌面音) vs. zh · ch · sh · r (捲舌音)",
                        "phonetic": "jī · qī · xī (flat tongue) vs. zhī · chī · shī · rī (curled)",
                        "english": "Palatal (j, q, x) vs. Retroflex (zh, ch, sh, r) Pinyin initials",
                        "tokens": [
                            {"text": "q (qī)", "phonetic": "aspirated palatal 'ch'", "meaning": "Smile slightly, tongue behind bottom teeth", "pos": "initial"},
                            {"text": "x (xī)", "phonetic": "light palatal 'sh'", "meaning": "Soft airy 'sh' as in 谢谢 (xièxie)", "pos": "initial"},
                            {"text": "zh / ch / sh", "phonetic": "tongue curled back", "meaning": "As in 中国 (Zhōngguó)", "pos": "initial"},
                        ],
                    },
                    {
                        "target": "零 (0) · 一 (1) · 二 (2) · 三 (3) · 四 (4) · 五 (5) · 六 (6) · 七 (7) · 八 (8) · 九 (9) · 十 (10)",
                        "variant_alt": "零 (0) · 一 (1) · 二 (2) · 三 (3) · 四 (4) · 五 (5) · 六 (6) · 七 (7) · 八 (8) · 九 (9) · 十 (10)",
                        "phonetic": "líng, yī, èr, sān, sì, wǔ, liù, qī, bā, jiǔ, shí",
                        "english": "Mandarin numbers 0 through 10 with exact tones",
                        "tokens": [
                            {"text": "四 (sì)", "phonetic": "T4 sharp fall", "meaning": "4 (flat 's')", "pos": "number"},
                            {"text": "七 (qī)", "phonetic": "T1 high flat", "meaning": "7 (palatal 'q')", "pos": "number"},
                            {"text": "十 (shí)", "phonetic": "T2 rising", "meaning": "10 (curled 'sh')", "pos": "number"},
                            {"text": "幺 (yāo)", "phonetic": "T1 high flat", "meaning": "Spoken '1' in phone & room numbers", "pos": "number"},
                        ],
                    },
                    {
                        "target": "二十 (20) · 三十五 (35) · 五十 (50) · 一百 (100)",
                        "variant_alt": "二十 (20) · 三十五 (35) · 五十 (50) · 一百 (100)",
                        "phonetic": "èrshí · sānshíwǔ · wǔshí · yìbǎi",
                        "english": "Tens and hundreds: 20, 35, 50, and 100",
                        "tokens": [
                            {"text": "二十", "phonetic": "èrshí (T4+T2)", "meaning": "20", "pos": "number"},
                            {"text": "三十五", "phonetic": "sānshíwǔ", "meaning": "35", "pos": "number"},
                            {"text": "一百", "phonetic": "yìbǎi (yī→yì before T3)", "meaning": "100 (tone sandhi on 一)", "pos": "number"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "Why do native Mandarin speakers often say 'yāo (幺)' instead of 'yī (一)' in phone numbers?",
                        "audio_text": "幺三八，零零七",
                        "options": [
                            "To avoid confusing 'yī (1)' with 'qī (7)' over the phone",
                            "Because 'yī' is only used for dates",
                            "Because 'yāo' means 10",
                            "It is only used in Traditional Chinese",
                        ],
                        "correct_index": 0,
                        "explanation": "Because yī (1) and qī (7) rhyme in Tone 1, saying yāo (幺) makes phone and room digits crystal clear!",
                    },
                    {
                        "question": "Listen and distinguish '四 (sì)' vs. '十 (shí)':",
                        "audio_text": "四，十，四十",
                        "options": [
                            "4 is Tone 2 rising; 10 is Tone 4 falling",
                            "4 (sì) is flat 's' + Tone 4 falling; 10 (shí) is curled 'sh' + Tone 2 rising",
                            "Both are pronounced with Tone 1",
                            "Both use a curled tongue",
                        ],
                        "correct_index": 1,
                        "explanation": "四 (sì, 4) drops sharply with a flat tongue, while 十 (shí, 10) rises smoothly with a curled retroflex 'sh'.",
                    },
                    {
                        "question": "How do you form the Pinyin vowel 'ü' (as in 女 nǚ)?",
                        "audio_text": "女，绿",
                        "options": [
                            "Say 'ee' with your tongue while rounding your lips tightly into 'oo'",
                            "Pronounce it identically to English 'uh'",
                            "Pronounce it like 'ow'",
                            "Drop the vowel completely",
                        ],
                        "correct_index": 0,
                        "explanation": "Start saying 'ee', keep your tongue forward, and round your lips as if whistling 'oo'.",
                    },
                ],
            },
            {
                "id": "zh-a1-u0-l2",
                "stage_type": "phonetics_lab",
                "title": "Pinyin Initials & Number Tone Lab",
                "subtitle": "Drill 0–10 tones and tricky Pinyin contrasts with live F0 curves",
                "xp_reward": 40,
                "focus_feature": "Pinyin Initials & Cardinal Number Tones",
                "items": [
                    {
                        "target": "一 (yī) · 二 (èr) · 三 (sān) · 四 (sì) · 五 (wǔ)",
                        "variant_alt": "一 (yī) · 二 (èr) · 三 (sān) · 四 (sì) · 五 (wǔ)",
                        "phonetic": "yī (T1) · èr (T4) · sān (T1) · sì (T4) · wǔ (T3)",
                        "english": "1, 2, 3, 4, 5",
                        "tip": "Hold yī and sān high and steady; slice èr and sì sharply downward; dip low on wǔ.",
                        "expected_contour": [0.85, 0.85, 0.85, 0.25, 0.84, 0.84, 0.85, 0.22, 0.35, 0.18],
                    },
                    {
                        "target": "六 (liù) · 七 (qī) · 八 (bā) · 九 (jiǔ) · 十 (shí)",
                        "variant_alt": "六 (liù) · 七 (qī) · 八 (bā) · 九 (jiǔ) · 十 (shí)",
                        "phonetic": "liù (T4) · qī (T1) · bā (T1) · jiǔ (T3) · shí (T2)",
                        "english": "6, 7, 8, 9, 10",
                        "tip": "Keep 'qī' light and high, dip low on 'jiǔ', and finish with a crisp upward rise on 'shí'.",
                        "expected_contour": [0.85, 0.28, 0.84, 0.84, 0.84, 0.32, 0.2, 0.45, 0.82],
                    },
                ],
            },
            {
                "id": "zh-a1-u0-l3",
                "stage_type": "guided_speaking",
                "title": "Stating Prices & Phone Digits Aloud",
                "subtitle": "Combine numbers and tones smoothly at conversational speed",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "请问一共多少钱？您的房间号是多少？",
                        "prompt_variant_alt": "請問一共多少錢？您的房間號是多少？",
                        "prompt_phonetic": "qǐngwèn yígòng duōshao qián? nín de fángjiānhào shì duōshao?",
                        "prompt_english": "Excuse me, how much is it in total? And what is your room number?",
                        "expected_target": "一共三十八块，我的房间号是八零幺。",
                        "expected_phonetic": "yígòng sānshíbā kuài, wǒ de fángjiānhào shì bā líng yāo",
                        "expected_english": "It's 38 yuan in total, and my room number is 801.",
                    }
                ],
            },
            {
                "id": "zh-a1-u0-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Shanghai Package & Digits Verification",
                "subtitle": "Confirm your building, room number, and phone digits with a courier",
                "xp_reward": 55,
                "scenario": {
                    "persona": "Xiao Wang, a friendly express courier calling from your lobby in Shanghai",
                    "opening_target": "您好，您的快递到了！请问您的楼层、房间号和手机尾号四位是多少？",
                    "opening_phonetic": "nín hǎo, nín de kuàidì dào le! qǐngwèn nín de lóucéng, fángjiānhào hé shǒujī wěihào sì wèi shì duōshao?",
                    "opening_english": "Hello, your package has arrived! May I confirm your floor, room number, and last four phone digits?",
                    "objectives": [
                        "State your floor and room number with accurate tones",
                        "Read four phone digits clearly (try using 'yāo' for 1)",
                        "Thank the courier politely",
                    ],
                },
            },
        ],
    },
    # ===================== A1 / HSK 1-2 =====================
    {
        "id": "zh-a1-u1",
        "language_code": "zh",
        "cefr_level": "A1",
        "exam_badge": "HSK 1–2",
        "order": 2,
        "title": "Four Tones, Greetings & Tea House Ordering",
        "description": "Lock in Mandarin's 4 tones + neutral tone, polite greetings, and ordering tea or dim sum.",
        "domain": "Daily Life",
        "lessons": [
            {
                "id": "zh-a1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Polite Greetings & Ordering",
                "subtitle": "Simplified & Traditional Hanzi with tone-marked Pinyin",
                "xp_reward": 30,
                "grammar_note": "Use '请问 (qǐngwèn, may I ask)' and '我要 (wǒ yào, I'd like)' to sound polite. Remember 3rd-tone sandhi: '你好 (nǐ hǎo)' is pronounced 'ní hǎo'!",
                "items": [
                    {
                        "target": "你好，请问我要一杯热茶，谢谢。",
                        "variant_alt": "你好，請問我要一杯熱茶，謝謝。",
                        "phonetic": "nǐ hǎo (ní hǎo), qǐngwèn wǒ yào yì bēi rè chá, xièxie",
                        "english": "Hello, excuse me, I would like a cup of hot tea, thank you.",
                        "tokens": [
                            {"text": "你好", "phonetic": "nǐ hǎo → ní hǎo (T2+T3)", "meaning": "Hello", "pos": "greeting"},
                            {"text": "请问", "phonetic": "qǐngwèn (T3+T4)", "meaning": "Excuse me / May I ask", "pos": "verb"},
                            {"text": "一杯热茶", "phonetic": "yì bēi rè chá", "meaning": "a cup of hot tea", "pos": "noun phrase"},
                            {"text": "谢谢", "phonetic": "xièxie (T4+T0)", "meaning": "thank you", "pos": "expression"},
                        ],
                    },
                    {
                        "target": "很高兴认识你，我叫亚历克斯。",
                        "variant_alt": "很高興認識你，我叫亞歷克斯。",
                        "phonetic": "hěn gāoxìng rènshi nǐ, wǒ jiào Yàlìkèsī",
                        "english": "Very pleased to meet you, my name is Alex.",
                        "tokens": [
                            {"text": "很高兴", "phonetic": "hěn gāoxìng", "meaning": "very happy", "pos": "adjective"},
                            {"text": "认识你", "phonetic": "rènshi nǐ", "meaning": "to meet / know you", "pos": "verb phrase"},
                        ],
                    },
                ],
            },
            {
                "id": "zh-a1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "The Four Mandarin Tones + Sandhi",
                "subtitle": "Compare your F0 pitch curve directly against native tone contours",
                "xp_reward": 40,
                "focus_feature": "Mandarin Tone Contours (T1 High, T2 Rising, T3 Low-Dip, T4 Falling)",
                "items": [
                    {
                        "target": "妈 (mā) · 麻 (má) · 马 (mǎ) · 骂 (mà)",
                        "variant_alt": "媽 (mā) · 麻 (má) · 馬 (mǎ) · 罵 (mà)",
                        "phonetic": "mā (55) · má (35) · mǎ (214) · mà (51)",
                        "english": "mother · hemp · horse · scold",
                        "tip": "Tone 1 stays high & flat; Tone 2 rises smoothly like 'huh?'; Tone 3 dips low; Tone 4 drops sharply from top to bottom.",
                        "expected_contour": [0.85, 0.85, 0.45, 0.82, 0.35, 0.18, 0.45, 0.88, 0.2],
                    },
                    {
                        "target": "买东西 (mǎi dōngxi) / 卖东西 (mài dōngxi)",
                        "variant_alt": "買東西 (mǎi dōngxi) / 賣東西 (mài dōngxi)",
                        "phonetic": "mǎi (T3 low) vs. mài (T4 sharp fall)",
                        "english": "to buy things / to sell things",
                        "tip": "Drop low and stay calm for 'mǎi' (buy); launch high and slice downward for 'mài' (sell).",
                        "expected_contour": [0.3, 0.18, 0.82, 0.5, 0.88, 0.22, 0.82, 0.5],
                    },
                ],
            },
            {
                "id": "zh-a1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Ordering Dim Sum & Checking the Bill",
                "subtitle": "Speak clearly with accurate tones in a Shanghai tea house",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "欢迎光临！请问您想喝点什么茶？",
                        "prompt_variant_alt": "歡迎光臨！請問您想喝點什麼茶？",
                        "prompt_phonetic": "huānyíng guānglín! qǐngwèn nín xiǎng hē diǎn shénme chá?",
                        "prompt_english": "Welcome! May I ask what kind of tea you'd like to drink?",
                        "expected_target": "你好，我要一壶乌龙茶和一笼小笼包，谢谢。",
                        "expected_phonetic": "nǐ hǎo, wǒ yào yì hú wūlóngchá hé yì lóng xiǎolóngbāo, xièxie",
                        "expected_english": "Hello, I'd like a pot of oolong tea and a basket of soup dumplings, thank you.",
                    }
                ],
            },
            {
                "id": "zh-a1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Shanghai Tea House",
                "subtitle": "Order tea & dumplings and pay the bill in a live Mandarin dialogue",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Mei, friendly host at a traditional tea house in Shanghai",
                    "opening_target": "您好，欢迎光临！请问几位？今天想点什么茶和点心？",
                    "opening_phonetic": "nín hǎo, huānyíng guānglín! qǐngwèn jǐ wèi? jīntiān xiǎng diǎn shénme chá hé diǎnxīn?",
                    "opening_english": "Hello, welcome! How many people? What tea and dim sum would you like to order today?",
                    "objectives": [
                        "Greet Mei and state your party size",
                        "Order one tea and one dish with clear tones",
                        "Ask for the bill using 'mǎidān' (买单)",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 3: SVO STRUCTURE, MEASURE WORDS & NEGATION =====================
    {
        "id": "zh-a1-u2",
        "language_code": "zh",
        "cefr_level": "A1",
        "exam_badge": "HSK 1–2",
        "order": 3,
        "title": "Core Sentence Structure, Measure Words & Negation",
        "description": "Master Mandarin's rock-solid logic: SVO order, 是/有/在, 不 vs. 没 negation, measure words (个, 杯, 本), and 吗 questions.",
        "domain": "Core Grammar & Structure",
        "lessons": [
            {
                "id": "zh-a1-u2-l1",
                "stage_type": "vocab_builder",
                "title": "是 / 有 / 在, Measure Words & Questions",
                "subtitle": "Build crisp, accurate Mandarin sentences without verb conjugation",
                "xp_reward": 40,
                "grammar_note": "Good news: Chinese verbs NEVER conjugate for tense or person! Remember three golden rules: (1) Always place a Measure Word between a number and noun (一本书, 两杯茶), (2) Negate 有 with 没 (没有), and most other verbs with 不, (3) Add 吗 at the end to turn any statement into a yes/no question.",
                "items": [
                    {
                        "target": "我是工程师，我在上海工作。",
                        "variant_alt": "我是工程師，我在上海工作。",
                        "phonetic": "wǒ shì gōngchéngshī, wǒ zài Shànghǎi gōngzuò",
                        "english": "I am an engineer; I work in Shanghai.",
                        "tokens": [
                            {"text": "我是", "phonetic": "wǒ shì", "meaning": "I am (noun = noun)", "pos": "verb"},
                            {"text": "工程师", "phonetic": "gōngchéngshī", "meaning": "engineer", "pos": "noun"},
                            {"text": "在上海", "phonetic": "zài Shànghǎi", "meaning": "in Shanghai (place before verb)", "pos": "preposition"},
                            {"text": "工作", "phonetic": "gōngzuò", "meaning": "to work", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "我有两本中文书，但是我没有词典。",
                        "variant_alt": "我有兩本中文書，但是我沒有詞典。",
                        "phonetic": "wǒ yǒu liǎng běn Zhōngwén shū, dànshì wǒ méiyǒu cídiǎn",
                        "english": "I have two Chinese books, but I don't have a dictionary.",
                        "tokens": [
                            {"text": "两本", "phonetic": "liǎng běn", "meaning": "two + measure word for books", "pos": "measure"},
                            {"text": "中文书", "phonetic": "Zhōngwén shū", "meaning": "Chinese book", "pos": "noun"},
                            {"text": "没有", "phonetic": "méiyǒu", "meaning": "do not have (never 不有!)", "pos": "negation"},
                        ],
                    },
                    {
                        "target": "你喜欢喝咖啡吗？我不喝咖啡，我喜欢喝茶。",
                        "variant_alt": "你喜歡喝咖啡嗎？我不喝咖啡，我喜歡喝茶。",
                        "phonetic": "nǐ xǐhuan hē kāfēi ma? wǒ bù hē kāfēi, wǒ xǐhuan hē chá",
                        "english": "Do you like drinking coffee? I don't drink coffee, I like drinking tea.",
                        "tokens": [
                            {"text": "吗", "phonetic": "ma (neutral tone)", "meaning": "yes/no question particle", "pos": "particle"},
                            {"text": "不喝", "phonetic": "bù hē", "meaning": "do not drink", "pos": "negation"},
                            {"text": "喜欢", "phonetic": "xǐhuan", "meaning": "to like", "pos": "verb"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "How do you correctly say 'I do not have time' in Mandarin?",
                        "audio_text": "我没有时间",
                        "options": ["我不有时间", "我没有时间 (wǒ méiyǒu shíjiān)", "我不是时间", "我没是时间"],
                        "correct_index": 1,
                        "explanation": "The verb 有 (yǒu, to have) is ALWAYS negated with 没 (méi) → 没有 (méiyǒu).",
                    },
                    {
                        "question": "Which number word is used before a measure word for 'two books'?",
                        "audio_text": "两本书",
                        "options": ["二本书 (èr běn shū)", "两本书 (liǎng běn shū)", "二书", "两书"],
                        "correct_index": 1,
                        "explanation": "Use 两 (liǎng) instead of 二 (èr) right before measure words: 两本书, 两个人, 两杯茶.",
                    },
                    {
                        "question": "Where does the location '在上海 (in Shanghai)' go in 'I work in Shanghai'?",
                        "audio_text": "我在上海工作",
                        "options": ["After the verb (我工作在上海)", "Before the verb (我在上海工作)", "At the very end after 吗", "Before the subject"],
                        "correct_index": 1,
                        "explanation": "Mandarin follows Subject + Time + Place + Verb: 我在上海工作.",
                    },
                ],
            },
            {
                "id": "zh-a1-u2-l2",
                "stage_type": "phonetics_lab",
                "title": "Tone Sandhi on 不 (bù → bú)",
                "subtitle": "Master when 不 shifts from Tone 4 to rising Tone 2",
                "xp_reward": 35,
                "focus_feature": "不 (bù) Tone Sandhi Rule",
                "items": [
                    {
                        "target": "不是 (bú shì) · 不去 (bú qù) vs. 不喝 (bù hē) · 不忙 (bù máng)",
                        "variant_alt": "不是 (bú shì) · 不去 (bú qù) vs. 不喝 (bù hē) · 不忙 (bù máng)",
                        "phonetic": "bú shì (T2+T4) · bú qù (T2+T4) vs. bù hē (T4+T1) · bù máng (T4+T2)",
                        "english": "is not / not going vs. not drinking / not busy",
                        "tip": "Before another 4th tone, 不 rises to Tone 2 (bú shì)! Before Tones 1, 2, or 3 it stays Tone 4 (bù).",
                        "expected_contour": [0.45, 0.82, 0.85, 0.25, 0.85, 0.28, 0.84, 0.84],
                    }
                ],
            },
            {
                "id": "zh-a1-u2-l3",
                "stage_type": "guided_speaking",
                "title": "Introducing Your Work & Preferences",
                "subtitle": "Combine 是, 在, and 喜欢 in natural Mandarin word order",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "你在哪里工作？你喜欢喝茶还是咖啡？",
                        "prompt_phonetic": "nǐ zài nǎlǐ gōngzuò? nǐ xǐhuan hē chá háishì kāfēi?",
                        "prompt_english": "Where do you work? Do you prefer drinking tea or coffee?",
                        "expected_target": "我在北京工作，我喜欢喝绿茶，不喝咖啡。",
                        "expected_phonetic": "wǒ zài Běijīng gōngzuò, wǒ xǐhuan hē lǜchá, bù hē kāfēi",
                        "expected_english": "I work in Beijing; I like drinking green tea and don't drink coffee.",
                    }
                ],
            },
            {
                "id": "zh-a1-u2-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Meeting a New Colleague in Beijing",
                "subtitle": "Introduce your job, city, and preferences using 是/有/在 & measure words",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Li Ming, a friendly new coworker welcoming you on your first day",
                    "opening_target": "你好！欢迎加入我们团队。请问你现在住在哪里？平时喜欢喝茶还是咖啡？",
                    "opening_phonetic": "nǐ hǎo! huānyíng jiārù wǒmen tuánduì. qǐngwèn nǐ xiànzài zhù zài nǎlǐ? píngshí xǐhuan hē chá háishì kāfēi?",
                    "opening_english": "Hello! Welcome to our team. Where do you live right now, and do you usually like tea or coffee?",
                    "objectives": [
                        "Introduce your role or background using 是 (shì)",
                        "Use 在 (zài) + place before a verb",
                        "Use at least one measure word (个 / 杯 / 本) or 没有/不 negation",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 4: TIME, DAYS & DAILY ROUTINE =====================
    {
        "id": "zh-a1-u3",
        "language_code": "zh",
        "cefr_level": "A1",
        "exam_badge": "HSK 1–2",
        "order": 4,
        "title": "Time, Days of the Week & Daily Routine",
        "description": "Tell clock time (点/分/半), use Mandarin's logical calendar (星期一–日), and narrate your daily schedule.",
        "domain": "Time & Daily Life",
        "lessons": [
            {
                "id": "zh-a1-u3-l1",
                "stage_type": "vocab_builder",
                "title": "Clock Time, Weekdays & Daily Schedule",
                "subtitle": "3D Flashcards, Quiz & Games for Mandarin dates and routines",
                "xp_reward": 40,
                "grammar_note": "Mandarin dates go from BIG to SMALL: Year → Month (月) → Day (号) → Weekday (星期一=Mon ... 星期六=Sat, 星期天/日=Sun). Always place time right after the subject!",
                "items": [
                    {
                        "target": "我每天早上七点半起床，九点上班。",
                        "variant_alt": "我每天早上七點半起床，九點上班。",
                        "phonetic": "wǒ měitiān zǎoshang qī diǎn bàn qǐchuáng, jiǔ diǎn shàngbān",
                        "english": "Every morning I get up at 7:30 and start work at 9:00.",
                        "tokens": [
                            {"text": "每天早上", "phonetic": "měitiān zǎoshang", "meaning": "every morning", "pos": "time"},
                            {"text": "七点半", "phonetic": "qī diǎn bàn", "meaning": "7:30 (点=o'clock, 半=half)", "pos": "time"},
                            {"text": "起床", "phonetic": "qǐchuáng", "meaning": "get out of bed", "pos": "verb"},
                            {"text": "上班", "phonetic": "shàngbān", "meaning": "go to work", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "星期一到星期五我学习中文，星期天我和家人一起吃饭。",
                        "variant_alt": "星期一到星期五我學習中文，星期天我和家人一起吃飯。",
                        "phonetic": "xīngqīyī dào xīngqīwǔ wǒ xuéxí Zhōngwén, xīngqītiān wǒ hé jiārén yìqǐ chīfàn",
                        "english": "Monday to Friday I study Chinese; on Sunday I eat together with my family.",
                        "tokens": [
                            {"text": "星期一到星期五", "phonetic": "xīngqīyī dào xīngqīwǔ", "meaning": "Monday to Friday", "pos": "time"},
                            {"text": "星期天", "phonetic": "xīngqītiān", "meaning": "Sunday", "pos": "time"},
                            {"text": "和家人一起", "phonetic": "hé jiārén yìqǐ", "meaning": "together with family", "pos": "phrase"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "How do you say '2:30' in Mandarin?",
                        "audio_text": "两点半",
                        "options": ["二点半 (èr diǎn bàn)", "两点半 (liǎng diǎn bàn)", "半两点", "二点三"],
                        "correct_index": 1,
                        "explanation": "Clock hour 2:00 always uses 两 (liǎng): 两点 (2:00), 两点半 (2:30).",
                    },
                    {
                        "question": "What day of the week is '星期三 (xīngqīsān)'?",
                        "audio_text": "星期三",
                        "options": ["Monday", "Tuesday", "Wednesday", "Thursday"],
                        "correct_index": 2,
                        "explanation": "Mandarin weekdays simply count 1–6: 星期一 (Mon), 星期二 (Tue), 星期三 (Wed)!",
                    },
                ],
            },
            {
                "id": "zh-a1-u3-l2",
                "stage_type": "phonetics_lab",
                "title": "Weekdays & Time Expression Tones",
                "subtitle": "Keep 'xīngqī' high and level before each weekday number",
                "xp_reward": 35,
                "focus_feature": "High-Level T1 Anchor (xīngqī)",
                "items": [
                    {
                        "target": "星期一 · 星期三 · 星期五 · 星期天 · 两点半",
                        "variant_alt": "星期一 · 星期三 · 星期五 · 星期天 · 兩點半",
                        "phonetic": "xīngqīyī · xīngqīsān · xīngqīwǔ · xīngqītiān · liǎng diǎn bàn",
                        "english": "Monday, Wednesday, Friday, Sunday, 2:30",
                        "tip": "Hold 'xīngqī' cleanly at Tone 1 height, then let the final number carry its own distinct tone.",
                        "expected_contour": [0.85, 0.85, 0.85, 0.85, 0.85, 0.25, 0.85, 0.35, 0.85, 0.25],
                    }
                ],
            },
            {
                "id": "zh-a1-u3-l3",
                "stage_type": "guided_speaking",
                "title": "Describing Your Daily Routine",
                "subtitle": "Put Time right after the subject and speak smoothly",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "你每天几点起床？周末通常做什么？",
                        "prompt_phonetic": "nǐ měitiān jǐ diǎn qǐchuáng? zhōumò tōngcháng zuò shénme?",
                        "prompt_english": "What time do you get up every day? What do you usually do on weekends?",
                        "expected_target": "我每天七点半起床，星期六上午学习中文，下午休息。",
                        "expected_phonetic": "wǒ měitiān qī diǎn bàn qǐchuáng, xīngqīliù shàngwǔ xuéxí Zhōngwén, xiàwǔ xiūxi",
                        "expected_english": "Every day I wake up at 7:30; Saturday morning I study Chinese and rest in the afternoon.",
                    }
                ],
            },
            {
                "id": "zh-a1-u3-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Scheduling Lunch in Mandarin",
                "subtitle": "Pick a weekday and clock time to meet your friend",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Linlin, your friend inviting you to lunch this week",
                    "opening_target": "你好！这周星期四或者星期五，你几点有空？我们中午十二点半一起吃饭吧？",
                    "opening_phonetic": "nǐ hǎo! zhè zhōu xīngqīsì huòzhě xīngqīwǔ, nǐ jǐ diǎn yǒukòng? wǒmen zhōngwǔ shí'èr diǎn bàn yìqǐ chīfàn ba?",
                    "opening_english": "Hi! This Thursday or Friday, what time are you free? Shall we have lunch together at 12:30?",
                    "objectives": [
                        "Confirm a weekday using 星期…",
                        "State a clock time using 点 / 半",
                        "Mention one activity from your daily schedule",
                    ],
                },
            },
        ],
    },
    # ===================== A2 / HSK 3 =====================
    {
        "id": "zh-a2-u1",
        "language_code": "zh",
        "cefr_level": "A2",
        "exam_badge": "HSK 3",
        "order": 1,
        "title": "High-Speed Rail & City Navigation",
        "description": "Use resultative complements, 'bǎ' basics, and clear travel timelines.",
        "domain": "Travel & Mobility",
        "lessons": [
            {
                "id": "zh-a2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "High-Speed Rail & Directions",
                "subtitle": "Navigate stations, transfers, and mobile tickets",
                "xp_reward": 35,
                "grammar_note": "Place time and location BEFORE the verb in Mandarin: '我明天上午坐高铁去杭州'.",
                "items": [
                    {
                        "target": "请问去杭州的高铁在几号检票口上车？",
                        "variant_alt": "請問去杭州的高鐵在幾號檢票口上車？",
                        "phonetic": "qǐngwèn qù Hángzhōu de gāotiě zài jǐ hào jiǎnpiàokǒu shàngchē?",
                        "english": "Excuse me, which boarding gate does the high-speed train to Hangzhou leave from?",
                        "tokens": [
                            {"text": "高铁", "phonetic": "gāotiě (T1+T3)", "meaning": "high-speed rail", "pos": "noun"},
                            {"text": "检票口", "phonetic": "jiǎnpiàokǒu", "meaning": "ticket gate", "pos": "noun"},
                        ],
                    }
                ],
            },
            {
                "id": "zh-a2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Retroflex (zh/ch/sh) vs. Alveolar (z/c/s)",
                "subtitle": "Distinguish tongue-curled vs. flat consonants cleanly",
                "xp_reward": 35,
                "focus_feature": "Retroflex vs. Alveolar Sibilants",
                "items": [
                    {
                        "target": "四十 (sìshí) / 十四 (shísì)",
                        "variant_alt": "四十 (sìshí) / 十四 (shísì)",
                        "phonetic": "sì-shí (40: flat→curled) / shí-sì (14: curled→flat)",
                        "english": "forty / fourteen",
                        "tip": "Curl your tongue tip slightly back for 'sh'; keep it flat behind your front teeth for 's'.",
                        "expected_contour": [0.85, 0.25, 0.45, 0.82, 0.45, 0.82, 0.85, 0.25],
                    }
                ],
            },
            {
                "id": "zh-a2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Changing a Train Ticket",
                "subtitle": "Politely request an earlier departure at the station counter",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "您好，请问您要办理什么业务？",
                        "prompt_phonetic": "nín hǎo, qǐngwèn nín yào bànlǐ shénme yèwù?",
                        "prompt_english": "Hello, what service would you like to handle today?",
                        "expected_target": "你好，我想把下午三点的车票改签到两点，可以吗？",
                        "expected_phonetic": "nǐ hǎo, wǒ xiǎng bǎ xiàwǔ sān diǎn de chēpiào gǎiqiān dào liǎng diǎn, kěyǐ ma?",
                        "expected_english": "Hello, I'd like to reschedule my 3 PM train ticket to 2 PM, is that possible?",
                    }
                ],
            },
            {
                "id": "zh-a2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Hongqiao Rail Station Desk",
                "subtitle": "Reschedule a ticket and confirm seat class and gate number",
                "xp_reward": 65,
                "scenario": {
                    "persona": "Lin, helpful ticket clerk at Shanghai Hongqiao High-Speed Rail Station",
                    "opening_target": "您好！请出示您的护照，您想改签哪一趟高铁？",
                    "opening_phonetic": "nín hǎo! qǐng chūshì nín de hùzhào, nín xiǎng gǎiqiān nǎ yí tàng gāotiě?",
                    "opening_english": "Hello! Please show your passport. Which high-speed train would you like to reschedule?",
                    "objectives": [
                        "Request a change to an earlier Hangzhou train",
                        "Confirm second-class or first-class seat preference",
                        "Ask which gate (检票口) to board from",
                    ],
                },
            },
        ],
    },
    # ===================== B1 / HSK 4 =====================
    {
        "id": "zh-b1-u1",
        "language_code": "zh",
        "cefr_level": "B1",
        "exam_badge": "HSK 4",
        "order": 1,
        "title": "Team Discussions & Clear Reasoning",
        "description": "Link ideas with '虽然…但是…' and '不仅…而且…' in modern Chinese workplaces.",
        "domain": "Workplace & Communication",
        "lessons": [
            {
                "id": "zh-b1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Structured Opinions & Connectors",
                "subtitle": "Present balanced arguments in meetings",
                "xp_reward": 40,
                "grammar_note": "Pair correlative conjunctions cleanly: '虽然成本高一点，但是质量更稳定 (Although cost is slightly higher, quality is more stable)'.",
                "items": [
                    {
                        "target": "我觉得这个方案不仅效率高，而且更容易落地。",
                        "variant_alt": "我覺得這個方案不僅效率高，而且更容易落地。",
                        "phonetic": "wǒ juéde zhège fāng'àn bùjǐn xiàolǜ gāo, érqiě gèng róngyì luòdì",
                        "english": "I think this plan is not only highly efficient, but also easier to execute.",
                        "tokens": [
                            {"text": "方案", "phonetic": "fāng'àn (T1+T4)", "meaning": "plan / proposal", "pos": "noun"},
                            {"text": "落地", "phonetic": "luòdì (T4+T4)", "meaning": "to implement / land in practice", "pos": "verb"},
                        ],
                    }
                ],
            },
            {
                "id": "zh-b1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Tone Pair Fluidity in Business Terms",
                "subtitle": "Keep adjacent 4th tones and 2nd-3rd pairs crisp at conversational speed",
                "xp_reward": 40,
                "focus_feature": "Multi-Syllable Tone Coarticulation",
                "items": [
                    {
                        "target": "我们需要尽快确定项目的交付时间。",
                        "variant_alt": "我們需要儘快確定項目的交付時間。",
                        "phonetic": "wǒmen xūyào jǐnkuài quèdìng xiàngmù de jiāofù shíjiān",
                        "english": "We need to finalize the project's delivery timeline as soon as possible.",
                        "tip": "For double 4th tones like 'quèdìng' and 'xiàngmù', start the first slightly higher so both falls stay audible.",
                        "expected_contour": [0.35, 0.8, 0.35, 0.86, 0.35, 0.78, 0.25, 0.75, 0.5],
                    }
                ],
            },
            {
                "id": "zh-b1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Sharing a Project Trade-Off",
                "subtitle": "Weigh speed vs. stability aloud",
                "xp_reward": 45,
                "prompts": [
                    {
                        "prompt_target": "你对下周上线新版本有什么看法？",
                        "prompt_phonetic": "nǐ duì xiàzhōu shàngxiàn xīn bǎnběn yǒu shénme kànfǎ?",
                        "prompt_english": "What is your view on launching the new version next week?",
                        "expected_target": "虽然时间有点紧张，但是如果先完成核心测试，我们就能按时上线。",
                        "expected_phonetic": "suīrán shíjiān yǒudiǎn jǐnzhāng, dànshì rúguǒ xiān wánchéng héxīn cèshì, wǒmen jiù néng ànshí shàngxiàn",
                        "expected_english": "Although time is a bit tight, if we finish core testing first we can launch on schedule.",
                    }
                ],
            },
            {
                "id": "zh-b1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Shenzhen Tech Standup",
                "subtitle": "Discuss launch readiness and align on priorities in Mandarin",
                "xp_reward": 75,
                "scenario": {
                    "persona": "Chen Wei, Product Lead at a Shenzhen software team",
                    "opening_target": "大家好，客户希望我们提前一周上线，大家觉得现在最大的风险是什么？",
                    "opening_phonetic": "dàjiā hǎo, kèhù xīwàng wǒmen tíqián yì zhōu shàngxiàn, dàjiā juéde xiànzài zuì dà de fēngxiǎn shì shénme?",
                    "opening_english": "Hi everyone, the client hopes we can launch one week early—what do you think is the biggest risk right now?",
                    "objectives": [
                        "Identify one concrete risk clearly",
                        "Use '虽然…但是…' or '不仅…而且…'",
                        "Propose a practical mitigation step",
                    ],
                },
            },
        ],
    },
    # ===================== B2 / HSK 5 =====================
    {
        "id": "zh-b2-u1",
        "language_code": "zh",
        "cefr_level": "B2",
        "exam_badge": "HSK 5",
        "order": 1,
        "title": "Market Strategy & Chengyu Idioms",
        "description": "Elevate persuasion with four-character Chengyu idioms and formal discourse connectors.",
        "domain": "Business & Strategy",
        "lessons": [
            {
                "id": "zh-b2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Strategic Framing & Chengyu",
                "subtitle": "Sound articulate with idioms like '循序渐进' and '事半功倍'",
                "xp_reward": 45,
                "grammar_note": "'事半功倍 (shì bàn gōng bèi)' means 'half the effort, twice the result'—ideal for pitching smarter workflows.",
                "items": [
                    {
                        "target": "如果我们先优化核心流程，后续扩张就能达到事半功倍的效果。",
                        "variant_alt": "如果我們先優化核心流程，後續擴張就能達到事半功倍的效果。",
                        "phonetic": "rúguǒ wǒmen xiān yōuhuà héxīn liúchéng, hòuxù kuòzhāng jiù néng dádào shìbàn-gōngbèi de xiàoguǒ",
                        "english": "If we optimize core workflows first, subsequent expansion will achieve twice the result with half the effort.",
                        "tokens": [
                            {"text": "优化核心流程", "phonetic": "yōuhuà héxīn liúchéng", "meaning": "optimize core workflows", "pos": "verb phrase"},
                            {"text": "事半功倍", "phonetic": "shìbàn-gōngbèi", "meaning": "half the effort, twice the result", "pos": "chengyu"},
                        ],
                    }
                ],
            },
            {
                "id": "zh-b2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Chengyu Rhythm & Tone Clarity",
                "subtitle": "Deliver 2+2 rhythmic idioms with crisp tone contrast",
                "xp_reward": 45,
                "focus_feature": "Chengyu 2+2 Prosodic Balance",
                "items": [
                    {
                        "target": "循序渐进 · 精益求精",
                        "variant_alt": "循序漸進 · 精益求精",
                        "phonetic": "xúnxù-jiànjìn (step by step) · jīngyì-qiújīng (strive for perfection)",
                        "english": "progress step by step · constantly refine toward perfection",
                        "tip": "Give each 4-character idiom a balanced 2+2 cadence without rushing the middle syllables.",
                        "expected_contour": [0.45, 0.82, 0.8, 0.3, 0.82, 0.85, 0.45, 0.85],
                    }
                ],
            },
            {
                "id": "zh-b2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Pitching a Regional Expansion Strategy",
                "subtitle": "Justify a phased launch with crisp B2 connectors",
                "xp_reward": 50,
                "prompts": [
                    {
                        "prompt_target": "你认为我们应该立刻进入三个新市场，还是先深耕一个？",
                        "prompt_phonetic": "nǐ rènwéi wǒmen yīnggāi lìkè jìnrù sān gè xīn shìchǎng, háishì xiān shēngēng yí gè?",
                        "prompt_english": "Do you think we should enter three new markets immediately, or focus deeply on one first?",
                        "expected_target": "我认为应该循序渐进，先在一个市场打好基础，再稳步推广。",
                        "expected_phonetic": "wǒ rènwéi yīnggāi xúnxù-jiànjìn, xiān zài yí gè shìchǎng dǎ hǎo jīchǔ, zài wěnbù tuīguǎng",
                        "expected_english": "I think we should proceed step by step: build a solid foundation in one market first, then scale steadily.",
                    }
                ],
            },
            {
                "id": "zh-b2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Strategy Review Meeting",
                "subtitle": "Pitch a phased go-to-market plan and answer sharp questions",
                "xp_reward": 85,
                "scenario": {
                    "persona": "Director Zhou, Head of Growth evaluating your regional launch pitch",
                    "opening_target": "欢迎参加战略评审会。竞争对手已经在加速布局，我们为什么还要采取分阶段策略？",
                    "opening_phonetic": "huānyíng cānjiā zhànlüè píngshěnhuì. jìngzhēng duìshǒu yǐjīng zài jiāsù bùjú, wǒmen wèishénme hái yào cǎiqǔ fēn jiēduàn cèlüè?",
                    "opening_english": "Welcome to the strategy review. Competitors are already accelerating—why should we still take a phased approach?",
                    "objectives": [
                        "Defend phased execution with concrete rationale",
                        "Use at least one Chengyu naturally",
                        "Summarize measurable Q1 success metrics",
                    ],
                },
            },
        ],
    },
    # ===================== C1 / HSK 6 PROFESSIONAL =====================
    {
        "id": "zh-c1-u1",
        "language_code": "zh",
        "cefr_level": "C1",
        "exam_badge": "HSK 6",
        "order": 1,
        "title": "Executive Contract & Supply-Chain Negotiation",
        "description": "Command formal Chinese business diplomacy, win-win framing (互利共赢), and precise terms.",
        "domain": "Executive Business",
        "lessons": [
            {
                "id": "zh-c1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Commercial Diplomacy & Clauses",
                "subtitle": "Formal written-spoken register for executive deal-making",
                "xp_reward": 55,
                "grammar_note": "Executive Mandarin balances firmness with relationship-preserving warmth: '本着互利共赢的原则 (In the spirit of mutual benefit)'.",
                "items": [
                    {
                        "target": "本着互利共赢的原则，我们可以在采购量达标的前提下提供阶梯式折扣。",
                        "variant_alt": "本著互利共贏的原則，我們可以在採購量達標的前提下提供階梯式折扣。",
                        "phonetic": "běnzhe hùlì-gòngyíng de yuánzé, wǒmen kěyǐ zài cǎigòuliàng dábiāo de qiántí xià tígōng jiētīshì zhékòu",
                        "english": "In the spirit of mutual benefit, we can offer tiered discounts on the condition that procurement volume meets target.",
                        "tokens": [
                            {"text": "本着…的原则", "phonetic": "běnzhe… de yuánzé", "meaning": "in the spirit / principle of", "pos": "formal frame"},
                            {"text": "阶梯式折扣", "phonetic": "jiētīshì zhékòu", "meaning": "tiered volume discount", "pos": "noun phrase"},
                        ],
                    }
                ],
            },
            {
                "id": "zh-c1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Executive Pacing & Formal Tone Integrity",
                "subtitle": "Maintain tonal precision across dense 4-syllable commercial clauses",
                "xp_reward": 55,
                "focus_feature": "Formal Clause Tone Stability",
                "items": [
                    {
                        "target": "鉴于当前供应链的波动，双方有必要明确不可抗力条款。",
                        "variant_alt": "鑑於當前供應鏈的波動，雙方有必要明確不可抗力條款。",
                        "phonetic": "jiànyú dāngqián gōngyìngliàn de bōdòng, shuāngfāng yǒu bìyào míngquè bùkěkànglì tiáokuǎn",
                        "english": "Given current supply-chain volatility, both parties need to clarify the force majeure clause.",
                        "tip": "Anchor 'jiànyú' (T4+T2) crisply and keep 'bùkěkànglì' unhurried so every tone remains distinct.",
                        "expected_contour": [0.85, 0.45, 0.8, 0.55, 0.72, 0.35, 0.8, 0.3],
                    }
                ],
            },
            {
                "id": "zh-c1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Negotiating Payment & Delivery Terms",
                "subtitle": "Offer a structured counter-proposal diplomatically",
                "xp_reward": 60,
                "prompts": [
                    {
                        "prompt_target": "贵司提出的预付款比例偏高，我们希望能调整为货到付款。",
                        "prompt_phonetic": "guìsī tíchū de yùfùkuǎn bǐlì piāngāo, wǒmen xīwàng néng tiáozhěng wéi huòdào-fùkuǎn",
                        "prompt_english": "The upfront payment ratio your company proposed is on the high side; we hope to adjust it to payment upon delivery.",
                        "expected_target": "理解贵方的资金安排，我们可以将预付款降至百分之三十，其余部分按验收节点分期支付。",
                        "expected_phonetic": "lǐjiě guìfāng de zījīn ānpái, wǒmen kěyǐ jiāng yùfùkuǎn jiàngzhì bǎifēnzhī sānshí, qíyú bùfen àn yànshōu jiédiǎn fēnqī zhīfù",
                        "expected_english": "We understand your cash-flow considerations; we can reduce the deposit to 30%, with the remainder paid in installments upon acceptance milestones.",
                    }
                ],
            },
            {
                "id": "zh-c1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Shanghai Joint-Venture Negotiation",
                "subtitle": "Finalize volume discounts, delivery SLAs, and milestone payments live",
                "xp_reward": 100,
                "scenario": {
                    "persona": "VP Shen, Senior Procurement Director at a Shanghai industrial group",
                    "opening_target": "感谢贵团队远道而来。关于这份年度框架协议，价格和交付周期上我们还需要进一步磋商。",
                    "opening_phonetic": "gǎnxiè guì tuánduì yuǎndào-érlái. guānyú zhè fèn niándù kuàngjià xiéyì, jiàgé hé jiāofù zhōuqī shàng wǒmen hái xūyào jìnyíbù cuōshāng.",
                    "opening_english": "Thank you to your team for coming from afar. Regarding this annual framework agreement, we need further negotiation on pricing and lead times.",
                    "objectives": [
                        "Use formal corporate address ('贵方' / '贵司')",
                        "Propose a tiered discount tied to annual volume",
                        "Confirm milestone acceptance and signing timeline",
                    ],
                },
            },
        ],
    },
    # ===================== C2 / HSK 7-9 MASTERY =====================
    {
        "id": "zh-c2-u1",
        "language_code": "zh",
        "cefr_level": "C2",
        "exam_badge": "HSK 7–9",
        "order": 1,
        "title": "Global Summit Keynote & Diplomatic Rhetoric",
        "description": "Deliver high-register Mandarin speeches, handle tough Q&A, and command classical allusions.",
        "domain": "Leadership & Rhetoric",
        "lessons": [
            {
                "id": "zh-c2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Summit Rhetoric & Parallelism",
                "subtitle": "Craft balanced, memorable C2 Mandarin prose",
                "xp_reward": 60,
                "grammar_note": "C2 Mandarin rhetoric thrives on parallel four-character structures and classical conciseness ('行稳致远' — advance steadily to go far).",
                "items": [
                    {
                        "target": "唯有秉持开放协作的精神，统筹安全与创新，方能在全球变局中行稳致远。",
                        "variant_alt": "唯有秉持開放協作的精神，統籌安全與創新，方能在全球變局中行穩致遠。",
                        "phonetic": "wéiyǒu bǐngchí kāifàng xiézuò de jīngshén, tǒngchóu ānquán yǔ chuàngxīn, fāngnéng zài quánqiú biànjú zhōng xíngwěn-zhìyuǎn",
                        "english": "Only by upholding a spirit of open collaboration and balancing security with innovation can we advance steadily and go far amid global shifts.",
                        "tokens": [
                            {"text": "唯有…方能…", "phonetic": "wéiyǒu… fāngnéng…", "meaning": "Only by… can one… (literary/formal)", "pos": "rhetorical frame"},
                            {"text": "行稳致远", "phonetic": "xíngwěn-zhìyuǎn", "meaning": "go steady to go far", "pos": "idiom"},
                        ],
                    }
                ],
            },
            {
                "id": "zh-c2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Keynote Projection & Cadence",
                "subtitle": "Command broadcast-grade Mandarin articulation and pausing",
                "xp_reward": 60,
                "focus_feature": "Broadcast Mandarin Prosody",
                "items": [
                    {
                        "target": "技术的价值不仅在于提升效率，更在于赋能每一个普通人。",
                        "variant_alt": "技術的價值不僅在於提升效率，更在於賦能每一個普通人。",
                        "phonetic": "jìshù de jiàzhí bùjǐn zàiyú tíshēng xiàolǜ, gèng zàiyú fùnéng měi yí gè pǔtōngrén",
                        "english": "The value of technology lies not only in raising efficiency, but even more in empowering every ordinary person.",
                        "tip": "Lift vocal energy slightly on 'gèng zàiyú' to create crisp rhetorical contrast.",
                        "expected_contour": [0.75, 0.55, 0.72, 0.45, 0.85, 0.52, 0.3],
                    }
                ],
            },
            {
                "id": "zh-c2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Answering a Macro-Economic Panel Question",
                "subtitle": "Synthesize complex policy and market trade-offs fluently",
                "xp_reward": 65,
                "prompts": [
                    {
                        "prompt_target": "面对日益严格的跨境数据合规要求，跨国企业应如何保持竞争力？",
                        "prompt_phonetic": "miànduì rìyì yángé de kuàjìng shùjù héguī yāoqiú, kuàguó qǐyè yīng rúhé bǎochí jìngzhēnglì?",
                        "prompt_english": "Facing increasingly strict cross-border data compliance requirements, how should multinationals stay competitive?",
                        "expected_target": "合规并非创新的桎梏，而是建立长期信任的基石；通过本地化架构与透明治理，企业反而能赢得更高壁垒的竞争优势。",
                        "expected_phonetic": "héguī bìngfēi chuàngxīn de zhìgù, érshì jiànlì chángqī xìnrèn de jīshí; tōngguò běndìhuà jiàgòu yǔ tòumíng zhìlǐ, qǐyè fǎn'ér néng yíngdé gèng gāo bìlěi de jìngzhēng yōushì",
                        "expected_english": "Compliance is not a shackle on innovation, but the cornerstone of lasting trust; through localized architecture and transparent governance, firms can actually earn a stronger competitive moat.",
                    }
                ],
            },
            {
                "id": "zh-c2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Asia-Pacific Economic Forum",
                "subtitle": "Deliver closing remarks and field unscripted C2 Mandarin Q&A",
                "xp_reward": 120,
                "scenario": {
                    "persona": "Dr. Zhang, chief economic commentator moderating an international forum in Beijing",
                    "opening_target": "各位嘉宾晚上好。在当前全球产业链深度重构的背景下，您认为未来五年决定行业格局的核心变量是什么？",
                    "opening_phonetic": "gèwèi jiābīn wǎnshàng hǎo. zài dāngqián quánqiú chǎnyèliàn shēndù chónggòu de bèijǐng xià, nín rènwéi wèilái wǔ nián juédìng hángyè géjú de héxīn biànliàng shì shénme?",
                    "opening_english": "Good evening honored guests. Amid the deep restructuring of global supply chains, what do you believe will be the core variable shaping the industry over the next five years?",
                    "objectives": [
                        "Open with poised C2 diplomatic framing",
                        "Use parallel formal syntax or a classical idiom naturally",
                        "Synthesize a clear, forward-looking thesis",
                    ],
                },
            },
        ],
    },
]
