// Animierte Mini-Szenen (SVG + CSS-Animationen).
// Jede Szene: Hintergrund + Liste von Elementen mit Animationen.
// Animationen: [name, {delay, dur, dx, dy, r, s}] – siehe style.css (Klassen .a-<name>).
import { quappi, quappiLying, flossi, trainer, props, bubble } from './art.js';
import { swimmer, bigHand } from './art-swim.js';

const W = 400;
const H = 260;

// ---------- Hintergründe ----------
const sky = (id, top, bottom) => `<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient>`;

const waves = (y, color = '#ffffff', from = 0) => `<g class="a-loop a-waves"><path d="M${from - 40} ${y} ${[...Array(14)].map(() => 'q15 -6 30 0').join(' ')}" stroke="${color}" stroke-width="3" fill="none" opacity=".7"/></g>`;

const backgrounds = {
  pool: {
    surface: 160,
    back: () => `<defs>${sky('skyPool', '#8fd3ff', '#d8f3ff')}<pattern id="tiles" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#f2e8cf"/><path d="M0 0 h20 v20" stroke="#e0d2ae" stroke-width="2" fill="none"/></pattern><pattern id="wtiles" width="24" height="24" patternUnits="userSpaceOnUse"><rect width="24" height="24" fill="#3fb6ea"/><path d="M0 0 h24 v24" stroke="#5cc6f2" stroke-width="2" fill="none"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#skyPool)"/>
      <rect x="0" y="100" width="${W}" height="60" fill="#bfe3f2"/>
      <path d="M0 100 h${W}" stroke="#9ccfe4" stroke-width="4"/>
      ${props.cloud().replace('<g', '<g transform="translate(90 40) scale(.8)"')}
      <rect x="150" y="160" width="${W - 150}" height="${H - 160}" fill="url(#wtiles)"/>
      <rect x="150" y="160" width="${W - 150}" height="${H - 160}" fill="#1e90d6" opacity=".35"/>
      <rect x="0" y="150" width="152" height="${H - 150}" fill="url(#tiles)"/>
      <rect x="0" y="146" width="156" height="8" rx="3" fill="#fff"/>
      <g transform="translate(160 160)">${props.ladder()}</g>
      ${waves(162, '#ffffff', 150)}`,
    front: () => `<rect x="152" y="170" width="${W - 152}" height="${H - 170}" fill="#1e90d6" opacity=".55"/><path d="M152 170 h${W}" stroke="#bfe9ff" stroke-width="2" opacity=".8"/>`,
  },
  lake: {
    surface: 165,
    back: () => `<defs>${sky('skyLake', '#7ccfff', '#e3f7ff')}<linearGradient id="lakeW" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7fd6e8"/><stop offset=".45" stop-color="#2f9fd8"/><stop offset="1" stop-color="#1c6fb8"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#skyLake)"/>
      <path d="M0 140 q60 -50 130 -20 q70 -50 150 -10 q60 -30 120 0 v40 h-400z" fill="#8bd17c"/>
      <path d="M0 150 q80 -30 180 -6 q100 -26 220 -4 v30 h-400z" fill="#5fb85a"/>
      <g transform="translate(330 42) scale(.8)">${props.sun()}</g>
      ${props.cloud().replace('<g', '<g transform="translate(120 50) scale(.7)"')}
      <rect x="0" y="165" width="${W}" height="${H - 165}" fill="url(#lakeW)"/>
      <path d="M0 148 h100 q30 0 40 20 l30 92 h-170z" fill="#f4d58d"/>
      <path d="M0 148 h100 q30 0 40 20" stroke="#e9c46a" stroke-width="3" fill="none"/>
      <g transform="translate(12 150)">${props.reed()}</g>
      ${waves(167, '#ffffff', 140)}`,
    front: () => `<path d="M140 174 L170 260 H400 V174 Z" fill="#1f86c9" opacity=".45"/>`,
  },
  sea: {
    surface: 160,
    back: () => `<defs>${sky('skySea', '#6ec6ff', '#e0f4ff')}</defs>
      <rect width="${W}" height="${H}" fill="url(#skySea)"/>
      <g transform="translate(60 45) scale(.8)">${props.sun()}</g>
      ${props.cloud().replace('<g', '<g transform="translate(250 40) scale(.7)"')}
      <rect x="0" y="120" width="${W}" height="${H - 120}" fill="#2a8fd0"/>
      <rect x="0" y="120" width="${W}" height="6" fill="#62b6e8"/>
      <path d="M0 150 h50 q20 0 26 14 l20 96 h-96z" fill="#f4d58d"/>
      ${waves(162, '#ffffff', 60)}`,
    front: () => `<path d="M76 168 L96 260 H400 V168 Z" fill="#1f78b8" opacity=".45"/>`,
  },
  storm: {
    surface: 165,
    back: () => `<defs>${sky('skyStorm', '#4b5568', '#9aa5b8')}<linearGradient id="stormW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d6f8f"/><stop offset="1" stop-color="#26506b"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#skyStorm)"/>
      <path d="M0 150 q80 -30 180 -6 q100 -26 220 -4 v30 h-400z" fill="#4f7d4a"/>
      <rect x="0" y="165" width="${W}" height="${H - 165}" fill="url(#stormW)"/>
      <path d="M0 148 h100 q30 0 40 20 l30 92 h-170z" fill="#d8bf84"/>
      ${waves(167, '#cde', 140)}`,
    front: () => `<path d="M140 174 L170 260 H400 V174 Z" fill="#26506b" opacity=".45"/>`,
  },
  river: {
    surface: 0,
    back: () => `<defs><linearGradient id="riverW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3aa0d8"/><stop offset=".5" stop-color="#2585c4"/><stop offset="1" stop-color="#3aa0d8"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#riverW)"/>
      <path d="M0 0 h${W} v50 q-100 16 -200 4 q-100 -12 -200 6z" fill="#6cc46a"/>
      <path d="M0 260 h${W} v-48 q-100 -14 -200 -2 q-100 10 -200 -4z" fill="#6cc46a"/>
      <path d="M0 60 q100 -18 200 -6 q100 12 200 -4" stroke="#f4d58d" stroke-width="6" fill="none"/>
      <path d="M0 206 q100 14 200 2 q100 -12 200 4" stroke="#f4d58d" stroke-width="6" fill="none"/>
      ${[[20, 90], [140, 120], [260, 95], [70, 170], [200, 180], [320, 160], [330, 125]].map(([x, y], i) => `<g transform="translate(${x} ${y})"><g class="a-loop a-flow" style="animation-delay:${-i * 0.37}s">${props.arrow()}</g></g>`).join('')}
      <g transform="translate(40 30) scale(.7)">${props.reed()}</g>`,
    front: () => '',
  },
  ice: {
    surface: 0,
    back: () => `<defs>${sky('skyIce', '#b9d7ee', '#eef6fb')}</defs>
      <rect width="${W}" height="${H}" fill="url(#skyIce)"/>
      <path d="M0 140 q70 -40 150 -14 q80 -40 160 -6 q50 -20 90 -6 v30 h-400z" fill="#e8f1f7"/>
      ${[[40, 130], [80, 124], [330, 128]].map(([x, y]) => `<g transform="translate(${x} ${y})"><rect x="-3" y="-6" width="6" height="12" fill="#7b5a3a"/><path d="M0 -44 l18 38 h-36z" fill="#2d6a4f"/><path d="M0 -44 l10 20 h-20z" fill="#fff"/></g>`).join('')}
      <rect x="0" y="150" width="${W}" height="${H - 150}" fill="#cfe8f6"/>
      <path d="M120 170 l60 -6 M200 200 l90 -8 M140 230 l70 4 M300 180 l60 6" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".8"/>
      <path d="M0 146 h90 q20 0 26 20 l10 94 h-126z" fill="#fff"/>
      <g class="a-loop a-snowfall">${props.snow()}</g>`,
    front: () => '',
  },
  // Nahaufnahme im Wasser (Seitenansicht): Man sieht den Körper über und unter der Oberfläche.
  closeup: {
    surface: 150,
    back: () => `<defs>${sky('skyClose', '#8fd3ff', '#e3f7ff')}<linearGradient id="closeW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fdcf6"/><stop offset="1" stop-color="#3fa7dc"/></linearGradient></defs>
      <rect width="${W}" height="${H}" fill="url(#skyClose)"/>
      <path d="M0 128 q80 -30 180 -8 q100 -26 220 -6 v40 h-400z" fill="#8bd17c"/>
      <g transform="translate(340 44) scale(.7)">${props.sun()}</g>
      ${props.cloud().replace('<g', '<g transform="translate(90 44) scale(.7)"')}
      <rect x="0" y="150" width="${W}" height="${H - 150}" fill="url(#closeW)"/>`,
    front: () => `<rect x="0" y="150" width="${W}" height="${H - 150}" fill="#2f9fd8" opacity=".2"/>${waves(151, '#ffffff', 0)}`,
  },
  // An Land (Beckenrand), für Übungen zum Mitmachen
  land: {
    surface: 0,
    back: () => `<defs>${sky('skyLand', '#8fd3ff', '#e3f7ff')}<pattern id="ltiles" width="20" height="20" patternUnits="userSpaceOnUse"><rect width="20" height="20" fill="#f2e8cf"/><path d="M0 0 h20 v20" stroke="#e0d2ae" stroke-width="2" fill="none"/></pattern></defs>
      <rect width="${W}" height="${H}" fill="url(#skyLand)"/>
      ${props.cloud().replace('<g', '<g transform="translate(320 40) scale(.7)"')}
      <rect x="0" y="170" width="${W}" height="30" fill="#3fb6ea"/>
      ${waves(176, '#ffffff', 0)}
      <rect x="0" y="198" width="${W}" height="${H - 198}" fill="url(#ltiles)"/>
      <rect x="0" y="194" width="${W}" height="8" rx="3" fill="#fff"/>`,
    front: () => '',
  },
};

// ---------- Element-Helfer ----------
const Q = (x, y, o = {}, a = []) => ({ k: 'quappi', x, y, o, a });
const F = (x, y, o = {}, a = []) => ({ k: 'flossi', x, y, o, a });
const T = (id, x, y, o = {}, a = []) => ({ k: 'trainer', id, x, y, o, a });
const P = (name, x, y, a = [], o = {}) => ({ k: 'prop', name, x, y, o, a });
const B = (text, x, y, a = [], o = {}) => ({ k: 'bubble', text, x, y, o, a });
const S = (id, x, y, o = {}, a = []) => ({ k: 'swim', id, x, y, o, a }); // Schwimm-Figur von der Seite
const HAND = (id, x, y, o = {}, a = []) => ({ k: 'hand', id, x, y, o, a }); // große Hand zum Mitmachen
const G = (x, y, children, a = [], o = {}) => ({ k: 'group', x, y, children, o, a });

// Animations-Kurzformen
const appear = (delay, dur = 0.4) => ['appear', { delay, dur }];
const vanish = (delay, dur = 0.3) => ['vanish', { delay, dur }];
const move = (dx, dy, delay = 0, dur = 1) => ['move', { dx, dy, delay, dur }];
const hop = (dx, dy, delay = 0, dur = 1) => ['hop', { dx, dy, delay, dur }];
const tilt = (r, delay = 0, dur = 0.8) => ['tilt', { r, delay, dur }];
const grow = (s, delay = 0, dur = 0.6) => ['grow', { s, delay, dur }];
const loop = (name, delay = 0, dur) => [name, { delay, dur, loop: true }];

// ---------- Die Szenen ----------
export const scenes = {
  // 1 Abkühlen
  'abkuehlen-falsch': {
    bg: 'pool',
    items: [
      P('hotsun', 330, 55, [loop('pulse')]),
      P('heat', 70, 92, [appear(0), vanish(1.1)]),
      Q(70, 135, { mood: 'happy' }, [hop(150, 45, 1, 1.1), vanish(2.1, 0.05)]),
      P('splash', 222, 172, [appear(2.05, 0.25), vanish(3, 0.5)]),
      Q(222, 180, { mood: 'cold' }, [appear(2.1, 0.2), loop('shiver', 2.3, 0.15)]),
      B('Brrr!', 232, 92, [appear(2.6)]),
      B('Luft…', 290, 132, [appear(3.4)], { tail: 'left' }),
    ],
  },
  'abkuehlen-richtig': {
    bg: 'pool',
    items: [
      P('shower', 40, 150),
      P('showerdrops', 70, 52, [loop('drip', 0, 0.6), vanish(1.8)]),
      G(0, 0, [Q(74, 135, { mood: 'happy' }, [loop('wiggle', 0, 0.4)])], [move(96, 0, 1.8, 1), move(48, 42, 2.9, 0.9)]),
      T('lilly', 330, 215, { pose: 'wave' }),
      B('Super!', 290, 70, [appear(3.6)], { tail: 'right' }),
      P('hearts', 230, 140, [appear(3.9)]),
    ],
  },
  // 2 Nur bis zum Bauch
  'bauchtief-falsch': {
    bg: 'lake',
    items: [
      P('depthline', 150, 196, [], { opacity: 0.0 }),
      G(0, 0, [Q(165, 160, { mood: 'happy', mood2: 'scared', at: 2.4 }, [loop('sway', 2.4, 0.5)])], [move(120, 16, 0.3, 2)]),
      B('Hilfe!', 230, 90, [appear(2.7)]),
      G(0, 0, [T('lilly', 420, 230, { pose: 'point' })], [move(-90, 0, 3, 1)]),
      B('Ich hab dich!', 250, 40, [appear(4)], { tail: 'right' }),
    ],
  },
  'bauchtief-richtig': {
    bg: 'lake',
    items: [
      T('mehrshad', 50, 150, { pose: 'thumb' }),
      G(0, 0, [Q(190, 162, { mood: 'happy' }, [loop('bounce', 0.4, 0.7)])], [move(0, 0, 0, 0.1)]),
      P('splash', 192, 186, [appear(0.6), loop('pulse', 0.9)], { s: 0.5 }),
      B('Bis zum Bauch!', 200, 80, [appear(1.4)]),
      P('hearts', 270, 140, [appear(2.4)]),
      P('duck', 320, 190, [loop('bob', 0, 1.2)]),
    ],
  },
  // 3 Springen
  'springen-falsch': {
    bg: 'pool',
    items: [
      Q(95, 135, { mood: 'happy', mood2: 'hurt', at: 1.95 }, [hop(127, 50, 0.8, 1.15)]),
      F(360, 200, { mood: 'happy', mood2: 'hurt', at: 1.95 }, [move(-128, 0, 0, 1.95)]),
      P('stars', 228, 150, [appear(1.95, 0.2), loop('spin', 2.1, 1.5)]),
      B('Aua!', 190, 75, [appear(2.3)]),
      B('Aua!', 270, 105, [appear(2.6)], { tail: 'left' }),
    ],
  },
  'springen-richtig': {
    bg: 'pool',
    items: [
      P('sign', 40, 150, [], { text: 'TIEF' }),
      Q(115, 135, { mood: 'happy' }, [hop(115, 50, 2, 1)]),
      B('Frei?', 80, 62, [appear(0.3), vanish(1.8)]),
      P('check', 260, 100, [appear(1.2), vanish(2)]),
      P('splash', 230, 176, [appear(2.9, 0.25), vanish(3.8, 0.4)]),
      T('mehrshad', 350, 225, { pose: 'cheer' }),
      B('Prima!', 300, 80, [appear(3.4)], { tail: 'right' }),
    ],
  },
  // 4 Schiffe und Boote
  'schiffe-falsch': {
    bg: 'sea',
    items: [
      G(320, 150, [P('ship', 0, 0)], [move(-50, 0, 0, 4.5), loop('rock', 0, 1.2)]),
      B('Tuuut!', 300, 40, [appear(1.2), vanish(2.6)]),
      Q(150, 178, { mood: 'happy', mood2: 'scared', at: 1.6 }, [move(60, 0, 0, 1.3), loop('toss', 1.6, 0.6)]),
      P('bigwave', 220, 196, [appear(1.5), loop('bob', 1.6, 0.6)]),
      P('bigwave', 160, 206, [appear(1.7), loop('bob', 1.8, 0.6)]),
      B('Huch!', 160, 100, [appear(2.3)]),
      G(-80, 0, [T('linus', 0, 205, { pose: 'point', s: 0.7 }), P('rescueboat', 0, 200)], [move(185, 0, 3, 1.3)]),
    ],
  },
  'schiffe-richtig': {
    bg: 'sea',
    items: [
      G(360, 140, [P('ship', 0, 0, [], { s: 0.45 })], [move(-40, 0, 0, 4.5)]),
      P('buoyline', 100, 186, [], { s: 0.6 }),
      T('linus', 40, 152, { pose: 'wave' }),
      Q(150, 182, { mood: 'happy' }, [loop('bob', 0, 0.8)]),
      B('Tschüss, Schiff!', 160, 80, [appear(1.4)]),
      P('hearts', 225, 150, [appear(2.6)]),
    ],
  },
  // 5 Hilfe rufen
  'hilferufen-falsch': {
    bg: 'lake',
    items: [
      Q(220, 182, { mood: 'happy' }, [loop('bob', 0, 0.8)]),
      B('Hilfe! Hilfe!', 180, 92, [appear(0.3), vanish(2.2)]),
      G(0, 0, [T('linus', 30, 152, { pose: 'stand', mood: 'surprised' })], [move(85, 4, 1, 1)]),
      B('Nur Spaß! Hihi!', 175, 92, [appear(2.4)]),
      P('question', 104, 40, [appear(2.9), loop('bob', 3, 0.6)]),
      F(345, 205, { mood: 'sad' }, [appear(3.4)]),
      B('Hilfe?', 300, 140, [appear(3.7)], { tail: 'right', w: 60 }),
    ],
  },
  'hilferufen-richtig': {
    bg: 'lake',
    items: [
      F(300, 195, { mood: 'hurt', mood2: 'happy', at: 3.4 }, [loop('sway', 0, 0.5)]),
      B('Krampf!', 270, 120, [appear(0.2), vanish(3.3)]),
      Q(135, 135, { mood: 'scared', mood2: 'happy', at: 3.4 }),
      B('Linus! Schnell!', 30, 60, [appear(0.9), vanish(3.3)]),
      G(0, 0, [T('linus', 20, 152, { pose: 'point' })], [move(240, 50, 1.6, 1.6)]),
      P('hearts', 290, 120, [appear(3.6)]),
      B('Danke!', 300, 60, [appear(3.9)], { tail: 'left' }),
    ],
  },
  // 6 Kraft einteilen
  'kraft-falsch': {
    bg: 'lake',
    items: [
      P('buoy', 370, 182, [loop('bob', 0, 0.9)]),
      G(0, 0, [Q(165, 180, { mood: 'happy', mood2: 'tired', at: 1.8 }, [loop('bob', 0, 0.8)])], [move(175, 0, 0.2, 1.5), move(-85, 4, 1.9, 2.6)]),
      B('Puh… so weit!', 220, 98, [appear(2.8)]),
      G(-60, 0, [T('mehrshad', 0, 205, { pose: 'point' }), P('board', 0, 205)], [move(240, 0, 3.2, 1.3)]),
    ],
  },
  'kraft-richtig': {
    bg: 'lake',
    items: [
      P('buoy', 370, 182, [loop('bob', 0, 0.9)]),
      G(0, 0, [Q(175, 180, { mood: 'happy' }, [loop('bob', 0, 0.8)])], [move(60, 0, 0.2, 1.4), move(-60, 0, 1.8, 1.4)]),
      T('lilly', 55, 150, { pose: 'thumb' }),
      B('Kurz ausruhen!', 150, 66, [appear(3.4)]),
      P('hearts', 230, 140, [appear(3.8)]),
    ],
  },
  // 7 Sauberkeit
  'sauberkeit-falsch': {
    bg: 'lake',
    items: [
      Q(70, 130, { mood: 'happy' }),
      P('chips', 100, 132, [hop(140, 60, 0.6, 1)]),
      P('can', 96, 138, [hop(180, 60, 1.1, 1)]),
      P('dirt', 280, 210, [appear(2, 0.8)]),
      F(320, 215, { mood: 'happy', mood2: 'sad', at: 2.3 }),
      B('Bäh!', 300, 135, [appear(2.6)]),
    ],
  },
  'sauberkeit-richtig': {
    bg: 'lake',
    items: [
      P('trashcan', 24, 152),
      Q(85, 130, { mood: 'happy' }),
      P('chips', 110, 132, [hop(-86, -18, 0.6, 0.9), vanish(1.5, 0.1)]),
      P('can', 106, 138, [hop(-82, -22, 1.2, 0.9), vanish(2.1, 0.1)]),
      P('check', 24, 70, [appear(2.2), vanish(3.4)]),
      T('laura', 360, 222, { pose: 'cheer' }),
      F(250, 205, { mood: 'happy' }, [loop('leap', 2.4, 1.2)]),
      P('hearts', 250, 140, [appear(2.8)]),
      B('Danke, Quappi!', 250, 60, [appear(3.2)], { tail: 'right' }),
    ],
  },
  // 8 Gewitter
  'gewitter-falsch': {
    bg: 'storm',
    items: [
      P('darkcloud', 280, 50),
      B('Grollll…', 170, 30, [appear(0.4), vanish(1.6)]),
      Q(240, 185, { mood: 'happy', mood2: 'scared', at: 1.7 }, [loop('bob', 0, 0.8)]),
      P('lightning', 300, 70, [appear(1.5, 0.1), loop('flash', 1.6, 0.5)]),
      P('zap', 312, 180, [appear(1.6, 0.1), loop('flash', 1.7, 0.5)]),
      B('Huch!', 170, 105, [appear(2.2)]),
    ],
  },
  'gewitter-richtig': {
    bg: 'storm',
    items: [
      G(80, 0, [P('darkcloud', 300, 50)], [move(-60, 0, 0, 3)]),
      P('house', 60, 152),
      G(0, 0, [T('lina', 120, 152, { pose: 'wave' })], [move(-40, 0, 2.8, 0.6), vanish(3.4, 0.3)]),
      B('Schnell ins Haus!', 130, 30, [appear(0.6), vanish(2.6)]),
      G(0, 0, [Q(240, 185, { mood: 'happy' }, [loop('bob', 0, 0.8)])], [move(-90, 0, 0.4, 1.1), hop(-80, -50, 1.6, 0.8), move(-10, 0, 3, 0.5), vanish(3.4, 0.3)]),
      P('lightning', 330, 75, [appear(3.8, 0.1), loop('flash', 3.9, 0.5)]),
      P('check', 60, 40, [appear(3.9)]),
    ],
  },
  // 9 Essen
  'magen-falsch': {
    bg: 'lake',
    items: [
      P('burger', 92, 130, [vanish(1.2, 0.3)]),
      P('fries', 120, 138, [vanish(1.4, 0.3)]),
      G(0, 0, [Q(50, 128, { mood: 'happy', mood2: 'sick', at: 2.9 }, [grow(1.22, 1.3, 0.5)])], [hop(160, 55, 1.9, 1)]),
      B('Bauchweh…', 200, 100, [appear(3.2)]),
      T('mehrshad', 360, 225, { pose: 'stand', mood: 'surprised' }),
    ],
  },
  'magen-richtig': {
    bg: 'lake',
    items: [
      P('banana', 95, 135, [vanish(0.9, 0.3)]),
      B('Kurz warten…', 20, 60, [appear(1), vanish(2.4)]),
      G(0, 0, [Q(55, 128, { mood: 'happy' }, [loop('bob', 0, 0.8)])], [hop(150, 55, 2.5, 1), move(70, 0, 3.6, 1)]),
      T('mehrshad', 360, 225, { pose: 'thumb' }),
      P('hearts', 280, 140, [appear(4.2)]),
    ],
  },
  // 10 Luftmatratze
  'luftmatratze-falsch': {
    bg: 'lake',
    items: [
      P('wind', 60, 100, [appear(0.6), move(150, 0, 0.6, 2.5), vanish(3)]),
      G(190, 178, [
        P('mattress', 0, 0, [vanish(2.7, 0.3)]),
        P('flatmattress', 0, 2, [appear(2.7, 0.3)]),
        Q(0, -24, { mood: 'happy', mood2: 'scared', at: 2 }),
      ], [loop('bob', 0, 0.8), move(130, 0, 1, 2.6)]),
      B('Hilfe!', 290, 100, [appear(2.7)], { tail: 'right' }),
      G(-60, 0, [T('laura', 0, 205, { pose: 'point' }), P('board', 0, 205)], [move(250, 0, 3.2, 1.3)]),
    ],
  },
  'luftmatratze-richtig': {
    bg: 'lake',
    items: [
      T('laura', 55, 150, { pose: 'wave' }),
      P('mattress', 290, 178, [loop('bob', 0, 1)]),
      Q(215, 164, { mood: 'happy' }, [loop('bounce', 0.4, 0.8)]),
      P('depthline', 140, 165, [appear(0.4)], { s: 0.55 }),
      B('Hier kann ich stehen!', 140, 70, [appear(1)]),
      P('check', 340, 120, [appear(2.2)]),
    ],
  },
  // S1 Erschöpfung
  'erschoepfung-falsch': {
    bg: 'lake',
    items: [
      Q(250, 185, { mood: 'happy', mood2: 'tired', at: 1.5 }, [loop('flail', 0, 0.18), move(0, 6, 2.5, 1)]),
      P('splash', 250, 196, [loop('pulse', 0, 0.3)], { s: 0.5 }),
      B('Puh! Puh!', 210, 100, [appear(2)]),
      T('lilly', 50, 150, { pose: 'stand', mood: 'surprised' }),
    ],
  },
  'erschoepfung-richtig': {
    bg: 'lake',
    items: [
      G(250, 175, [Q(0, 0, { mood: 'tired', mood2: 'calm', pose2: 'up', at: 1.4 })], [loop('bob', 1.6, 1)]),
      P('splash', 250, 190, [appear(1.3), vanish(2)], { s: 0.5 }),
      B('Ich ruh mich aus.', 190, 96, [appear(2.2)]),
      T('lilly', 50, 150, { pose: 'wave' }),
      P('hearts', 330, 150, [appear(3.4)]),
    ],
  },
  // S1.2 Rückenlage genau: Ohren im Wasser, Kinn zur Brust, kleine Bewegungen
  'ruecken-detail': {
    bg: 'closeup',
    items: [
      G(195, 146, [
        S('lilly', 0, 0, { pose: 'back', mood: 'calm', s: 2.1 }),
        P('ring', -112, -4, [appear(0.5), loop('pulse', 0.9), vanish(1.7)]),
        P('ring', -88, -8, [appear(1.8), loop('pulse', 2.2), vanish(3)]),
        P('ring', -4, 26, [appear(3.1), loop('pulse', 3.5)]),
      ], [loop('bob', 0, 1.3)]),
    ],
  },
  // S1.3 Auf sich aufmerksam machen
  'aufmerksam': {
    bg: 'lake',
    items: [
      G(275, 176, [Q(0, 0, { mood: 'calm', pose: 'up' })], [loop('bob', 0, 1)]),
      B('Hallo! Hierher!', 204, 88, [appear(0.5)]),
      T('lilly', 50, 150, { pose: 'point' }),
      B('Ich sehe dich!', 92, 20, [appear(1.8)]),
      G(-70, 0, [T('mehrshad', 0, 205, { pose: 'wave' }), P('board', 0, 205)], [move(232, 0, 2.6, 1.6)]),
      P('hearts', 340, 140, [appear(4.2)]),
    ],
  },
  // S1.4 Bauchlage bei unruhigem Wasser
  'bauchlage': {
    bg: 'closeup',
    items: [
      P('bigwave', 36, 156, [loop('bob', 0, 0.5)]),
      P('bigwave', 362, 158, [loop('bob', 0.2, 0.5)]),
      G(200, 150, [
        S('lilly', 0, 0, { pose: 'belly', mood: 'calm', alt: 'bellyBreath', altDur: 3.2, s: 2.1 }),
        P('airbubbles', -130, 26, [loop('altA', 0, 3.2)]),
      ], [loop('rock', 0, 0.9)]),
    ],
  },
  // S2 Krampf
  'krampf-falsch': {
    bg: 'pool',
    items: [
      Q(250, 182, { mood: 'happy', mood2: 'hurt', at: 0.8 }, [loop('flail', 0.8, 0.18)]),
      P('zigzag', 238, 212, [appear(0.8), loop('flash', 1, 0.4)]),
      P('splash', 250, 196, [appear(0.9), loop('pulse', 1, 0.3)], { s: 0.5 }),
      B('Aua! Krampf!', 200, 98, [appear(1.2)]),
      T('lina', 70, 150, { pose: 'stand', mood: 'surprised' }),
    ],
  },
  'krampf-richtig': {
    bg: 'pool',
    items: [
      P('zigzag', 238, 212, [appear(0.2), vanish(2.6)]),
      G(250, 170, [Q(0, 0, { mood: 'hurt', mood2: 'calm', pose2: 'up', at: 1.2 })], [loop('bob', 2, 1)]),
      B('Fuß zum Körper ziehen…', 150, 96, [appear(1.6), vanish(3)]),
      P('check', 300, 100, [appear(2.8)]),
      T('lina', 60, 150, { pose: 'wave' }),
      P('blanket', 110, 140, [appear(3.4)]),
      B('Komm, aufwärmen!', 40, 30, [appear(3.6)]),
    ],
  },
  // S2.2 Oberschenkel dehnen
  'dehnen-oberschenkel': {
    bg: 'closeup',
    items: [
      G(195, 146, [
        S('mehrshad', 0, 0, { pose: 'back', mood: 'hurt', pose2: 'thigh', mood2: 'calm', at: 1.5, s: 2.1 }),
        P('zigzag', 20, -16, [appear(0.2), loop('flash', 0.4, 0.4), vanish(1.5, 0.1)], { s: 1.3 }),
        P('ring', 4, 42, [appear(1.9), loop('pulse', 2.3)], { s: 1.2 }),
      ], [loop('bob', 0, 1.3)]),
      P('check', 352, 216, [appear(3.6)]),
    ],
  },
  // S2.3 Wade dehnen
  'dehnen-wade': {
    bg: 'closeup',
    items: [
      G(195, 146, [
        S('mehrshad', 0, 0, { pose: 'back', mood: 'hurt', pose2: 'calf', mood2: 'calm', at: 1.5, s: 2.1 }),
        P('zigzag', 80, 30, [appear(0.2), loop('flash', 0.4, 0.4), vanish(1.5, 0.1)], { s: 1.3 }),
        P('ring', 42, -74, [appear(1.9), loop('pulse', 2.3)], { s: 1.2 }),
        P('ring', 27, 0, [appear(2.9), loop('pulse', 3.3)]),
      ], [loop('bob', 0, 1.3)]),
      P('check', 352, 216, [appear(3.8)]),
    ],
  },
  // S2.4 Finger: Faust machen, dann lang strecken
  'dehnen-finger': {
    bg: 'land',
    items: [
      T('mehrshad', 80, 236, { pose: 'wave', s: 1.3 }),
      P('zoom', 270, 118),
      HAND('mehrshad', 270, 112, { kind: 'fist', alt: 'open', altDur: 1.8, s: 1.25 }),
    ],
  },
  // S2.5 Unterarm: Handflächen aneinander, dann zur Brust drehen
  'dehnen-unterarm': {
    bg: 'land',
    items: [
      T('mehrshad', 200, 398, { pose: 'pray', pose2: 'praydown', at: 2.2, s: 2.7 }),
      P('turnarrow', 286, 142, [appear(1.6), vanish(3.2)]),
      P('check', 345, 60, [appear(3.4)]),
    ],
  },
  // S2.6 Danach: raus aus dem Wasser, aufwärmen, Pause
  'krampf-danach': {
    bg: 'pool',
    items: [
      T('lina', 38, 150, { pose: 'wave' }),
      G(0, 0, [Q(250, 180, { mood: 'calm', mood2: 'happy', at: 2.2, flip: true })], [move(-60, 0, 0.3, 1), hop(-84, -46, 1.4, 0.8)]),
      P('blanket', 118, 150, [appear(2.5)], { s: 0.8 }),
      B('Pause für heute!', 78, 18, [appear(3)]),
      P('hearts', 150, 100, [appear(3.8)]),
    ],
  },
  // S3 Strömung
  'stroemung-falsch': {
    bg: 'river',
    items: [
      Q(220, 130, { mood: 'happy', mood2: 'tired', at: 2.4, flip: true }, [loop('flail', 0, 0.2)]),
      P('uparrow', 190, 120, [appear(0.4), vanish(2.2)], { r: -90 }),
      B('Ich komm nicht vorwärts!', 110, 72, [appear(2.6)]),
    ],
  },
  'stroemung-richtig': {
    bg: 'river',
    items: [
      P('diagarrow', 150, 110, [appear(0.2), vanish(2.6)]),
      G(0, 0, [Q(110, 110, { mood: 'calm' }, [loop('bob', 0, 0.8)])], [move(140, 70, 0.4, 3)]),
      T('linus', 350, 250, { pose: 'wave' }, []),
      P('check', 360, 90, [appear(3.6)]),
    ],
  },
  // S3.2 Wirbel
  'wirbel-falsch': {
    bg: 'river',
    items: [
      P('pillar', 330, 120),
      P('whirl', 200, 140, [loop('spin', 0, 1.6)]),
      G(200, 136, [Q(0, 0, { mood: 'scared', mood2: 'tired', at: 2.5 }, [loop('flail', 0, 0.2)])], [loop('spin', 0, 2)]),
      B('Alles dreht sich!', 120, 60, [appear(2.6)]),
    ],
  },
  'wirbel-richtig': {
    bg: 'river',
    items: [
      P('whirl', 180, 140, [loop('spin', 0, 1.6)]),
      G(0, 0, [G(180, 136, [Q(0, 0, { mood: 'calm' })], [['spin2', { delay: 0, dur: 2 }]])], [move(100, 64, 2.2, 1.6)]),
      B('Ganz ruhig…', 110, 66, [appear(0.6), vanish(2.6)]),
      T('laura', 350, 250, { pose: 'wave' }),
      P('check', 70, 190, [appear(3.8)]),
    ],
  },
  // S4 Boot
  'boot-falsch': {
    bg: 'lake',
    items: [
      P('capsized', 270, 186, [loop('bob', 0, 1)]),
      G(0, 0, [Q(230, 182, { mood: 'happy', mood2: 'tired', at: 2.4, vest: true }, [loop('bob', 0, 0.8)])], [move(-60, 2, 0.8, 3.4)]),
      B('Das Ufer ist ja weit!', 120, 96, [appear(2.8)]),
    ],
  },
  'boot-richtig': {
    bg: 'lake',
    items: [
      P('capsized', 240, 186, [loop('bob', 0, 1)]),
      Q(202, 180, { mood: 'happy', vest: true }, [loop('bob', 0, 1)]),
      B('Hallo! Hilfe!', 160, 100, [appear(0.5)]),
      G(470, 0, [T('linus', 0, 210, { pose: 'wave', s: 0.7 }), P('rescueboat', 0, 205)], [move(-125, 0, 1.4, 1.6)]),
      P('check', 120, 60, [appear(3.4)]),
    ],
  },
  // S5 Eis
  'eis-falsch': {
    bg: 'ice',
    items: [
      P('sign', 60, 150, [], { text: 'GESPERRT', color: '#e63946' }),
      G(0, 0, [Q(100, 150, { mood: 'happy', mood2: 'scared', at: 1.8 }, [loop('bounce', 2.1, 0.5)])], [move(130, 16, 0, 1.6)]),
      P('cracks', 230, 190, [appear(1.8, 0.2)]),
      P('cracks', 205, 200, [appear(2.6, 0.2)], { s: 1.2 }),
      P('cracks', 262, 182, [appear(3, 0.2)], { s: 1.3 }),
      B('Knack!', 260, 100, [appear(1.9)]),
    ],
  },
  'eis-richtig': {
    bg: 'ice',
    items: [
      P('cracks', 260, 192, [appear(0.5, 0.2)]),
      B('Knack!', 280, 100, [appear(0.6), vanish(1.8)]),
      G(250, 172, [Q(0, 0, { mood: 'scared', pose2: 'forward', mood2: 'happy', at: 1.3 })], [move(-105, -4, 2, 1.8)]),
      B('Flach hinlegen!', 170, 60, [appear(1.4), vanish(2.8)]),
      T('lina', 40, 150, { pose: 'wave' }),
      P('blanket', 84, 145, [appear(3.4)]),
      P('check', 340, 80, [appear(3.8)]),
    ],
  },
};

// ---------- Renderer ----------
function animWrap(content, anims) {
  let out = content;
  for (const [name, p = {}] of anims) {
    const style = [
      p.delay != null ? `animation-delay:${p.delay}s` : '',
      p.dur != null ? `animation-duration:${p.dur}s` : '',
      p.dx != null ? `--dx:${p.dx}px` : '',
      p.dy != null ? `--dy:${p.dy}px` : '',
      p.r != null ? `--r:${p.r}deg` : '',
      p.s != null ? `--s:${p.s}` : '',
    ].filter(Boolean).join(';');
    const kind = p.loop ? 'a-loop' : 'a-once';
    out = `<g class="a ${kind} a-${name}" style="${style}">${out}</g>`;
  }
  return out;
}

// Zwei Zeichnungen derselben Figur: einmal wechseln (o.at) oder immer abwechselnd (o.alt)
function swap(a, b, o) {
  if (!b) return a;
  if (o.alt) return animWrap(a, [loop('altA', 0, o.altDur || 2)]) + animWrap(b, [loop('altB', 0, o.altDur || 2)]);
  return animWrap(a, [vanish(o.at, 0.25)]) + animWrap(b, [appear(o.at, 0.25)]);
}

function renderItem(it) {
  let inner = '';
  const o = it.o || {};
  switch (it.k) {
    case 'quappi': {
      const draw = (mood, pose) => (pose ? quappiLying({ facing: pose, mood, vest: o.vest }) : quappi({ mood, vest: o.vest, ring: o.ring }));
      const a = draw(o.mood, o.pose);
      if (o.mood2 || o.pose2) {
        const b = draw(o.mood2 || o.mood, o.pose2 || o.pose);
        inner = animWrap(a, [vanish(o.at, 0.05)]) + animWrap(b, [appear(o.at, 0.05)]);
      } else inner = a;
      if (o.flip) inner = `<g transform="scale(-1 1)">${inner}</g>`;
      break;
    }
    case 'flossi': {
      const a = flossi({ mood: o.mood });
      if (o.mood2) {
        const b = flossi({ mood: o.mood2 });
        inner = animWrap(a, [vanish(o.at, 0.05)]) + animWrap(b, [appear(o.at, 0.05)]);
      } else inner = a;
      if (o.flip !== false) inner = `<g transform="scale(-1 1)">${inner}</g>`;
      break;
    }
    case 'trainer':
      inner = swap(trainer(it.id, o), o.pose2 ? trainer(it.id, { ...o, pose: o.pose2 }) : '', o);
      inner = `<g transform="scale(${o.s || 0.85})">${inner}</g>`;
      break;
    case 'swim': {
      const second = o.alt || o.pose2;
      inner = swap(swimmer(it.id, o), second ? swimmer(it.id, { pose: second, mood: o.mood2 || o.mood }) : '', o);
      inner = `<g transform="scale(${o.s || 1})">${inner}</g>`;
      break;
    }
    case 'hand':
      inner = swap(bigHand(it.id, o.kind), o.alt ? bigHand(it.id, o.alt) : '', o);
      inner = `<g transform="scale(${o.s || 1})">${inner}</g>`;
      break;
    case 'prop': {
      const fn = props[it.name];
      inner = fn ? (it.name === 'sign' ? fn(o.text, o.color) : fn()) : '';
      if (o.r) inner = `<g transform="rotate(${o.r})">${inner}</g>`;
      if (o.s) inner = `<g transform="scale(${o.s})">${inner}</g>`;
      if (o.opacity != null) inner = `<g opacity="${o.opacity}">${inner}</g>`;
      break;
    }
    case 'bubble':
      inner = bubble(it.text, o);
      break;
    case 'group':
      inner = it.children.map(renderItem).join('');
      break;
    default:
      inner = '';
  }
  return `<g transform="translate(${it.x} ${it.y})">${animWrap(inner, it.a || [])}</g>`;
}

export function renderScene(name) {
  const sc = scenes[name];
  if (!sc) return `<svg viewBox="0 0 ${W} ${H}"><text x="20" y="40">Szene „${name}“ fehlt</text></svg>`;
  const bg = backgrounds[sc.bg];
  // Figuren im Wasser werden vom "front"-Layer überdeckt (Wasseroberfläche)
  const TOP = new Set(['check', 'hearts', 'stars', 'question', 'bigstar', 'lightning', 'wind', 'heat', 'cloud', 'darkcloud', 'hotsun', 'zoom']);
  const isTop = (it) => it.k === 'bubble' || it.k === 'flossi' || it.k === 'hand' || (it.k === 'prop' && TOP.has(it.name));
  const content = sc.items.filter((it) => !isTop(it)).map(renderItem).join('');
  const top = sc.items.filter(isTop).map(renderItem).join('');
  return `<svg class="scene-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-hidden="true">
    ${bg.back()}
    <g class="actors">${content}</g>
    <g class="water-front" pointer-events="none">${bg.front()}</g>
    <g class="top">${top}</g>
  </svg>`;
}

// Kleine Vorschau-Szene für die Karte / Urkunde
export function sceneNames() {
  return Object.keys(scenes);
}
