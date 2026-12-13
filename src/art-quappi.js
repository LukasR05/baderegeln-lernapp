// Quappi: gesprenkelte Kaulquappe mit roter Badekappe und Schwimmbrille (nach Lukas' Vorlage).
// Innere Koordinaten: Kopf rechts (Mitte ca. 6,-17), Schwanzspitze bei x -80. Wird in art.js verkleinert.
const BASE = { body: '#6e6140', bodyD: '#544a2f', spot: '#8a7a50' };
const TINT = {
  sick: { body: '#6f7a3e', bodyD: '#56602c', spot: '#8b9650' },
  cold: { body: '#5f6a76', bodyD: '#4a535e', spot: '#7c8794' },
};
const LINE = '#2e2817', DOT = '#3c3420', FIN = '#e6d7ab', FINL = '#c9b682';
const CAP = '#e1302b', CAPD = '#a71d1a', STRAP = '#1f3a68', RIM = '#d8262a';

function eyeIn(mood, x, y, r) {
  const lid = '#2a1a0e';
  switch (mood) {
    case 'calm':
      return `<path d="M${x - r * .7} ${y} q${r * .7} ${r * .6} ${r * 1.4} 0" stroke="${lid}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    case 'hurt':
      return `<path d="M${x - r * .6} ${y - r * .5} l${r * 1.1} ${r * .5} l${-r * 1.1} ${r * .5}" stroke="${lid}" stroke-width="1.6" fill="none" stroke-linecap="round" stroke-linejoin="round" transform="${x > 20 ? `rotate(180 ${x} ${y})` : ''}"/>`;
    case 'sick':
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><path d="M${x - r * .7} ${y} h${r * 1.4}" stroke="${lid}" stroke-width="1.6" stroke-linecap="round"/>`;
    case 'tired':
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .2}" cy="${y + r * .3}" r="${r * .5}" fill="#4a2c16"/><circle cx="${x + r * .2}" cy="${y + r * .3}" r="${r * .26}" fill="#0b0705"/>
        <path d="M${x - r} ${y - r * .1} A${r} ${r} 0 0 1 ${x + r} ${y - r * .1}Z" fill="#7a6a46"/><path d="M${x - r} ${y - r * .1} H${x + r}" stroke="${lid}" stroke-width="1.1"/>`;
    case 'scared':
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .1}" cy="${y}" r="${r * .3}" fill="#0b0705"/>`;
    case 'sad':
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .15}" cy="${y + r * .25}" r="${r * .5}" fill="#4a2c16"/><circle cx="${x + r * .15}" cy="${y + r * .25}" r="${r * .27}" fill="#0b0705"/><circle cx="${x + r * .35}" cy="${y}" r="${r * .18}" fill="#fff"/>`;
    default: // happy, cold
      return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff"/><circle cx="${x + r * .25}" cy="${y + r * .05}" r="${r * .55}" fill="#4a2c16"/><circle cx="${x + r * .25}" cy="${y + r * .05}" r="${r * .3}" fill="#0b0705"/><circle cx="${x + r * .45}" cy="${y - r * .25}" r="${r * .2}" fill="#fff"/>`;
  }
}

function mouthSvg(mood) {
  switch (mood) {
    case 'calm':
      return `<path d="M15 -6 Q22 0 29 -6" stroke="#5b1d1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 'scared':
      return `<ellipse cx="22" cy="-3" rx="4.2" ry="5.4" fill="#4a1414" stroke="${LINE}" stroke-width=".8"/><ellipse cx="22" cy="-.6" rx="2.4" ry="1.6" fill="#f27c8a"/>`;
    case 'hurt':
    case 'sad':
      return `<path d="M15 -1 Q22 -7 29 -1" stroke="#5b1d1d" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
    case 'sick':
      return `<path d="M14 -4 q2.4 -2.4 4.8 0 q2.4 2.4 4.8 0 q2.4 -2.4 4.8 0" stroke="#3b4d1f" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    case 'tired':
      return `<ellipse cx="22" cy="-3.4" rx="3.4" ry="2.2" fill="#5b1d1d"/>`;
    case 'cold':
      return `<rect x="14.6" y="-7.4" width="14.8" height="6" rx="2.4" fill="#5b1d1d"/><path d="M15.4 -4.4 l2.4 -2 l2.4 2 l2.4 -2 l2.4 2 l2.4 -2 l1.6 1.4" stroke="#fff" stroke-width="1.3" fill="none"/>`;
    default:
      return `<path d="M13 -7.4 Q22 7 31 -7.8 Q22 -4 13 -7.4Z" fill="#6a1e1e" stroke="${LINE}" stroke-width=".8"/><ellipse cx="22.6" cy="-.4" rx="4.4" ry="2.4" fill="#f27c8a"/>
        <path d="M14.6 -6.8 Q22 -4.6 29.6 -7.2" stroke="#fff" stroke-width="1.2" fill="none" opacity=".9"/>`;
  }
}

function hand(c, x, y, rot) {
  return `<g transform="translate(${x} ${y}) rotate(${rot})" fill="${c.body}" stroke="${LINE}" stroke-width=".8">
    <path d="M-3 -3 L3 -6 M-1 -4 L5 -5 M0 -1 L6 -1.6 M-1 2 L4 3.6" stroke="${c.body}" stroke-width="2.8" stroke-linecap="round"/><ellipse cx="-1" cy="-1" rx="4" ry="3.6"/></g>`;
}

// Quappi in inneren Koordinaten. arms: 'swim' (greift nach vorn) | 'up' (beide hoch, z. B. erschrocken)
export function quappiInner({ mood = 'happy', vest = false } = {}) {
  const c = TINT[mood] || BASE;
  const fin = `<path d="M-6 -36 Q-36 -50 -70 -36 Q-92 -27 -88 -18 Q-72 -2 -44 5 Q-26 9 -8 6Z" fill="${FIN}" stroke="${FINL}" stroke-width="1.2"/>
    <path d="M-14 -36 Q-46 -40 -80 -28 M-20 -28 Q-50 -30 -84 -22 M-22 -8 Q-50 -8 -80 -14 M-18 0 Q-42 0 -66 -6" stroke="${FINL}" stroke-width=".7" fill="none" opacity=".9"/>`;
  const body = `<path d="M31 -14 C31 -36 16 -44 2 -42 C-10 -41 -16 -35 -20 -29 C-36 -25 -56 -21 -76 -19 Q-80 -18 -76 -16 C-56 -13 -36 -5 -18 2 C-12 7 -4 9 6 9 C20 10 31 2 31 -14Z" fill="${c.body}" stroke="${LINE}" stroke-width="1.1"/>
    <path d="M-16 -4 C-8 6 10 8 22 3 C12 9 -6 9 -16 -4Z" fill="${c.bodyD}" opacity=".6"/>
    ${[[-12, -14, 2.2], [-6, -4, 1.6], [2, 2, 2], [-14, -24, 1.6], [26, 0, 1.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.spot}" opacity=".7"/>`).join('')}
    ${[[-8, -18], [-4, -10], [-16, -10], [0, -2], [-10, 2], [6, 4], [-2, -16], [-18, -18], [-30, -18], [-40, -16], [-50, -17], [-36, -12], [-58, -18]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".75" fill="${DOT}" opacity=".75"/>`).join('')}`;
  const vestSvg = vest
    ? `<path d="M-24 -30 Q-14 -36 -4 -33 L-2 7 Q-14 10 -24 4Z" fill="#ff8c1a" stroke="#c45f00" stroke-width="1.6"/><path d="M-18 -33 v40 M-9 -34 v42" stroke="#ffd34d" stroke-width="2.2"/>`
    : '';
  const cap = `<path d="M-19 -22 C-20 -40 -4 -50 12 -48 C25 -46 32 -36 31 -26 Q20 -32 6 -30 Q-8 -28 -19 -22Z" fill="${CAP}" stroke="${LINE}" stroke-width="1.1"/>
    <path d="M-10 -36 C-6 -43 4 -46 12 -45" stroke="#ff8b85" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".9"/>
    <path d="M-19 -22 Q-8 -28 6 -30 Q20 -32 31 -26" stroke="${CAPD}" stroke-width="1.6" fill="none"/>
    <ellipse cx="4" cy="-48.6" rx="3" ry="1.6" fill="${CAP}" stroke="${LINE}" stroke-width=".8"/>`;
  const goggles = `<path d="M-19 -18 Q-8 -24 2.4 -24" stroke="${STRAP}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
    <ellipse cx="11.6" cy="-21" rx="9.6" ry="9.2" fill="#cfefff" stroke="${RIM}" stroke-width="3"/>${eyeIn(mood, 12.2, -20.6, 6.6)}
    <ellipse cx="11.6" cy="-21" rx="9.6" ry="9.2" fill="none" stroke="${LINE}" stroke-width=".7"/>
    <path d="M21 -22.4 q1.4 -1.2 2.8 0" stroke="${STRAP}" stroke-width="2.2" fill="none"/>
    <ellipse cx="29" cy="-21" rx="6.8" ry="8.6" fill="#cfefff" stroke="${RIM}" stroke-width="2.8"/>${eyeIn(mood, 29.4, -20.6, 5)}
    <ellipse cx="29" cy="-21" rx="6.8" ry="8.6" fill="none" stroke="${LINE}" stroke-width=".7"/>
    <path d="M6 -27 q2.4 -2 5 -1.6 M25.4 -27 q1.6 -1.4 3.4 -1" stroke="#fff" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".9"/>`;
  const cheeks = mood === 'cold' || mood === 'sick' ? '' : `<ellipse cx="4" cy="-7" rx="3.4" ry="2" fill="#e88a7a" opacity=".5"/>`;
  const up = mood === 'scared';
  const front = up
    ? `<path d="M24 0 Q36 -6 38 -22" stroke="${c.body}" stroke-width="5.6" fill="none" stroke-linecap="round"/>${hand(c, 38, -25, -85)}`
    : `<path d="M22 2 Q36 0 46 -10" stroke="${c.body}" stroke-width="5.6" fill="none" stroke-linecap="round"/>${hand(c, 48, -12, -35)}`;
  const under = `<path d="M2 6 Q8 12 14 12" stroke="${c.body}" stroke-width="5" fill="none" stroke-linecap="round"/>${hand(c, 16, 12, 20)}`;
  return `${fin}${under}${body}${vestSvg}${cheeks}${cap}${mouthSvg(mood)}${goggles}${front}`;
}
