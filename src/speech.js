// Vorlesen mit der Web Speech API (läuft lokal im Gerät, keine Daten nach außen).
const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
let voice = null;
let enabled = true;

function pickVoice() {
  if (!synth) return;
  const voices = synth.getVoices();
  const de = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
  // Bevorzugt lokale (offline) Stimmen
  voice = de.find((v) => v.localService && /de-DE/i.test(v.lang)) || de.find((v) => v.localService) || de[0] || null;
}
if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

export function speechAvailable() {
  return !!synth;
}

export function setSpeechEnabled(on) {
  enabled = on;
  if (!on) stop();
}

export function stop() {
  if (synth) synth.cancel();
}

// Liest einen oder mehrere Texte nacheinander vor.
export function speak(texts, { interrupt = true, onEnd } = {}) {
  if (!synth || !enabled) {
    onEnd?.();
    return;
  }
  if (interrupt) synth.cancel();
  const list = (Array.isArray(texts) ? texts : [texts]).filter(Boolean);
  list.forEach((t, i) => {
    const u = new SpeechSynthesisUtterance(clean(t));
    u.lang = 'de-DE';
    if (voice) u.voice = voice;
    u.rate = 0.92;
    u.pitch = 1.08;
    if (i === list.length - 1 && onEnd) u.onend = onEnd;
    synth.speak(u);
  });
}

// Emojis und Sonderzeichen nicht vorlesen
function clean(t) {
  return String(t)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/[„“]/g, '"')
    .replace(/…/g, '.')
    .trim();
}
