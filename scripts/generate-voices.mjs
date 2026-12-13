// Erzeugt die Audiodateien für alle Sätze der App mit ElevenLabs.
// Es werden nur FEHLENDE Dateien erzeugt (schon vorhandene kosten nichts).
//
// Aufruf:   ELEVENLABS_API_KEY=... node scripts/generate-voices.mjs
// Nur zählen (ohne Schlüssel, kostet nichts):   node scripts/generate-voices.mjs --dry-run
//
// Der Schlüssel gehört NIE ins Repository. Auf GitHub liegt er als Secret
// "ELEVENLABS_API_KEY" (siehe README) und wird nur im Workflow benutzt.
import { readFileSync, writeFileSync, readdirSync, unlinkSync, mkdirSync, existsSync } from 'node:fs';
import { collectLines, voiceOf } from '../src/voice-lines.js';

const DIR = 'public/audio';
const dry = process.argv.includes('--dry-run');
const key = process.env.ELEVENLABS_API_KEY;

const rules = JSON.parse(readFileSync('src/content/rules.json', 'utf8'));
const characters = JSON.parse(readFileSync('src/content/characters.json', 'utf8'));
const model = characters.stimmenModell || 'eleven_multilingual_v2';
const lines = collectLines(rules, characters);
mkdirSync(DIR, { recursive: true });

const has = (k) => existsSync(`${DIR}/${k}.mp3`);
const missing = lines.filter((l) => !has(l.key));
const chars = missing.reduce((a, l) => a + l.text.length, 0);
console.log(`${lines.length} Sätze insgesamt, ${missing.length} fehlen noch (${chars} Zeichen ≈ ${chars} Credits).`);

function writeManifest() {
  const wanted = new Set(lines.map((l) => l.key));
  // Alte Dateien (geänderte Texte/Stimmen) aufräumen
  for (const f of readdirSync(DIR)) {
    if (f.endsWith('.mp3') && !wanted.has(f.slice(0, -4))) unlinkSync(`${DIR}/${f}`);
  }
  const files = lines.filter((l) => has(l.key)).map((l) => l.key).sort();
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

async function tts(line) {
  const v = voiceOf(characters, line.who);
  if (!v.elevenlabs) throw new Error(`Keine Stimme (stimme.elevenlabs) für "${line.who}" in characters.json`);
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${v.elevenlabs}?output_format=mp3_44100_64`, {
      method: 'POST',
      headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'audio/mpeg' },
      body: JSON.stringify({
        text: line.text,
        model_id: model,
        voice_settings: { stability: 0.45, similarity_boost: 0.75, style: 0.35, use_speaker_boost: true, ...(v.einstellungen || {}) },
      }),
    });
    if (res.ok) {
      writeFileSync(`${DIR}/${line.key}.mp3`, Buffer.from(await res.arrayBuffer()));
      return;
    }
    const body = await res.text();
    if (res.status === 429 || res.status >= 500) {
      await sleep(2000 * (attempt + 1));
      continue;
    }
    if (/quota|credit/i.test(body)) stopReason = 'Die Credits für diesen Monat sind aufgebraucht. Die übrigen Sätze nutzen die Gerätestimme, der Rest wird beim nächsten Lauf erzeugt (automatisch am 2. des Monats).';
    else if (/unusual_activity/i.test(body)) stopReason = 'ElevenLabs blockiert den Gratis-Tarif von Servern aus (unusual activity). Lösung: Stimmen einmal am eigenen Computer erzeugen (siehe README) oder Starter-Tarif.';
    else if (res.status === 401) stopReason = 'Der API-Schlüssel wird nicht akzeptiert (401). Bitte Secret ELEVENLABS_API_KEY prüfen.';
    else if (res.status === 404) stopReason = `Stimme "${v.elevenlabs}" für "${line.who}" nicht gefunden. Bitte Voice-ID in characters.json prüfen.`;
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
