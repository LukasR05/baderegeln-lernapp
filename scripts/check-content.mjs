// Prüft rules.json und characters.json auf Fehler.
// Aufruf: npm run check
import { createServer } from 'vite';
import { readFileSync } from 'node:fs';

const rules = JSON.parse(readFileSync('src/content/rules.json', 'utf8'));
const chars = JSON.parse(readFileSync('src/content/characters.json', 'utf8'));
const server = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
const { scenes } = await server.ssrLoadModule('/src/scenes.js');
await server.close();

const errors = [];
const trainerIds = new Set(chars.trainer.map((t) => t.id));
const seen = new Set();
const ids = new Set();

for (const s of rules.stationen) {
  const where = `Station "${s.id}"`;
  if (ids.has(s.id)) errors.push(`${where}: id doppelt`);
  ids.add(s.id);
  for (const f of ['original', 'kindgerecht', 'frage', 'titel', 'icon', 'sticker']) if (!s[f]) errors.push(`${where}: "${f}" fehlt`);
  if (!rules.bereiche.some((b) => b.id === s.bereich)) errors.push(`${where}: unbekannter Bereich "${s.bereich}"`);
  if (!['pdf', 'abgeleitet'].includes(s.grund?.herkunft)) errors.push(`${where}: grund.herkunft muss "pdf" oder "abgeleitet" sein`);
  if (!s.grund?.kind || !s.grund?.erwachsene) errors.push(`${where}: grund.kind / grund.erwachsene fehlt`);
  for (const k of ['falsch', 'richtig']) if (!scenes[s.szene?.[k]]) errors.push(`${where}: Szene "${s.szene?.[k]}" gibt es nicht in src/scenes.js`);
  if ((s.antworten || []).filter((a) => a.richtig).length !== 1) errors.push(`${where}: genau eine Antwort muss "richtig": true haben`);
  for (const t of [s.erzaehler, s.helfer]) {
    if (!trainerIds.has(t)) errors.push(`${where}: Trainer "${t}" gibt es nicht in characters.json`);
    seen.add(t);
  }
}
// Trainer, die in Szenen vorkommen
const sceneText = readFileSync('src/scenes.js', 'utf8');
for (const id of trainerIds) if (sceneText.includes(`T('${id}'`)) seen.add(id);
for (const id of trainerIds) if (!seen.has(id)) errors.push(`Trainer "${id}" kommt in keiner Station vor`);

if (errors.length) {
  console.error('Fehler gefunden:\n- ' + errors.join('\n- '));
  process.exit(1);
}
console.log(`Alles in Ordnung: ${rules.stationen.length} Stationen, ${Object.keys(scenes).length} Szenen, ${trainerIds.size} Trainer.`);
