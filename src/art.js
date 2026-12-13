// Gezeichnete Figuren und Requisiten als SVG-Strings.
// Alle Figuren sind eigene Comic-Zeichnungen (keine Fotos).
import characters from './content/characters.json';
import { sportTrainer, sportPortrait, isSportTrainer, SPORT_SCALE } from './art-trainer.js';

const NAVY = '#1f3a68';

export function trainerById(id) {
  return characters.trainer.find((t) => t.id === id);
}

// ---------- Quappi (Kaulquappe) ----------
// Ursprung: Mitte des Körpers. Größe ca. 90 x 70.
export function quappi({ mood = 'happy', ring = false, vest = false, color } = {}) {
  const base = color || characters.quappi.farbe;
  const body = mood === 'sick' ? '#7d9a4a' : mood === 'cold' ? '#6f7f9c' : base;
  const dark = shade(body, -30);
  const light = shade(body, 55);
  let eyes, mouth, extra = '';
  const eyeWhite = `<circle cx="-4" cy="-24" r="8" fill="#fff" stroke="${dark}" stroke-width="1.5"/><circle cx="14" cy="-24" r="8" fill="#fff" stroke="${dark}" stroke-width="1.5"/>`;
  switch (mood) {
    case 'scared':
      eyes = eyeWhite + `<circle cx="-4" cy="-24" r="2.4" fill="#222"/><circle cx="14" cy="-24" r="2.4" fill="#222"/>`;
      mouth = `<ellipse cx="6" cy="-8" rx="4.5" ry="6" fill="#5b1d1d"/>`;
      extra = `<path d="M-14 -40 l-6 -6 M30 -38 l6 -6 M8 -46 v-8" stroke="#fff" stroke-width="3" stroke-linecap="round"/>`;
      break;
    case 'hurt':
      eyes = `<path d="M-10 -28 l6 4 l-6 4 M20 -28 l-6 4 l6 4" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
      mouth = `<path d="M0 -8 q6 -5 12 0" stroke="#5b1d1d" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      break;
    case 'sick':
      eyes = eyeWhite + `<path d="M-10 -24 h12 M8 -24 h12" stroke="#222" stroke-width="3" stroke-linecap="round"/>`;
      mouth = `<path d="M-2 -8 q3 -3 6 0 q3 3 6 0 q3 -3 6 0" stroke="#3b4d1f" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
      break;
    case 'tired':
      eyes = eyeWhite + `<path d="M-12 -25 h16 M6 -25 h16" stroke="${dark}" stroke-width="4"/><circle cx="-4" cy="-21" r="2.5" fill="#222"/><circle cx="14" cy="-21" r="2.5" fill="#222"/>`;
      mouth = `<ellipse cx="6" cy="-8" rx="4" ry="2.5" fill="#5b1d1d"/>`;
      extra = `<path d="M30 -36 q4 7 0 10 q-4 -3 0 -10z" fill="#7fd3ff"/>`;
      break;
    case 'cold':
      eyes = eyeWhite + `<circle cx="-4" cy="-23" r="3" fill="#222"/><circle cx="14" cy="-23" r="3" fill="#222"/>`;
      mouth = `<path d="M-2 -8 l3 -3 l3 3 l3 -3 l3 3 l3 -3" stroke="#fff" stroke-width="2" fill="none"/>`;
      break;
    case 'calm':
      eyes = `<path d="M-10 -24 q6 5 12 0 M8 -24 q6 5 12 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      mouth = `<path d="M0 -10 q6 6 12 0" stroke="#5b1d1d" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      break;
    default: // happy
      eyes = eyeWhite + `<circle cx="-2" cy="-23" r="3.4" fill="#222"/><circle cx="16" cy="-23" r="3.4" fill="#222"/><circle cx="-1" cy="-24.5" r="1.1" fill="#fff"/><circle cx="17" cy="-24.5" r="1.1" fill="#fff"/>`;
      mouth = `<path d="M-1 -11 q7 9 14 0 z" fill="#5b1d1d"/><path d="M2 -8 q4 3 8 0" fill="#ff7b8a"/>`;
  }
  const ringSvg = ring
    ? `<g><ellipse cx="2" cy="10" rx="30" ry="10" fill="none" stroke="#ff5a5f" stroke-width="9"/><path d="M-22 4 a30 10 0 0 0 8 13" stroke="#fff" stroke-width="9" fill="none"/><path d="M24 4 a30 10 0 0 1 -8 13" stroke="#fff" stroke-width="9" fill="none"/></g>`
    : '';
  const vestSvg = vest
    ? `<path d="M-14 -4 q16 -10 32 0 l-2 24 q-14 6 -28 0z" fill="#ff8c1a" stroke="#c45f00" stroke-width="2"/><path d="M-2 -6 v26 M8 -6 v26" stroke="#ffd34d" stroke-width="2.5"/>`
    : '';
  return `<g class="quappi">
    <path d="M-16 10 q-22 -4 -34 -18 q-6 18 8 28 q12 6 26 -2z" fill="${dark}"/>
    <ellipse cx="2" cy="6" rx="22" ry="18" fill="${body}"/>
    <ellipse cx="4" cy="10" rx="13" ry="10" fill="${light}"/>
    ${vestSvg}
    <circle cx="5" cy="-18" r="21" fill="${body}"/>
    <ellipse cx="-10" cy="-10" rx="4" ry="2.6" fill="#ff9aa8" opacity=".7"/><ellipse cx="22" cy="-10" rx="4" ry="2.6" fill="#ff9aa8" opacity=".7"/>
    ${eyes}${mouth}
    <path d="M-16 4 q-8 4 -10 10" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/>
    <path d="M22 4 q8 4 10 10" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/>
    ${ringSvg}${extra}
  </g>`;
}

// Quappi liegend: facing 'up' = auf dem Rücken treiben, 'forward' = flach auf dem Bauch (Kopf links)
export function quappiLying({ facing = 'up', mood = 'calm', vest = false } = {}) {
  const body = characters.quappi.farbe;
  const dark = shade(body, -30);
  const light = shade(body, 55);
  const up = facing === 'up';
  const eyes = mood === 'calm'
    ? (up
      ? `<path d="M-34 -20 q5 4 10 0 M-20 -22 q5 4 10 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>`
      : `<path d="M-44 -16 q5 4 10 0 M-30 -18 q5 4 10 0" stroke="#222" stroke-width="3" fill="none" stroke-linecap="round"/>`)
    : (up
      ? `<circle cx="-29" cy="-20" r="7" fill="#fff" stroke="${dark}" stroke-width="1.5"/><circle cx="-14" cy="-21" r="7" fill="#fff" stroke="${dark}" stroke-width="1.5"/><circle cx="-29" cy="-23" r="3" fill="#222"/><circle cx="-14" cy="-24" r="3" fill="#222"/>`
      : `<circle cx="-40" cy="-16" r="7" fill="#fff" stroke="${dark}" stroke-width="1.5"/><circle cx="-26" cy="-18" r="7" fill="#fff" stroke="${dark}" stroke-width="1.5"/><circle cx="-43" cy="-16" r="3" fill="#222"/><circle cx="-29" cy="-18" r="3" fill="#222"/>`);
  const mouth = up
    ? `<path d="M-30 -8 q8 6 14 -2" stroke="#5b1d1d" stroke-width="3" fill="none" stroke-linecap="round"/>`
    : `<path d="M-46 -4 q6 4 12 0" stroke="#5b1d1d" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const vestSvg = vest ? `<rect x="-6" y="-12" width="26" height="20" rx="6" fill="#ff8c1a" stroke="#c45f00" stroke-width="2"/>` : '';
  return `<g class="quappi lying">
    <path d="M26 0 q20 -8 34 -2 q-8 14 -34 10z" fill="${dark}"/>
    <ellipse cx="6" cy="0" rx="26" ry="12" fill="${body}"/>
    <ellipse cx="8" cy="${up ? -4 : 4}" rx="16" ry="6" fill="${light}"/>
    ${vestSvg}
    <circle cx="${up ? -22 : -32}" cy="-8" r="18" fill="${body}"/>
    <ellipse cx="${up ? -36 : -44}" cy="-4" rx="4" ry="2.4" fill="#ff9aa8" opacity=".7"/>
    ${eyes}${mouth}
    <path d="M-4 8 q-6 8 -14 8 M16 8 q6 8 14 8" stroke="${dark}" stroke-width="5" stroke-linecap="round" fill="none"/>
  </g>`;
}

// ---------- Flossi (Fisch) ----------
export function flossi({ mood = 'happy' } = {}) {
  const c = characters.freund.farbe;
  const mouth = mood === 'sad'
    ? `<path d="M16 6 q-4 -4 -8 0" stroke="#7a3500" stroke-width="2.5" fill="none"/>`
    : mood === 'hurt'
      ? `<path d="M16 4 q-4 4 -8 0" stroke="#7a3500" stroke-width="2.5" fill="none"/>`
      : `<path d="M10 4 q4 5 8 0" stroke="#7a3500" stroke-width="2.5" fill="none"/>`;
  const eye = mood === 'hurt'
    ? `<path d="M6 -8 l5 3 l-5 3" stroke="#222" stroke-width="2.5" fill="none"/>`
    : `<circle cx="9" cy="-5" r="5" fill="#fff"/><circle cx="10" cy="-5" r="2.5" fill="#222"/>`;
  const tear = mood === 'sad' ? `<path d="M9 2 q3 5 0 7 q-3 -2 0 -7z" fill="#7fd3ff"/>` : '';
  return `<g class="flossi">
    <path d="M-18 0 l-16 -14 v28z" fill="${shade(c, -20)}"/>
    <ellipse cx="0" cy="0" rx="22" ry="15" fill="${c}"/>
    <path d="M-6 -14 q6 -10 14 -2" fill="${shade(c, -20)}"/>
    <path d="M-4 -12 v24 M-10 -10 v20" stroke="#fff" stroke-width="2.5" opacity=".6"/>
    ${eye}${mouth}${tear}
  </g>`;
}

// ---------- Trainer ----------
// Ursprung: zwischen den Füßen. Höhe ca. 120.
export function trainer(id, { pose = 'stand', mood = 'happy' } = {}) {
  const t = trainerById(id);
  if (!t) return '';
  if (isSportTrainer(id)) {
    return `<g class="trainer trainer-${id}"><g transform="scale(${SPORT_SCALE})">${sportTrainer(id, { pose, mood })}</g></g>`;
  }
  const skin = t.haut;
  const hair = t.haar;
  const dark = shade(hair, -15);
  let hairBack = '';
  let hairFront = '';
  if (t.frisur === 'kurz') {
    hairFront = `<path d="M-17 -98 q-1 -20 18 -21 q19 1 17 21 q-4 -10 -10 -11 q-10 6 -25 11z" fill="${hair}"/>`;
  } else if (t.frisur === 'zopf') {
    hairBack = `<path d="M10 -112 q22 4 20 26 q-2 18 -8 30 q-8 -16 -6 -40z" fill="${hair}" class="ponytail"/><circle cx="14" cy="-112" r="4" fill="#ff5a8a"/>`;
    hairFront = `<path d="M-18 -96 q-2 -24 18 -23 q20 0 18 23 q-6 -12 -18 -12 q-10 0 -18 12z" fill="${hair}"/>`;
  } else {
    hairBack = `<path d="M-20 -100 q-2 -24 20 -24 q22 0 20 24 l4 46 q-24 8 -48 0z" fill="${hair}"/>`;
    hairFront = `<path d="M-18 -96 q-1 -24 18 -23 q20 0 18 23 q-8 -14 -22 -12 q-8 2 -14 12z" fill="${hair}"/>`;
  }
  const beard = t.bart
    ? `<path d="M-15 -94 q0 22 15 24 q15 -2 15 -24 q-2 10 -6 12 q-9 -4 -18 0 q-4 -2 -6 -12z" fill="${dark}"/>`
    : '';
  const glasses = t.brille
    ? `<g fill="none" stroke="#8a6a4a" stroke-width="1.8"><circle cx="-7" cy="-99" r="6"/><circle cx="8" cy="-99" r="6"/><path d="M-1 -99 h3"/></g>`
    : '';
  const mouth = mood === 'surprised'
    ? `<ellipse cx="0" cy="-87" rx="3.5" ry="4.5" fill="#7a2a2a"/>`
    : `<path d="M-6 -89 q6 7 12 0z" fill="#7a2a2a"/><path d="M-4 -88.5 h8" stroke="#fff" stroke-width="1.6"/>`;
  const leftArm = pose === 'cheer'
    ? `<path d="M-19 -76 q-14 -16 -14 -34" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/>`
    : `<path d="M-19 -74 q-10 14 -8 30" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  let rightArm;
  if (pose === 'wave' || pose === 'cheer') {
    rightArm = `<g class="arm-wave"><path d="M19 -76 q14 -14 16 -34" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/><circle cx="35" cy="-112" r="6" fill="${skin}"/></g>`;
  } else if (pose === 'thumb') {
    rightArm = `<path d="M19 -74 q14 4 18 -8" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/><rect x="31" y="-92" width="10" height="12" rx="4" fill="${skin}"/><rect x="34" y="-100" width="5" height="10" rx="2.5" fill="${skin}"/>`;
  } else if (pose === 'point') {
    rightArm = `<path d="M19 -74 q16 -2 26 -10" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  } else {
    rightArm = `<path d="M19 -74 q10 14 8 30" stroke="${skin}" stroke-width="8" stroke-linecap="round" fill="none"/>`;
  }
  return `<g class="trainer trainer-${id}">
    ${hairBack}
    <rect x="-13" y="-30" width="9" height="30" rx="4" fill="${skin}"/><rect x="4" y="-30" width="9" height="30" rx="4" fill="${skin}"/>
    <ellipse cx="-9" cy="0" rx="8" ry="3.5" fill="#2b9be0"/><ellipse cx="9" cy="0" rx="8" ry="3.5" fill="#2b9be0"/>
    <rect x="-18" y="-42" width="36" height="16" rx="5" fill="#2b6cb0"/>
    <path d="M-20 -78 q20 -8 40 0 l2 40 h-44z" fill="${NAVY}"/>
    <text x="0" y="-55" font-size="8" font-weight="700" fill="#ffd34d" text-anchor="middle" font-family="system-ui, sans-serif">QUAPPI</text>
    ${leftArm}${rightArm}
    <rect x="-5" y="-84" width="10" height="8" fill="${skin}"/>
    <circle cx="0" cy="-98" r="17" fill="${skin}"/>
    ${beard}
    <ellipse cx="-17" cy="-98" rx="3" ry="5" fill="${skin}"/><ellipse cx="17" cy="-98" rx="3" ry="5" fill="${skin}"/>
    <circle cx="-7" cy="-99" r="2.6" fill="#222"/><circle cx="7" cy="-99" r="2.6" fill="#222"/>
    <path d="M-11 -106 q4 -3 8 0 M3 -106 q4 -3 8 0" stroke="${dark}" stroke-width="2" fill="none" stroke-linecap="round"/>
    <ellipse cx="-11" cy="-92" rx="3.5" ry="2" fill="#ff9aa8" opacity=".6"/><ellipse cx="11" cy="-92" rx="3.5" ry="2" fill="#ff9aa8" opacity=".6"/>
    ${mouth}${glasses}${hairFront}
  </g>`;
}

// Kopf-Porträt eines Trainers (für Sprechblasen und Urkunde)
export function trainerPortrait(id, size = 64) {
  if (isSportTrainer(id)) return sportPortrait(id, size);
  return `<svg viewBox="-30 -128 60 60" width="${size}" height="${size}" aria-hidden="true">${trainer(id)}</svg>`;
}

export function quappiPortrait(size = 64, mood = 'happy') {
  return `<svg viewBox="-55 -50 100 80" width="${size}" height="${size}" aria-hidden="true">${quappi({ mood })}</svg>`;
}

// ---------- Requisiten ----------
export const props = {
  sun: () => `<g class="sun"><g class="spin-slow">${[...Array(10)].map((_, i) => `<path d="M0 -38 v-12" transform="rotate(${i * 36})" stroke="#ffb703" stroke-width="5" stroke-linecap="round"/>`).join('')}</g><circle r="28" fill="#ffd34d"/><circle cx="-9" cy="-4" r="3" fill="#7a4a00"/><circle cx="9" cy="-4" r="3" fill="#7a4a00"/><path d="M-9 7 q9 8 18 0" stroke="#7a4a00" stroke-width="3" fill="none" stroke-linecap="round"/></g>`,
  hotsun: () => `<g><circle r="40" fill="#ff9f1c" opacity=".35"/>${props.sun()}</g>`,
  cloud: () => `<g fill="#fff"><circle cx="-20" cy="0" r="16"/><circle cx="0" cy="-10" r="20"/><circle cx="22" cy="0" r="15"/><rect x="-36" y="0" width="72" height="14" rx="7"/></g>`,
  darkcloud: () => `<g fill="#5c6677"><circle cx="-26" cy="0" r="20"/><circle cx="0" cy="-14" r="26"/><circle cx="28" cy="0" r="19"/><rect x="-46" y="0" width="94" height="18" rx="9"/></g>`,
  lightning: () => `<path d="M0 0 l-14 40 h14 l-10 42 l32 -54 h-16 l12 -28z" fill="#ffe14d" stroke="#ffb703" stroke-width="3" stroke-linejoin="round"/>`,
  zap: () => `<g stroke="#ffe14d" stroke-width="4" stroke-linecap="round">${[0, 60, 120, 180, 240, 300].map((a) => `<path d="M0 -14 v-14" transform="rotate(${a})"/>`).join('')}</g>`,
  shower: () => `<g><rect x="-4" y="-120" width="8" height="120" rx="3" fill="#9aa5b1"/><path d="M0 -120 h30 v10" stroke="#9aa5b1" stroke-width="8" fill="none" stroke-linecap="round"/><ellipse cx="30" cy="-106" rx="14" ry="5" fill="#7b8794"/></g>`,
  showerdrops: () => `<g class="drops" fill="#5ec8ff">${[[-8, 0], [0, 14], [8, 4], [16, 18], [-4, 28], [12, 34], [4, 48], [-10, 50]].map(([x, y]) => `<path d="M${x} ${y} q3 6 0 8 q-3 -2 0 -8z"/>`).join('')}</g>`,
  ladder: () => `<g stroke="#b8c2cc" stroke-width="5" fill="none" stroke-linecap="round"><path d="M0 0 v-40 q0 -12 12 -12 M24 0 v-40 q0 -12 12 -12"/><path d="M0 -10 h24 M0 -26 h24"/></g>`,
  ship: () => `<g><path d="M-80 0 h160 l-20 30 h-120z" fill="#e63946"/><rect x="-60" y="-30" width="100" height="30" fill="#f1faee" stroke="#1d3557" stroke-width="2"/>${[-48, -26, -4, 18].map((x) => `<circle cx="${x}" cy="-15" r="6" fill="#a8dadc" stroke="#1d3557" stroke-width="2"/>`).join('')}<rect x="10" y="-60" width="22" height="30" fill="#1d3557"/><rect x="10" y="-66" width="22" height="8" fill="#e63946"/><path d="M-80 12 h160" stroke="#fff" stroke-width="3"/></g>`,
  motorboat: () => `<g><path d="M-40 0 h80 q-4 18 -24 18 h-56z" fill="#fff" stroke="#1d3557" stroke-width="2"/><path d="M-10 0 l10 -16 h20 l6 16z" fill="#a8dadc" stroke="#1d3557" stroke-width="2"/></g>`,
  bigwave: () => `<path d="M-40 0 q20 -30 40 0 q20 -30 40 0" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/>`,
  buoy: () => `<g><path d="M-12 0 q12 -40 24 0z" fill="#ff5a5f"/><path d="M-9 -12 h18" stroke="#fff" stroke-width="5"/><ellipse cx="0" cy="0" rx="14" ry="4" fill="#c1121f"/></g>`,
  buoyline: () => `<g><path d="M0 0 h400" stroke="#fff" stroke-width="2" stroke-dasharray="2 4"/>${[...Array(14)].map((_, i) => `<circle cx="${i * 30 + 6}" cy="0" r="5" fill="${i % 2 ? '#ffd34d' : '#ff5a5f'}"/>`).join('')}</g>`,
  trashcan: () => `<g><path d="M-18 -44 h36 l-4 44 h-28z" fill="#2a9d8f"/><rect x="-22" y="-50" width="44" height="8" rx="3" fill="#21867a"/><path d="M-8 -36 v28 M0 -36 v28 M8 -36 v28" stroke="#21867a" stroke-width="3"/><path d="M-6 -26 l4 4 l8 -10" stroke="#fff" stroke-width="3" fill="none" opacity="0"/></g>`,
  chips: () => `<g><path d="M-10 -14 h20 l-2 24 h-16z" fill="#ffb703" stroke="#e85d04" stroke-width="2"/><text x="0" y="2" font-size="7" text-anchor="middle" fill="#9d0208" font-weight="700" font-family="system-ui">Chips</text></g>`,
  can: () => `<g><rect x="-6" y="-10" width="12" height="20" rx="3" fill="#e63946"/><rect x="-6" y="-6" width="12" height="5" fill="#fff"/></g>`,
  dirt: () => `<g fill="#8d6e3a" opacity=".55"><ellipse cx="0" cy="0" rx="60" ry="10"/><ellipse cx="50" cy="14" rx="40" ry="8"/><ellipse cx="-40" cy="18" rx="30" ry="6"/></g>`,
  burger: () => `<g><path d="M-26 -6 q26 -30 52 0z" fill="#e9a23b"/><rect x="-28" y="-6" width="56" height="7" rx="3" fill="#6ab04c"/><rect x="-27" y="1" width="54" height="9" rx="4" fill="#7b3f00"/><rect x="-28" y="10" width="56" height="5" fill="#ffd34d"/><path d="M-26 15 h52 q-2 10 -26 10 q-24 0 -26 -10z" fill="#e9a23b"/>${[-12, 0, 12].map((x) => `<ellipse cx="${x}" cy="-14" rx="2" ry="1.2" fill="#fff6d5"/>`).join('')}</g>`,
  fries: () => `<g>${[-10, -4, 2, 8].map((x, i) => `<rect x="${x}" y="${-26 + (i % 2) * 6}" width="5" height="24" fill="#ffd34d"/>`).join('')}<path d="M-14 -6 h30 l-4 22 h-22z" fill="#e63946"/></g>`,
  banana: () => `<g><path d="M-20 -6 q20 26 40 0 q-20 14 -40 0z" fill="#ffd34d" stroke="#e0a800" stroke-width="2"/><path d="M20 -6 l4 -4" stroke="#6b4f00" stroke-width="3"/></g>`,
  mattress: () => `<g><rect x="-50" y="-10" width="100" height="18" rx="9" fill="#ff7eb6" stroke="#d6337f" stroke-width="2"/>${[-30, -10, 10, 30].map((x) => `<path d="M${x} -8 v14" stroke="#d6337f" stroke-width="2"/>`).join('')}</g>`,
  flatmattress: () => `<g><path d="M-50 4 q10 -8 20 -2 q14 6 26 -2 q14 -6 24 2 q14 6 30 0 v6 h-100z" fill="#ff7eb6" stroke="#d6337f" stroke-width="2"/></g>`,
  house: () => `<g><rect x="-36" y="-50" width="72" height="50" fill="#f4a261"/><path d="M-46 -48 l46 -36 l46 36z" fill="#e76f51"/><rect x="-10" y="-30" width="20" height="30" fill="#7b3f00"/><rect x="14" y="-40" width="14" height="14" fill="#ffe8a3" stroke="#7b3f00" stroke-width="2"/></g>`,
  board: () => `<g><ellipse cx="0" cy="0" rx="48" ry="8" fill="#ff5a5f" stroke="#c1121f" stroke-width="2"/><path d="M-36 0 h72" stroke="#fff" stroke-width="3" stroke-dasharray="8 6"/></g>`,
  rowboat: () => `<g><path d="M-44 -10 h88 q-8 24 -40 24 h-8 q-32 0 -40 -24z" fill="#e9c46a" stroke="#8a5a00" stroke-width="3"/><path d="M-36 -2 h72" stroke="#8a5a00" stroke-width="2"/></g>`,
  capsized: () => `<g><path d="M-44 10 h88 q-8 -24 -40 -24 h-8 q-32 0 -40 24z" fill="#d4a548" stroke="#8a5a00" stroke-width="3"/><path d="M-30 -2 h60" stroke="#8a5a00" stroke-width="2"/></g>`,
  rescueboat: () => `<g><path d="M-46 -6 h92 q-6 22 -36 22 h-20 q-30 0 -36 -22z" fill="#ff7b00" stroke="#b34700" stroke-width="3"/><text x="0" y="8" font-size="9" text-anchor="middle" fill="#fff" font-weight="800" font-family="system-ui">RETTUNG</text></g>`,
  pillar: () => `<g><rect x="-16" y="-80" width="32" height="140" fill="#9aa5b1" stroke="#6b7785" stroke-width="2"/><rect x="-40" y="-96" width="80" height="18" fill="#7b8794"/></g>`,
  rocks: () => `<g><path d="M-30 0 q-6 -24 14 -28 q22 -6 30 10 q12 2 10 18z" fill="#8d99ae"/><path d="M-10 -20 q8 -4 14 2" stroke="#6b7785" stroke-width="2" fill="none"/></g>`,
  whirl: () => `<g class="spin" fill="none" stroke="#e0f4ff" stroke-width="4" stroke-linecap="round"><path d="M0 0 m-6 0 a6 3 0 1 1 12 0 a12 6 0 1 1 -24 0 a20 10 0 1 1 40 0 a30 15 0 1 1 -60 0"/></g>`,
  cracks: () => `<g stroke="#2a6f97" stroke-width="2.5" fill="none" stroke-linecap="round"><path d="M0 0 l-14 -8 l-10 4 M0 0 l12 -10 l14 2 M0 0 l-4 14 l-14 6 M0 0 l16 8 l6 12"/></g>`,
  blanket: () => `<g><path d="M-22 -18 h44 l4 36 h-52z" fill="#e63946"/><path d="M-20 -6 h40 M-20 6 h42" stroke="#ffd34d" stroke-width="3"/></g>`,
  sign: (text = '', color = '#2a9d8f', w = Math.max(68, text.length * 10 + 18)) => `<g><rect x="-3" y="-40" width="6" height="40" fill="#7b3f00"/><rect x="${-w / 2}" y="-66" width="${w}" height="28" rx="6" fill="${color}" stroke="#fff" stroke-width="3"/><text x="0" y="-47" font-size="13" text-anchor="middle" fill="#fff" font-weight="800" font-family="system-ui">${text}</text></g>`,
  splash: () => `<g fill="#bfe9ff" stroke="#5ec8ff" stroke-width="2"><path d="M-30 0 q-4 -24 -14 -30 q14 8 20 22z"/><path d="M-10 0 q-2 -30 -4 -40 q10 14 10 38z"/><path d="M10 0 q4 -30 10 -38 q2 16 -4 38z"/><path d="M28 0 q10 -20 20 -26 q-4 14 -14 26z"/><ellipse cx="0" cy="2" rx="40" ry="6"/></g>`,
  wind: () => `<g stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".9"><path d="M0 0 h40 q10 0 10 -8 q0 -8 -8 -6"/><path d="M-10 16 h60 q10 0 10 8 q0 8 -8 6"/><path d="M6 32 h34"/></g>`,
  heat: () => `<g stroke="#ff7b00" stroke-width="3" fill="none" stroke-linecap="round"><path d="M-12 0 q-4 -6 0 -12 q4 -6 0 -12"/><path d="M0 -4 q-4 -6 0 -12 q4 -6 0 -12"/><path d="M12 0 q-4 -6 0 -12 q4 -6 0 -12"/></g>`,
  sweat: () => `<g fill="#7fd3ff"><path d="M0 0 q5 8 0 12 q-5 -4 0 -12z"/><path d="M12 6 q4 6 0 9 q-4 -3 0 -9z"/></g>`,
  stars: () => `<g fill="#ffd34d" stroke="#e0a800" stroke-width="1.5">${[[-16, 0], [0, -10], [16, 0]].map(([x, y]) => `<path transform="translate(${x} ${y}) scale(.5)" d="M0 -12 l3.5 7 l8 1 l-6 5.5 l1.5 8 l-7 -4 l-7 4 l1.5 -8 l-6 -5.5 l8 -1z"/>`).join('')}</g>`,
  hearts: () => `<g fill="#ff5a8a">${[[-14, 0, 0.8], [6, -14, 1], [20, 2, 0.6]].map(([x, y, s]) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 6 q-12 -8 -8 -14 q4 -6 8 0 q4 -6 8 0 q4 6 -8 14z"/>`).join('')}</g>`,
  bigstar: () => `<path d="M0 -24 l7 14 l16 2 l-12 11 l3 16 l-14 -8 l-14 8 l3 -16 l-12 -11 l16 -2z" fill="#ffd34d" stroke="#e0a800" stroke-width="2"/>`,
  snow: () => `<g fill="#fff">${[[0, 0], [60, 20], [120, -10], [180, 30], [240, 4], [300, 24], [350, -6], [30, 50], [150, 60], [270, 56]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`,
  reed: () => `<g stroke="#2d6a4f" stroke-width="3" stroke-linecap="round" fill="none"><path d="M0 0 q-4 -30 -10 -48 M6 0 q2 -30 6 -44 M12 0 q4 -20 14 -34"/><ellipse cx="-10" cy="-50" rx="3" ry="8" fill="#7b3f00" stroke="none"/><ellipse cx="12" cy="-46" rx="3" ry="8" fill="#7b3f00" stroke="none"/></g>`,
  duck: () => `<g><ellipse cx="0" cy="0" rx="16" ry="10" fill="#ffd34d"/><circle cx="12" cy="-12" r="8" fill="#ffd34d"/><path d="M19 -12 l8 2 l-8 3z" fill="#ff7b00"/><circle cx="14" cy="-14" r="1.6" fill="#222"/></g>`,
  arrow: () => `<path d="M0 0 h26 l-6 -6 M26 0 l-6 6" stroke="#ffffff" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>`,
  diagarrow: () => `<path d="M0 0 l40 40 m0 0 v-14 m0 14 h-14" stroke="#ffd34d" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  uparrow: () => `<path d="M0 0 v-40 m0 0 l-10 10 m10 -10 l10 10" stroke="#ff5a5f" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  check: () => `<g><circle r="22" fill="#2ecc71"/><path d="M-10 0 l7 8 l14 -16" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g>`,
  depthline: () => `<path d="M0 0 h200" stroke="#ffd34d" stroke-width="3" stroke-dasharray="8 6"/>`,
  lifering: () => `<g><circle r="16" fill="none" stroke="#ff5a5f" stroke-width="9"/><circle r="16" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="12.5 12.5"/></g>`,
  question: () => `<text font-size="34" font-weight="900" fill="#ffd34d" stroke="#7a4a00" stroke-width="1.5" font-family="system-ui">?</text>`,
  zigzag: () => `<path d="M0 0 l6 -8 l6 8 l6 -8 l6 8" stroke="#ff3b3b" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
};

// Sprechblase
export function bubble(text, { w, tail = 'left' } = {}) {
  const width = w || Math.max(56, text.length * 9.5 + 22);
  const tx = tail === 'left' ? 14 : width - 22;
  return `<g class="bubble"><path d="M0 0 h${width} a10 10 0 0 1 10 10 v14 a10 10 0 0 1 -10 10 h-${width - tx - 10} l-8 12 l-2 -12 h-${tx} a10 10 0 0 1 -10 -10 v-14 a10 10 0 0 1 10 -10z" fill="#fff" stroke="#1f3a68" stroke-width="2.5"/><text x="${(width) / 2 + 2}" y="23" font-size="15" font-weight="800" text-anchor="middle" fill="#1f3a68" font-family="system-ui, sans-serif">${text}</text></g>`;
}

// Farbe aufhellen/abdunkeln
export function shade(hex, pct) {
  const n = parseInt(hex.slice(1), 16);
  const f = (c) => Math.max(0, Math.min(255, Math.round(c + (pct / 100) * (pct > 0 ? 255 - c : c))));
  const r = f(n >> 16), g = f((n >> 8) & 255), b = f(n & 255);
  return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}
