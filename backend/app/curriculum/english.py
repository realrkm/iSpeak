"""Curated English curriculum from A1 Beginner to C2 Mastery."""
from __future__ import annotations

from typing import Any


def _lesson(
    uid: str,
    stage_type: str,
    title: str,
    subtitle: str,
    xp_reward: int,
    **details: Any,
) -> dict[str, Any]:
    lesson_number = {
        "vocab_builder": 1,
        "phonetics_lab": 2,
        "guided_speaking": 3,
        "voice_roleplay": 4,
    }[stage_type]
    return {
        "id": f"{uid}-l{lesson_number}",
        "stage_type": stage_type,
        "title": title,
        "subtitle": subtitle,
        "xp_reward": xp_reward,
        **details,
    }


def _unit(
    level: str,
    order: int,
    title: str,
    description: str,
    domain: str,
    vocab_target: str,
    vocab_phonetic: str,
    vocab_english: str,
    grammar_note: str,
    phonetic_tip: str,
) -> dict[str, Any]:
    uid = f"en-{level.lower()}-u{order}"
    exam = {
        "A1": "Cambridge A1",
        "A2": "Cambridge A2",
        "B1": "Cambridge B1",
        "B2": "Cambridge B2",
        "C1": "Cambridge C1",
        "C2": "Cambridge C2",
    }[level]
    return {
        "id": uid,
        "language_code": "en",
        "cefr_level": level,
        "exam_badge": exam,
        "order": order,
        "title": title,
        "description": description,
        "domain": domain,
        "lessons": [
            _lesson(
                uid,
                "vocab_builder",
                f"{domain} Vocabulary",
                "3D flashcards, quiz, and interactive games",
                35 if level == "A1" else 45,
                grammar_note=grammar_note,
                items=[
                    {
                        "target": vocab_target,
                        "variant_alt": vocab_target,
                        "phonetic": vocab_phonetic,
                        "english": vocab_english,
                        "tokens": [
                            {"text": vocab_target, "phonetic": vocab_phonetic, "meaning": vocab_english, "pos": "phrase"},
                            {"text": "please", "phonetic": "PLEEZ", "meaning": "polite request marker", "pos": "adverb"},
                            {"text": "thank you", "phonetic": "THANK-yoo", "meaning": "expression of thanks", "pos": "phrase"},
                        ],
                    },
                    {
                        "target": "good morning",
                        "phonetic": "GOOD MOR-ning",
                        "english": "A morning greeting",
                        "tokens": [{"text": "good morning", "phonetic": "GOOD MOR-ning", "meaning": "A morning greeting", "pos": "phrase"}],
                    },
                    {
                        "target": "good evening",
                        "phonetic": "GOOD EVE-ning",
                        "english": "An evening greeting",
                        "tokens": [{"text": "good evening", "phonetic": "GOOD EVE-ning", "meaning": "An evening greeting", "pos": "phrase"}],
                    },
                    {
                        "target": "excuse me",
                        "phonetic": "ek-SKYOOS mee",
                        "english": "A polite way to get attention",
                        "tokens": [{"text": "excuse me", "phonetic": "ek-SKYOOS mee", "meaning": "A polite way to get attention", "pos": "phrase"}],
                    },
                    {
                        "target": "I do not understand",
                        "phonetic": "ay DO not un-der-STAND",
                        "english": "Ask for repetition or explanation",
                        "tokens": [{"text": "I do not understand", "phonetic": "ay DO not un-der-STAND", "meaning": "Ask for repetition", "pos": "phrase"}],
                    },
                    {
                        "target": "Could you repeat that?",
                        "phonetic": "kud yoo ree-PEAT that",
                        "english": "A polite request to repeat",
                        "tokens": [{"text": "Could you repeat that?", "phonetic": "kud yoo ree-PEAT that", "meaning": "Request repetition", "pos": "question"}],
                    },
                    {
                        "target": "How much does it cost?",
                        "phonetic": "how much duhz it kost",
                        "english": "Ask for a price",
                        "tokens": [{"text": "How much does it cost?", "phonetic": "how much duhz it kost", "meaning": "Ask for a price", "pos": "question"}],
                    },
                    {
                        "target": "See you later",
                        "phonetic": "see yoo LAY-ter",
                        "english": "An informal farewell",
                        "tokens": [{"text": "See you later", "phonetic": "see yoo LAY-ter", "meaning": "An informal farewell", "pos": "phrase"}],
                    },
                ],
                quizzes=[
                    {
                        "question": f"Which English phrase matches: {vocab_english}?",
                        "audio_text": vocab_target,
                        "options": [vocab_target, "I do not understand", "Maybe tomorrow", "Goodbye"],
                        "correct_index": 0,
                        "explanation": grammar_note,
                    },
                    *([
                        {
                            "question": "How do you make a request polite in English?",
                            "audio_text": "Could I have a coffee, please?",
                            "options": ["Use 'could' and 'please'", "Use no verb", "Raise no question", "Only use a command"],
                            "correct_index": 0,
                            "explanation": "Polite requests commonly use 'could' with 'please'.",
                        },
                        {
                            "question": "Which word is stressed in 'I get up at seven'?",
                            "audio_text": "I get up at seven",
                            "options": ["get", "seven", "up", "I"],
                            "correct_index": 1,
                            "explanation": "At a novice level, number words and key content words carry clear sentence stress.",
                        },
                    ] if level == "A1" and order == 0 else [])
                ],
            ),
            _lesson(
                uid,
                "phonetics_lab",
                f"{level} English Sound Lab",
                "Stress, linking, and native rhythm",
                35 if level == "A1" else 45,
                focus_feature="Stress, rhythm & connected speech",
                items=[
                    {
                        "target": vocab_target,
                        "phonetic": vocab_phonetic,
                        "english": vocab_english,
                        "tip": phonetic_tip,
                        "expected_contour": [0.42, 0.58, 0.64, 0.52, 0.74, 0.38],
                    }
                ],
            ),
            _lesson(
                uid,
                "guided_speaking",
                f"{domain} Speaking Drill",
                "Answer aloud in natural register",
                40 if level == "A1" else 50,
                prompts=[
                    {
                        "prompt_target": f"Please say: {vocab_target}",
                        "prompt_phonetic": vocab_phonetic,
                        "prompt_english": f"Respond with: {vocab_english}",
                        "expected_target": vocab_target,
                        "expected_phonetic": vocab_phonetic,
                        "expected_english": vocab_english,
                    }
                ],
            ),
            _lesson(
                uid,
                "voice_roleplay",
                f"{domain} Roleplay",
                "Complete a practical English conversation",
                60 if level == "A1" else 75,
                scenario={
                    "persona": f"A helpful English speaker in a {domain.lower()} situation",
                    "opening_target": vocab_target,
                    "opening_phonetic": vocab_phonetic,
                    "opening_english": vocab_english,
                    "objectives": [
                        "Use a clear and natural opening",
                        f"Demonstrate vocabulary from {domain}",
                        "Ask one relevant follow-up question",
                    ],
                },
            ),
        ],
    }


ENGLISH_UNITS: list[dict[str, Any]] = [
    _unit("A1", 0, "English Alphabet, Sounds & Numbers 0–100",
          "Master the English alphabet, basic vowels, consonants, and numbers.",
          "Foundations: Letters & Numbers",
          "The letter A is pronounced 'ay' in the alphabet.",
          "the LET-er AY",
          "The letter A is pronounced 'ay' in the alphabet.",
          "Alphabet letters are names, while letter sounds depend on the word.",
          "Use clear vowel length and stress the first key word."),
    _unit("A1", 1, "First Greetings & Ordering",
          "Meet people, introduce yourself, and order food or drinks politely.",
          "First Conversations",
          "Hello, could I have a coffee, please?",
          "heh-LOH, kud ay hav uh KAW-fee, pleez",
          "Hello, could I have a coffee, please?",
          "Use 'could' with 'please' for a polite request.",
          "Raise the tone gently for 'Hello' and stress 'coffee'."),
    _unit("A1", 2, "Core Sentence Structure",
          "Build simple subject-verb-object sentences with to be, have, and articles.",
          "Core Grammar",
          "I am Alex, and I have a blue bicycle.",
          "ay am AL-ex, and ay hav uh bloo BY-sih-kuhl",
          "I am Alex, and I have a blue bicycle.",
          "Use 'I am' for identity and 'I have' for possession.",
          "Stress 'Alex', 'blue', and 'bicycle'; link 'have a'."),
    _unit("A1", 3, "Time, Days & Daily Routine",
          "Tell the time, name weekdays, and describe your routine.",
          "Time & Everyday Life",
          "I get up at seven and start work at eight.",
          "ay get UP at SEV-un and START work at AYT",
          "I get up at seven and start work at eight.",
          "Use 'at' for clock times and 'on' for named days.",
          "Stress the clock numbers and phrase 'get up' clearly."),
]

for _level, _domain in [
    ("A2", "Travel & Everyday Problem Solving"),
    ("B1", "Work, Culture & Storytelling"),
    ("B2", "Presentations & Professional Debate"),
    ("C1", "Leadership, Policy & Negotiation"),
    ("C2", "Mastery, Rhetoric & Expert Communication"),
]:
    for _order in (1, 2):
        _topic = "Problem Solving" if _order == 1 else "Communicative Mastery"
        ENGLISH_UNITS.append(
            _unit(
                _level,
                _order,
                f"{_domain}: {_topic}",
                f"Develop practical and advanced {_level} English skills in {_domain.lower()}.",
                _domain,
                "Could you clarify the key issue and suggest a practical next step?",
                "kud yoo KLER-uh-fy thuh kee ISS-yoo and suh-JEST uh PRAK-tih-kuhl nekst step",
                "Could you clarify the key issue and suggest a practical next step?",
                f"Use precise connectors, qualified opinions, and clear paragraph structure appropriate to {_level}.",
                f"Use natural sentence stress and emphasize high-information words for {_level} fluency.",
            )
        )
