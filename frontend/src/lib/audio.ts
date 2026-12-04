"use client";

import { api } from "./api";

const BCP47_MAP: Record<string, string> = {
  en: "en-US",
  "en-US": "en-US",
  "en-GB": "en-GB",
  "en-AU": "en-AU",
  es: "es-MX",
  "es-419": "es-MX",
  "es-ES": "es-ES",
  ja: "ja-JP",
  "ja-JP": "ja-JP",
  zh: "zh-CN",
  "zh-Hans": "zh-CN",
  "zh-Hant": "zh-TW",
  sw: "sw-KE",
  "sw-KE": "sw-KE",
  "sw-KE-coast": "sw-KE",
  fr: "fr-FR",
  "fr-FR": "fr-FR",
  "fr-CA": "fr-CA",
};

let activeAudioEl: HTMLAudioElement | null = null;

export function stopAllSpeech(): void {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    window.speechSynthesis.cancel();
  }
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl = null;
  }
}

export async function speakOffline(
  text: string,
  languageCode: string,
  speed = 1.0,
  onStart?: () => void,
  onEnd?: () => void
): Promise<void> {
  stopAllSpeech();
  const bcp47 = BCP47_MAP[languageCode] || "en-US";
  try {
    const res = await api.tts(text, languageCode, speed);
    if (res.audio_base64) {
      const audio = new Audio(`data:${res.mime_type || "audio/wav"};base64,${res.audio_base64}`);
      activeAudioEl = audio;
      audio.onplay = () => onStart?.();
      audio.onended = () => {
        activeAudioEl = null;
        onEnd?.();
      };
      audio.onerror = () => {
        activeAudioEl = null;
        onEnd?.();
      };
      await audio.play();
      return;
    }
  } catch {
    // Fallback cleanly to local browser offline SpeechSynthesis
  }

  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = bcp47;
    utter.rate = Math.max(0.5, Math.min(1.3, speed));
    const voices = window.speechSynthesis.getVoices().filter((voice) => voice.localService);
    const match =
      voices.find((v) => v.lang.toLowerCase() === bcp47.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(bcp47.slice(0, 2).toLowerCase()));
    if (!match) {
      console.error(`No installed local speech voice is available for ${bcp47}.`);
      onEnd?.();
      return;
    }
    utter.voice = match;
    utter.onstart = () => onStart?.();
    utter.onend = () => onEnd?.();
    utter.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utter);
  } else {
    onEnd?.();
  }
}

function encodeWav16k(chunks: Float32Array[], inputSampleRate: number): string {
  const totalLen = chunks.reduce((acc, c) => acc + c.length, 0);
  const merged = new Float32Array(totalLen);
  let offset = 0;
  for (const c of chunks) {
    merged.set(c, offset);
    offset += c.length;
  }
  const targetRate = 16000;
  const ratio = inputSampleRate / targetRate;
  const newLen = Math.max(1, Math.round(merged.length / ratio));
  const resampled = new Int16Array(newLen);
  for (let i = 0; i < newLen; i++) {
    const idx = Math.min(merged.length - 1, Math.floor(i * ratio));
    const s = Math.max(-1, Math.min(1, merged[idx]));
    resampled[i] = s < 0 ? s * 0x8000 : s * 0x7fff;
  }

  const buffer = new ArrayBuffer(44 + resampled.length * 2);
  const view = new DataView(buffer);
  const writeStr = (pos: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(pos + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + resampled.length * 2, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeStr(36, "data");
  view.setUint32(40, resampled.length * 2, true);
  for (let i = 0; i < resampled.length; i++) {
    view.setInt16(44 + i * 2, resampled[i], true);
  }
  const bytes = new Uint8Array(buffer);
  let binary = "";
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

export interface VoiceCaptureHandle {
  stop: () => Promise<{ wavBase64: string | null; transcript: string }>;
}

/**
 * Captures 16 kHz PCM for local Whisper.cpp ASR, pitch analysis, and saved replay.
 */
export async function startVoiceCapture(opts: {
  languageCode: string;
  vadEnabled: boolean;
  onVolume?: (rms: number) => void;
  onInterimTranscript?: (text: string) => void;
  onTranscriptionError?: (error: Error) => void;
  onVadAutoStop?: (result: { wavBase64: string | null; transcript: string }) => void;
}): Promise<VoiceCaptureHandle> {
  stopAllSpeech();

  const chunks: Float32Array[] = [];
  let audioCtx: AudioContext | null = null;
  let stream: MediaStream | null = null;
  let processor: ScriptProcessorNode | null = null;
  let stopped = false;
  let sampleRate = 44100;
  let heardSpeech = false;
  let silenceMs = 0;

  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    audioCtx = new AudioContext();
    sampleRate = audioCtx.sampleRate;
    const source = audioCtx.createMediaStreamSource(stream);
    processor = audioCtx.createScriptProcessor(4096, 1, 1);
    const frameMs = (4096 / sampleRate) * 1000;

    processor.onaudioprocess = (event) => {
      if (stopped) return;
      const input = event.inputBuffer.getChannelData(0);
      chunks.push(new Float32Array(input));
      let sum = 0;
      for (let index = 0; index < input.length; index++) sum += input[index] * input[index];
      const rms = Math.sqrt(sum / input.length);
      opts.onVolume?.(Math.min(1, rms * 6));

      if (opts.vadEnabled) {
        if (rms > 0.022) {
          heardSpeech = true;
          silenceMs = 0;
        } else if (heardSpeech) {
          silenceMs += frameMs;
          if (silenceMs >= 1350) void stopInternal(true);
        }
      }
    };
    source.connect(processor);
    processor.connect(audioCtx.destination);
  } catch (reason) {
    stream?.getTracks().forEach((track) => track.stop());
    throw reason;
  }

  const stopInternal = async (fromVad: boolean) => {
    if (stopped) return { wavBase64: null, transcript: "" };
    stopped = true;
    processor?.disconnect();
    stream?.getTracks().forEach((track) => track.stop());
    if (audioCtx && audioCtx.state !== "closed") {
      await audioCtx.close().catch(() => {});
    }
    opts.onVolume?.(0);
    const wavBase64 = chunks.length > 0 ? encodeWav16k(chunks, sampleRate) : null;
    let transcript = "";
    if (wavBase64) {
      try {
        const languageCode = opts.languageCode.slice(0, 2) as "es" | "ja" | "zh" | "sw" | "fr";
        const response = await api.transcribeSpeech(wavBase64, languageCode);
        transcript = response.transcript;
        opts.onInterimTranscript?.(transcript);
      } catch (reason) {
        opts.onTranscriptionError?.(
          reason instanceof Error ? reason : new Error("Offline transcription failed.")
        );
      }
    }
    const result = { wavBase64, transcript };
    if (fromVad) opts.onVadAutoStop?.(result);
    return result;
  };

  return { stop: () => stopInternal(false) };
}
