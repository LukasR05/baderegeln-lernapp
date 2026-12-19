// Vorlesen: zuerst vorab erzeugte Audiodateien (natürliche Stimme pro Figur),
// sonst die Sprachausgabe des Geräts (Web Speech API) als Rückfall.
// Alles läuft lokal, es werden keine Daten nach außen geschickt.
import characters from './content/characters.json';
import { audioKey, cleanText, voiceOf } from './voice-lines.js';

const synth = typeof window !== 'undefined' ? window.speechSynthesis : null;
const BASE = import.meta.env.BASE_URL || './';
let deviceVoice = null;
let enabled = true;
let available = new Set(); // vorhandene Audiodateien
let queue = [];
let token = 0;

// Ein einziges Audio-Element, damit iPad/iPhone nach dem ersten Tippen weiter abspielen dürfen
const audio = typeof Audio !== 'undefined' ? new Audio() : null;
if (audio) audio.preload = 'auto';

// Liste der vorhandenen Audiodateien laden
const ready = fetch(`${BASE}audio/manifest.json`)
  .then((r) => (r.ok ? r.json() : { files: [] }))
  .then((m) => { available = new Set(m.files || []); })
  .catch(() => {});

function pickVoice() {
  if (!synth) return;
  const de = synth.getVoices().filter((v) => v.lang && v.lang.toLowerCase().startsWith('de'));
  deviceVoice = de.find((v) => v.localService && /de-DE/i.test(v.lang)) || de.find((v) => v.localService) || de[0] || null;
}
if (synth) {
  pickVoice();
  synth.addEventListener?.('voiceschanged', pickVoice);
}

// Beim ersten Tippen Audio UND Gerätestimme "freischalten" (nötig auf iPhone/iPad:
// Ohne das bleibt die Gerätestimme dort stumm, wenn sie nicht direkt nach einem Tippen startet.)
if (typeof window !== 'undefined') {
  let audioOk = !audio, speechOk = !synth;
  const unlock = () => {
    if (!speechOk) {
      speechOk = true;
      try {
        const u = new SpeechSynthesisUtterance(' ');
        u.volume = 0;
        synth.speak(u);
      } catch { /* egal */ }
    }
    if (!audioOk && !busy) {
      audioOk = true;
      audio.src = silentWav();
      audio.play().catch(() => {});
    }
    if (audioOk && speechOk) window.removeEventListener('pointerdown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
}

// Winzige stille WAV-Datei (zum Freischalten)
function silentWav() {
  const n = 800;
  const buf = new ArrayBuffer(44 + n);
  const d = new DataView(buf);
  const w = (o, str) => [...str].forEach((c, i) => d.setUint8(o + i, c.charCodeAt(0)));
  w(0, 'RIFF'); d.setUint32(4, 36 + n, true); w(8, 'WAVE'); w(12, 'fmt ');
  d.setUint32(16, 16, true); d.setUint16(20, 1, true); d.setUint16(22, 1, true);
  d.setUint32(24, 8000, true); d.setUint32(28, 8000, true); d.setUint16(32, 1, true); d.setUint16(34, 8, true);
  w(36, 'data'); d.setUint32(40, n, true);
  for (let i = 0; i < n; i++) d.setUint8(44 + i, 128);
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}

export function speechAvailable() {
  return !!synth || available.size > 0;
}

export function setSpeechEnabled(on) {
  enabled = on;
  if (!on) stop();
}

export function stop() {
  token++;
  queue = [];
  busy = false; // wichtig: sonst bleibt die Warteschlange nach einer Unterbrechung für immer stumm
  if (audio) {
    audio.onended = null;
    audio.onerror = null;
    audio.pause();
  }
  if (synth) synth.cancel();
}

// Liest einen oder mehrere Texte nacheinander vor.
// who = Sprecher: Trainer-ID ('mehrshad', 'lilly', …) oder 'quappi'
export function speak(texts, { who = 'lilly', interrupt = true, onEnd } = {}) {
  if (!enabled) {
    onEnd?.();
    return;
  }
  if (interrupt) stop();
  const list = (Array.isArray(texts) ? texts : [texts]).map(cleanText).filter(Boolean);
  queue.push(...list.map((text) => ({ text, who })));
  if (onEnd) queue.push({ onEnd });
  const my = token;
  ready.then(() => {
    if (my === token && !busy) next(my);
  });
}

let busy = false;
function next(my) {
  if (my !== token) return;
  const item = queue.shift();
  if (!item) {
    busy = false;
    return;
  }
  busy = true;
  if (item.onEnd) {
    item.onEnd();
    return next(my);
  }
  const done = () => {
    busy = false;
    if (my === token) next(my);
  };
  const v = voiceOf(characters, item.who);
  let key = audioKey(characters, item.who, item.text);
  if (!available.has(key) && v.ersatz) key = audioKey(characters, item.who, item.text, v.ersatz);
  if (audio && available.has(key)) {
    audio.onended = done;
    // Bei Unterbrechung (stop) nicht mit der Gerätestimme weiterreden
    const fallback = () => my === token && deviceSpeak(item, done);
    audio.onerror = fallback;
    audio.src = `${BASE}audio/${key}.mp3`;
    audio.play().catch(fallback);
  } else {
    deviceSpeak(item, done);
  }
}

function deviceSpeak(item, done) {
  if (!synth) return done();
  // Nur einmal weitermachen, egal ob onend, onerror oder die Zeitsperre zuerst kommt
  let finished = false;
  let watchdog = null;
  const finish = () => {
    if (finished) return;
    finished = true;
    clearTimeout(watchdog);
    done();
  };
  const v = voiceOf(characters, item.who);
  const u = new SpeechSynthesisUtterance(item.text.replace(/[„“]/g, '"').replace(/…/g, '.'));
  u.lang = 'de-DE';
  if (deviceVoice) u.voice = deviceVoice;
  u.rate = v.tempo || 0.92;
  u.pitch = v.tonhoehe || 1.05;
  u.onend = finish;
  u.onerror = finish;
  if (synth.paused) synth.resume();
  synth.speak(u);
  // Zeitsperre: Manche Geräte melden das Ende nie. Dann nicht für immer stumm bleiben,
  // sondern mit dem nächsten Satz weitermachen.
  watchdog = setTimeout(() => {
    if (finished) return;
    synth.cancel();
    finish();
  }, 4000 + item.text.length * 110);
}
