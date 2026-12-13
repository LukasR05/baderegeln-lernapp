// Erzeugt die Audiodateien für alle Sätze der App mit ElevenLabs.
// Es werden nur FEHLENDE Dateien erzeugt (schon vorhandene kosten nichts).
//
// Aufruf:   ELEVENLABS_API_KEY=... node scripts/generate-voices.mjs
// Nur zählen (ohne Schlüssel, kostet nichts):   node scripts/generate-voices.mjs --dry-run
//
// Der Schlüssel gehört NIE ins Repository. Auf GitHub liegt er als Secret
// "ELEVENLABS_API_KEY" (siehe README) und wird nur im Workflow benutzt.
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync, existsSync } from 'node:fs';
import { collectLines, voiceOf, audioKey } from '../src/voice-lines.js';

const DIR = 'public/audio';
const dry = process.argv.includes('--dry-run');
const key = process.env.ELEVENLABS_API_KEY;
const API = process.env.ELEVENLABS_API_URL || 'https://api.elevenlabs.io';

const rules = JSON.parse(readFileSync('src/content/rules.json', 'utf8'));
const characters = JSON.parse(readFileSync('src/content/characters.json', 'utf8'));
const model = characters.stimmenModell || 'eleven_multilingual_v2';
const lines = collectLines(rules, characters);
mkdirSync(DIR, { recursive: true });

const has = (k) => existsSync(`${DIR}/${k}.mp3`);
// Ersatz-Schlüssel: Datei, die mit der Ersatzstimme erzeugt wurde
for (const l of lines) {
  const v = voiceOf(characters, l.who);
  l.altKey = v.ersatz ? audioKey(characters, l.who, l.text, v.ersatz) : null;
}
const present = (l) => has(l.key) || (l.altKey && has(l.altKey));
const missing = lines.filter((l) => !present(l));
const chars = missing.reduce((a, l) => a + l.text.length, 0);
console.log(`${lines.length} Sätze insgesamt, ${missing.length} fehlen noch (${chars} Zeichen ≈ ${chars} Credits).`);

function writeManifest() {
  const wanted = new Set(lines.flatMap((l) => [l.key, l.altKey]).filter(Boolean));
  // Alte Dateien (geänderte Texte/Stimmen) aufräumen
  for (const f of readdirSync(DIR)) {
    if (f.endsWith('.mp3') && !wanted.has(f.slice(0, -4))) unlinkSync(`${DIR}/${f}`);
  }
  const files = lines.flatMap((l) => (has(l.key) ? [l.key] : l.altKey && has(l.altKey) ? [l.altKey] : [])).sort();
  writeFileSync(`${DIR}/manifest.json`, JSON.stringify({ files }, null, 0) + '\n');
  console.log(`manifest.json: ${files.length} von ${lines.length} Sätzen haben eine Audiodatei.`);
}

if (dry || !missing.length) {
  writeManifest();
  process.exit(0);
}
if (!key) {
  console.log('Kein ELEVENLABS_API_KEY gesetzt: es werden keine neuen Stimmen erzeugt. Die App nutzt dafür die Gerätestimme.');
  writeManifest();
  process.exit(0);
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let stopReason = '';

const broken = new Set(); // Stimmen, die mit diesem Konto nicht gehen (z. B. Library-Stimme im Gratis-Tarif)

// Stimmen dürfen auch per Name angegeben werden: "name:Snippy Bamboozle".
// Die ID wird dann aus "Meine Stimmen" des Kontos gesucht (Schlüssel braucht dafür die Berechtigung "Voices: Read").
const resolved = new Map();
async function resolveVoice(spec) {
  if (!spec.startsWith('name:')) return spec;
  if (resolved.has(spec)) return resolved.get(spec);
  const name = spec.slice(5).trim().toLowerCase();
  let id = null;
  try {
    const res = await fetch(`${API}/v1/voices`, { headers: { 'xi-api-key': key } });
    if (res.ok) {
      const data = await res.json();
      id = (data.voices || []).find((x) => (x.name || '').toLowerCase().includes(name))?.voice_id || null;
      console.log(id ? `Stimme "${spec.slice(5)}" gefunden: ${id}` : `::warning::Stimme "${spec.slice(5)}" nicht in "Meine Stimmen" gefunden.`);
    } else {
      console.log(`::warning::Stimmenliste nicht lesbar (${res.status}). Hat der API-Schlüssel die Berechtigung "Voices: Read"?`);
    }
  } catch (e) {
    console.log(`::warning::Stimmenliste nicht lesbar: ${e.message}`);
  }
  resolved.set(spec, id);
  return id;
}

async function tts(line) {
  const v = voiceOf(characters, line.who);
  const main = v.elevenlabs ? await resolveVoice(v.elevenlabs) : null;
  if (main && !broken.has(main)) {
    try {
      return await ttsWith(line, main, line.key);
    } catch (e) {
      if (!e.voiceProblem || !v.ersatz) throw e;
      broken.add(main);
      console.log(`::warning::Stimme ${v.elevenlabs} für "${line.who}" geht nicht (${e.message}). Nutze Ersatzstimme ${v.ersatz}.`);
    }
  }
  if (!v.ersatz) throw new Error(`Keine Stimme (stimme.elevenlabs) für "${line.who}" in characters.json`);
  return ttsWith(line, v.ersatz, line.altKey);
}

async function ttsWith(line, voiceId, fileKey) {
  const v = voiceOf(characters, line.who);
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`${API}/v1/text-to-speech/${voiceId}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text: line.text,
        model_id: model,
        voice_settings: { stability: 0.45, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true, ...(v.einstellungen || {}) },
      }),
    });
    if (res.ok) {
      writeFileSync(`${DIR}/${fileKey}.mp3`, Buffer.from(await res.arrayBuffer()));
      return;
    }
    const body = await res.text();
    if (res.status === 429 || res.status >= 500) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (/quota|credit/i.test(body)) stopReason = 'Die Credits für diesen Monat sind aufgebraucht. Die übrigen Sätze nutzen die Gerätestimme, der Rest wird beim nächsten Lauf erzeugt (automatisch am 2. des Monats).';
    else if (/unusual_activity/i.test(body)) stopReason = 'ElevenLabs blockiert den Gratis-Tarif von Servern aus (unusual activity). Lösung: Stimmen einmal am eigenen Computer erzeugen (siehe README) oder Starter-Tarif.';
    else if (/voice/i.test(body) && [400, 401, 402, 403, 404, 422].includes(res.status)) {
      const err = new Error(`Fehler ${res.status}: ${body.slice(0, 200)}`);
      err.voiceProblem = true;
      throw err;
    } else if (res.status === 401) stopReason = 'Der API-Schlüssel wird nicht akzeptiert (401). Bitte Secret ELEVENLABS_API_KEY prüfen.';
    else stopReason = `Fehler ${res.status}: ${body.slice(0, 300)}`;
    throw new Error(stopReason);
  }
  throw new Error('Zu viele Versuche (Server ausgelastet).');
}

let done = 0;
const work = [...missing];
async function worker() {
  while (work.length && !stopReason) {
    const line = work.shift();
    try {
      await tts(line);
      done++;
      if (done % 10 === 0) console.log(`  ${done}/${missing.length} erzeugt …`);
    } catch (e) {
      if (!stopReason) stopReason = e.message;
    }
  }
}
await worker(); // nacheinander, damit die Reihenfolge (erste Stationen zuerst) genau eingehalten wird
console.log(`${done} neue Audiodateien erzeugt.`);
if (stopReason) console.log(`::warning::Stimmen unvollständig: ${stopReason}`);
writeManifest();
