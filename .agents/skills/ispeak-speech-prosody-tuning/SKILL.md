---
name: ispeak-speech-prosody-tuning
description: >-
  Tune and debug iSpeak's acoustic F0 pitch-contour extraction, Mandarin tone classification,
  Japanese H/L pitch accent & mora scoring, Spanish stress evaluation, WebAudio 16kHz WAV capture,
  hands-free VAD silence detection, and barge-in playback.
---

# iSpeak Speech, VAD & Acoustic Prosody Tuning Runbook

Use this skill when refining pronunciation scoring accuracy, adjusting VAD sensitivity, or enhancing the live F0 pitch contour visualization.

## Key Files
- `backend/app/ai/prosody_scorer.py` — Pure NumPy autocorrelation F0 extractor (`extract_f0_contour_from_wav`), contour resampling/similarity (`_contour_similarity`), token alignment (`score_pronunciation`), and language-specific coaching tips.
- `frontend/src/lib/audio.ts` — 16 kHz PCM WAV encoder (`encodeWav16k`), client-side RMS VAD (`startVoiceCapture`), barge-in (`stopAllSpeech`), and offline TTS playback (`speakOffline`).
- `frontend/src/components/PitchCanvas.tsx` — Dual-curve HTML5 Canvas renderer (Native Target dashed curve vs. Learner F0 glowing curve).
- `frontend/src/components/VoiceOrb.tsx` — Reactive animated orb driven by live microphone RMS volume.
- `backend/app/ai/asr_engine.py` — Local Whisper.cpp transcription for English, Spanish, Japanese, Mandarin, Kiswahili, and French; microphone WAV must be 16 kHz mono 16-bit PCM.

## Tuning Guidelines
- **F0 Pitch Range (`prosody_scorer.py`):** Autocorrelation searches `75 Hz–420 Hz` with 40 ms windows / 20 ms hops and log2 5th–95th percentile normalization so male, female, and higher-pitched speakers normalize identically into `[0.15, 0.9]`.
- **Mandarin Tones:** Slope correlation (`slope_corr`) carries 30% of the prosody score specifically to distinguish rising Tone 2 from falling Tone 4 and flat Tone 1.
- **VAD Sensitivity (`audio.ts`):** Default RMS speech trigger is `0.022` with `1350 ms` trailing silence auto-stop. Increase silence duration (e.g., `1800 ms`) if A1 beginners pause mid-sentence; keep Push-to-Talk toggle always accessible.
- **Barge-In:** `startVoiceCapture()` MUST call `stopAllSpeech()` immediately so speaking interrupts active tutor audio cleanly.
- **English Variants:** Preserve `en-US`, `en-GB`, and `en-AU` routing for TTS and voice coaching; Whisper uses the shared `en` recognition code.
- **Mistake Remediation:** Log wrong quiz, cloze, puzzle, match/memory, sprint, and low-pronunciation responses into the language-scoped mistake inbox; preserve target, phonetic, English, and notes.

## Verification
Run the synthetic rising-tone DSP unit test after any acoustic change:
```powershell
Set-Location d:\Projects\iSpeak\backend
$env:PYTHONPATH="."
.\.venv\Scripts\pytest.exe -v -k "f0_pitch"
```
