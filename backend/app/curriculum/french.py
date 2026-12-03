"""Curated French (Metropolitan France & Canadian Québécois) curriculum from A1 Beginner to C2 Mastery."""
from __future__ import annotations

FRENCH_UNITS = [
    # ===================== A1 UNIT 0: ALPHABET, NASAL VOWELS & NUMBERS =====================
    {
        "id": "fr-a1-u0",
        "language_code": "fr",
        "cefr_level": "A1",
        "exam_badge": "DELF A1",
        "order": 1,
        "title": "French Alphabet, Accents, Nasal Vowels & Numbers 0–100",
        "description": "Master French accents (é, è, ê, ç), nasal vowels (an, on, in), silent final letters, and numbers 0–100 including 70–99.",
        "domain": "Foundations: Letters & Numbers",
        "lessons": [
            {
                "id": "fr-a1-u0-l1",
                "stage_type": "vocab_builder",
                "title": "Accents, Nasal Vowels & Numbers 0–100",
                "subtitle": "Three.js 3D Cards, Games & Quiz for French sounds and numbers",
                "xp_reward": 35,
                "grammar_note": "French final consonants (s, t, d, p, x, z) are usually SILENT ('Paris' = pa-REE), unless linked via liaison ('les amis' = lay-za-MEE). Watch 70–99: 70 = soixante-dix (60+10), 80 = quatre-vingts (4×20), 90 = quatre-vingt-dix (4×20+10)!",
                "items": [
                    {
                        "target": "é (café) · è (très) · ç (français) · u (tu) vs. ou (tout)",
                        "phonetic": "ka-FÉ · trè · fran-SÈ · tü (rounded) vs. too",
                        "english": "Core French accents & the crisp 'u' vs. 'ou' vowel contrast",
                        "tokens": [
                            {"text": "é (café)", "phonetic": "/e/ closed 'ay'", "meaning": "accent aigu (coffee)", "pos": "accent"},
                            {"text": "è (très)", "phonetic": "/ɛ/ open 'eh'", "meaning": "accent grave (very)", "pos": "accent"},
                            {"text": "ç (français)", "phonetic": "soft 's'", "meaning": "cédille softens 'c' before a/o/u", "pos": "accent"},
                            {"text": "u (tu)", "phonetic": "say 'ee' with 'oo' lips", "meaning": "French rounded 'u'", "pos": "vowel"},
                        ],
                    },
                    {
                        "target": "bon (on) · croissant (an) · vin (in) · un (un)",
                        "phonetic": "bõ · krwa-SÃ · vẽ · œ̃ (four French nasal vowels)",
                        "english": "The four signature French nasal vowels (good, croissant, wine, one)",
                        "tokens": [
                            {"text": "bon", "phonetic": "bõ (nasal 'o')", "meaning": "good (never pronounce the 'n')", "pos": "nasal"},
                            {"text": "croissant", "phonetic": "krwa-SÃ", "meaning": "croissant (silent final 't')", "pos": "nasal"},
                            {"text": "vin", "phonetic": "vẽ", "meaning": "wine", "pos": "nasal"},
                        ],
                    },
                    {
                        "target": "zéro, un, deux, trois, quatre, cinq, six, sept, huit, neuf, dix",
                        "phonetic": "zé-RO, œ̃, dø, trwa, katr, sẽk, sees, set, üeet, nœf, dees",
                        "english": "French numbers 0 through 10",
                        "tokens": [
                            {"text": "trois (3)", "phonetic": "trwa (silent 's')", "meaning": "three", "pos": "number"},
                            {"text": "cinq (5)", "phonetic": "sẽk", "meaning": "five", "pos": "number"},
                            {"text": "sept (7)", "phonetic": "set (silent 'p')", "meaning": "seven", "pos": "number"},
                            {"text": "dix (10)", "phonetic": "dees", "meaning": "ten", "pos": "number"},
                        ],
                    },
                    {
                        "target": "vingt (20), cinquante (50), soixante-dix (70), quatre-vingts (80), cent (100)",
                        "variant_alt": "vingt (20), cinquante (50), soixante-dix (70), quatre-vingts (80), cent (100) — vingt piastres",
                        "phonetic": "vẽ, sẽ-KÃT, swa-sãt-DEES, ka-trə-VẼ, sã",
                        "english": "Key benchmark numbers: 20, 50, 70, 80, and 100",
                        "tokens": [
                            {"text": "vingt", "phonetic": "vẽ (silent 'gt')", "meaning": "20", "pos": "number"},
                            {"text": "soixante-dix", "phonetic": "swa-sãt-DEES", "meaning": "70 (60 + 10)", "pos": "number"},
                            {"text": "quatre-vingts", "phonetic": "ka-trə-VẼ", "meaning": "80 (4 × 20)", "pos": "number"},
                            {"text": "cent", "phonetic": "sã (silent 't')", "meaning": "100", "pos": "number"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "How is the French number 80 ('quatre-vingts') constructed?",
                        "audio_text": "quatre-vingts",
                        "options": [
                            "Eight tens",
                            "Four twenties (4 × 20)",
                            "Sixty plus twenty",
                            "Hundred minus twenty",
                        ],
                        "correct_index": 1,
                        "explanation": "In standard French, 80 is literally 'quatre-vingts' (four twenties), and 90 is 'quatre-vingt-dix'!",
                    },
                    {
                        "question": "What does the cédille accent in 'français' (ç) do?",
                        "audio_text": "français, garçon",
                        "options": [
                            "Makes the 'c' silent",
                            "Softens 'c' to an 's' sound before a, o, or u",
                            "Turns 'c' into 'ch'",
                            "Indicates past tense",
                        ],
                        "correct_index": 1,
                        "explanation": "Without ç, 'ca' would sound like 'ka'. The cédille ensures a crisp 's' sound.",
                    },
                    {
                        "question": "Which consonant is silent in the French number 'sept' (7)?",
                        "audio_text": "sept, vingt, cent",
                        "options": ["The 's'", "The 'p' (pronounced 'set')", "The 't'", "All of them"],
                        "correct_index": 1,
                        "explanation": "In 'sept', the 'p' is silent and the final 't' is pronounced cleanly: 'set'.",
                    },
                ],
            },
            {
                "id": "fr-a1-u0-l2",
                "stage_type": "phonetics_lab",
                "title": "Nasal Vowels, Uvular R & Liaison Lab",
                "subtitle": "Practice French nasal vowels and smooth liaison between words",
                "xp_reward": 35,
                "focus_feature": "French Nasal Vowels & Rhythmic Group Stress",
                "items": [
                    {
                        "target": "un bon croissant · deux amis · trois euros",
                        "phonetic": "œ̃ bõ krwa-SÃ · dø-za-MI · trwa-zø-RO",
                        "english": "a good croissant · two friends · three euros",
                        "tip": "Link the silent 'x' and 's' as a soft 'z' before vowels ('deux_amis', 'trois_euros') and gently lift pitch on the final syllable of each phrase.",
                        "expected_contour": [0.45, 0.55, 0.72, 0.48, 0.62, 0.78, 0.5, 0.6, 0.75],
                    },
                    {
                        "target": "tu / tout · rue / roue · vingt / cent",
                        "phonetic": "tü / too · rü / roo · vẽ / sã",
                        "english": "you / all · street / wheel · 20 / 100",
                        "tip": "For French 'u', shape your lips tightly as if whistling 'oo' while your tongue says 'ee'.",
                        "expected_contour": [0.7, 0.4, 0.72, 0.4, 0.68, 0.42],
                    },
                ],
            },
            {
                "id": "fr-a1-u0-l3",
                "stage_type": "guided_speaking",
                "title": "Spelling Names & Stating Prices in French",
                "subtitle": "Speak room numbers, phone pairs, and prices aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Quel est votre numéro de chambre et combien coûte le croissant ?",
                        "prompt_phonetic": "kel è vo-trə nü-mé-RO də SHÃ-brə é kõ-BYẼ koot lə krwa-SÃ ?",
                        "prompt_english": "What is your room number and how much does the croissant cost?",
                        "expected_target": "Ma chambre est la numéro vingt-cinq et le croissant coûte deux euros cinquante.",
                        "expected_phonetic": "ma SHÃ-brə è la nü-mé-RO vẽt-SẼK é lə krwa-SÃ koot dø-zø-RO sẽ-KÃT",
                        "expected_english": "My room is number 25 and the croissant costs 2 euros 50.",
                    }
                ],
            },
            {
                "id": "fr-a1-u0-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Parisian Hotel Check-In & Digits",
                "subtitle": "Spell your name and confirm your room & phone digits in French",
                "xp_reward": 55,
                "scenario": {
                    "persona": "Camille, a polite receptionist at a boutique hotel in Paris (or Montreal in fr-CA mode)",
                    "opening_target": "Bonjour ! Bienvenue à l'hôtel Lumière. Pouvez-vous épeler votre nom et me donner votre numéro de téléphone ?",
                    "opening_phonetic": "bõ-ZHOOR ! byẽ-və-NÜ a lo-TEL lü-MYÈR.",
                    "opening_english": "Hello! Welcome to Hotel Lumière. Could you spell your name and give me your phone number?",
                    "objectives": [
                        "Greet Camille with 'Bonjour'",
                        "Spell your name or state a room number cleanly",
                        "Speak phone digits in French pairs (e.g., zéro six, vingt-quatre...)",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 1: GREETINGS & BOULANGERIE =====================
    {
        "id": "fr-a1-u1",
        "language_code": "fr",
        "cefr_level": "A1",
        "exam_badge": "DELF A1",
        "order": 2,
        "title": "French Politeness, Tu vs. Vous & Café Ordering",
        "description": "Always open with Bonjour, master polite 'Je voudrais', and order like a local at a French boulangerie.",
        "domain": "Daily Life",
        "lessons": [
            {
                "id": "fr-a1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Bonjour Etiquette & Polite Ordering",
                "subtitle": "Essential café, bakery, and polite introduction phrases",
                "xp_reward": 35,
                "grammar_note": "In France, ALWAYS say 'Bonjour' before asking any question—skipping it feels abrupt! Use 'vous' with strangers/staff and 'Je voudrais...' (I would like) instead of blunt 'Je veux'.",
                "items": [
                    {
                        "target": "Bonjour Madame, je voudrais un café crème et un croissant, s'il vous plaît.",
                        "variant_alt": "Bonjour Madame, je vais prendre un café allongé et un croissant, s'il vous plaît.",
                        "phonetic": "bõ-ZHOOR ma-DAM, zhə voo-DRÈ œ̃ ka-FÉ krèm é œ̃ krwa-SÃ, seel voo PLÈ",
                        "english": "Hello Ma'am, I would like a coffee with cream and a croissant, please.",
                        "tokens": [
                            {"text": "Bonjour", "phonetic": "bõ-ZHOOR", "meaning": "Hello / Good day (essential opener)", "pos": "greeting"},
                            {"text": "je voudrais", "phonetic": "zhə voo-DRÈ", "meaning": "I would like (polite conditional)", "pos": "verb"},
                            {"text": "s'il vous plaît", "phonetic": "seel voo PLÈ", "meaning": "please (formal)", "pos": "expression"},
                        ],
                    },
                    {
                        "target": "Enchanté, je m'appelle Alex. Comment allez-vous ?",
                        "variant_alt": "Enchanté, moi c'est Alex. Comment ça va aujourd'hui ?",
                        "phonetic": "ã-shã-TÉ, zhə ma-PEL a-LEKS. ko-mã-ta-lé-VOO ?",
                        "english": "Delighted to meet you, my name is Alex. How are you (formal)?",
                        "tokens": [
                            {"text": "Enchanté", "phonetic": "ã-shã-TÉ", "meaning": "Pleased to meet you", "pos": "expression"},
                            {"text": "je m'appelle", "phonetic": "zhə ma-PEL", "meaning": "my name is", "pos": "verb"},
                            {"text": "Comment allez-vous ?", "phonetic": "ko-mã-ta-lé-VOO", "meaning": "How are you? (formal vous)", "pos": "question"},
                        ],
                    },
                    {
                        "target": "L'addition, s'il vous plaît. Merci beaucoup et bonne journée !",
                        "phonetic": "la-dee-SYÕ, seel voo PLÈ. mèr-SEE bo-KOO é bon zhoor-NÉ !",
                        "english": "The bill, please. Thank you very much and have a great day!",
                        "tokens": [
                            {"text": "L'addition", "phonetic": "la-dee-SYÕ", "meaning": "the check / bill", "pos": "noun"},
                            {"text": "Merci beaucoup", "phonetic": "mèr-SEE bo-KOO", "meaning": "thank you very much", "pos": "expression"},
                            {"text": "bonne journée", "phonetic": "bon zhoor-NÉ", "meaning": "have a nice day", "pos": "farewell"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "Which phrase is the most polite way to order at a French café?",
                        "audio_text": "Bonjour, je voudrais un café s'il vous plaît",
                        "options": [
                            "Donne-moi un café",
                            "Bonjour, je voudrais un café, s'il vous plaît",
                            "Je veux café maintenant",
                            "Café merci",
                        ],
                        "correct_index": 1,
                        "explanation": "Always pair 'Bonjour' + 'Je voudrais...' + 's'il vous plaît' for warm, impeccable French etiquette.",
                    },
                    {
                        "question": "How do you ask for the check at a restaurant in France?",
                        "audio_text": "L'addition, s'il vous plaît",
                        "options": ["Le menu", "L'addition, s'il vous plaît", "L'entrée", "La baguette"],
                        "correct_index": 1,
                        "explanation": "'L'addition' is the bill/check in French restaurants and cafés.",
                    },
                ],
            },
            {
                "id": "fr-a1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "French Rhythmic Group Intonation",
                "subtitle": "Keep syllables even and lift gently at the end of each phrase",
                "xp_reward": 35,
                "focus_feature": "French Phrase-Final Tonic Lift",
                "items": [
                    {
                        "target": "Bonjour ! Je voudrais un café, s'il vous plaît.",
                        "phonetic": "bõ-ZHOOR ! zhə voo-DRÈ œ̃ ka-FÉ, seel voo PLÈ",
                        "english": "Hello! I would like a coffee, please.",
                        "tip": "Unlike English word stress, French flows evenly across syllables and emphasizes the LAST syllable of each phrase group.",
                        "expected_contour": [0.45, 0.76, 0.48, 0.52, 0.55, 0.72, 0.5, 0.52, 0.38],
                    }
                ],
            },
            {
                "id": "fr-a1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Ordering at a Boulangerie",
                "subtitle": "Respond aloud to a Parisian baker's greeting",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Bonjour ! Qu'est-ce que je vous sers aujourd'hui ?",
                        "prompt_phonetic": "bõ-ZHOOR ! kes-kə zhə voo sèr o-zhoor-DWEE ?",
                        "prompt_english": "Hello! What can I get you today?",
                        "expected_target": "Bonjour, je voudrais une baguette tradition et deux croissants, s'il vous plaît.",
                        "expected_phonetic": "bõ-ZHOOR, zhə voo-DRÈ ün ba-GET tra-dee-SYÕ é dø krwa-SÃ, seel voo PLÈ",
                        "expected_english": "Hello, I would like a traditional baguette and two croissants, please.",
                    }
                ],
            },
            {
                "id": "fr-a1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Morning Café in Le Marais",
                "subtitle": "Greet Luc the barista, order drinks & pastries, and pay politely",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Luc, a welcoming café server in Le Marais, Paris",
                    "opening_target": "Bonjour ! Installez-vous. Qu'est-ce qui vous ferait plaisir ce matin ?",
                    "opening_phonetic": "bõ-ZHOOR ! ẽ-sta-lé-VOO. kes-kee voo fə-RÈ plè-ZEER sə ma-TẼ ?",
                    "opening_english": "Hello! Have a seat. What would you enjoy this morning?",
                    "objectives": [
                        "Greet Luc with 'Bonjour'",
                        "Order a drink and pastry using 'Je voudrais... s'il vous plaît'",
                        "Ask for 'l'addition' and wish Luc 'bonne journée'",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 2: ÊTRE, AVOIR, ARTICLES & NEGATION =====================
    {
        "id": "fr-a1-u2",
        "language_code": "fr",
        "cefr_level": "A1",
        "exam_badge": "DELF A1",
        "order": 3,
        "title": "Core Structure: Être, Avoir, Gender & Ne…Pas Negation",
        "description": "Master French's two powerhouse verbs (être & avoir), masculine/feminine articles, and crisp ne…pas negation.",
        "domain": "Core Grammar & Structure",
        "lessons": [
            {
                "id": "fr-a1-u2-l1",
                "stage_type": "vocab_builder",
                "title": "Être, Avoir, Articles & Asking Questions",
                "subtitle": "Build complete French statements, negatives, and questions",
                "xp_reward": 40,
                "grammar_note": "Wrap verbs in 'ne ... pas' to negate ('Je ne suis pas fatigué'). Like Spanish, French uses AVOIR (to have) for age and hunger: 'J'ai trente ans' (I am 30), 'J'ai faim' (I am hungry).",
                "items": [
                    {
                        "target": "Je suis ingénieur, j'ai vingt-huit ans et j'habite à Lyon.",
                        "phonetic": "zhə swee ẽ-zhé-NYŒR, zhé vẽt-üee TÃ é zha-BEET a LYÕ",
                        "english": "I am an engineer, I am 28 years old, and I live in Lyon.",
                        "tokens": [
                            {"text": "Je suis", "phonetic": "zhə swee", "meaning": "I am (être)", "pos": "verb"},
                            {"text": "j'ai vingt-huit ans", "phonetic": "zhé vẽt-üee TÃ", "meaning": "I am 28 years old (avoir)", "pos": "idiom"},
                            {"text": "j'habite à", "phonetic": "zha-BEET a", "meaning": "I live in", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "Est-ce que vous avez un stylo ? Non, je n'ai pas de stylo.",
                        "phonetic": "es-kə voo-za-VÉ œ̃ stee-LO ? nõ, zhə né pa də stee-LO",
                        "english": "Do you have a pen? No, I don't have a pen.",
                        "tokens": [
                            {"text": "Est-ce que", "phonetic": "es-kə", "meaning": "Question starter (yes/no)", "pos": "question"},
                            {"text": "je n'ai pas de", "phonetic": "zhə né pa də", "meaning": "I do not have any", "pos": "negation"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "How do you say 'I am 25 years old' in French?",
                        "audio_text": "J'ai vingt-cinq ans",
                        "options": ["Je suis vingt-cinq ans", "J'ai vingt-cinq ans", "Je fais vingt-cinq ans", "Je vais vingt-cinq ans"],
                        "correct_index": 1,
                        "explanation": "French uses AVOIR (to have) for age: J'ai vingt-cinq ans.",
                    },
                    {
                        "question": "How do you negate 'Je suis prêt' (I am ready)?",
                        "audio_text": "Je ne suis pas prêt",
                        "options": ["Je pas suis prêt", "Je ne suis pas prêt", "Je non suis prêt", "Ne je suis pas prêt"],
                        "correct_index": 1,
                        "explanation": "Sandwich the conjugated verb between 'ne' and 'pas': Je ne suis pas prêt.",
                    },
                ],
            },
            {
                "id": "fr-a1-u2-l2",
                "stage_type": "phonetics_lab",
                "title": "Elision & Smooth Negation Flow",
                "subtitle": "Glide cleanly through j'ai, j'habite, and je n'ai pas",
                "xp_reward": 35,
                "focus_feature": "French Elision (j', n', l')",
                "items": [
                    {
                        "target": "J'habite à Paris, mais je n'ai pas de voiture.",
                        "phonetic": "zha-BEET a pa-REE, mè zhə né pa də vwa-TÜR",
                        "english": "I live in Paris, but I don't have a car.",
                        "tip": "Drop the vowel before another vowel/silent h seamlessly: 'je habite' → 'j'habite', 'ne ai' → 'n'ai'.",
                        "expected_contour": [0.5, 0.65, 0.72, 0.45, 0.55, 0.6, 0.35],
                    }
                ],
            },
            {
                "id": "fr-a1-u2-l3",
                "stage_type": "guided_speaking",
                "title": "Introducing Yourself with Être & Avoir",
                "subtitle": "Share your profession, city, and a polite negative",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Bonjour ! Quelle est votre profession et où habitez-vous ?",
                        "prompt_phonetic": "bõ-ZHOOR ! kel è vo-trə pro-fè-SYÕ é oo a-bee-té-VOO ?",
                        "prompt_english": "Hello! What is your profession and where do you live?",
                        "expected_target": "Je suis développeur, j'habite à Montréal et j'adore le français.",
                        "expected_phonetic": "zhə swee dé-vlo-PŒR, zha-BEET a mõ-ré-AL é zha-DOR lə frã-SÈ",
                        "expected_english": "I am a developer, I live in Montreal, and I love French.",
                    }
                ],
            },
            {
                "id": "fr-a1-u2-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Paris Meetup Introductions",
                "subtitle": "Introduce yourself and ask questions using Est-ce que, Être, and Avoir",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Claire, organizer of a friendly French-speaking evening meetup",
                    "opening_target": "Bonsoir et bienvenue ! Est-ce que c'est votre première fois ici ? Que faites-vous dans la vie ?",
                    "opening_phonetic": "bõ-SWAR é byẽ-və-NÜ ! es-kə sè vo-trə prə-MYÈR fwa ee-SEE ?",
                    "opening_english": "Good evening and welcome! Is this your first time here? What do you do for a living?",
                    "objectives": [
                        "Introduce your profession or origin using 'Je suis'",
                        "Use 'J'ai' or 'Je n'ai pas' naturally",
                        "Ask Claire a question using 'Est-ce que' or 'Où'",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 3: TIME, DAYS & DAILY ROUTINE =====================
    {
        "id": "fr-a1-u3",
        "language_code": "fr",
        "cefr_level": "A1",
        "exam_badge": "DELF A1",
        "order": 4,
        "title": "French Time, Days of the Week & Daily Routine",
        "description": "Tell time on the 12h & 24h French clock, master lundi–dimanche, and conjugate regular -er daily verbs.",
        "domain": "Time & Daily Life",
        "lessons": [
            {
                "id": "fr-a1-u3-l1",
                "stage_type": "vocab_builder",
                "title": "Telling Time, Weekdays & Regular -ER Verbs",
                "subtitle": "Master daily schedules, 'le lundi', and 'Il est huit heures et demie'",
                "xp_reward": 40,
                "grammar_note": "In French, 'lundi' = this Monday, while 'le lundi' = EVERY Monday! Regular -er verbs (travailler, parler, étudier) share silent endings for je/tu/il/ils (je travaille, tu travailles, il travaille all sound identical!).",
                "items": [
                    {
                        "target": "Il est huit heures et demie ; je travaille du lundi au vendredi.",
                        "phonetic": "eel è üee TŒR é də-MEE ; zhə tra-VA-yə dü lœ̃-DEE o vã-drə-DEE",
                        "english": "It is 8:30; I work from Monday to Friday.",
                        "tokens": [
                            {"text": "Il est huit heures et demie", "phonetic": "eel è üee TŒR é də-MEE", "meaning": "It is 8:30", "pos": "time"},
                            {"text": "du lundi au vendredi", "phonetic": "dü lœ̃-DEE o vã-drə-DEE", "meaning": "from Monday to Friday", "pos": "phrase"},
                            {"text": "je travaille", "phonetic": "zhə tra-VA-yə", "meaning": "I work (-er verb)", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "Le samedi, j'étudie le français et je dîne avec ma famille à vingt heures.",
                        "phonetic": "lə sam-DEE, zhé-tü-DEE lə frã-SÈ é zhə DEEN a-vek ma fa-MEE a vẽ TŒR",
                        "english": "On Saturdays, I study French and have dinner with my family at 8:00 PM (20:00).",
                        "tokens": [
                            {"text": "Le samedi", "phonetic": "lə sam-DEE", "meaning": "On Saturdays (habitual)", "pos": "time"},
                            {"text": "à vingt heures", "phonetic": "a vẽ TŒR", "meaning": "at 20:00 (8 PM)", "pos": "time"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "What is the difference between 'lundi' and 'le lundi'?",
                        "audio_text": "Le lundi, je travaille",
                        "options": [
                            "'le lundi' means every Monday; 'lundi' means this specific Monday",
                            "They mean the exact same thing",
                            "'le lundi' means last Monday",
                            "'lundi' is plural",
                        ],
                        "correct_index": 0,
                        "explanation": "Adding 'le' before a weekday indicates a recurring habit ('on Mondays').",
                    },
                    {
                        "question": "What time is 'Il est quatorze heures trente' on the French 24-hour clock?",
                        "audio_text": "Il est quatorze heures trente",
                        "options": ["4:30 AM", "2:30 PM", "4:30 PM", "12:30 PM"],
                        "correct_index": 1,
                        "explanation": "14:30 is 2:30 PM—France widely uses the 24-hour clock for trains, schedules, and meetings!",
                    },
                ],
            },
            {
                "id": "fr-a1-u3-l2",
                "stage_type": "phonetics_lab",
                "title": "Weekdays & 24-Hour Clock Liaison",
                "subtitle": "Link numbers smoothly into 'heures' (deux_heures, huit_heures)",
                "xp_reward": 35,
                "focus_feature": "Number + Heures Liaison",
                "items": [
                    {
                        "target": "lundi, mardi, mercredi, jeudi, vendredi, samedi, dimanche",
                        "phonetic": "lœ̃-DEE, mar-DEE, mèr-krə-DEE, zhø-DEE, vã-drə-DEE, sam-DEE, dee-MÃSH",
                        "english": "Monday through Sunday",
                        "tip": "Drop the middle schwa in 'sam(e)di' naturally, and keep nasal vowels crisp in 'lundi' and 'vendredi'.",
                        "expected_contour": [0.45, 0.72, 0.45, 0.72, 0.48, 0.72, 0.45, 0.7, 0.38],
                    }
                ],
            },
            {
                "id": "fr-a1-u3-l3",
                "stage_type": "guided_speaking",
                "title": "Sharing Your Weekly Routine in French",
                "subtitle": "State your work hours and weekend habits aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "À quelle heure commencez-vous le travail et que faites-vous le week-end ?",
                        "prompt_phonetic": "a kel ŒR ko-mã-sé-VOO lə tra-VA-yə ?",
                        "prompt_english": "What time do you start work and what do you do on the weekend?",
                        "expected_target": "Je commence à neuf heures et le dimanche je me repose avec ma famille.",
                        "expected_phonetic": "zhə ko-MÃS a nœ-VŒR é lə dee-MÃSH zhə mə rə-POZ a-vek ma fa-MEE",
                        "expected_english": "I start at 9:00 and on Sundays I rest with my family.",
                    }
                ],
            },
            {
                "id": "fr-a1-u3-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Planning Dinner in Lyon",
                "subtitle": "Pick a weekday and clock time with your French friend",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Julien, your French friend scheduling dinner this week",
                    "opening_target": "Salut ! Tu es libre jeudi ou vendredi soir ? On se retrouve à dix-neuf heures trente ?",
                    "opening_phonetic": "sa-LÜ ! tü è LEE-brə zhø-DEE oo vã-drə-DEE swar ?",
                    "opening_english": "Hey! Are you free Thursday or Friday evening? Shall we meet at 7:30 PM (19:30)?",
                    "objectives": [
                        "Confirm a weekday clearly in French",
                        "State a time using 'heures'",
                        "Describe one part of your daily schedule",
                    ],
                },
            },
        ],
    },
    # ===================== A2 ELEMENTARY =====================
    {
        "id": "fr-a2-u1",
        "language_code": "fr",
        "cefr_level": "A2",
        "exam_badge": "DELF A2",
        "order": 1,
        "title": "TGV High-Speed Rail & Passé Composé Stories",
        "description": "Navigate French train stations, book tickets, and narrate past events with Passé Composé.",
        "domain": "Travel & Mobility",
        "lessons": [
            {
                "id": "fr-a2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "TGV Travel & Passé Composé",
                "subtitle": "Navigate platforms, connections, and past travel narration",
                "xp_reward": 40,
                "grammar_note": "Most verbs form Passé Composé with AVOIR ('J'ai réservé un billet'), while movement verbs like aller/arriver/partir use ÊTRE ('Je suis arrivé à la gare').",
                "items": [
                    {
                        "target": "Excusez-moi, de quelle voie part le TGV pour Marseille ?",
                        "phonetic": "ek-skü-zé-MWA, də kel vwa par lə té-zhé-VÉ poor mar-SÈY ?",
                        "english": "Excuse me, which track does the TGV to Marseille depart from?",
                        "tokens": [
                            {"text": "de quelle voie", "phonetic": "də kel vwa", "meaning": "from which platform/track", "pos": "phrase"},
                            {"text": "part le TGV", "phonetic": "par lə té-zhé-VÉ", "meaning": "does the high-speed train leave", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "J'ai réservé un billet aller-retour hier et je suis arrivé en avance.",
                        "phonetic": "zhé ré-zèr-VÉ œ̃ bee-YÈ a-lé-rə-TOOR yèr é zhə swee-za-ree-VÉ ã-na-VÃS",
                        "english": "I booked a round-trip ticket yesterday and arrived early.",
                        "tokens": [
                            {"text": "aller-retour", "phonetic": "a-lé-rə-TOOR", "meaning": "round-trip ticket", "pos": "noun"},
                            {"text": "en avance", "phonetic": "ã-na-VÃS", "meaning": "early", "pos": "adverb"},
                        ],
                    },
                ],
            },
            {
                "id": "fr-a2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Past Participle Clarity & Question Lift",
                "subtitle": "Keep 'j'ai réservé' crisp and rise cleanly on polite travel questions",
                "xp_reward": 35,
                "focus_feature": "Polite Question Rising Contour",
                "items": [
                    {
                        "target": "Pouvez-vous m'indiquer la correspondance pour Lyon ?",
                        "phonetic": "poo-vé-VOO mẽ-dee-KÉ la ko-rès-põ-DÃS poor LYÕ ?",
                        "english": "Could you show me the transfer for Lyon?",
                        "tip": "Glide smoothly across 'm'indiquer' and finish with an unmistakable rising pitch on 'Lyon?'.",
                        "expected_contour": [0.45, 0.55, 0.62, 0.55, 0.68, 0.85],
                    }
                ],
            },
            {
                "id": "fr-a2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Exchanging a Train Ticket at Gare de Lyon",
                "subtitle": "Politely ask for an earlier departure window",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Bonjour, comment puis-je vous aider au guichet SNCF ?",
                        "prompt_phonetic": "bõ-ZHOOR, ko-mã pwee-zhə voo-zè-DÉ ?",
                        "prompt_english": "Hello, how can I help you at the SNCF ticket desk?",
                        "expected_target": "Bonjour, j'ai un billet pour seize heures, mais je voudrais partir plus tôt.",
                        "expected_phonetic": "bõ-ZHOOR, zhé œ̃ bee-YÈ poor sè-ZŒR, mè zhə voo-DRÈ par-TEER plü TO",
                        "expected_english": "Hello, I have a ticket for 4:00 PM, but I would like to leave earlier.",
                    }
                ],
            },
            {
                "id": "fr-a2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Paris Gare de Lyon Ticket Counter",
                "subtitle": "Book a round-trip TGV seat and confirm track & departure time",
                "xp_reward": 65,
                "scenario": {
                    "persona": "Marc, SNCF station agent at Paris Gare de Lyon",
                    "opening_target": "Bonjour ! Vous souhaitez un aller simple ou un aller-retour pour Marseille ?",
                    "opening_phonetic": "bõ-ZHOOR ! voo swè-TÉ œ̃-na-lé SẼ-plə oo œ̃-na-lé-rə-TOOR ?",
                    "opening_english": "Hello! Would you like a one-way or round-trip ticket to Marseille?",
                    "objectives": [
                        "Request a round-trip ticket politely",
                        "Ask for a window seat ('côté fenêtre')",
                        "Ask which track ('quelle voie') the train leaves from",
                    ],
                },
            },
        ],
    },
    # ===================== B1 INTERMEDIATE =====================
    {
        "id": "fr-b1-u1",
        "language_code": "fr",
        "cefr_level": "B1",
        "exam_badge": "DELF B1",
        "order": 1,
        "title": "Workplace Meetings & Expressing Nuanced Opinions",
        "description": "Use logical connectors (cependant, par conséquent) and intro subjunctive (il faut que) in French teams.",
        "domain": "Workplace & Communication",
        "lessons": [
            {
                "id": "fr-b1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Opinions, Connectors & Il Faut Que",
                "subtitle": "Sound articulate and persuasive in Francophone meetings",
                "xp_reward": 45,
                "grammar_note": "Use 'À mon avis' (In my opinion) + indicative, and 'Il est essentiel que' / 'Il faut que' + subjunctive ('que nous finissions').",
                "items": [
                    {
                        "target": "À mon avis, il est essentiel que nous priorisions la qualité du produit.",
                        "phonetic": "a mõ-na-VEE, eel è-té-sã-SYÈL kə noo pree-o-ree-ZYÕ la ka-lee-TÉ dü pro-DWEE",
                        "english": "In my opinion, it is essential that we prioritize product quality.",
                        "tokens": [
                            {"text": "À mon avis", "phonetic": "a mõ-na-VEE", "meaning": "In my opinion", "pos": "discourse marker"},
                            {"text": "il est essentiel que", "phonetic": "eel è-té-sã-SYÈL kə", "meaning": "it is essential that (+ subj.)", "pos": "clause"},
                        ],
                    }
                ],
            },
            {
                "id": "fr-b1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Connected Speech & Logical Connectors",
                "subtitle": "Deliver 'cependant' and 'en revanche' with crisp poise",
                "xp_reward": 40,
                "focus_feature": "Discourse Connector Cadence",
                "items": [
                    {
                        "target": "Cependant, nous devons revoir le calendrier avant vendredi.",
                        "phonetic": "sə-pã-DÃ, noo də-VÕ rə-VWAR lə ka-lã-dree-YÉ a-VÃ vã-drə-DEE",
                        "english": "However, we must review the schedule before Friday.",
                        "tip": "Give 'Cependant' a clear rising-level lift before pausing gently into the main clause.",
                        "expected_contour": [0.45, 0.55, 0.76, 0.5, 0.62, 0.58, 0.35],
                    }
                ],
            },
            {
                "id": "fr-b1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Giving a Sprint Status Update",
                "subtitle": "Share progress and propose a timeline adjustment",
                "xp_reward": 45,
                "prompts": [
                    {
                        "prompt_target": "Où en sommes-nous avec la mise en production cette semaine ?",
                        "prompt_phonetic": "oo ã som-NOO a-vek la meez ã pro-dük-SYÕ ?",
                        "prompt_english": "Where are we with the production release this week?",
                        "expected_target": "Nous avançons bien, cependant il faut que nous terminions les tests avant jeudi.",
                        "expected_phonetic": "noo-za-vã-SÕ byẽ, sə-pã-DÃ eel fo kə noo tèr-mee-NYÕ lè tèst a-VÃ zhø-DEE",
                        "expected_english": "We are progressing well; however, we must finish testing before Thursday.",
                    }
                ],
            },
            {
                "id": "fr-b1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Paris Product Planning Call",
                "subtitle": "Push back diplomatically on scope creep and propose a realistic schedule",
                "xp_reward": 75,
                "scenario": {
                    "persona": "Sophie, Product Director at a Paris tech studio",
                    "opening_target": "Bonjour ! Le client souhaite ajouter deux fonctionnalités pour vendredi. Qu'en pensez-vous ?",
                    "opening_phonetic": "bõ-ZHOOR ! lə klee-Ã swèt a-zhoo-TÉ dø fõk-syo-na-lee-TÉ poor vã-drə-DEE.",
                    "opening_english": "Hello! The client wants to add two features for Friday. What do you think?",
                    "objectives": [
                        "Share your view with 'À mon avis'",
                        "Introduce a constraint using 'cependant' or 'en revanche'",
                        "Propose a concrete alternative milestone",
                    ],
                },
            },
        ],
    },
    # ===================== B2 UPPER-INTERMEDIATE =====================
    {
        "id": "fr-b2-u1",
        "language_code": "fr",
        "cefr_level": "B2",
        "exam_badge": "DELF B2",
        "order": 1,
        "title": "Structured Debate & Hypothetical Conditionals",
        "description": "Master Si + Imparfait → Conditionnel and persuasive concessions (bien que + subjunctive).",
        "domain": "Debate & Strategy",
        "lessons": [
            {
                "id": "fr-b2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Conditionals & Concessions (Bien Que)",
                "subtitle": "Frame strategic trade-offs like a fluent Francophone professional",
                "xp_reward": 45,
                "grammar_note": "Pair 'Si + Imparfait' with Conditionnel ('Si nous investissions, nous réduirions...'). Always trigger the subjunctive after 'bien que' (although).",
                "items": [
                    {
                        "target": "Si nous investissions dans l'automatisation, nous réduirions les coûts à long terme.",
                        "phonetic": "see noo-zẽ-vès-tee-SYÕ dã lo-to-ma-tee-za-SYÕ, noo ré-dwee-RYÕ lè koo a lõ TÈRM",
                        "english": "If we invested in automation, we would reduce costs in the long run.",
                        "tokens": [
                            {"text": "Si nous investissions", "phonetic": "imperfect hypothesis", "meaning": "If we invested", "pos": "clause"},
                            {"text": "à long terme", "phonetic": "a lõ TÈRM", "meaning": "in the long run", "pos": "idiom"},
                        ],
                    }
                ],
            },
            {
                "id": "fr-b2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Contrastive Emphasis in French Debate",
                "subtitle": "Use crisp rhythmic pauses to highlight strategic contrasts",
                "xp_reward": 45,
                "focus_feature": "Contrastive Clause Prosody",
                "items": [
                    {
                        "target": "Il ne s'agit pas seulement de rapidité, mais surtout de fiabilité.",
                        "phonetic": "eel nə sa-ZHEE pa sœl-MÃ də ra-pee-dee-TÉ, mè sür-TOO də fya-bee-lee-TÉ",
                        "english": "It is not only a matter of speed, but above all of reliability.",
                        "tip": "Lift pitch cleanly on 'rapidité' before a brief pause, then land decisively on 'fiabilité'.",
                        "expected_contour": [0.48, 0.58, 0.78, 0.45, 0.65, 0.74, 0.32],
                    }
                ],
            },
            {
                "id": "fr-b2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Defending a Quality Trade-Off",
                "subtitle": "Respond with conditional logic under executive questioning",
                "xp_reward": 50,
                "prompts": [
                    {
                        "prompt_target": "Pourquoi ne pas choisir un prestataire externe moins cher ?",
                        "prompt_phonetic": "poor-KWA nə pa shwa-ZEER œ̃ près-ta-TÈR ek-STÈRN mwẽ shèr ?",
                        "prompt_english": "Why not choose a cheaper external vendor?",
                        "expected_target": "Bien que ce soit moins cher au départ, nous risquerions de compromettre la qualité.",
                        "expected_phonetic": "byẽ kə sə swa mwẽ shèr o dé-PAR, noo ree-skə-RYÕ də kõ-pro-MÈ-trə la ka-lee-TÉ",
                        "expected_english": "Although it is cheaper upfront, we would risk compromising quality.",
                    }
                ],
            },
            {
                "id": "fr-b2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Francophone Technical Interview",
                "subtitle": "Explain an architecture decision and hypothetical improvements",
                "xp_reward": 85,
                "scenario": {
                    "persona": "Antoine, VP of Engineering interviewing you in Paris/Montreal",
                    "opening_target": "Parlez-moi d'un projet complexe que vous avez mené et de ce que vous feriez différemment aujourd'hui.",
                    "opening_phonetic": "par-lé-MWA dœ̃ pro-ZHÈ kõ-PLÈKS kə voo-za-vé mə-NÉ.",
                    "opening_english": "Tell me about a complex project you led and what you would do differently today.",
                    "objectives": [
                        "Summarize a past challenge accurately",
                        "Use a 'Si + Imparfait → Conditionnel' clause",
                        "Ask a sharp strategic question about the company's roadmap",
                    ],
                },
            },
        ],
    },
    # ===================== C1 ADVANCED PROFESSIONAL =====================
    {
        "id": "fr-c1-u1",
        "language_code": "fr",
        "cefr_level": "C1",
        "exam_badge": "DALF C1",
        "order": 1,
        "title": "Executive Contract Negotiation & Diplomatic French",
        "description": "Master high-register commercial French, diplomatic hedging (sous réserve que), and SLA negotiation.",
        "domain": "Executive Business",
        "lessons": [
            {
                "id": "fr-c1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Commercial Clauses & Diplomatic Precision",
                "subtitle": "Elevated register for Paris/Geneva/Brussels boardrooms",
                "xp_reward": 55,
                "grammar_note": "C1 diplomacy uses 'sous réserve que (+ subj.)' (subject to / provided that) and 'il conviendrait de' (it would be advisable to) to stay firm yet impeccably courteous.",
                "items": [
                    {
                        "target": "Nous serions disposés à prolonger le contrat sous réserve qu'un niveau de service de quatre-vingt-dix-neuf pour cent soit garanti.",
                        "phonetic": "noo sə-RYÕ dee-spo-ZÉ a pro-lõ-ZHÉ lə kõ-TRA soo ré-ZÈRV kœ̃ nee-VO də sèr-VEES swa ga-rã-TEE",
                        "english": "We would be willing to extend the contract provided that a 99% service level is guaranteed.",
                        "tokens": [
                            {"text": "sous réserve que", "phonetic": "soo ré-ZÈRV kə", "meaning": "subject to / provided that (+ subj.)", "pos": "formal frame"},
                            {"text": "niveau de service", "phonetic": "nee-VO də sèr-VEES", "meaning": "service level (SLA)", "pos": "noun phrase"},
                        ],
                    }
                ],
            },
            {
                "id": "fr-c1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Boardroom Cadence & Articulation",
                "subtitle": "Deliver dense multi-clause French proposals with calm authority",
                "xp_reward": 55,
                "focus_feature": "Executive Clause Pacing",
                "items": [
                    {
                        "target": "Sans préjudice de nos accords antérieurs, il conviendrait de préciser les jalons de livraison.",
                        "phonetic": "sã pré-zhü-DEES də no-za-KOR ã-té-RYŒR, eel kõ-vyẽ-DRÈ də pré-see-ZÉ lè zha-LÕ",
                        "english": "Without prejudice to our prior agreements, it would be advisable to specify the delivery milestones.",
                        "tip": "Maintain smooth obligatory liaison in 'nos_accords' and land cleanly on 'livraison'.",
                        "expected_contour": [0.5, 0.65, 0.72, 0.48, 0.62, 0.68, 0.3],
                    }
                ],
            },
            {
                "id": "fr-c1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Counter-Offering SLA & Pricing Terms",
                "subtitle": "Respond smoothly to a tough procurement demand",
                "xp_reward": 60,
                "prompts": [
                    {
                        "prompt_target": "Nous exigeons une remise de vingt pour cent pour signer avant la clôture trimestrielle.",
                        "prompt_phonetic": "noo-zek-see-ZHÕ ün rə-MEEZ də vẽ poor sã.",
                        "prompt_english": "We require a 20% discount to sign before the quarterly close.",
                        "expected_target": "Nous pouvons envisager une remise de dix pour cent sous réserve d'un engagement pluriannuel.",
                        "expected_phonetic": "noo poo-VÕ ã-vee-za-ZHÉ ün rə-MEEZ də dee poor sã soo ré-ZÈRV dœ̃-nã-gazh-MÃ plü-ree-a-NÜÈL",
                        "expected_english": "We can consider a 10% discount subject to a multi-year commitment.",
                    }
                ],
            },
            {
                "id": "fr-c1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: La Défense Enterprise Negotiation",
                "subtitle": "Negotiate pricing, liability caps, and milestones in formal French",
                "xp_reward": 100,
                "scenario": {
                    "persona": "Mme Laurent, Directrice des Achats at a European enterprise group in Paris",
                    "opening_target": "Merci de votre présence. Nous avons étudié votre offre, mais la clause d'exclusivité et vos tarifs actuels ne nous conviennent pas.",
                    "opening_phonetic": "mèr-SEE də vo-trə pré-ZÃS. noo-za-VÕ é-tü-DYÉ vo-trə O-frə.",
                    "opening_english": "Thank you for attending. We reviewed your offer, but the exclusivity clause and current pricing do not work for us.",
                    "objectives": [
                        "Respond in impeccable formal 'vous' register",
                        "Offer a conditional concession using 'sous réserve de/que'",
                        "Confirm legal review and signing timeline",
                    ],
                },
            },
        ],
    },
    # ===================== C2 MASTERY =====================
    {
        "id": "fr-c2-u1",
        "language_code": "fr",
        "cefr_level": "C2",
        "exam_badge": "DALF C2",
        "order": 1,
        "title": "Keynote Rhetoric, Diplomacy & Media Interviews",
        "description": "Command near-native Francophone rhetoric, subtle irony, and unscripted press/summit Q&A.",
        "domain": "Leadership & Rhetoric",
        "lessons": [
            {
                "id": "fr-c2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Rhetorical Elegance & Diplomatic Pivots",
                "subtitle": "Master elevated DALF C2 discourse frames and idiomatic nuance",
                "xp_reward": 60,
                "grammar_note": "C2 French elegance shines through concise rhetorical pivots like 'Loin de constituer un frein' (Far from being a hindrance) and 'force est de constater' (one must acknowledge).",
                "items": [
                    {
                        "target": "Loin de constituer un obstacle, cette exigence éthique jette les bases d'une compétitivité durable.",
                        "phonetic": "lwẽ də kõ-stee-TWÉ œ̃-nob-STA-klə, sèt ek-see-ZHÃS é-TEEK zhèt lè baz dün kõ-pé-tee-tee-vee-TÉ dü-RA-blə",
                        "english": "Far from constituting an obstacle, this ethical standard lays the foundation for lasting competitiveness.",
                        "tokens": [
                            {"text": "Loin de constituer", "phonetic": "lwẽ də kõ-stee-TWÉ", "meaning": "Far from constituting", "pos": "rhetorical frame"},
                            {"text": "jette les bases", "phonetic": "zhèt lè baz", "meaning": "lays the foundation", "pos": "collocation"},
                        ],
                    }
                ],
            },
            {
                "id": "fr-c2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Keynote Projection & Rhetorical Rhythm",
                "subtitle": "Deliver memorable French addresses with balanced cadence",
                "xp_reward": 60,
                "focus_feature": "Oratory Cadence & Contrast",
                "items": [
                    {
                        "target": "L'innovation véritable ne consiste pas seulement à prévoir l'avenir, mais à lui donner un sens.",
                        "phonetic": "lee-no-va-SYÕ vé-ree-TA-blə nə kõ-SEEST pa sœl-MÃ a pré-VWAR lav-NEER, mè a lwee do-NÉ œ̃ sãs",
                        "english": "True innovation consists not only in foreseeing the future, but in giving it meaning.",
                        "tip": "Pause crisply after 'l'avenir' and let 'lui donner un sens' land with calm resonance.",
                        "expected_contour": [0.55, 0.72, 0.58, 0.78, 0.45, 0.75, 0.28],
                    }
                ],
            },
            {
                "id": "fr-c2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Reframing a Tough Media Question",
                "subtitle": "Pivot gracefully from criticism to verifiable action",
                "xp_reward": 65,
                "prompts": [
                    {
                        "prompt_target": "Certains observateurs estiment que votre groupe a réagi trop tard face à la crise.",
                        "prompt_phonetic": "sèr-TẼ-zob-sèr-va-TŒR es-TEEM kə vo-trə groop a ré-a-ZHEE tro tar.",
                        "prompt_english": "Some observers believe your group reacted too late to the crisis.",
                        "expected_target": "Nous comprenons pleinement cette préoccupation ; c'est précisément pourquoi nous avons mandaté un audit indépendant dont les conclusions seront publiées intégralement.",
                        "expected_phonetic": "noo kõ-prə-NÕ plèn-MÃ sèt pré-o-kü-pa-SYÕ",
                        "expected_english": "We fully understand that concern; that is precisely why we commissioned an independent audit whose findings will be published in full.",
                    }
                ],
            },
            {
                "id": "fr-c2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Paris Economic Summit Panel",
                "subtitle": "Defend long-term strategy under sharp C2 journalistic questioning",
                "xp_reward": 120,
                "scenario": {
                    "persona": "Henri Delacroix, senior economic anchor moderating a live Paris summit",
                    "opening_target": "Bonsoir. Face aux incertitudes géopolitiques, beaucoup doutent de la pertinence de votre plan d'investissement. Que leur répondez-vous ?",
                    "opening_phonetic": "bõ-SWAR. fas o-zẽ-sèr-tee-TÜD zhé-o-po-lee-TEEK...",
                    "opening_english": "Good evening. Given geopolitical uncertainty, many doubt the soundness of your investment plan. How do you respond?",
                    "objectives": [
                        "Acknowledge scrutiny with poised C2 diplomacy",
                        "Deploy elevated rhetorical framing ('Loin de…', 'Force est de constater…')",
                        "Close with a crisp, memorable strategic thesis",
                    ],
                },
            },
        ],
    },
]
