// Gemeinsame Logik für die Stimmen: wird von der App UND vom Skript
// scripts/generate-voices.mjs benutzt, damit beide dieselben Dateinamen berechnen.

export const QUIZ_RIGHT = ['Richtig!', 'Genau!', 'Super!'];
export const CERT_HELLO = 'Herzlichen Glückwunsch!';

// Text so säubern, wie er vorgelesen wird (ohne Emojis)
export function cleanText(t) {
  return String(t)
    .replace(/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}\u{FE0F}\u{200D}]/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}

// Stimme einer Figur (Trainer-ID, 'quappi' oder 'freund')
export function voiceOf(characters, who) {
  if (who === 'quappi') return characters.quappi.stimme || {};
  if (who === 'freund') return characters.freund.stimme || {};
  return characters.trainer.find((t) => t.id === who)?.stimme || {};
}

// Dateiname einer Audiodatei: Hash aus Stimme, Modell und Text.
// Ändert sich Text oder Stimme, entsteht automatisch eine neue Datei.
// voiceId: optional andere Stimme (z. B. die Ersatzstimme "ersatz")
export function audioKey(characters, who, text, voiceId) {
  const v = voiceOf(characters, who);
  const s = `${voiceId ?? (v.elevenlabs || '')}|${characters.stimmenModell || ''}|${cleanText(text)}`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ c, 0x5bd1e995) >>> 0;
  }
  return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
}

// Alle Sätze, die die App vorlesen kann, mit Sprecher.
export function collectLines(rules, characters) {
  const out = [];
  const add = (who, text) => text && out.push({ who, text: cleanText(text) });
  // Reihenfolge = Reihenfolge der Erzeugung: Reichen die Credits nicht für alles,
  // haben die ersten Stationen zuerst echte Stimmen, der Rest nutzt die Gerätestimme.
  add('lilly', rules.texte.willkommen);
  for (const s of rules.stationen) {
    for (const who of [s.erzaehler]) {
      add(who, s.geschichte.falsch);
      add(who, s.frage);
      for (const a of s.antworten) add(who, a.text);
      for (const m of rules.texte.falschAntwort) add(who, m);
      add(who, s.grund.kind);
    }
    add(s.erzaehler, s.geschichte.folge);
    add(s.erzaehler, s.geschichte.richtig);
    add(s.helfer, s.kindgerecht);
    for (const l of characters.trainer.find((t) => t.id === s.helfer)?.lob || []) add(s.helfer, l);
  }
  // Lernschritte und Erklärungen bei falschen Antworten (kommen nach den Grundtexten an die Reihe)
  for (const s of rules.stationen) {
    const who = s.erzaehler;
    for (const a of s.antworten) add(who, a.warumFalsch);
    for (const st of s.schritte || []) {
      add(who, st.text);
      if (st.mitmachen) add(who, rules.texte.mitmachen);
      add(who, st.warum);
      add(who, st.frage);
      for (const a of st.antworten) {
        add(who, a.text);
        add(who, a.warumFalsch);
      }
    }
  }
  add('lilly', rules.texte.wiederholungStart);
  add('mehrshad', rules.texte.wiederholungEnde);
  for (const t of characters.trainer) {
    add(t.id, t.vorstellung);
    for (const l of t.lob || []) add(t.id, l);
  }
  add('quappi', characters.quappi.beschreibung);
  for (const who of new Set(rules.stationen.map((s) => s.erzaehler))) for (const r of QUIZ_RIGHT) add(who, r);
  add('lilly', rules.texte.quizStart);
  add('mehrshad', rules.texte.quizEnde);
  add('lilly', CERT_HELLO);
  add('lilly', rules.texte.urkundeText);
  // doppelte entfernen
  const seen = new Set();
  return out
    .map((l) => ({ ...l, key: audioKey(characters, l.who, l.text) }))
    .filter((l) => (seen.has(l.key) ? false : seen.add(l.key)));
}
