"""Curated Kenyan Kiswahili (Kiswahili Sanifu & Coastal/Conversational) curriculum A1-C2."""
from __future__ import annotations

SWAHILI_UNITS = [
    # ===================== A1 UNIT 0: ALPHABET, VOWELS & NUMBERS =====================
    {
        "id": "sw-a1-u0",
        "language_code": "sw",
        "cefr_level": "A1",
        "exam_badge": "CHAKITA A1",
        "order": 1,
        "title": "Swahili Alphabet, Pure Vowels & Numbers 0–100",
        "description": "Master Kiswahili's phonetic 5-vowel system, signature digraphs (ng', ny, ch, dh), and numbers 0–100 with penultimate stress.",
        "domain": "Foundations: Letters & Numbers",
        "lessons": [
            {
                "id": "sw-a1-u0-l1",
                "stage_type": "vocab_builder",
                "title": "Pure Vowels, Digraphs & Numbers 0–100",
                "subtitle": "Three.js 3D Cards, Games & Quiz for Kiswahili letters and numbers",
                "xp_reward": 35,
                "grammar_note": "Kiswahili is 100% phonetic—every letter is pronounced! Stress ALWAYS falls on the second-to-last (penultimate) syllable: 'ka-RI-bu', 'a-SAN-te', 'ha-BA-ri'. The digraph 'ng'' sounds like 'ng' in 'singer' (without a hard 'g').",
                "items": [
                    {
                        "target": "A · E · I · O · U (Irabu tano za Kiswahili)",
                        "phonetic": "ah · eh · ee · oh · oo (pure, crisp vowels)",
                        "english": "A, E, I, O, U — The five pure Swahili vowels",
                        "tokens": [
                            {"text": "A (ah)", "phonetic": "/a/ as in 'mama'", "meaning": "Always open 'ah'", "pos": "vowel"},
                            {"text": "E (eh)", "phonetic": "/e/ as in 'wewe'", "meaning": "Crisp 'eh'", "pos": "vowel"},
                            {"text": "I (ee)", "phonetic": "/i/ as in 'mimi'", "meaning": "Short 'ee'", "pos": "vowel"},
                            {"text": "O (oh)", "phonetic": "/o/ as in 'moja'", "meaning": "Pure 'oh'", "pos": "vowel"},
                            {"text": "U (oo)", "phonetic": "/u/ as in 'tatu'", "meaning": "Clean 'oo'", "pos": "vowel"},
                        ],
                    },
                    {
                        "target": "ng' (ng'ombe) · ny (nyumba) · ch (chai) · dh (fedha) · gh (ghali)",
                        "phonetic": "NGO-mbe · NYU-mba · CHA-i · FE-dha · GHA-li",
                        "english": "Signature Kiswahili digraphs: cow, house, tea, money, expensive",
                        "tokens": [
                            {"text": "ng'ombe", "phonetic": "NGO-mbe", "meaning": "cow ('ng'' = soft velar nasal)", "pos": "noun"},
                            {"text": "nyumba", "phonetic": "NYU-mba", "meaning": "house ('ny' as in canyon)", "pos": "noun"},
                            {"text": "chai", "phonetic": "CHA-i", "meaning": "tea", "pos": "noun"},
                            {"text": "fedha", "phonetic": "FE-dha", "meaning": "money ('dh' as in 'this')", "pos": "noun"},
                        ],
                    },
                    {
                        "target": "sifuri, moja, mbili, tatu, nne, tano, sita, saba, nane, tisa, kumi",
                        "phonetic": "si-FU-ri, MO-ja, MBI-li, TA-tu, N-ne, TA-no, SI-ta, SA-ba, NA-ne, TI-sa, KU-mi",
                        "english": "Kiswahili numbers 0 through 10",
                        "tokens": [
                            {"text": "sifuri (0)", "phonetic": "si-FU-ri", "meaning": "zero", "pos": "number"},
                            {"text": "moja (1)", "phonetic": "MO-ja", "meaning": "one", "pos": "number"},
                            {"text": "nne (4)", "phonetic": "N-ne (syllabic n)", "meaning": "four", "pos": "number"},
                            {"text": "kumi (10)", "phonetic": "KU-mi", "meaning": "ten", "pos": "number"},
                        ],
                    },
                    {
                        "target": "ishirini (20), thelathini (30), hamsini (50), mia moja (100)",
                        "variant_alt": "ishirini (20), thelathini (30), hamsini (50), mia moja (100) — shilingi hamsini",
                        "phonetic": "i-shi-RI-ni, the-la-THI-ni, ham-SI-ni, MI-a MO-ja",
                        "english": "Key benchmark numbers: 20, 30, 50, and 100",
                        "tokens": [
                            {"text": "ishirini", "phonetic": "i-shi-RI-ni", "meaning": "20", "pos": "number"},
                            {"text": "thelathini", "phonetic": "the-la-THI-ni", "meaning": "30", "pos": "number"},
                            {"text": "hamsini", "phonetic": "ham-SI-ni", "meaning": "50", "pos": "number"},
                            {"text": "mia moja", "phonetic": "MI-a MO-ja", "meaning": "100", "pos": "number"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "Where does syllable stress almost always fall in Kiswahili words like 'asante' and 'karibu'?",
                        "audio_text": "asante, karibu, habari",
                        "options": [
                            "On the first syllable",
                            "On the second-to-last (penultimate) syllable (a-SAN-te, ka-RI-bu)",
                            "On the very last syllable",
                            "Stress is random",
                        ],
                        "correct_index": 1,
                        "explanation": "Kiswahili stress is super predictable: always place it on the second-to-last syllable!",
                    },
                    {
                        "question": "Listen and pick the correct numbers for 'nne, saba, hamsini':",
                        "audio_text": "nne, saba, hamsini",
                        "options": ["2, 6, 20", "4, 7, 50", "5, 8, 100", "4, 9, 30"],
                        "correct_index": 1,
                        "explanation": "nne = 4, saba = 7, and hamsini = 50.",
                    },
                    {
                        "question": "How is the Swahili digraph 'ng'' pronounced in 'ng'ombe' (cow)?",
                        "audio_text": "ng'ombe, ng'ambo",
                        "options": [
                            "Like 'ng' in 'singer' (soft nasal, no hard 'g')",
                            "Like 'ng' in 'finger' with a hard 'g'",
                            "Like English 'n'",
                            "Completely silent",
                        ],
                        "correct_index": 0,
                        "explanation": "The apostrophe in 'ng'' marks the smooth velar nasal sound as in 'singer'.",
                    },
                ],
            },
            {
                "id": "sw-a1-u0-l2",
                "stage_type": "phonetics_lab",
                "title": "Penultimate Stress & Numbers Pronunciation Lab",
                "subtitle": "Practice Swahili vowels, syllabic 'm/n', and crisp number stress",
                "xp_reward": 35,
                "focus_feature": "Kiswahili Penultimate Stress & Syllabic Nasals",
                "items": [
                    {
                        "target": "moja, mbili, tatu, nne, tano, sita, saba, nane, tisa, kumi",
                        "phonetic": "MO-ja, MBI-li, TA-tu, N-ne, TA-no, SI-ta, SA-ba, NA-ne, TI-sa, KU-mi",
                        "english": "Numbers 1 through 10",
                        "tip": "Hum the first 'n' in 'nne' (N-ne) as its own clear beat, and keep every vowel pure.",
                        "expected_contour": [0.75, 0.35, 0.72, 0.35, 0.74, 0.35, 0.78, 0.32, 0.74, 0.35],
                    },
                    {
                        "target": "ng'ombe, nyumba, shilingi hamsini, mia moja",
                        "phonetic": "NGO-mbe, NYU-mba, shi-LI-ngi ham-SI-ni, MI-a MO-ja",
                        "english": "cow, house, fifty shillings, one hundred",
                        "tip": "Contrast soft 'ng'' in 'ng'ombe' with nasalized 'ng' in 'shilingi', landing cleanly on the second-to-last syllable.",
                        "expected_contour": [0.72, 0.35, 0.72, 0.35, 0.45, 0.78, 0.35, 0.74, 0.35],
                    },
                ],
            },
            {
                "id": "sw-a1-u0-l3",
                "stage_type": "guided_speaking",
                "title": "Saying Prices & Phone Digits in Kenya",
                "subtitle": "Practice Kenyan Shilling prices and M-Pesa phone digits aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Chai ni shilingi ngapi na nambari yako ya simu ni ipi?",
                        "prompt_phonetic": "CHA-i ni shi-LI-ngi NGA-pi na nam-BA-ri YA-ko ya SI-mu ni I-pi?",
                        "prompt_english": "How many shillings is the tea and what is your phone number?",
                        "expected_target": "Chai ni shilingi hamsini na nambari yangu ni sifuri saba moja mbili.",
                        "expected_phonetic": "CHA-i ni shi-LI-ngi ham-SI-ni na nam-BA-ri YA-ngu ni si-FU-ri SA-ba MO-ja MBI-li",
                        "expected_english": "Tea is 50 shillings and my number starts with 0712.",
                    }
                ],
            },
            {
                "id": "sw-a1-u0-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Nairobi Shop & M-Pesa Till Number",
                "subtitle": "Confirm prices and read out digits clearly at a local Kenyan shop",
                "xp_reward": 55,
                "scenario": {
                    "persona": "Wanjiku, a warm shopkeeper in Westlands, Nairobi confirming a till payment",
                    "opening_target": "Karibu! Jumla ni shilingi mia moja na hamsini. Je, unalipa kwa pesa taslimu au M-Pesa?",
                    "opening_phonetic": "ka-RI-bu! JU-mla ni shi-LI-ngi MI-a MO-ja na ham-SI-ni. je, u-na-LI-pa kwa PE-sa ta-SLI-mu a-u em-PE-sa?",
                    "opening_english": "Welcome! The total is 150 shillings. Are you paying by cash or M-Pesa?",
                    "objectives": [
                        "Greet Wanjiku politely with Karibu / Habari",
                        "Confirm a price or number in Kiswahili",
                        "Read out four digits clearly and say Asante sana",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 1: GREETINGS & CHAI ORDERING =====================
    {
        "id": "sw-a1-u1",
        "language_code": "sw",
        "cefr_level": "A1",
        "exam_badge": "CHAKITA A1",
        "order": 2,
        "title": "Kenyan Greetings, Respect & Ordering Chai",
        "description": "Greet elders and friends authentically (Habari, Shikamoo, Mambo) and order Kenyan chai and mandazi naturally.",
        "domain": "Daily Life",
        "lessons": [
            {
                "id": "sw-a1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Greetings, Politeness & Café Ordering",
                "subtitle": "Standard Kiswahili Sanifu and warm Kenyan conversational replies",
                "xp_reward": 35,
                "grammar_note": "Greetings are deeply valued in Kenya! Use 'Habari za asubuhi?' (How is the morning?) with anyone, 'Shikamoo' (reply: 'Marahaba') to show respect to elders, and 'Mambo?' → 'Poa!' with peers.",
                "items": [
                    {
                        "target": "Habari za asubuhi? Nzuri sana, asante. Na wewe je?",
                        "variant_alt": "Mambo vipi? Poa sana, asante! Habari yako?",
                        "phonetic": "ha-BA-ri za a-su-BU-hi? n-ZU-ri SA-na, a-SAN-te. na WE-we je?",
                        "english": "Good morning (How is the morning)? Very well, thank you. And you?",
                        "tokens": [
                            {"text": "Habari za asubuhi", "phonetic": "ha-BA-ri za a-su-BU-hi", "meaning": "Good morning / news of the morning", "pos": "greeting"},
                            {"text": "Nzuri sana", "phonetic": "n-ZU-ri SA-na", "meaning": "Very good / fine", "pos": "response"},
                            {"text": "Asante", "phonetic": "a-SAN-te", "meaning": "Thank you", "pos": "expression"},
                        ],
                    },
                    {
                        "target": "Shikamoo mzee! — Marahaba mwanangu, karibu sana.",
                        "phonetic": "shi-ka-MO-o m-ZE-e! — ma-ra-HA-ba mwa-NA-ngu, ka-RI-bu SA-na",
                        "english": "My respects, elder! — I accept your respect, my child, welcome.",
                        "tokens": [
                            {"text": "Shikamoo", "phonetic": "shi-ka-MO-o", "meaning": "Respectful greeting to elders", "pos": "greeting"},
                            {"text": "Marahaba", "phonetic": "ma-ra-HA-ba", "meaning": "Warm reply to Shikamoo", "pos": "response"},
                            {"text": "Karibu sana", "phonetic": "ka-RI-bu SA-na", "meaning": "You are very welcome", "pos": "expression"},
                        ],
                    },
                    {
                        "target": "Tafadhali, naomba kikombe kimoja cha chai ya tangawizi na mandazi mawili.",
                        "variant_alt": "Naomba chai ya tangawizi moja na mandazi mbili, tafadhali.",
                        "phonetic": "ta-fa-DHA-li, na-O-mba ki-KO-mbe ki-MO-ja cha CHA-i ya ta-nga-WI-zi na ma-NDA-zi ma-WI-li",
                        "english": "Please, may I have one cup of ginger tea and two mandazi.",
                        "tokens": [
                            {"text": "Tafadhali", "phonetic": "ta-fa-DHA-li", "meaning": "Please", "pos": "adverb"},
                            {"text": "Naomba", "phonetic": "na-O-mba", "meaning": "I politely request / may I have", "pos": "verb"},
                            {"text": "chai ya tangawizi", "phonetic": "CHA-i ya ta-nga-WI-zi", "meaning": "ginger tea", "pos": "noun phrase"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "What is the proper respectful reply when a younger person greets you with 'Shikamoo'?",
                        "audio_text": "Shikamoo, Marahaba",
                        "options": ["Poa", "Marahaba", "Kwaheri", "Tafadhali"],
                        "correct_index": 1,
                        "explanation": "'Shikamoo' is always answered with 'Marahaba'!",
                    },
                    {
                        "question": "Which polite verb means 'May I please have...' when ordering food in Kenya?",
                        "audio_text": "Naomba chai ya tangawizi",
                        "options": ["Naomba", "Lala", "Kimbia", "Sifuri"],
                        "correct_index": 0,
                        "explanation": "'Naomba...' (literally 'I ask for...') is the warm, polite way to order anywhere in Kenya.",
                    },
                ],
            },
            {
                "id": "sw-a1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Warm Kenyan Intonation & Polite Cadence",
                "subtitle": "Deliver greetings with authentic East African melodic flow",
                "xp_reward": 35,
                "focus_feature": "Kiswahili Greeting Melodic Contour",
                "items": [
                    {
                        "target": "Habari za asubuhi? Nzuri sana, karibu chai.",
                        "phonetic": "ha-BA-ri za a-su-BU-hi? n-ZU-ri SA-na, ka-RI-bu CHA-i",
                        "english": "Good morning? Very well, welcome for tea.",
                        "tip": "Let 'asubuhi' rise gently as a friendly question and land warmly on 'ka-RI-bu CHA-i'.",
                        "expected_contour": [0.55, 0.72, 0.5, 0.78, 0.65, 0.75, 0.45, 0.7, 0.35],
                    }
                ],
            },
            {
                "id": "sw-a1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Ordering at a Nairobi Java / Kibanda",
                "subtitle": "Greet the server and place a complete breakfast order aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Habari za asubuhi! Karibu sana, ungependa kunywa na kula nini leo?",
                        "prompt_phonetic": "ha-BA-ri za a-su-BU-hi! ka-RI-bu SA-na, u-nge-PE-nda KU-nywa na KU-la NI-ni LE-o?",
                        "prompt_english": "Good morning! Welcome, what would you like to drink and eat today?",
                        "expected_target": "Nzuri sana, asante. Naomba chai ya tangawizi na mandazi mawili, tafadhali.",
                        "expected_phonetic": "n-ZU-ri SA-na, a-SAN-te. na-O-mba CHA-i ya ta-nga-WI-zi na ma-NDA-zi ma-WI-li, ta-fa-DHA-li",
                        "expected_english": "Very well, thank you. May I have ginger tea and two mandazi, please.",
                    }
                ],
            },
            {
                "id": "sw-a1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Morning Chai in Nairobi",
                "subtitle": "Hold a live voice conversation with Amina at a Kenyan café",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Amina, a cheerful café host in Kilimani, Nairobi",
                    "opening_target": "Karibu sana! Habari za asubuhi? Leo tuna chai ya tangawizi, kahawa na mandazi moto. Ungependa nini?",
                    "opening_phonetic": "ka-RI-bu SA-na! ha-BA-ri za a-su-BU-hi? LE-o tu-na CHA-i ya ta-nga-WI-zi, ka-HA-wa na ma-NDA-zi MO-to.",
                    "opening_english": "Welcome! Good morning! Today we have ginger tea, coffee, and fresh hot mandazi. What would you like?",
                    "objectives": [
                        "Reply warmly to Amina's greeting",
                        "Order a drink and snack using 'Naomba...'",
                        "Ask for the bill ('Bili tafadhali') and say 'Asante sana'",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 2: VERB PREFIXES & NGELI NOUN CLASSES =====================
    {
        "id": "sw-a1-u2",
        "language_code": "sw",
        "cefr_level": "A1",
        "exam_badge": "CHAKITA A1",
        "order": 3,
        "title": "Verb Prefixes (NA/LI/TA) & Core Ngeli Noun Classes",
        "description": "Unlock Swahili's logical building blocks: Subject + Tense + Verb prefixes and M-/Wa- & Ki-/Vi- noun classes.",
        "domain": "Core Grammar & Structure",
        "lessons": [
            {
                "id": "sw-a1-u2-l1",
                "stage_type": "vocab_builder",
                "title": "Subject + Tense + Verb & M-/Wa- / Ki-/Vi- Classes",
                "subtitle": "Build past, present, and future sentences effortlessly",
                "xp_reward": 40,
                "grammar_note": "Swahili packs a whole sentence into one verb! Formula: Subject (ni=I, u=you, a=he/she, tu=we) + Tense (na=present, li=past, ta=future) + Root (soma=study): ni-na-soma (I study), ni-li-soma (I studied), ni-ta-soma (I will study). For nouns: M-toto → Wa-toto (child/children); Ki-tabu → Vi-tabu (book/books).",
                "items": [
                    {
                        "target": "Mimi ninasoma Kiswahili leo, na kesho nitaenda Mombasa.",
                        "phonetic": "MI-mi ni-na-SO-ma ki-swa-HI-li LE-o, na KE-sho ni-ta-E-nda mo-MBA-sa",
                        "english": "I am studying Kiswahili today, and tomorrow I will go to Mombasa.",
                        "tokens": [
                            {"text": "ni-na-soma", "phonetic": "ni (I) + na (now) + soma (study)", "meaning": "I am studying", "pos": "verb"},
                            {"text": "Kiswahili", "phonetic": "ki-swa-HI-li", "meaning": "Swahili language", "pos": "noun"},
                            {"text": "ni-ta-enda", "phonetic": "ni (I) + ta (will) + enda (go)", "meaning": "I will go", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "Mwalimu mmoja anafundisha wanafunzi wengi darasani.",
                        "phonetic": "mwa-LI-mu m-MO-ja a-na-fu-NDI-sha wa-na-FU-nzi WE-ngi da-ra-SA-ni",
                        "english": "One teacher is teaching many students in the classroom.",
                        "tokens": [
                            {"text": "Mwalimu", "phonetic": "mwa-LI-mu", "meaning": "teacher (M-/Wa- singular)", "pos": "noun"},
                            {"text": "wanafunzi", "phonetic": "wa-na-FU-nzi", "meaning": "students (M-/Wa- plural)", "pos": "noun"},
                            {"text": "darasani", "phonetic": "da-ra-SA-ni", "meaning": "in the classroom (-ni = in/at)", "pos": "locative"},
                        ],
                    },
                    {
                        "target": "Kitabu hiki ni kizuri, na vitabu hivi ni vipya.",
                        "phonetic": "ki-TA-bu HI-ki ni ki-ZU-ri, na vi-TA-bu HI-vi ni VI-pya",
                        "english": "This book is good, and these books are new.",
                        "tokens": [
                            {"text": "Kitabu kizuri", "phonetic": "ki-TA-bu ki-ZU-ri", "meaning": "good book (Ki- agreement)", "pos": "noun phrase"},
                            {"text": "Vitabu vipya", "phonetic": "vi-TA-bu VI-pya", "meaning": "new books (Vi- plural agreement)", "pos": "noun phrase"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "Which tense marker means FUTURE ('will') in 'ni-__-soma' (I will study)?",
                        "audio_text": "nitasoma Kiswahili",
                        "options": ["-na-", "-li-", "-ta-", "-me-"],
                        "correct_index": 2,
                        "explanation": "-na- = present, -li- = past, -ta- = future! So ni-ta-soma = I will study.",
                    },
                    {
                        "question": "What is the plural of 'kitabu kizuri' (good book) in the Ki-/Vi- class?",
                        "audio_text": "vitabu vizuri",
                        "options": ["watabu wazuri", "vitabu vizuri", "mitabu mizuri", "kitabu vizuri"],
                        "correct_index": 1,
                        "explanation": "In the Ki-/Vi- noun class, both the noun and adjective switch Ki- to Vi-: vitabu vizuri!",
                    },
                ],
            },
            {
                "id": "sw-a1-u2-l2",
                "stage_type": "phonetics_lab",
                "title": "Prefix Rhythm Across Tenses",
                "subtitle": "Flow cleanly across Subject-Tense-Root syllables",
                "xp_reward": 35,
                "focus_feature": "Agglutinative Verb Rhythm",
                "items": [
                    {
                        "target": "ninasoma · nilisoma · nitasoma · sisomi",
                        "phonetic": "ni-na-SO-ma · ni-li-SO-ma · ni-ta-SO-ma · si-SO-mi",
                        "english": "I study · I studied · I will study · I don't study",
                        "tip": "Keep the prefix syllables light and even, then anchor stress squarely on 'SO'.",
                        "expected_contour": [0.45, 0.45, 0.8, 0.35, 0.45, 0.45, 0.8, 0.35, 0.48, 0.8, 0.35],
                    }
                ],
            },
            {
                "id": "sw-a1-u2-l3",
                "stage_type": "guided_speaking",
                "title": "Talking About Past, Present & Future Plans",
                "subtitle": "Combine -li-, -na-, and -ta- in one natural reply",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Jana ulifanya nini na kesho utafanya nini?",
                        "prompt_phonetic": "JA-na u-li-FA-nya NI-ni na KE-sho u-ta-FA-nya NI-ni?",
                        "prompt_english": "What did you do yesterday and what will you do tomorrow?",
                        "expected_target": "Jana nilisoma Kiswahili na kesho nitaenda kazini.",
                        "expected_phonetic": "JA-na ni-li-SO-ma ki-swa-HI-li na KE-sho ni-ta-E-nda ka-ZI-ni",
                        "expected_english": "Yesterday I studied Kiswahili and tomorrow I will go to work.",
                    }
                ],
            },
            {
                "id": "sw-a1-u2-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Chatting with a Kenyan Colleague",
                "subtitle": "Share what you did yesterday, do today, and plan for tomorrow",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Kamau, your friendly teammate in Nairobi",
                    "opening_target": "Habari! Karibu ofisini. Leo unafanya kazi gani na wikendi utaenda wapi?",
                    "opening_phonetic": "ha-BA-ri! ka-RI-bu o-fi-SI-ni. LE-o u-na-FA-nya KA-zi GA-ni na wi-KE-ndi u-ta-E-nda WA-pi?",
                    "opening_english": "Hi! Welcome to the office. What work are you doing today and where will you go on the weekend?",
                    "objectives": [
                        "Use a present tense verb with -na-",
                        "Use a future tense verb with -ta-",
                        "Use at least one locative word ending in -ni (e.g., ofisini, nyumbani, kazini)",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 3: SWAHILI CLOCK TIME & DAILY ROUTINE =====================
    {
        "id": "sw-a1-u3",
        "language_code": "sw",
        "cefr_level": "A1",
        "exam_badge": "CHAKITA A1",
        "order": 4,
        "title": "East African Swahili Clock Time, Days & Routine",
        "description": "Master Kenya's unique sunrise-based Swahili clock (+6 hour shift!), days of the week, and daily routine.",
        "domain": "Time & Daily Life",
        "lessons": [
            {
                "id": "sw-a1-u3-l1",
                "stage_type": "vocab_builder",
                "title": "Swahili Time (Saa Moja = 7 AM) & Weekdays",
                "subtitle": "Think in East African time and talk about your weekly schedule",
                "xp_reward": 40,
                "grammar_note": "Because Kenya sits on the equator where sunrise is always ~6 AM, Swahili time counts hours AFTER 6 AM and 6 PM! Add or subtract 6: 7:00 AM = 'saa moja asubuhi' (hour 1 of morning), 12:00 PM = 'saa sita mchana', 7:00 PM = 'saa moja jioni'.",
                "items": [
                    {
                        "target": "Kila siku ninaamka saa moja asubuhi na ninaanza kazi saa tatu.",
                        "phonetic": "KI-la SI-ku ni-na-a-M-ka sa-a MO-ja a-su-BU-hi na ni-na-A-nza KA-zi sa-a TA-tu",
                        "english": "Every day I wake up at 7:00 AM (saa moja) and start work at 9:00 AM (saa tatu).",
                        "tokens": [
                            {"text": "saa moja asubuhi", "phonetic": "sa-a MO-ja a-su-BU-hi", "meaning": "7:00 AM (1st hour after 6 AM)", "pos": "time"},
                            {"text": "saa tatu", "phonetic": "sa-a TA-tu", "meaning": "9:00 AM (3rd hour after 6 AM)", "pos": "time"},
                            {"text": "ninaamka", "phonetic": "ni-na-a-M-ka", "meaning": "I wake up", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "Jumatatu hadi Ijumaa ninafanya kazi; Jumamosi na Jumapili ninapumzika na familia.",
                        "phonetic": "ju-ma-TA-tu HA-di i-ju-MA-a ni-na-FA-nya KA-zi; ju-ma-MO-si na ju-ma-PI-li ni-na-pu-m-ZI-ka",
                        "english": "Monday to Friday I work; Saturday and Sunday I rest with family.",
                        "tokens": [
                            {"text": "Jumamosi", "phonetic": "ju-ma-MO-si", "meaning": "Saturday (Day 1 of Swahili week)", "pos": "day"},
                            {"text": "Jumatatu", "phonetic": "ju-ma-TA-tu", "meaning": "Monday (Day 3)", "pos": "day"},
                            {"text": "Ijumaa", "phonetic": "i-ju-MA-a", "meaning": "Friday", "pos": "day"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "In Kenyan Kiswahili time, what clock time is 'saa mbili asubuhi'?",
                        "audio_text": "saa mbili asubuhi",
                        "options": ["2:00 AM", "8:00 AM", "10:00 AM", "2:00 PM"],
                        "correct_index": 1,
                        "explanation": "6:00 AM + 2 hours = 8:00 AM! 'Saa mbili asubuhi' is 8:00 in the morning.",
                    },
                    {
                        "question": "Which day of the week is 'Jumatano'?",
                        "audio_text": "Jumatano",
                        "options": ["Monday", "Tuesday", "Wednesday", "Friday"],
                        "correct_index": 2,
                        "explanation": "Jumamosi (Sat=1), Jumapili (Sun=2), Jumatatu (Mon=3), Jumanne (Tue=4), Jumatano (Wed=5)!",
                    },
                ],
            },
            {
                "id": "sw-a1-u3-l2",
                "stage_type": "phonetics_lab",
                "title": "Days & Swahili Time Cadence",
                "subtitle": "Keep penultimate stress crisp across compound weekday names",
                "xp_reward": 35,
                "focus_feature": "Weekday Penultimate Stress",
                "items": [
                    {
                        "target": "Jumatatu, Jumanne, Jumatano, Alhamisi, Ijumaa, Jumamosi, Jumapili",
                        "phonetic": "ju-ma-TA-tu, ju-ma-N-ne, ju-ma-TA-no, al-ha-MI-si, i-ju-MA-a, ju-ma-MO-si, ju-ma-PI-li",
                        "english": "Monday through Sunday",
                        "tip": "Notice how every weekday lands cleanly on its second-to-last syllable!",
                        "expected_contour": [0.45, 0.78, 0.35, 0.45, 0.78, 0.35, 0.45, 0.78, 0.35],
                    }
                ],
            },
            {
                "id": "sw-a1-u3-l3",
                "stage_type": "guided_speaking",
                "title": "Scheduling a Meeting in Swahili Time",
                "subtitle": "State exact Kenyan Swahili meeting hours aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Mkutano wetu wa Jumatano utaanza saa ngapi?",
                        "prompt_phonetic": "m-ku-TA-no WE-tu wa ju-ma-TA-no u-ta-A-nza sa-a NGA-pi?",
                        "prompt_english": "What time will our Wednesday meeting start?",
                        "expected_target": "Mkutano utaanza saa nne na nusu asubuhi.",
                        "expected_phonetic": "m-ku-TA-no u-ta-A-nza sa-a N-ne na NU-su a-su-BU-hi",
                        "expected_english": "The meeting will start at 10:30 AM (saa nne na nusu).",
                    }
                ],
            },
            {
                "id": "sw-a1-u3-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Planning a Nairobi Weekend",
                "subtitle": "Agree on a day and Swahili clock time with your Kenyan friend",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Brian, your friend in Nairobi planning a Saturday lunch",
                    "opening_target": "Mambo! Jumamosi uko huru saa ngapi? Tukutane saa saba mchana kwa chakula?",
                    "opening_phonetic": "MA-mbo! ju-ma-MO-si u-ko HU-ru sa-a NGA-pi? tu-ku-TA-ne sa-a SA-ba m-CHA-na kwa cha-KU-la?",
                    "opening_english": "Hey! What time are you free on Saturday? Shall we meet at 1:00 PM (saa saba) for lunch?",
                    "objectives": [
                        "Confirm the day of the week in Kiswahili",
                        "State a time accurately using Swahili clock hours",
                        "Mention one routine activity using -na- or -ta-",
                    ],
                },
            },
        ],
    },
    # ===================== A2 ELEMENTARY =====================
    {
        "id": "sw-a2-u1",
        "language_code": "sw",
        "cefr_level": "A2",
        "exam_badge": "CHAKITA A2",
        "order": 1,
        "title": "SGR Madaraka Express & Market Bargaining",
        "description": "Navigate Kenyan travel, book SGR train seats to Mombasa, and bargain warmly at Maasai Market.",
        "domain": "Travel & Mobility",
        "lessons": [
            {
                "id": "sw-a2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "SGR Travel & Friendly Bargaining",
                "subtitle": "Polite requests, transport vocabulary, and negotiation phrases",
                "xp_reward": 40,
                "grammar_note": "Use 'Naweza kupata...?' (Can I get...?) and 'Punguza kidogo tafadhali' (Reduce the price a little, please) for warm, respectful market bargaining.",
                "items": [
                    {
                        "target": "Tafadhali, treni ya SGR kwenda Mombasa inaondoka saa ngapi?",
                        "phonetic": "ta-fa-DHA-li, TRE-ni ya es-ji-AR KWE-nda mo-MBA-sa i-na-o-NDO-ka sa-a NGA-pi?",
                        "english": "Excuse me, what time does the SGR train to Mombasa depart?",
                        "tokens": [
                            {"text": "inaondoka", "phonetic": "i-na-o-NDO-ka", "meaning": "it departs", "pos": "verb"},
                            {"text": "kwenda Mombasa", "phonetic": "KWE-nda mo-MBA-sa", "meaning": "going to Mombasa", "pos": "phrase"},
                        ],
                    },
                    {
                        "target": "Bei hii ni ghali kidogo; unaweza kupunguza hadi shilingi elfu moja?",
                        "variant_alt": "Hii ni bei ya juu kidogo; fanya elfu moja tafadhali!",
                        "phonetic": "BE-i HI-i ni GHA-li ki-DO-go; u-na-WE-za ku-pu-NGU-za HA-di shi-LI-ngi E-lfu MO-ja?",
                        "english": "This price is a bit high; could you reduce it to 1,000 shillings?",
                        "tokens": [
                            {"text": "ghali kidogo", "phonetic": "GHA-li ki-DO-go", "meaning": "a bit expensive", "pos": "phrase"},
                            {"text": "kupunguza", "phonetic": "ku-pu-NGU-za", "meaning": "to reduce / discount", "pos": "verb"},
                        ],
                    },
                ],
            },
            {
                "id": "sw-a2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Voiced Velar 'gh' & Polite Question Lift",
                "subtitle": "Pronounce 'ghali' and travel questions smoothly",
                "xp_reward": 35,
                "focus_feature": "Digraph 'gh' & Polite Intonation",
                "items": [
                    {
                        "target": "Bei ni ghali kidogo, je unaweza kupunguza?",
                        "phonetic": "BE-i ni GHA-li ki-DO-go, je u-na-WE-za ku-pu-NGU-za?",
                        "english": "The price is a bit expensive, could you lower it?",
                        "tip": "Produce 'gh' softly at the back of the throat like a gentle French 'r'.",
                        "expected_contour": [0.55, 0.72, 0.45, 0.55, 0.75, 0.65],
                    }
                ],
            },
            {
                "id": "sw-a2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Booking an SGR Ticket at Syokimau",
                "subtitle": "Request a window seat and confirm departure time",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Karibu kituo cha SGR. Ungependa tiketi ya daraja la kwanza au la pili?",
                        "prompt_phonetic": "ka-RI-bu ki-TU-o cha es-ji-AR. u-nge-PE-nda ti-KE-ti ya da-RA-ja la KWA-nza a-u la PI-li?",
                        "prompt_english": "Welcome to the SGR station. Would you like a first-class or economy ticket?",
                        "expected_target": "Naomba tiketi moja ya daraja la kwanza, kiti cha dirishani tafadhali.",
                        "expected_phonetic": "na-O-mba ti-KE-ti MO-ja ya da-RA-ja la KWA-nza, KI-ti cha di-ri-SHA-ni ta-fa-DHA-li",
                        "expected_english": "One first-class ticket, window seat please.",
                    }
                ],
            },
            {
                "id": "sw-a2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Nairobi Maasai Market Bargaining",
                "subtitle": "Admire a craft item, ask the price, and negotiate warmly in Kiswahili",
                "xp_reward": 65,
                "scenario": {
                    "persona": "Mama Fatuma, a charismatic artisan selling handwoven kiondo baskets in Nairobi",
                    "opening_target": "Karibu mteja wangu! Tazama kiondo hiki kizuri sana. Ni shilingi elfu mbili tu!",
                    "opening_phonetic": "ka-RI-bu m-TE-ja WA-ngu! ta-ZA-ma ki-O-ndo HI-ki ki-ZU-ri SA-na.",
                    "opening_english": "Welcome my customer! Look at this beautiful woven basket. It's only 2,000 shillings!",
                    "objectives": [
                        "Compliment the item politely",
                        "Make a respectful counter-offer using 'punguza'",
                        "Agree on a price and thank Mama Fatuma",
                    ],
                },
            },
        ],
    },
    # ===================== B1 INTERMEDIATE =====================
    {
        "id": "sw-b1-u1",
        "language_code": "sw",
        "cefr_level": "B1",
        "exam_badge": "CHAKITA B1",
        "order": 1,
        "title": "Nairobi Workplace Collaboration & Opinions",
        "description": "Share ideas clearly in East African team meetings using connectors like 'kwa maoni yangu' and 'hata hivyo'.",
        "domain": "Workplace & Communication",
        "lessons": [
            {
                "id": "sw-b1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Workplace Connectors & Conditional 'Kama'",
                "subtitle": "Structure proposals and polite pushback in Kiswahili",
                "xp_reward": 45,
                "grammar_note": "Use 'Kwa maoni yangu...' (In my opinion...) and 'Hata hivyo...' (However...) to transition smoothly in professional meetings.",
                "items": [
                    {
                        "target": "Kwa maoni yangu, tunapaswa kutanguliza ubora wa huduma kwa wateja wetu.",
                        "phonetic": "kwa ma-O-ni YA-ngu, tu-na-PA-swa ku-ta-ngu-LI-za u-BO-ra wa hu-DU-ma kwa wa-TE-ja WE-tu",
                        "english": "In my opinion, we should prioritize service quality for our customers.",
                        "tokens": [
                            {"text": "Kwa maoni yangu", "phonetic": "kwa ma-O-ni YA-ngu", "meaning": "In my opinion", "pos": "connector"},
                            {"text": "tunapaswa", "phonetic": "tu-na-PA-swa", "meaning": "we ought to / should", "pos": "verb"},
                            {"text": "ubora wa huduma", "phonetic": "u-BO-ra wa hu-DU-ma", "meaning": "quality of service", "pos": "noun phrase"},
                        ],
                    }
                ],
            },
            {
                "id": "sw-b1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Connected Clause Flow in Meetings",
                "subtitle": "Deliver multi-clause Kiswahili opinions with steady pace",
                "xp_reward": 40,
                "focus_feature": "Professional Discourse Rhythm",
                "items": [
                    {
                        "target": "Hata hivyo, ni muhimu tupitie bajeti kabla ya Ijumaa.",
                        "phonetic": "HA-ta HI-vyo, ni mu-HI-mu tu-pi-TI-e ba-JE-ti KA-bla ya i-ju-MA-a",
                        "english": "However, it is important that we review the budget before Friday.",
                        "tip": "Pause briefly after 'Hata hivyo' and pronounce the subjunctive '-e' ending in 'tupitie' crisply.",
                        "expected_contour": [0.65, 0.45, 0.55, 0.72, 0.65, 0.72, 0.35],
                    }
                ],
            },
            {
                "id": "sw-b1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Giving a Project Update",
                "subtitle": "Report milestones and flag a blocker politely",
                "xp_reward": 45,
                "prompts": [
                    {
                        "prompt_target": "Mradi wa programu mpya unaendeleaje wiki hii?",
                        "prompt_phonetic": "m-RA-di wa pro-GRA-mu M-pya u-na-e-nde-le-A-je WI-ki HI-i?",
                        "prompt_english": "How is the new software project progressing this week?",
                        "expected_target": "Tunaendelea vizuri, hata hivyo tunahitaji siku mbili zaidi za majaribio.",
                        "expected_phonetic": "tu-na-e-nde-LE-a vi-ZU-ri, HA-ta HI-vyo tu-na-hi-TA-ji SI-ku MBI-li za-I-di za ma-ja-ri-BI-o",
                        "expected_english": "We are progressing well; however, we need two more days for testing.",
                    }
                ],
            },
            {
                "id": "sw-b1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Nairobi Tech Hub Standup",
                "subtitle": "Align on sprint deadlines and defend quality standards in Kiswahili",
                "xp_reward": 75,
                "scenario": {
                    "persona": "Njeri, Engineering Lead at a Nairobi fintech team",
                    "opening_target": "Habari timu! Mteja anataka tuzindue kipengele kipya kesho. Unaona tunaweza kukamilisha kwa wakati?",
                    "opening_phonetic": "ha-BA-ri TI-mu! m-TE-ja a-na-TA-ka tu-zi-NDU-e ki-pe-NGE-le KI-pya KE-sho.",
                    "opening_english": "Hi team! The client wants us to launch the new feature tomorrow. Do you think we can finish on time?",
                    "objectives": [
                        "Share your perspective using 'Kwa maoni yangu'",
                        "Raise a realistic constraint using 'hata hivyo'",
                        "Propose a clear alternative schedule",
                    ],
                },
            },
        ],
    },
    # ===================== B2 UPPER-INTERMEDIATE =====================
    {
        "id": "sw-b2-u1",
        "language_code": "sw",
        "cefr_level": "B2",
        "exam_badge": "CHAKITA B2",
        "order": 1,
        "title": "Strategic Debate & Kenyan Methali (Proverbs)",
        "description": "Use conditional -nge-/-ngali- structures and timeless Swahili proverbs (Methali) to persuade fluently.",
        "domain": "Strategy & Culture",
        "lessons": [
            {
                "id": "sw-b2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Hypothetical Conditionals (-nge-) & Methali",
                "subtitle": "Elevate your fluency with Swahili proverbs and nuanced reasoning",
                "xp_reward": 45,
                "grammar_note": "Insert '-nge-' for hypothetical 'would' clauses: 'Tungewekeza mapema, tungepata faida kubwa'. Weaving a Methali like 'Haraka haraka haina baraka' (Hurry has no blessing) commands instant respect.",
                "items": [
                    {
                        "target": "Haraka haraka haina baraka; tungepanga kwa makini, tungeepuka hasara kubwa.",
                        "phonetic": "ha-RA-ka ha-RA-ka ha-I-na ba-RA-ka; tu-nge-PA-nga kwa ma-KI-ni, tu-nge-e-PU-ka ha-SA-ra KU-bwa",
                        "english": "Hurry has no blessing; if we planned carefully, we would avoid major losses.",
                        "tokens": [
                            {"text": "Haraka haraka haina baraka", "phonetic": "methali (proverb)", "meaning": "Haste makes waste", "pos": "proverb"},
                            {"text": "tungepanga", "phonetic": "tu-nge-PA-nga", "meaning": "if we planned (conditional)", "pos": "verb"},
                        ],
                    }
                ],
            },
            {
                "id": "sw-b2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Proverbial Cadence & Contrastive Focus",
                "subtitle": "Deliver Methali with poised rhetorical balance",
                "xp_reward": 45,
                "focus_feature": "Methali Rhythmic Symmetry",
                "items": [
                    {
                        "target": "Umoja ni nguvu, utengano ni udhaifu.",
                        "phonetic": "u-MO-ja ni NGU-vu, u-te-NGA-no ni u-dha-I-fu",
                        "english": "Unity is strength, division is weakness.",
                        "tip": "Pause cleanly at the comma to let both halves resonate evenly.",
                        "expected_contour": [0.55, 0.78, 0.45, 0.5, 0.76, 0.3],
                    }
                ],
            },
            {
                "id": "sw-b2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Defending a Long-Term Investment",
                "subtitle": "Use -nge- conditionals to argue for sustainable growth",
                "xp_reward": 50,
                "prompts": [
                    {
                        "prompt_target": "Kwa nini tusipunguze gharama za mafunzo ya wafanyakazi mwaka huu?",
                        "prompt_phonetic": "kwa NI-ni tu-si-pu-NGU-ze gha-RA-ma za ma-FU-nzo ya wa-fa-nya-KA-zi MWA-ka HU-u?",
                        "prompt_english": "Why shouldn't we cut staff training costs this year?",
                        "expected_target": "Kama tungepunguza mafunzo, tungepoteza ujuzi muhimu na ushindani wetu sokoni.",
                        "expected_phonetic": "KA-ma tu-nge-pu-NGU-za ma-FU-nzo, tu-nge-po-TE-za u-JU-zi mu-HI-mu",
                        "expected_english": "If we cut training, we would lose critical skills and our market competitiveness.",
                    }
                ],
            },
            {
                "id": "sw-b2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: East African Expansion Debate",
                "subtitle": "Pitch a sustainable expansion strategy using conditionals and Methali",
                "xp_reward": 85,
                "scenario": {
                    "persona": "Bwana Ochieng, Strategy Director reviewing your East African market plan",
                    "opening_target": "Asante kwa ripoti yako. Washindani wanaharakisha kuingia sokoni; kwa nini unashauri tuchukue hatua kwa uangalifu?",
                    "opening_phonetic": "a-SAN-te kwa ri-PO-ti YA-ko. wa-shi-NDA-ni wa-na-ha-ra-KI-sha ku-i-NGI-a so-KO-ni.",
                    "opening_english": "Thank you for your report. Competitors are rushing into the market; why do you advise moving carefully?",
                    "objectives": [
                        "Use at least one hypothetical -nge- clause",
                        "Integrate a Swahili Methali naturally",
                        "Outline a concrete Q1 milestone",
                    ],
                },
            },
        ],
    },
    # ===================== C1 ADVANCED PROFESSIONAL =====================
    {
        "id": "sw-c1-u1",
        "language_code": "sw",
        "cefr_level": "C1",
        "exam_badge": "CHAKITA C1",
        "order": 1,
        "title": "Executive Contract Negotiation & Formal Sanifu",
        "description": "Command high-register commercial Kiswahili Sanifu for East African legal, financial, and enterprise agreements.",
        "domain": "Executive Business",
        "lessons": [
            {
                "id": "sw-c1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Commercial Clauses & Diplomatic Framing",
                "subtitle": "High-register legal and commercial Kiswahili terminology",
                "xp_reward": 55,
                "grammar_note": "Formal C1 Kiswahili uses nominalized expressions like 'kwa kuzingatia masharti ya mkataba' (taking into account contract terms) and 'endapo' (in the event that / provided that).",
                "items": [
                    {
                        "target": "Kwa kuzingatia maslahi ya pande zote mbili, tuko tayari kuongeza muda endapo kiwango cha huduma kitahakikishwa.",
                        "phonetic": "kwa ku-zi-nga-TI-a ma-SLA-hi ya PA-nde ZO-te MBI-li, tu-ko ta-YA-ri ku-o-NGE-za MU-da e-NDA-po ki-WA-ngo cha hu-DU-ma ki-ta-ha-ki-KI-shwa",
                        "english": "Considering the interests of both parties, we are ready to extend the term provided that service levels are guaranteed.",
                        "tokens": [
                            {"text": "kwa kuzingatia", "phonetic": "kwa ku-zi-nga-TI-a", "meaning": "in consideration of", "pos": "formal frame"},
                            {"text": "endapo", "phonetic": "e-NDA-po", "meaning": "provided that / in the event that", "pos": "conjunction"},
                            {"text": "maslahi ya pande zote", "phonetic": "ma-SLA-hi ya PA-nde ZO-te", "meaning": "mutual interests of both parties", "pos": "noun phrase"},
                        ],
                    }
                ],
            },
            {
                "id": "sw-c1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Executive Sanifu Pacing & Clarity",
                "subtitle": "Maintain dignified, measured cadence across formal clauses",
                "xp_reward": 55,
                "focus_feature": "Formal Commercial Prosody",
                "items": [
                    {
                        "target": "Bila kuathiri makubaliano ya awali, ni busara kufafanua vigezo vya utekelezaji.",
                        "phonetic": "BI-la ku-a-THI-ri ma-ku-ba-li-A-no ya a-WA-li, ni bu-SA-ra ku-fa-fa-NU-a vi-GE-zo vya u-te-ke-le-ZA-ji",
                        "english": "Without prejudice to prior agreements, it is prudent to clarify the implementation criteria.",
                        "tip": "Articulate every vowel cleanly in long derived nouns like 'makubaliano' and 'utekelezaji'.",
                        "expected_contour": [0.55, 0.72, 0.6, 0.5, 0.7, 0.65, 0.3],
                    }
                ],
            },
            {
                "id": "sw-c1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Negotiating Payment Milestones",
                "subtitle": "Respond diplomatically to an enterprise procurement request",
                "xp_reward": 60,
                "prompts": [
                    {
                        "prompt_target": "Tunahitaji punguzo la asilimia ishirini kabla ya kutia saini mkataba huu.",
                        "prompt_phonetic": "tu-na-hi-TA-ji pu-NGU-zo la a-si-li-MI-a i-shi-RI-ni KA-bla ya ku-TI-a SA-i-ni m-ka-TA-ba HU-u",
                        "prompt_english": "We need a 20% discount before signing this contract.",
                        "expected_target": "Tunaweza kutoa punguzo la asilimia kumi endapo tutasaini mkataba wa miaka mitatu.",
                        "expected_phonetic": "tu-na-WE-za ku-TO-a pu-NGU-zo la a-si-li-MI-a KU-mi e-NDA-po tu-ta-SA-i-ni m-ka-TA-ba wa mi-A-ka mi-TA-tu",
                        "expected_english": "We can offer a 10% discount provided that we sign a three-year agreement.",
                    }
                ],
            },
            {
                "id": "sw-c1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Nairobi Enterprise Boardroom",
                "subtitle": "Negotiate SLA guarantees and multi-year contract terms in Kiswahili Sanifu",
                "xp_reward": 100,
                "scenario": {
                    "persona": "Dkt. Amina Hassan, Procurement Director at a regional East African bank",
                    "opening_target": "Karibu sana. Tumepitia pendekezo lenu kwa kina, lakini vifungu vya malipo na muda wa utekelezaji bado vinahitaji marekebisho.",
                    "opening_phonetic": "ka-RI-bu SA-na. tu-me-pi-TI-a pe-nde-KE-zo LE-nu kwa KI-na.",
                    "opening_english": "Welcome. We reviewed your proposal thoroughly, but the payment clauses and delivery timeline still need revision.",
                    "objectives": [
                        "Acknowledge concerns in formal Kiswahili Sanifu",
                        "Propose a conditional concession using 'endapo'",
                        "Confirm legal sign-off and next steps",
                    ],
                },
            },
        ],
    },
    # ===================== C2 MASTERY =====================
    {
        "id": "sw-c2-u1",
        "language_code": "sw",
        "cefr_level": "C2",
        "exam_badge": "CHAKITA C2",
        "order": 1,
        "title": "EAC Summit Rhetoric, Diplomacy & Classical Idioms",
        "description": "Command near-native parliamentary, broadcast, and diplomatic Kiswahili with effortless rhetorical poise.",
        "domain": "Leadership & Rhetoric",
        "lessons": [
            {
                "id": "sw-c2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Diplomatic Rhetoric & Classical Idioms (Nahau)",
                "subtitle": "Craft memorable keynote and policy statements in Kiswahili",
                "xp_reward": 60,
                "grammar_note": "C2 orators combine elevated Sanifu vocabulary ('ustawi endelevu', 'mshikamano wa kikanda') with resonant Nahau idioms.",
                "items": [
                    {
                        "target": "Badala ya kuiona mabadiliko ya kiteknolojia kama tishio, yatupasa kuyageuza kuwa chachu ya ustawi endelevu Afrika Mashariki.",
                        "phonetic": "ba-DA-la ya ku-i-O-na ma-ba-di-LI-ko ya ki-te-kno-lo-JI-a KA-ma ti-SHI-o, ya-tu-PA-sa ku-ya-ge-U-za KU-wa CHA-chu ya u-STA-wi e-nde-LE-vu",
                        "english": "Rather than viewing technological change as a threat, we must turn it into a catalyst for sustainable prosperity in East Africa.",
                        "tokens": [
                            {"text": "yatupasa", "phonetic": "ya-tu-PA-sa", "meaning": "it behooves us / we must (elevated)", "pos": "formal verb"},
                            {"text": "chachu ya ustawi", "phonetic": "CHA-chu ya u-STA-wi", "meaning": "catalyst for prosperity", "pos": "rhetorical idiom"},
                        ],
                    }
                ],
            },
            {
                "id": "sw-c2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Broadcast & Summit Keynote Cadence",
                "subtitle": "Project resonant authority with measured rhetorical pauses",
                "xp_reward": 60,
                "focus_feature": "Diplomatic Oratory Prosody",
                "items": [
                    {
                        "target": "Uongozi wa kweli haupimwi kwa maneno matupu, bali kwa matendo yanayogusa maisha ya wananchi.",
                        "phonetic": "u-o-NGO-zi wa KWE-li ha-u-PI-mwi kwa ma-NE-no ma-TU-pu, BA-li kwa ma-TE-ndo ya-na-yo-GU-sa ma-I-sha ya wa-na-N-chi",
                        "english": "True leadership is not measured by empty words, but by actions that touch citizens' lives.",
                        "tip": "Deliver 'bali kwa matendo' after a crisp 250ms pause to land the rhetorical pivot cleanly.",
                        "expected_contour": [0.58, 0.76, 0.52, 0.45, 0.82, 0.62, 0.28],
                    }
                ],
            },
            {
                "id": "sw-c2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Responding to a Policy Panel Question",
                "subtitle": "Synthesize regional trade and innovation policy live",
                "xp_reward": 65,
                "prompts": [
                    {
                        "prompt_target": "Wakosoaji wanadai kuwa sera mpya ya biashara inaweza kuwaumiza wafanyabiashara wadogo. Unajibu nini?",
                        "prompt_phonetic": "wa-ko-so-A-ji wa-na-DA-i KU-wa SE-ra M-pya ya bi-a-SHA-ra i-na-WE-za ku-wa-u-MI-za wa-fa-nya-bi-a-SHA-ra wa-DO-go",
                        "prompt_english": "Critics argue that the new trade policy could hurt small businesses. How do you respond?",
                        "expected_target": "Tunaelewa wasiwasi huo kikamilifu; ndiyo maana tumeweka mfuko maalum wa kuwasaidia wajasiriamali wadogo katika kipindi cha mpito.",
                        "expected_phonetic": "tu-na-e-LE-wa wa-si-WA-si HU-o ki-ka-mi-LI-fu; NDI-yo ma-A-na tu-me-WE-ka m-FU-ko ma-A-lum",
                        "expected_english": "We fully understand that concern; that is precisely why we established a dedicated fund to support small entrepreneurs during the transition.",
                    }
                ],
            },
            {
                "id": "sw-c2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: East African Community Leadership Forum",
                "subtitle": "Deliver closing remarks and field unscripted C2 Kiswahili press Q&A",
                "xp_reward": 120,
                "scenario": {
                    "persona": "Prof. Mwangi, moderator at the Nairobi Regional Innovation & Trade Summit",
                    "opening_target": "Wageni waheshimiwa, asanteni sana. Kwa mtazamo wako, ni nguzo zipi muhimu zaidi za kuimarisha biashara ya kidijitali Afrika Mashariki katika muongo ujao?",
                    "opening_phonetic": "wa-GE-ni wa-he-shi-MI-wa, a-sa-NTE-ni SA-na. kwa m-ta-ZA-mo WA-ko, ni NGU-zo ZI-pi mu-HI-mu za-I-di?",
                    "opening_english": "Honored guests, thank you. In your view, what are the most critical pillars for strengthening digital trade in East Africa over the next decade?",
                    "objectives": [
                        "Address the panel with formal Kiswahili protocol",
                        "Articulate a structured multi-point thesis in elevated Sanifu",
                        "Close with a resonant Methali or memorable synthesis",
                    ],
                },
            },
        ],
    },
]
