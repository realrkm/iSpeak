"""Curated Spanish (LatAm & Castilian) curriculum from A1 Beginner to C2 Mastery."""
from __future__ import annotations

SPANISH_UNITS = [
    # ===================== A1 UNIT 0: ALPHABET & NUMBERS =====================
    {
        "id": "es-a1-u0",
        "language_code": "es",
        "cefr_level": "A1",
        "exam_badge": "DELE A1",
        "order": 1,
        "title": "Spanish Alphabet, Pure Vowels & Numbers 0–100",
        "description": "Master the 27-letter Spanish alphabet (including Ñ, LL, RR, silent H) and pronounce numbers 0–100 with native clarity.",
        "domain": "Foundations: Letters & Numbers",
        "lessons": [
            {
                "id": "es-a1-u0-l1",
                "stage_type": "vocab_builder",
                "title": "Letters, Special Consonants & Numbers",
                "subtitle": "3D Flashcards & Quiz for Spanish letters and numbers 0–100",
                "xp_reward": 35,
                "grammar_note": "Spanish vowels (A, E, I, O, U) are always pure and crisp. The letter H is completely silent ('hola' = O-la), Ñ sounds like 'ny' in 'canyon', and in Spain Z/Ce/Ci uses the soft 'th' distinción.",
                "items": [
                    {
                        "target": "A · E · I · O · U (Las cinco vocales puras)",
                        "phonetic": "ah · eh · ee · oh · oo",
                        "english": "A, E, I, O, U — The five pure Spanish vowels",
                        "tokens": [
                            {"text": "A (ah)", "phonetic": "/a/ as in 'father'", "meaning": "Always open 'ah'", "pos": "vowel"},
                            {"text": "E (eh)", "phonetic": "/e/ as in 'met'", "meaning": "Never 'ey'", "pos": "vowel"},
                            {"text": "I (ee)", "phonetic": "/i/ as in 'machine'", "meaning": "Short crisp 'ee'", "pos": "vowel"},
                            {"text": "O (oh)", "phonetic": "/o/ as in 'more'", "meaning": "Never 'ow'", "pos": "vowel"},
                            {"text": "U (oo)", "phonetic": "/u/ as in 'flute'", "meaning": "Rounded 'oo'", "pos": "vowel"},
                        ],
                    },
                    {
                        "target": "Ñ (eñe) · LL (doble ele) · RR (doble erre) · H (hache muda)",
                        "phonetic": "E-ñe (ny) · YO/LYO · RRR (trill) · H (silent)",
                        "english": "Signature Spanish letters: Ñ, LL, RR, and silent H",
                        "tokens": [
                            {"text": "Ñ (mañana)", "phonetic": "ma-ÑA-na", "meaning": "'ny' sound (tomorrow)", "pos": "letter"},
                            {"text": "H (hola)", "phonetic": "O-la", "meaning": "Always silent", "pos": "letter"},
                            {"text": "J (jugo)", "phonetic": "HU-go", "meaning": "Crisp breathy 'h'", "pos": "letter"},
                        ],
                    },
                    {
                        "target": "cero, uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve, diez",
                        "variant_alt": "cero (θe-ro), uno, dos, tres, cuatro, cinco (θin-ko), seis, siete, ocho, nueve, diez (dyeθ)",
                        "phonetic": "SE-ro, U-no, dos, tres, KWA-tro, SIN-ko, seys, SYE-te, O-cho, NWE-be, dyes",
                        "english": "Numbers 0 through 10",
                        "tokens": [
                            {"text": "cero (0)", "phonetic": "SE-ro / THE-ro", "meaning": "zero", "pos": "number"},
                            {"text": "cinco (5)", "phonetic": "SIN-ko / THIN-ko", "meaning": "five", "pos": "number"},
                            {"text": "siete (7)", "phonetic": "SYE-te", "meaning": "seven", "pos": "number"},
                            {"text": "diez (10)", "phonetic": "dyes / dyeth", "meaning": "ten", "pos": "number"},
                        ],
                    },
                    {
                        "target": "quince (15), veinte (20), treinta (30), cincuenta (50), cien (100)",
                        "variant_alt": "quince (15), veinte (20), treinta (30), cincuenta (50), cien (100)",
                        "phonetic": "KIN-se, BEYN-te, TREYN-ta, sin-KWEN-ta, syen",
                        "english": "Key benchmark numbers: 15, 20, 30, 50, and 100",
                        "tokens": [
                            {"text": "quince", "phonetic": "KIN-se", "meaning": "15 (qu = hard 'k')", "pos": "number"},
                            {"text": "veinte", "phonetic": "BEYN-te", "meaning": "20 (v sounds like soft 'b')", "pos": "number"},
                            {"text": "cincuenta", "phonetic": "sin-KWEN-ta", "meaning": "50", "pos": "number"},
                            {"text": "cien", "phonetic": "syen", "meaning": "100", "pos": "number"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "How is the Spanish letter 'H' pronounced in 'hola' and 'hotel'?",
                        "audio_text": "hola, hotel",
                        "options": [
                            "Completely silent (O-la, o-TEL)",
                            "Like a strong English 'H' (HO-la)",
                            "Like a rolled 'R'",
                            "Like 'ch' in 'chair'",
                        ],
                        "correct_index": 0,
                        "explanation": "Spanish 'H' (hache) is always silent unless paired as 'ch'.",
                    },
                    {
                        "question": "Listen and pick the correct meaning for 'quince' and 'cincuenta':",
                        "audio_text": "quince, cincuenta",
                        "options": [
                            "5 and 15",
                            "15 and 50",
                            "50 and 100",
                            "14 and 40",
                        ],
                        "correct_index": 1,
                        "explanation": "'quince' (KIN-se) is 15 and 'cincuenta' (sin-KWEN-ta) is 50.",
                    },
                    {
                        "question": "Which letter makes the 'ny' sound in 'mañana' and 'español'?",
                        "audio_text": "mañana, español",
                        "options": ["N", "Ñ (eñe)", "LL", "J"],
                        "correct_index": 1,
                        "explanation": "Ñ (eñe) is its own letter in the Spanish alphabet pronounced like 'ny' in 'canyon'.",
                    },
                ],
            },
            {
                "id": "es-a1-u0-l2",
                "stage_type": "phonetics_lab",
                "title": "Alphabet & Number Pronunciation Lab",
                "subtitle": "Practice pure vowels, Ñ/J consonants, and crisp number stress",
                "xp_reward": 35,
                "focus_feature": "Spanish Letters & Cardinal Number Stress",
                "items": [
                    {
                        "target": "A, E, I, O, U — mañana, año, español",
                        "phonetic": "ah, eh, ee, oh, oo — ma-ÑA-na, A-ño, es-pa-ÑOL",
                        "english": "Five pure vowels + Ñ practice",
                        "tip": "Keep each vowel pure with zero English glide. Press the middle of your tongue gently to the palate for Ñ.",
                        "expected_contour": [0.6, 0.65, 0.7, 0.55, 0.45, 0.72, 0.4],
                    },
                    {
                        "target": "cero, cinco, siete, quince, veinte, cien",
                        "phonetic": "SE-ro, SIN-ko, SYE-te, KIN-se, BEYN-te, syen",
                        "english": "0, 5, 7, 15, 20, 100",
                        "tip": "Pronounce 'v' in 'veinte' softly like a light 'b', and keep 'qu' in 'quince' a crisp 'k' (never 'kw').",
                        "expected_contour": [0.7, 0.35, 0.72, 0.35, 0.75, 0.38, 0.7, 0.4],
                    },
                ],
            },
            {
                "id": "es-a1-u0-l3",
                "stage_type": "guided_speaking",
                "title": "Spelling Names & Saying Numbers Aloud",
                "subtitle": "Practice spelling aloud and stating prices/room numbers",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "¿Cuál es su número de habitación y cuánto cuesta el café?",
                        "prompt_phonetic": "¿kwal es su NÚ-me-ro de a-bi-ta-SYÓN i KWAN-to KWES-ta el ka-FÉ?",
                        "prompt_english": "What is your room number and how much does the coffee cost?",
                        "expected_target": "Mi habitación es la doscientos quince y el café cuesta cincuenta pesos.",
                        "expected_phonetic": "mi a-bi-ta-SYÓN es la do-SYEN-tos KIN-se i el ka-FÉ KWES-ta sin-KWEN-ta PE-sos",
                        "expected_english": "My room is 215 and the coffee costs 50 pesos.",
                    }
                ],
            },
            {
                "id": "es-a1-u0-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Spelling & Phone Number Check-In",
                "subtitle": "Spell your name letter-by-letter and share your phone digits aloud",
                "xp_reward": 55,
                "scenario": {
                    "persona": "Clara, a friendly Spanish receptionist registering your visitor pass",
                    "opening_target": "¡Hola! Para registrar su pase, ¿cómo se deletrea su apellido y cuál es su número de teléfono?",
                    "opening_phonetic": "O-la! PA-ra re-his-TRAR su PA-se, ¿KO-mo se de-le-TRE-a su a-pe-YI-do i kwal es su NÚ-me-ro de te-LÉ-fo-no?",
                    "opening_english": "Hello! To register your pass, how do you spell your last name and what is your phone number?",
                    "objectives": [
                        "Spell your name using Spanish letter names",
                        "Say at least four digits clearly in Spanish",
                        "Confirm a room or pass number between 10 and 100",
                    ],
                },
            },
        ],
    },
    # ===================== A1 BEGINNER =====================
    {
        "id": "es-a1-u1",
        "language_code": "es",
        "cefr_level": "A1",
        "exam_badge": "DELE A1",
        "order": 2,
        "title": "First Greetings & Café Essentials",
        "description": "Master pure Spanish vowels, polite greetings, and ordering coffee or pastries with confidence.",
        "domain": "Daily Life",
        "lessons": [
            {
                "id": "es-a1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Greetings & Polite Requests",
                "subtitle": "Core phrases for meeting people and ordering politely",
                "xp_reward": 30,
                "grammar_note": "Spanish uses 'por favor' (please) and 'quisiera' (I would like) to sound warm and polite. In Spain, 'vale' is common for 'okay', while Latin America favors 'está bien' or 'claro'.",
                "items": [
                    {
                        "target": "Buenos días, quisiera un café con leche, por favor.",
                        "variant_alt": "Buenos días, me pones un café con leche, por favor.",
                        "phonetic": "BWE-nos DÍ-as, ki-SYE-ra un ka-FÉ kon LE-che, por fa-VOR",
                        "english": "Good morning, I would like a coffee with milk, please.",
                        "tokens": [
                            {"text": "Buenos días", "phonetic": "BWE-nos DÍ-as", "meaning": "Good morning", "pos": "greeting"},
                            {"text": "quisiera", "phonetic": "ki-SYE-ra", "meaning": "I would like (polite)", "pos": "verb"},
                            {"text": "un café con leche", "phonetic": "un ka-FÉ kon LE-che", "meaning": "a coffee with milk", "pos": "noun phrase"},
                            {"text": "por favor", "phonetic": "por fa-VOR", "meaning": "please", "pos": "adverb"},
                        ],
                    },
                    {
                        "target": "Mucho gusto, me llamo Elena. ¿Cómo está usted?",
                        "variant_alt": "Encantada, me llamo Elena. ¿Qué tal estás?",
                        "phonetic": "MU-cho GUS-to, me YA-mo e-LE-na. ¿KO-mo es-TÁ us-TED?",
                        "english": "Nice to meet you, my name is Elena. How are you (formal)?",
                        "tokens": [
                            {"text": "Mucho gusto", "phonetic": "MU-cho GUS-to", "meaning": "Nice to meet you", "pos": "expression"},
                            {"text": "me llamo", "phonetic": "me YA-mo", "meaning": "my name is", "pos": "verb"},
                            {"text": "¿Cómo está usted?", "phonetic": "KO-mo es-TÁ us-TED", "meaning": "How are you? (formal)", "pos": "question"},
                        ],
                    },
                    {
                        "target": "La cuenta, por favor. Muchas gracias.",
                        "variant_alt": "La cuenta cuando puedas, por favor. Muchas gracias.",
                        "phonetic": "la KWEN-ta, por fa-VOR. MU-chas GRA-syas",
                        "english": "The bill, please. Thank you very much.",
                        "tokens": [
                            {"text": "La cuenta", "phonetic": "la KWEN-ta", "meaning": "The bill / check", "pos": "noun"},
                            {"text": "Muchas gracias", "phonetic": "MU-chas GRA-syas", "meaning": "Thank you very much", "pos": "expression"},
                        ],
                    },
                ],
            },
            {
                "id": "es-a1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Pure Vowels & Tap vs. Trill R",
                "subtitle": "Distinguish crisp vowels and single 'r' vs. rolled 'rr'",
                "xp_reward": 35,
                "focus_feature": "Spanish Vowel Purity & Rhotic Contrast",
                "items": [
                    {
                        "target": "pero / perro",
                        "phonetic": "PE-ro (tap) / PE-rro (trill)",
                        "english": "but / dog",
                        "tip": "Keep vowels short without sliding into 'ey' or 'ow'. For 'perro', vibrate the tongue tip against the alveolar ridge.",
                        "expected_contour": [0.7, 0.35, 0.72, 0.32],
                    },
                    {
                        "target": "caro / carro",
                        "phonetic": "KA-ro (tap) / KA-rro (trill)",
                        "english": "expensive / car",
                        "tip": "Single 'r' taps once lightly like the 'tt' in American English 'butter'. Double 'rr' sustains 2–3 quick tongue taps.",
                        "expected_contour": [0.72, 0.34, 0.75, 0.3],
                    },
                    {
                        "target": "hablo / habló",
                        "phonetic": "A-blo (stress 1st) / a-BLÓ (stress 2nd)",
                        "english": "I speak / he or she spoke",
                        "tip": "Accent marks shift both syllable stress and verb tense! Raise pitch and energy sharply on the accented 'ó'.",
                        "expected_contour": [0.78, 0.32, 0.35, 0.85],
                    },
                ],
            },
            {
                "id": "es-a1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Ordering at a Neighborhood Café",
                "subtitle": "Respond aloud to realistic barista prompts",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "¡Hola! Bienvenido a Café Sol. ¿Qué le gustaría tomar hoy?",
                        "prompt_phonetic": "O-la! byen-be-NI-do a ka-FÉ sol. ¿ké le gus-ta-RÍ-a to-MAR oy?",
                        "prompt_english": "Hello! Welcome to Café Sol. What would you like to drink today?",
                        "expected_target": "Buenos días, quisiera un café con leche y un pan dulce, por favor.",
                        "expected_phonetic": "BWE-nos DÍ-as, ki-SYE-ra un ka-FÉ kon LE-che i un pan DUL-se, por fa-VOR",
                        "expected_english": "Good morning, I would like a coffee with milk and a sweet pastry, please.",
                    },
                    {
                        "prompt_target": "¿Para tomar aquí o para llevar?",
                        "prompt_phonetic": "¿PA-ra to-MAR a-KÍ o PA-ra ye-VAR?",
                        "prompt_english": "For here or to go?",
                        "expected_target": "Para llevar, por favor. ¿Cuánto cuesta en total?",
                        "expected_phonetic": "PA-ra ye-VAR, por fa-VOR. ¿KWAN-to KWES-ta en to-TAL?",
                        "expected_english": "To go, please. How much is it in total?",
                    },
                ],
            },
            {
                "id": "es-a1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Morning Café Order",
                "subtitle": "Hold a live voice conversation with Sofía the barista",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Sofía, a friendly neighborhood barista in Mexico City (or Madrid in Castilian mode)",
                    "opening_target": "¡Buenos días! Bienvenido a nuestra cafetería. ¿Qué desea pedir esta mañana?",
                    "opening_phonetic": "BWE-nos DÍ-as! byen-be-NI-do a NWES-tra ka-fe-te-RÍ-a. ¿ké de-SE-a pe-DIR ES-ta ma-ÑA-na?",
                    "opening_english": "Good morning! Welcome to our coffee shop. What would you like to order this morning?",
                    "objectives": [
                        "Greet the barista politely in Spanish",
                        "Order a drink and one food item",
                        "Ask for the total price and say thank you",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 3: PRONOUNS, SER/ESTAR & CORE VERBS =====================
    {
        "id": "es-a1-u2",
        "language_code": "es",
        "cefr_level": "A1",
        "exam_badge": "DELE A1",
        "order": 3,
        "title": "Pronouns, Ser vs. Estar & Core Sentence Building",
        "description": "Think like a Spanish speaker from day one: master grammatical gender, Ser vs. Estar, Tener, and core question words.",
        "domain": "Core Grammar & Structure",
        "lessons": [
            {
                "id": "es-a1-u2-l1",
                "stage_type": "vocab_builder",
                "title": "Ser vs. Estar, Gender & Question Words",
                "subtitle": "Master the two 'to be' verbs and build real sentences",
                "xp_reward": 40,
                "grammar_note": "Use SER for permanent identity, origin, and profession ('Soy ingeniero'). Use ESTAR for location and temporary feelings/states ('Estoy en Madrid, estoy feliz'). Use TENER for age and hunger ('Tengo veinte años').",
                "items": [
                    {
                        "target": "Yo soy estudiante, pero hoy estoy muy cansado.",
                        "variant_alt": "Soy estudiante, pero hoy estoy muy cansado.",
                        "phonetic": "yo soy es-tu-DYAN-te, PE-ro oy es-TOY mwi kan-SA-do",
                        "english": "I am a student (identity: ser), but today I am very tired (state: estar).",
                        "tokens": [
                            {"text": "Yo soy", "phonetic": "yo soy", "meaning": "I am (identity/origin)", "pos": "verb (ser)"},
                            {"text": "estudiante", "phonetic": "es-tu-DYAN-te", "meaning": "student", "pos": "noun"},
                            {"text": "pero hoy", "phonetic": "PE-ro oy", "meaning": "but today", "pos": "conjunction"},
                            {"text": "estoy cansado", "phonetic": "es-TOY kan-SA-do", "meaning": "I am tired (state)", "pos": "verb (estar)"},
                        ],
                    },
                    {
                        "target": "El libro está en la mesa y la ventana está abierta.",
                        "phonetic": "el LI-bro es-TÁ en la ME-sa i la ben-TA-na es-TÁ a-BYER-ta",
                        "english": "The book is on the table and the window is open.",
                        "tokens": [
                            {"text": "El libro", "phonetic": "el LI-bro", "meaning": "the book (masculine)", "pos": "noun"},
                            {"text": "está en", "phonetic": "es-TÁ en", "meaning": "is located on/in", "pos": "verb (estar)"},
                            {"text": "la mesa", "phonetic": "la ME-sa", "meaning": "the table (feminine)", "pos": "noun"},
                            {"text": "abierta", "phonetic": "a-BYER-ta", "meaning": "open (fem. agreement)", "pos": "adjective"},
                        ],
                    },
                    {
                        "target": "¿Dónde vives? Tengo veinticinco años y tengo hambre.",
                        "variant_alt": "¿Dónde vives? Tengo veinticinco años y tengo hambre.",
                        "phonetic": "¿DON-de BI-bes? TEN-go beyn-ti-SIN-ko A-ños i TEN-go AM-bre",
                        "english": "Where do you live? I am 25 years old and I am hungry.",
                        "tokens": [
                            {"text": "¿Dónde?", "phonetic": "DON-de", "meaning": "Where?", "pos": "question"},
                            {"text": "Tengo años", "phonetic": "TEN-go A-ños", "meaning": "I am ... years old (lit. I have)", "pos": "verb (tener)"},
                            {"text": "tengo hambre", "phonetic": "TEN-go AM-bre", "meaning": "I am hungry", "pos": "idiom"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "Which verb completes 'Madrid ____ en España' (location)?",
                        "audio_text": "Madrid está en España",
                        "options": ["es (ser)", "está (estar)", "tiene (tener)", "hay"],
                        "correct_index": 1,
                        "explanation": "Locations ALWAYS use ESTAR, even when a city never moves!",
                    },
                    {
                        "question": "How do you say 'I am 30 years old' naturally in Spanish?",
                        "audio_text": "Tengo treinta años",
                        "options": ["Soy treinta años", "Estoy treinta años", "Tengo treinta años", "Hago treinta años"],
                        "correct_index": 2,
                        "explanation": "Spanish uses TENER ('to have') for age: Tengo treinta años.",
                    },
                    {
                        "question": "Why does 'la ventana abierta' end in '-a'?",
                        "audio_text": "la ventana está abierta",
                        "options": [
                            "Adjectives match the feminine gender of 'la ventana'",
                            "All Spanish adjectives end in '-a'",
                            "It indicates past tense",
                            "It is plural",
                        ],
                        "correct_index": 0,
                        "explanation": "Spanish articles and adjectives agree in gender and number with the noun.",
                    },
                ],
            },
            {
                "id": "es-a1-u2-l2",
                "stage_type": "phonetics_lab",
                "title": "Question Word Stress & Soft B/V",
                "subtitle": "Deliver crisp accented question words and natural soft B/V",
                "xp_reward": 35,
                "focus_feature": "Interrogative Stress & Bilabial B/V",
                "items": [
                    {
                        "target": "¿Qué? · ¿Quién? · ¿Dónde? · ¿Cuándo? · ¿Por qué?",
                        "phonetic": "ké · kyen · DON-de · KWAN-do · por KÉ",
                        "english": "What? · Who? · Where? · When? · Why?",
                        "tip": "All Spanish question words carry a written accent and receive a strong pitch peak.",
                        "expected_contour": [0.8, 0.78, 0.82, 0.4, 0.8, 0.4, 0.45, 0.85],
                    },
                ],
            },
            {
                "id": "es-a1-u2-l3",
                "stage_type": "guided_speaking",
                "title": "Introducing Yourself with Ser, Estar & Tener",
                "subtitle": "Combine identity, origin, age, and mood in one fluent response",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "¡Hola! ¿De dónde eres, a qué te dedicas y cómo estás hoy?",
                        "prompt_phonetic": "O-la! ¿de DON-de E-res, a ké te de-DI-kas i KO-mo es-TÁS oy?",
                        "prompt_english": "Hi! Where are you from, what do you do, and how are you today?",
                        "expected_target": "Soy de Canadá, soy diseñador y hoy estoy muy contento.",
                        "expected_phonetic": "soy de ka-na-DÁ, soy di-se-ña-DOR i oy es-TOY mwi kon-TEN-to",
                        "expected_english": "I am from Canada, I am a designer, and today I am very happy.",
                    }
                ],
            },
            {
                "id": "es-a1-u2-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: First Day at a Spanish Language Exchange",
                "subtitle": "Introduce your background, location, and ask questions using Ser/Estar/Tener",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Diego, a warm host at a local Spanish-English language exchange meetup",
                    "opening_target": "¡Bienvenido al intercambio! ¿Cómo te llamas, de dónde eres y cómo estás hoy?",
                    "opening_phonetic": "byen-be-NI-do al in-ter-KAM-byo! ¿KO-mo te YA-mas, de DON-de E-res i KO-mo es-TÁS oy?",
                    "opening_english": "Welcome to the exchange! What is your name, where are you from, and how are you today?",
                    "objectives": [
                        "State your origin or profession using SER",
                        "Describe how you feel or where you are using ESTAR",
                        "Ask Diego a question using ¿Dónde?, ¿Qué?, or ¿Cuántos?",
                    ],
                },
            },
        ],
    },
    # ===================== A1 UNIT 4: TIME, DAYS & DAILY ROUTINE =====================
    {
        "id": "es-a1-u3",
        "language_code": "es",
        "cefr_level": "A1",
        "exam_badge": "DELE A1",
        "order": 4,
        "title": "Time, Days of the Week & Daily Routine",
        "description": "Tell time naturally, master days of the week, and conjugate regular -ar, -er, and -ir verbs in daily life.",
        "domain": "Time & Daily Life",
        "lessons": [
            {
                "id": "es-a1-u3-l1",
                "stage_type": "vocab_builder",
                "title": "Telling Time, Days & Regular Present Verbs",
                "subtitle": "3D Flashcards, Quiz & Games for daily schedules",
                "xp_reward": 40,
                "grammar_note": "Days of the week in Spanish are lowercase ('lunes, martes...') and use 'el' for 'on' ('el lunes' = on Monday). Regular present verbs follow crisp patterns: hablar→hablo, comer→como, vivir→vivo.",
                "items": [
                    {
                        "target": "Son las ocho y media de la mañana.",
                        "phonetic": "son las O-cho i ME-dya de la ma-ÑA-na",
                        "english": "It is 8:30 in the morning.",
                        "tokens": [
                            {"text": "Son las ocho", "phonetic": "son las O-cho", "meaning": "It is eight o'clock", "pos": "time"},
                            {"text": "y media", "phonetic": "i ME-dya", "meaning": "and a half (:30)", "pos": "time"},
                            {"text": "de la mañana", "phonetic": "de la ma-ÑA-na", "meaning": "in the morning (AM)", "pos": "phrase"},
                        ],
                    },
                    {
                        "target": "De lunes a viernes trabajo, estudio español y como en casa.",
                        "phonetic": "de LU-nes a BYER-nes tra-BA-ho, es-TU-dyo es-pa-ÑOL i KO-mo en KA-sa",
                        "english": "From Monday to Friday I work, study Spanish, and eat at home.",
                        "tokens": [
                            {"text": "De lunes a viernes", "phonetic": "de LU-nes a BYER-nes", "meaning": "Monday to Friday", "pos": "phrase"},
                            {"text": "trabajo", "phonetic": "tra-BA-ho", "meaning": "I work (-ar verb)", "pos": "verb"},
                            {"text": "como", "phonetic": "KO-mo", "meaning": "I eat (-er verb)", "pos": "verb"},
                        ],
                    },
                    {
                        "target": "Los sábados y domingos vivo tranquilo con mi familia.",
                        "phonetic": "los SÁ-ba-dos i do-MIN-gos BI-bo tran-KI-lo kon mi fa-MI-lya",
                        "english": "On Saturdays and Sundays I live peacefully with my family.",
                        "tokens": [
                            {"text": "Los sábados", "phonetic": "los SÁ-ba-dos", "meaning": "On Saturdays", "pos": "time"},
                            {"text": "vivo", "phonetic": "BI-bo", "meaning": "I live (-ir verb)", "pos": "verb"},
                            {"text": "con mi familia", "phonetic": "kon mi fa-MI-lya", "meaning": "with my family", "pos": "phrase"},
                        ],
                    },
                ],
                "quizzes": [
                    {
                        "question": "How do you say 'It is 1:15' in Spanish (singular hour)?",
                        "audio_text": "Es la una y cuarto",
                        "options": ["Son las una y cuarto", "Es la una y cuarto", "Está una y media", "Tengo una y cuarto"],
                        "correct_index": 1,
                        "explanation": "Use 'Es la una' (singular) for 1:00–1:59, and 'Son las...' for 2:00–12:59!",
                    },
                    {
                        "question": "Which phrase means 'On Mondays I study Spanish'?",
                        "audio_text": "Los lunes estudio español",
                        "options": ["En lunes estudio español", "Los lunes estudio español", "A lunes estudio español", "Por lunes estudio español"],
                        "correct_index": 1,
                        "explanation": "Spanish uses 'el lunes' (on Monday) and 'los lunes' (on Mondays)—never 'en lunes'.",
                    },
                ],
            },
            {
                "id": "es-a1-u3-l2",
                "stage_type": "phonetics_lab",
                "title": "Days & Routine Rhythm",
                "subtitle": "Keep weekday stress crisp, especially miércoles & sábado",
                "xp_reward": 35,
                "focus_feature": "Antepenultimate Stress (Esdrújulas)",
                "items": [
                    {
                        "target": "lunes, martes, miércoles, jueves, viernes, sábado, domingo",
                        "phonetic": "LU-nes, MAR-tes, MYÉR-ko-les, HWE-bes, BYER-nes, SÁ-ba-do, do-MIN-go",
                        "english": "Monday through Sunday",
                        "tip": "Hit the accented first syllable sharply on 'MYÉR-ko-les' and 'SÁ-ba-do'.",
                        "expected_contour": [0.7, 0.35, 0.72, 0.35, 0.85, 0.3, 0.72, 0.35, 0.84, 0.3],
                    }
                ],
            },
            {
                "id": "es-a1-u3-l3",
                "stage_type": "guided_speaking",
                "title": "Sharing Your Weekly Schedule",
                "subtitle": "Describe what time you wake up and study aloud",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "¿A qué hora trabajas y qué haces los fines de semana?",
                        "prompt_phonetic": "¿a ké O-ra tra-BA-has i ké A-ses los FI-nes de se-MA-na?",
                        "prompt_english": "What time do you work and what do you do on weekends?",
                        "expected_target": "Trabajo a las nueve de la mañana y los sábados descanso con mi familia.",
                        "expected_phonetic": "tra-BA-ho a las NWE-be de la ma-ÑA-na i los SÁ-ba-dos des-KAN-so kon mi fa-MI-lya",
                        "expected_english": "I work at 9 AM and on Saturdays I rest with my family.",
                    }
                ],
            },
            {
                "id": "es-a1-u3-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Planning a Weekend Meetup",
                "subtitle": "Coordinate day, time, and activity with your Spanish friend",
                "xp_reward": 60,
                "scenario": {
                    "persona": "Mateo, your Spanish friend trying to schedule coffee or lunch this week",
                    "opening_target": "¡Hola! ¿Qué día estás libre esta semana y a qué hora nos vemos?",
                    "opening_phonetic": "O-la! ¿ké DÍ-a es-TÁS LI-bre ES-ta se-MA-na i a ké O-ra nos BE-mos?",
                    "opening_english": "Hi! What day are you free this week and what time should we meet?",
                    "objectives": [
                        "Name a day of the week using 'el' or 'los'",
                        "Propose a specific time using 'a las...'",
                        "Describe one part of your routine using a regular present verb",
                    ],
                },
            },
        ],
    },
    # ===================== A2 ELEMENTARY =====================
    {
        "id": "es-a2-u1",
        "language_code": "es",
        "cefr_level": "A2",
        "exam_badge": "DELE A2",
        "order": 1,
        "title": "Navigating City Transit & Hotel Check-In",
        "description": "Handle check-ins, past-tense travel stories, and asking clear directions.",
        "domain": "Travel & Mobility",
        "lessons": [
            {
                "id": "es-a2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Reservations & Directions",
                "subtitle": "Essential travel structures with preterite & polite questions",
                "xp_reward": 35,
                "grammar_note": "Use 'tengo una reserva a nombre de...' for check-in, and '¿Podría decirme cómo llegar a...?' for polite directions.",
                "items": [
                    {
                        "target": "Tengo una reserva para tres noches a nombre de Carlos.",
                        "variant_alt": "Tengo una reserva de tres noches a nombre de Carlos.",
                        "phonetic": "TEN-go U-na re-SER-ba PA-ra tres NO-ches a NOM-bre de KAR-los",
                        "english": "I have a reservation for three nights under the name Carlos.",
                        "tokens": [
                            {"text": "Tengo una reserva", "phonetic": "TEN-go U-na re-SER-ba", "meaning": "I have a reservation", "pos": "phrase"},
                            {"text": "a nombre de", "phonetic": "a NOM-bre de", "meaning": "under the name of", "pos": "prepositional phrase"},
                        ],
                    },
                    {
                        "target": "Disculpe, ¿podría decirme dónde está la estación de metro más cercana?",
                        "variant_alt": "Perdone, ¿me puede indicar dónde queda la estación de metro más cercana?",
                        "phonetic": "dis-KUL-pe, ¿po-DRÍ-a de-SIR-me DON-de es-TÁ la es-ta-SYÓN de ME-tro más ser-KA-na?",
                        "english": "Excuse me, could you tell me where the nearest subway station is?",
                        "tokens": [
                            {"text": "Disculpe", "phonetic": "dis-KUL-pe", "meaning": "Excuse me (formal)", "pos": "interjection"},
                            {"text": "más cercana", "phonetic": "más ser-KA-na", "meaning": "nearest / closest", "pos": "adjective"},
                        ],
                    },
                ],
            },
            {
                "id": "es-a2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Question Intonation & Stress Shifts",
                "subtitle": "Sound natural when asking polite travel questions",
                "xp_reward": 35,
                "focus_feature": "Interrogative Rising-Falling Contour",
                "items": [
                    {
                        "target": "¿A qué hora sale el próximo tren?",
                        "phonetic": "¿a ké O-ra SA-le el PRÓK-si-mo tren?",
                        "english": "What time does the next train leave?",
                        "tip": "Wh-questions in Spanish start high on 'qué' and glide smoothly downward at the end.",
                        "expected_contour": [0.45, 0.85, 0.65, 0.52, 0.6, 0.35],
                    },
                    {
                        "target": "Llegué ayer por la noche y perdí mi maleta.",
                        "phonetic": "ye-GÉ a-YER por la NO-che i per-DÍ mi ma-LE-ta",
                        "english": "I arrived last night and lost my suitcase.",
                        "tip": "Hit the final stressed vowels in 'llegué' and 'perdí' cleanly so listeners hear the past tense.",
                        "expected_contour": [0.35, 0.82, 0.5, 0.4, 0.84, 0.38],
                    },
                ],
            },
            {
                "id": "es-a2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Checking In & Requesting Amenities",
                "subtitle": "Practice handling a room change request smoothly",
                "xp_reward": 40,
                "prompts": [
                    {
                        "prompt_target": "Buenas tardes, bienvenido al Hotel Mirador. ¿Tiene reservación?",
                        "prompt_phonetic": "BWE-nas TAR-des, byen-be-NI-do al o-TEL mi-ra-DOR. ¿TYE-ne re-ser-ba-SYÓN?",
                        "prompt_english": "Good afternoon, welcome to Hotel Mirador. Do you have a reservation?",
                        "expected_target": "Sí, tengo una reservación para tres noches y quisiera una habitación tranquila.",
                        "expected_phonetic": "sí, TEN-go U-na re-ser-ba-SYÓN PA-ra tres NO-ches i ki-SYE-ra U-na a-bi-ta-SYÓN tran-KI-la",
                        "expected_english": "Yes, I have a reservation for three nights and I would like a quiet room.",
                    }
                ],
            },
            {
                "id": "es-a2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Hotel Front Desk",
                "subtitle": "Resolve a check-in issue and ask for breakfast & transit tips",
                "xp_reward": 65,
                "scenario": {
                    "persona": "Mateo, front-desk receptionist at Hotel Mirador",
                    "opening_target": "Buenas tardes, bienvenido al Hotel Mirador. ¿En qué puedo ayudarle hoy?",
                    "opening_phonetic": "BWE-nas TAR-des, byen-be-NI-do al o-TEL mi-ra-DOR. ¿en ké PWE-do a-yu-DAR-le oy?",
                    "opening_english": "Good afternoon, welcome to Hotel Mirador. How can I help you today?",
                    "objectives": [
                        "Confirm your reservation dates",
                        "Ask what time breakfast is served",
                        "Ask how to reach the nearest metro station",
                    ],
                },
            },
        ],
    },
    # ===================== B1 INTERMEDIATE =====================
    {
        "id": "es-b1-u1",
        "language_code": "es",
        "cefr_level": "B1",
        "exam_badge": "DELE B1",
        "order": 1,
        "title": "Workplace Collaboration & Opinions",
        "description": "Share ideas in team meetings, justify proposals, and navigate polite disagreement.",
        "domain": "Workplace & Communication",
        "lessons": [
            {
                "id": "es-b1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Expressing Opinions & Proposals",
                "subtitle": "Connectors and introductory subjunctive triggers",
                "xp_reward": 40,
                "grammar_note": "Use indicative after 'Creo que...' (I think that...) and subjunctive after 'No creo que...' or 'Es importante que...'.",
                "items": [
                    {
                        "target": "Desde mi punto de vista, deberíamos priorizar la experiencia del usuario.",
                        "variant_alt": "A mi modo de ver, tendríamos que priorizar la experiencia del usuario.",
                        "phonetic": "DES-de mi PUN-to de BIS-ta, de-be-RÍ-a-mos pryo-ri-SAR la eks-pe-RYEN-sya del u-SWA-ryo",
                        "english": "From my point of view, we should prioritize the user experience.",
                        "tokens": [
                            {"text": "Desde mi punto de vista", "phonetic": "DES-de mi PUN-to de BIS-ta", "meaning": "From my point of view", "pos": "discourse marker"},
                            {"text": "deberíamos priorizar", "phonetic": "de-be-RÍ-a-mos pryo-ri-SAR", "meaning": "we should prioritize", "pos": "verb phrase"},
                        ],
                    },
                    {
                        "target": "Es fundamental que revisemos el presupuesto antes del viernes.",
                        "variant_alt": "Hace falta que revisemos el presupuesto antes del viernes.",
                        "phonetic": "es fun-da-men-TAL ke re-bi-SE-mos el pre-su-PWES-to AN-tes del BYER-nes",
                        "english": "It is essential that we review the budget before Friday.",
                        "tokens": [
                            {"text": "Es fundamental que", "phonetic": "es fun-da-men-TAL ke", "meaning": "It is essential that (+ subjunctive)", "pos": "clause"},
                            {"text": "revisemos", "phonetic": "re-bi-SE-mos", "meaning": "we review (subjunctive)", "pos": "verb"},
                        ],
                    },
                ],
            },
            {
                "id": "es-b1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Connected Speech & Sinalefa",
                "subtitle": "Link adjacent vowels smoothly across word boundaries",
                "xp_reward": 40,
                "focus_feature": "Vowel Linking (Sinalefa)",
                "items": [
                    {
                        "target": "Me parece una excelente iniciativa.",
                        "phonetic": "me pa-RE-se_u-na_ek-se-LEN-te_i-ni-sya-TI-ba",
                        "english": "It seems like an excellent initiative to me.",
                        "tip": "Glide smoothly from 'parece' into 'una' and 'excelente' into 'iniciativa' without glottal stops.",
                        "expected_contour": [0.45, 0.65, 0.55, 0.72, 0.6, 0.32],
                    }
                ],
            },
            {
                "id": "es-b1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Team Standup Update",
                "subtitle": "Report progress and flag a schedule blocker aloud",
                "xp_reward": 45,
                "prompts": [
                    {
                        "prompt_target": "¿Cómo avanza el lanzamiento del producto esta semana?",
                        "prompt_phonetic": "¿KO-mo a-BAN-sa el lan-sa-MYEN-to del pro-DUK-to ES-ta se-MA-na?",
                        "prompt_english": "How is the product launch progressing this week?",
                        "expected_target": "Avanzamos bien, pero es necesario que terminemos las pruebas antes del jueves.",
                        "expected_phonetic": "a-ban-SA-mos byen, PE-ro es ne-se-SA-ryo ke ter-mi-NE-mos las PRWE-bas AN-tes del HWE-bes",
                        "expected_english": "We are progressing well, but it is necessary that we finish testing before Thursday.",
                    }
                ],
            },
            {
                "id": "es-b1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Product Sprint Planning",
                "subtitle": "Align on deadlines and push back diplomatically on scope creep",
                "xp_reward": 75,
                "scenario": {
                    "persona": "Lucía, Product Manager leading a bilingual sprint planning call",
                    "opening_target": "Hola equipo, gracias por conectarse. Quiero añadir tres funciones nuevas para este viernes, ¿qué opinas?",
                    "opening_phonetic": "O-la e-KI-po, GRA-syas por ko-nek-TAR-se. KYE-ro a-ña-DIR tres fun-SYO-nes NWE-bas PA-ra ES-te BYER-nes, ¿ké o-PI-nas?",
                    "opening_english": "Hi team, thanks for joining. I want to add three new features for this Friday, what do you think?",
                    "objectives": [
                        "Acknowledge the goal politely",
                        "Explain a technical or timeline constraint using 'pero' or 'sin embargo'",
                        "Propose a realistic alternative deadline",
                    ],
                },
            },
        ],
    },
    # ===================== B2 UPPER-INTERMEDIATE =====================
    {
        "id": "es-b2-u1",
        "language_code": "es",
        "cefr_level": "B2",
        "exam_badge": "DELE B2",
        "order": 1,
        "title": "Structured Debate & Hypothetical Scenarios",
        "description": "Use imperfect subjunctive, conditionals, and persuasive nuance in discussions.",
        "domain": "Debate & Strategy",
        "lessons": [
            {
                "id": "es-b2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Counterarguments & Conditionals",
                "subtitle": "Frame trade-offs and hypothetical outcomes clearly",
                "xp_reward": 45,
                "grammar_note": "Hypothetical 'si' clauses pair imperfect subjunctive with conditional: 'Si invirtiéramos más, lograríamos...'.",
                "items": [
                    {
                        "target": "Si invirtiéramos en automatización, reduciríamos los costos operativos a largo plazo.",
                        "variant_alt": "Si invirtiésemos en automatización, reduciríamos los costes operativos a largo plazo.",
                        "phonetic": "si in-bir-TYÉ-ra-mos en aw-to-ma-ti-sa-SYÓN, re-du-si-RÍ-a-mos los KOS-tos o-pe-ra-TI-bos a LAR-go PLA-so",
                        "english": "If we invested in automation, we would reduce operating costs in the long run.",
                        "tokens": [
                            {"text": "Si invirtiéramos", "phonetic": "si in-bir-TYÉ-ra-mos", "meaning": "If we invested (imp. subj.)", "pos": "verb"},
                            {"text": "a largo plazo", "phonetic": "a LAR-go PLA-so", "meaning": "in the long run", "pos": "idiom"},
                        ],
                    }
                ],
            },
            {
                "id": "es-b2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Contrastive Emphasis in Debate",
                "subtitle": "Use pitch peaks to highlight trade-offs cleanly",
                "xp_reward": 45,
                "focus_feature": "Contrastive Focus Prosody",
                "items": [
                    {
                        "target": "No se trata solo de velocidad, sino de sostenibilidad.",
                        "phonetic": "no se TRA-ta SO-lo de be-lo-si-DAD, si-NO de sos-te-ni-bi-li-DAD",
                        "english": "It is not just about speed, but rather sustainability.",
                        "tip": "Pause briefly before 'sino' and lift pitch on the stressed final syllable of 'sostenibilidad'.",
                        "expected_contour": [0.5, 0.7, 0.4, 0.55, 0.82, 0.35],
                    }
                ],
            },
            {
                "id": "es-b2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Defending a Strategic Trade-Off",
                "subtitle": "Respond with conditional reasoning under time pressure",
                "xp_reward": 50,
                "prompts": [
                    {
                        "prompt_target": "¿Por qué no contratamos un proveedor externo más barato?",
                        "prompt_phonetic": "¿por ké no kon-tra-TA-mos un pro-be-e-DOR eks-TER-no más ba-RA-to?",
                        "prompt_english": "Why don't we hire a cheaper external vendor?",
                        "expected_target": "Aunque ahorraríamos al principio, correríamos el riesgo de perder calidad.",
                        "expected_phonetic": "AWN-ke a-o-rra-RÍ-a-mos al prin-SI-pyo, ko-rre-RÍ-a-mos el RYES-go de per-DER ka-li-DAD",
                        "expected_english": "Although we would save at first, we would run the risk of losing quality.",
                    }
                ],
            },
            {
                "id": "es-b2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Technical Job Interview",
                "subtitle": "Explain a tough past decision and hypothetical architecture trade-offs",
                "xp_reward": 85,
                "scenario": {
                    "persona": "Andrés, Engineering Director conducting a B2/C1 interview in Spanish",
                    "opening_target": "Cuéntame sobre un proyecto complejo que hayas liderado y qué harías diferente hoy.",
                    "opening_phonetic": "KWEN-ta-me SO-bre un pro-YEK-to kom-PLE-ho ke A-yas li-de-RA-do i ké a-RÍ-as di-fe-REN-te oy",
                    "opening_english": "Tell me about a complex project you led and what you would do differently today.",
                    "objectives": [
                        "Summarize a challenge using past tenses accurately",
                        "Use at least one hypothetical 'si + imperfect subjunctive' clause",
                        "Ask a sharp follow-up question about the team's roadmap",
                    ],
                },
            },
        ],
    },
    # ===================== C1 ADVANCED PROFESSIONAL =====================
    {
        "id": "es-c1-u1",
        "language_code": "es",
        "cefr_level": "C1",
        "exam_badge": "DELE C1",
        "order": 1,
        "title": "Executive Contract Negotiation",
        "description": "Command formal legal-commercial register, hedging, and high-stakes SLA negotiation.",
        "domain": "Executive Business",
        "lessons": [
            {
                "id": "es-c1-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Commercial Clauses & Diplomatic Hedging",
                "subtitle": "High-register phrasing for boardrooms and vendor contracts",
                "xp_reward": 50,
                "grammar_note": "C1 diplomacy softens firm positions using conditional perfection and nominalization: 'Cabría matizar la cláusula de penalización'.",
                "items": [
                    {
                        "target": "Estaríamos dispuestos a ampliar el plazo siempre y cuando se garantice un nivel de servicio del noventa y nueve por ciento.",
                        "variant_alt": "Nos hallaríamos en disposición de prorrogar el plazo siempre que se garantice un acuerdo de nivel de servicio del noventa y nueve por ciento.",
                        "phonetic": "es-ta-RÍ-a-mos dis-PWES-tos a am-PLYAR el PLA-so SYEM-pre i KWAN-do se ga-ran-TI-se un ni-BEL de ser-BI-syo del no-BEN-ta i NWE-be por SYEN-to",
                        "english": "We would be willing to extend the term provided that a 99% service level is guaranteed.",
                        "tokens": [
                            {"text": "siempre y cuando", "phonetic": "SYEM-pre i KWAN-do", "meaning": "provided that (+ subjunctive)", "pos": "conjunction"},
                            {"text": "nivel de servicio", "phonetic": "ni-BEL de ser-BI-syo", "meaning": "service level (SLA)", "pos": "noun phrase"},
                        ],
                    }
                ],
            },
            {
                "id": "es-c1-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Executive Cadence & Clause Pacing",
                "subtitle": "Deliver complex multi-clause sentences with composed authority",
                "xp_reward": 50,
                "focus_feature": "Executive Thought-Group Pacing",
                "items": [
                    {
                        "target": "Sin perjuicio de lo acordado anteriormente, conviene precisar los hitos de entrega.",
                        "phonetic": "sin per-HWI-syo de lo a-kor-DA-do an-te-ryor-MEN-te, kom-BYE-ne pre-si-SAR los I-tos de en-TRE-ga",
                        "english": "Without prejudice to what was previously agreed, it is advisable to specify the delivery milestones.",
                        "tip": "Maintain a steady mid-register pitch across the introductory clause and land decisively on 'entrega'.",
                        "expected_contour": [0.52, 0.62, 0.58, 0.45, 0.68, 0.3],
                    }
                ],
            },
            {
                "id": "es-c1-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Counter-Offering SLA Terms",
                "subtitle": "Respond smoothly to an aggressive pricing demand",
                "xp_reward": 55,
                "prompts": [
                    {
                        "prompt_target": "Necesitamos un descuento del veinte por ciento para firmar antes del cierre trimestral.",
                        "prompt_phonetic": "ne-se-si-TA-mos un des-KWEN-to del BEYN-te por SYEN-to PA-ra fir-MAR AN-tes del SYE-rre tri-mes-TRAL",
                        "prompt_english": "We need a 20% discount to sign before the quarterly close.",
                        "expected_target": "Podemos acercarnos a un diez por ciento siempre que asumamos un compromiso plurianual.",
                        "expected_phonetic": "po-DE-mos a-ser-KAR-nos a un dyes por SYEN-to SYEM-pre ke a-su-MA-mos un kom-pro-MI-so plu-rya-NWAL",
                        "expected_english": "We can move toward 10% provided that we enter into a multi-year commitment.",
                    }
                ],
            },
            {
                "id": "es-c1-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Enterprise SLA Negotiation",
                "subtitle": "Negotiate pricing, delivery milestones, and liability caps live",
                "xp_reward": 100,
                "scenario": {
                    "persona": "Dra. Valeria Mendoza, VP of Procurement at a Latin American fintech",
                    "opening_target": "Gracias por reunirse con nosotros. Hemos revisado su propuesta, pero la cláusula de exclusividad y las tarifas actuales no nos resultan viables.",
                    "opening_phonetic": "GRA-syas por re-u-NIR-se kon no-SO-tros. E-mos re-bi-SA-do su pro-PWES-ta, PE-ro la KLAW-su-la de eks-klu-si-bi-li-DAD i las ta-RI-fas ak-TWA-les no nos re-SUL-tan BYA-bles",
                    "opening_english": "Thank you for meeting with us. We reviewed your proposal, but the exclusivity clause and current rates are not viable for us.",
                    "objectives": [
                        "Acknowledge concerns in formal 'usted' executive register",
                        "Propose a conditional concession tied to contract duration",
                        "Confirm next steps and legal sign-off timeline",
                    ],
                },
            },
        ],
    },
    # ===================== C2 MASTERY =====================
    {
        "id": "es-c2-u1",
        "language_code": "es",
        "cefr_level": "C2",
        "exam_badge": "DELE C2",
        "order": 1,
        "title": "Crisis Diplomacy & Keynote Rhetoric",
        "description": "Handle unscripted press Q&A, subtle irony, and persuasive high-register rhetoric effortlessly.",
        "domain": "Leadership & Rhetoric",
        "lessons": [
            {
                "id": "es-c2-u1-l1",
                "stage_type": "vocab_builder",
                "title": "Rhetorical Precision & Idiomatic Nuance",
                "subtitle": "Master C2 discourse markers and diplomatic reframing",
                "xp_reward": 60,
                "grammar_note": "C2 speakers deploy subtle discourse pivots like 'lejos de suponer un obstáculo', 'conviene no perder de vista', and 'a todas luces'.",
                "items": [
                    {
                        "target": "Lejos de suponer un retroceso, esta reestructuración sienta las bases de una competitividad duradera.",
                        "variant_alt": "Lejos de entrañar un retroceso, esta reestructuración afianza los cimientos de una competitividad sostenida.",
                        "phonetic": "LE-hos de su-po-NER un re-tro-SE-so, ES-ta re-es-truk-tu-ra-SYÓN SYEN-ta las BA-ses de U-na kom-pe-ti-ti-bi-li-DAD du-ra-DE-ra",
                        "english": "Far from representing a setback, this restructuring lays the foundation for lasting competitiveness.",
                        "tokens": [
                            {"text": "Lejos de suponer", "phonetic": "LE-hos de su-po-NER", "meaning": "Far from representing", "pos": "rhetorical frame"},
                            {"text": "sienta las bases", "phonetic": "SYEN-ta las BA-ses", "meaning": "lays the foundation", "pos": "collocation"},
                        ],
                    }
                ],
            },
            {
                "id": "es-c2-u1-l2",
                "stage_type": "phonetics_lab",
                "title": "Keynote Prosody & Rhetorical Pause",
                "subtitle": "Control cadence, pitch compression, and emphatic pauses",
                "xp_reward": 60,
                "focus_feature": "Public-Speaking Cadence",
                "items": [
                    {
                        "target": "La innovación auténtica no consiste únicamente en anticipar el cambio, sino en dotarlo de propósito.",
                        "phonetic": "la in-no-ba-SYÓN aw-TEN-ti-ka no kon-SIS-te Ú-ni-ka-men-te en an-ti-si-PAR el KAM-byo, si-NO en do-TAR-lo de pro-PÓ-si-to",
                        "english": "Authentic innovation does not consist solely of anticipating change, but of giving it purpose.",
                        "tip": "Use a crisp 250ms rhetorical pause after 'cambio' and drop cleanly into a resonant cadence on 'propósito'.",
                        "expected_contour": [0.58, 0.74, 0.55, 0.68, 0.78, 0.28],
                    }
                ],
            },
            {
                "id": "es-c2-u1-l3",
                "stage_type": "guided_speaking",
                "title": "Reframing a Hostile Press Question",
                "subtitle": "Bridge gracefully from criticism to verifiable action",
                "xp_reward": 65,
                "prompts": [
                    {
                        "prompt_target": "Los críticos sostienen que su empresa reaccionó demasiado tarde ante la interrupción del servicio.",
                        "prompt_phonetic": "los KRÍ-ti-kos sos-TYE-nen ke su em-PRE-sa re-ak-syo-NÓ de-ma-SYA-do TAR-de AN-te la in-te-rrup-SYÓN del ser-BI-syo",
                        "prompt_english": "Critics argue that your company reacted too late to the service outage.",
                        "expected_target": "Comprendemos plenamente la inquietud; precisamente por ello activamos una auditoría independiente cuyos resultados publicaremos íntegramente.",
                        "expected_phonetic": "kom-pren-DE-mos ple-na-MEN-te la in-kye-TUD; pre-si-sa-MEN-te por E-yo ak-ti-BA-mos U-na aw-di-to-RÍ-a in-de-pen-DYEN-te",
                        "expected_english": "We fully understand the concern; precisely for that reason we launched an independent audit whose results we will publish in full.",
                    }
                ],
            },
            {
                "id": "es-c2-u1-l4",
                "stage_type": "voice_roleplay",
                "title": "Boss Mission: Live Financial Press Briefing",
                "subtitle": "Defend corporate strategy under rapid C2 investigative questioning",
                "xp_reward": 120,
                "scenario": {
                    "persona": "Javier Navarro, senior investigative business journalist at a major Hispanic summit",
                    "opening_target": "Buenas noches. Ante la volatilidad del mercado, muchos analistas dudan de que su plan de expansión sea prudente. ¿Qué les responde?",
                    "opening_phonetic": "BWE-nas NO-ches. AN-te la bo-la-ti-li-DAD del mer-KA-do, MU-chos a-na-LIS-tas DU-dan de ke su plan de eks-pan-SYÓN SE-a pru-DEN-te",
                    "opening_english": "Good evening. Given market volatility, many analysts doubt whether your expansion plan is prudent. How do you respond?",
                    "objectives": [
                        "Acknowledge scrutiny without sounding defensive",
                        "Deploy high-register rhetorical reframing and data-driven justification",
                        "Close with a memorable forward-looking synthesis",
                    ],
                },
            },
        ],
    },
]
