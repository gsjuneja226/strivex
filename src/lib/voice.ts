"use client";

export type VoicePreset = "auto" | "calm" | "coach" | "steady";

const VOICE_PRESET_KEY = "strivexis_voice_preset_v1";

export const VOICE_PRESETS: { id: VoicePreset; label: string }[] = [
  { id: "auto", label: "Auto (Smart)" },
  { id: "calm", label: "Calm Yoga" },
  { id: "coach", label: "Athletic Coach" },
  { id: "steady", label: "Deep Steady" },
];

export function loadVoicePreset(): VoicePreset {
  if (typeof window === "undefined") return "auto";
  try {
    const raw = localStorage.getItem(VOICE_PRESET_KEY);
    if (raw === "calm" || raw === "coach" || raw === "steady" || raw === "auto") {
      return raw;
    }
    return "auto";
  } catch {
    return "auto";
  }
}

export function saveVoicePreset(preset: VoicePreset) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(VOICE_PRESET_KEY, preset);
  } catch {
    // ignore
  }
}

function pickBestVoice(
  voices: SpeechSynthesisVoice[],
  mode: "calm" | "coach" | "steady"
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const pool = english.length > 0 ? english : voices;

  const calmPrefs = ["samantha", "aria", "jenny", "serena", "libby", "sonia", "uk english female", "zira", "victoria", "karen", "moira", "natural"];
  const coachPrefs = ["guy", "daniel", "ryan", "christopher", "david", "alex", "us english", "uk english male", "natural"];
  const steadyPrefs = ["daniel", "george", "arthur", "oliver", "david", "mark", "natural"];

  const prefs = mode === "calm" ? calmPrefs : mode === "steady" ? steadyPrefs : coachPrefs;

  for (const kw of prefs) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }

  return pool[0] || null;
}

export function speakCue(
  text: string,
  options?: { isYoga?: boolean; preset?: VoicePreset }
) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();

  const preset = options?.preset ?? loadVoicePreset();
  const effectiveMode: "calm" | "coach" | "steady" =
    preset === "auto" ? (options?.isYoga ? "calm" : "coach") : preset;

  const utterance = new SpeechSynthesisUtterance(text);
  const voices = window.speechSynthesis.getVoices();
  const chosen = pickBestVoice(voices, effectiveMode);
  if (chosen) {
    utterance.voice = chosen;
  }

  if (effectiveMode === "calm") {
    utterance.rate = 0.86;
    utterance.pitch = 0.96;
    utterance.volume = 0.92;
  } else if (effectiveMode === "steady") {
    utterance.rate = 0.94;
    utterance.pitch = 0.88;
    utterance.volume = 1.0;
  } else {
    utterance.rate = 1.04;
    utterance.pitch = 1.02;
    utterance.volume = 1.0;
  }

  window.speechSynthesis.speak(utterance);
}
