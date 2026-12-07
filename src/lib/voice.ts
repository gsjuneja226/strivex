"use client";

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingText: string | null = null;

const MALE_VOICE_KEYWORDS = [
  "microsoft guy",
  "microsoft ryan",
  "microsoft christopher",
  "microsoft eric",
  "microsoft andrew",
  "microsoft brian",
  "microsoft prabhat",
  "microsoft ravi",
  "microsoft hemant",
  "microsoft david",
  "microsoft mark",
  "microsoft george",
  "microsoft richard",
  "microsoft sean",
  "google uk english male",
  "daniel",
  "alex",
  "oliver",
  "george",
  "arthur",
  "rishi",
  "james",
  "william",
  "thomas",
  "male",
];

const FEMALE_KEYWORDS = [
  "female",
  "google us english",
  "google uk english female",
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
  "heera",
  "kalpana",
  "neerja",
  "veena",
  "tessa",
  "fiona",
  "kate",
];

function refreshVoices(): SpeechSynthesisVoice[] {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return [];
  const list = window.speechSynthesis.getVoices();
  if (list.length > 0) {
    cachedVoices = list;
  }
  return cachedVoices;
}

function pickMaleVoice(): { voice: SpeechSynthesisVoice | null; isConfirmedMale: boolean } {
  const voices = refreshVoices();
  if (!voices.length) return { voice: null, isConfirmedMale: false };

  const english = voices.filter((v) => v.lang.toLowerCase().startsWith("en"));
  const pool = english.length > 0 ? english : voices;

  for (const kw of MALE_VOICE_KEYWORDS) {
    const match = pool.find((v) => v.name.toLowerCase().includes(kw));
    if (match) return { voice: match, isConfirmedMale: true };
  }

  const nonFemale = pool.find(
    (v) => !FEMALE_KEYWORDS.some((fk) => v.name.toLowerCase().includes(fk))
  );
  if (nonFemale) return { voice: nonFemale, isConfirmedMale: false };

  return { voice: pool[0] || null, isConfirmedMale: false };
}

function speakNow(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();

  const { voice, isConfirmedMale } = pickMaleVoice();
  const utterance = new SpeechSynthesisUtterance(text);

  if (voice) {
    utterance.voice = voice;
    utterance.lang = voice.lang;
  } else {
    utterance.lang = "en-US";
  }

  utterance.rate = 0.96;
  utterance.pitch = isConfirmedMale ? 0.9 : 0.78;
  utterance.volume = 1.0;

  utterance.onend = () => {
    if (activeUtterance === utterance) activeUtterance = null;
  };
  utterance.onerror = () => {
    if (activeUtterance === utterance) activeUtterance = null;
  };

  activeUtterance = utterance;
  window.speechSynthesis.speak(utterance);
}

if (typeof window !== "undefined" && "speechSynthesis" in window) {
  refreshVoices();
  window.speechSynthesis.addEventListener?.("voiceschanged", () => {
    refreshVoices();
    if (pendingText) {
      const textToSpeak = pendingText;
      pendingText = null;
      speakNow(textToSpeak);
    }
  });
}

export function stopSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    pendingText = null;
    activeUtterance = null;
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function speakCue(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
  try {
    const voices = refreshVoices();
    if (voices.length === 0) {
      // Voices not loaded yet on first paint; queue for voiceschanged with a short fallback timeout
      pendingText = text;
      setTimeout(() => {
        if (pendingText === text) {
          pendingText = null;
          speakNow(text);
        }
      }, 250);
      return;
    }
    pendingText = null;
    speakNow(text);
  } catch {
    // ignore speech synthesis errors
  }
}
