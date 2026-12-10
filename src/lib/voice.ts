"use client";

let cachedVoices: SpeechSynthesisVoice[] = [];
let activeUtterance: SpeechSynthesisUtterance | null = null;
let pendingText: string | null = null;
let speakTimer: ReturnType<typeof setTimeout> | null = null;
let speechUnlocked = false;
let queuedUntilGesture: string | null = null;

const MALE_VOICE_KEYWORDS = [
  // Windows / Edge Natural & Desktop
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
  // Chrome / Android explicit male
  "google uk english male",
  "male",
  // Android Google TTS male voice IDs
  "-tpd-",
  "-iom-",
  "-iol-",
  "-gbd-",
  "-rjs-",
  "-end-",
  "-ene-",
  // iOS / macOS male voices
  "daniel",
  "arthur",
  "aaron",
  "oliver",
  "alex",
  "george",
  "rishi",
  "gordon",
  "reed",
  "rocko",
  "eddy",
  "fred",
  "grandpa",
  "james",
  "william",
  "thomas",
];

const FEMALE_KEYWORDS = [
  "female",
  "google us english",
  "google uk english female",
  // Android Google TTS female voice IDs
  "-sfg-",
  "-tpf-",
  "-iob-",
  "-iog-",
  "-gba-",
  "-gbb-",
  "-gbc-",
  "-fis-",
  "-ena-",
  "-enb-",
  // Windows / macOS / iOS female names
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
  "martha",
  "catherine",
  "allison",
  "ava",
  "zoe",
  "nicky",
  "flo",
  "grandma",
  "sandy",
  "shelley",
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
    (v) =>
      !FEMALE_KEYWORDS.some((fk) => v.name.toLowerCase().includes(fk)) &&
      v.name.toLowerCase() !== "english united states"
  );
  if (nonFemale) return { voice: nonFemale, isConfirmedMale: false };

  return { voice: pool[0] || null, isConfirmedMale: false };
}

function speakNow(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (speakTimer) {
    clearTimeout(speakTimer);
    speakTimer = null;
  }

  const synth = window.speechSynthesis;
  const wasSpeaking = synth.speaking || synth.pending;
  if (wasSpeaking) {
    synth.cancel();
  }

  const runSpeak = () => {
    try {
      if (synth.paused) synth.resume();
      const { voice, isConfirmedMale } = pickMaleVoice();
      const utterance = new SpeechSynthesisUtterance(text);

      if (voice) {
        utterance.voice = voice;
        utterance.lang = voice.lang;
      } else {
        utterance.lang = "en-GB";
      }

      utterance.rate = 0.96;
      utterance.pitch = isConfirmedMale ? 0.9 : 0.72;
      utterance.volume = 1.0;

      utterance.onend = () => {
        if (activeUtterance === utterance) activeUtterance = null;
      };
      utterance.onerror = () => {
        if (activeUtterance === utterance) activeUtterance = null;
      };

      activeUtterance = utterance;
      synth.speak(utterance);
    } catch {
      // ignore
    }
  };

  // On iOS Safari, calling speak() on the same tick as cancel() drops the utterance
  if (wasSpeaking) {
    speakTimer = setTimeout(runSpeak, 60);
  } else {
    runSpeak();
  }
}

function unlockSpeechOnGesture() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  if (speechUnlocked) return;
  speechUnlocked = true;
  refreshVoices();
  try {
    const synth = window.speechSynthesis;
    if (synth.paused) synth.resume();
    if (queuedUntilGesture) {
      const text = queuedUntilGesture;
      queuedUntilGesture = null;
      speakNow(text);
    } else {
      const primer = new SpeechSynthesisUtterance(" ");
      primer.volume = 0;
      synth.speak(primer);
    }
  } catch {
    // ignore
  }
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
  const onFirstGesture = () => {
    unlockSpeechOnGesture();
    window.removeEventListener("touchstart", onFirstGesture);
    window.removeEventListener("pointerdown", onFirstGesture);
    window.removeEventListener("click", onFirstGesture);
  };
  window.addEventListener("touchstart", onFirstGesture, { passive: true });
  window.addEventListener("pointerdown", onFirstGesture, { passive: true });
  window.addEventListener("click", onFirstGesture, { passive: true });
}

export function stopSpeech() {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  try {
    if (speakTimer) {
      clearTimeout(speakTimer);
      speakTimer = null;
    }
    pendingText = null;
    queuedUntilGesture = null;
    activeUtterance = null;
    window.speechSynthesis.cancel();
  } catch {
    // ignore
  }
}

export function triggerHaptic(pattern: number | number[] = 25) {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  try {
    navigator.vibrate(pattern);
  } catch {
    // ignore on unsupported browsers
  }
}

export function speakCue(text: string) {
  if (typeof window === "undefined" || !("speechSynthesis" in window) || !text.trim()) return;
  try {
    // On iOS/mobile before first tap, queue so the first tap unlocks and speaks it
    const isIOS =
      typeof navigator !== "undefined" &&
      /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (isIOS && !speechUnlocked) {
      queuedUntilGesture = text;
      return;
    }

    const voices = refreshVoices();
    if (voices.length === 0) {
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
