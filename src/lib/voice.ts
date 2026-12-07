"use client";

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;

const PREFERRED_VOICES = [
  "microsoft guy online",
  "microsoft ryan online",
  "microsoft christopher online",
  "microsoft eric online",
  "microsoft andrew online",
  "microsoft brian online",
  "google uk english male",
  "daniel",
  "alex",
  "oliver",
  "george",
  "arthur",
  "microsoft david",
  "microsoft mark",
  "male",
  "google us english",
];

const FEMALE_KEYWORDS = [
  "female",
  "aria",
  "jenny",
  "sonia",
  "libby",
  "zira",
  "samantha",
  "serena",
  "karen",
  "moira",
  "victoria",
  "hazel",
  "susan",
  "eva",
  "natasha",
];

function getAvailableVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  getAvailableVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    getAvailableVoices();
  });
}

function pickSingleBestVoice(): SpeechSynthesisVoice | null {
  const voices = getAvailableVoices();
  if (!voices.length) return null;

  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const pool = english.length > 0 ? english : voices;

  for (const kw of PREFERRED_VOICES) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return match;
  }

  const nonFemale = pool.find(
    (v) => !FEMALE_KEYWORDS.some((fk) => v.name.toLowerCase().includes(fk))
  );
  return nonFemale || pool[0] || null;
}

export function stopSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    activeUtterance = null;
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakCue(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const chosen = pickSingleBestVoice();
    if (chosen) {
      utterance.voice = chosen;
    }
    utterance.rate = 0.96;
    utterance.pitch = 0.92;
    utterance.volume = 1.0;
    utterance.onend = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };
    utterance.onerror = () => {
      if (activeUtterance === utterance) activeUtterance = null;
    };
    activeUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  } catch {
    // ignore speech synthesis errors
  }
}
