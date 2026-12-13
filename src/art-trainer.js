// Lilly und Mehrshad: sportliche Figuren mit realistischen Proportionen.
// Ursprung zwischen den Füßen, Höhe ca. 195 (wird in art.js auf die Höhe der anderen Trainer skaliert).
const LOGO = './quappi-logo.png';
const NAVY = '#1d3160', NAVYD = '#14244a', NAVYL = '#2a4378';
const f = (n) => +n.toFixed(2);

const P = {
  lilly: {
    skin: '#f3cdb0', skinD: '#e0ad8c', hair: '#3b2219', hairL: '#6a4230', hairD: '#2a170f',
    iris: '#5a3a22', lip: '#d8697a', sh: 20, arm: 3.4, fore: 2.8, hand: 3.3, thigh: 7.6, calf: 4.4,
    waist: 12.6, hip: 15.2, shorts: '#1f2533', tall: 1.05, female: true,
  },
  mehrshad: {
    skin: '#e0b08a', skinD: '#c8936d', hair: '#15100e', hairL: '#4a3a32', hairD: '#0a0706',
    iris: '#2f1a10', lip: '#9c4f45', sh: 26.5, arm: 5, fore: 3.8, hand: 4.1, thigh: 9, calf: 5.2,
    waist: 16, hip: 16.6, shorts: '#22314f', tall: 1, female: false,
  },
};

// Geformtes Glied von (x1,y1) nach (x2,y2), Halbbreiten w1→w2, Wölbung b (links/rechts der Laufrichtung)
function seg(x1, y1, x2, y2, w1, w2, fill, bl = 0, br = 0) {
  const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, wm = (w1 + w2) / 2;
  const cl = wm + 2 * bl, cr = wm + 2 * br;
  return `<path d="M${f(x1 + nx * w1)} ${f(y1 + ny * w1)} Q${f(mx + nx * cl)} ${f(my + ny * cl)} ${f(x2 + nx * w2)} ${f(y2 + ny * w2)}
    L${f(x2 - nx * w2)} ${f(y2 - ny * w2)} Q${f(mx - nx * cr)} ${f(my - ny * cr)} ${f(x1 - nx * w1)} ${f(y1 - ny * w1)}Z" fill="${fill}"/>
    <circle cx="${f(x1)}" cy="${f(y1)}" r="${w1}" fill="${fill}"/><circle cx="${f(x2)}" cy="${f(y2)}" r="${w2}" fill="${fill}"/>`;
}
const lerp = (a, b, t) => a + (b - a) * t;

// Arm: Schulter S, Ellbogen E, Handgelenk W
function arm(p, S, E, W, { side = 1, hand = 'fist', watch = false, sleeve = true } = {}) {
  const s = p.skin;
  let o = seg(S[0], S[1], E[0], E[1], p.arm + 1.2, p.arm * .8, s, side * p.arm * .35, -side * p.arm * .15);
  o += seg(E[0], E[1], W[0], W[1], p.arm * .8, p.fore * .72, s, side * p.fore * .25, 0);
  if (sleeve) {
    const t = .5, sx = lerp(S[0], E[0], t), sy = lerp(S[1], E[1], t);
    o += seg(S[0], S[1], sx, sy, p.arm + 1.9, p.arm + 1.5, NAVY, side * .6, 0);
  }
  if (hand === 'open') {
    const [x, y] = W, h = p.hand;
    o += `<g stroke="${s}" stroke-width="${f(h * .5)}" stroke-linecap="round">
      <path d="M${f(x - h * .55)} ${f(y - h)} l${f(-h * .25)} ${f(-h * 1.1)}M${f(x - h * .15)} ${f(y - h * 1.1)} l${f(-h * .05)} ${f(-h * 1.35)}M${f(x + h * .3)} ${f(y - h * 1.05)} l${f(h * .1)} ${f(-h * 1.3)}M${f(x + h * .7)} ${f(y - h * .85)} l${f(h * .3)} ${f(-h * 1)}M${f(x - h * .8)} ${f(y - h * .1)} l${f(-h * .75)} ${f(-h * .6)}"/></g>
      <ellipse cx="${x}" cy="${f(y - h * .45)}" rx="${f(h * .95)}" ry="${f(h * 1.05)}" fill="${s}"/>
      <path d="M${f(x - h * .2)} ${f(y - h * .2)} q${f(h * .3)} ${f(h * .3)} ${f(h * .7)} 0" stroke="${p.skinD}" stroke-width=".6" fill="none"/>`;
  } else if (hand === 'fist') {
    const d = Math.hypot(W[0] - E[0], W[1] - E[1]);
    const hx = W[0] + (W[0] - E[0]) / d * p.hand * .8, hy = W[1] + (W[1] - E[1]) / d * p.hand * .8;
    o += `<ellipse cx="${f(hx)}" cy="${f(hy)}" rx="${f(p.hand * .9)}" ry="${f(p.hand * 1.05)}" fill="${s}"/>`;
  }
  if (watch) {
    const t = .86, x = lerp(E[0], W[0], t), y = lerp(E[1], W[1], t);
    const ang = Math.atan2(W[1] - E[1], W[0] - E[0]) * 180 / Math.PI;
    o += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><rect x="-1.9" y="${f(-p.fore * .9)}" width="3.8" height="${f(p.fore * 1.8)}" rx=".9" fill="#f4f4f2"/>
      <rect x="-2.2" y="-2.4" width="4.4" height="4.8" rx="1.2" fill="#121212"/><rect x="-1.5" y="-1.7" width="3" height="3.4" rx=".7" fill="#25384d"/><path d="M-.9 -.6 h1.8" stroke="#7fd3ff" stroke-width=".45"/></g>`;
  }
  return o;
}

function legs(p) {
  const s = p.skin, h = p.hip;
  let o = '';
  for (const d of [-1, 1]) {
    o += seg(d * 8.6, -86, d * 9.2, -47, p.thigh, p.calf * 1.05, s, d < 0 ? 1.2 : -.4, d < 0 ? -.4 : 1.2);
    o += seg(d * 9.2, -47, d * 9.6, -8, p.calf * 1.05, p.calf * .55, s, d < 0 ? 1.4 : -.2, d < 0 ? -.2 : 1.4);
    // Fuß + Badelatsche
    o += `<ellipse cx="${f(d * 11.4)}" cy="-1.6" rx="7" ry="2.3" fill="#2b8fd6"/><ellipse cx="${f(d * 11)}" cy="-3.6" rx="5.8" ry="2.6" fill="${s}"/>
      <path d="M${f(d * 7.4)} -4.4 q${f(d * 3.6)} -1.8 ${f(d * 7.6)} 0" stroke="#2b8fd6" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    o += `<path d="M${f(d * 9.6)} -50 q${f(d * 1.6)} 2 ${f(d * 3)} 0" stroke="${p.skinD}" stroke-width=".7" fill="none" opacity=".7"/>`;
  }
  // Shorts
  const bot = p.female ? -72 : -66;
  o += `<path d="M-${h} -100 L${h} -100 Q${h + 1.2} ${(bot - 100) / 2} ${h + 2.6} ${bot} L2.4 ${bot + 1} L0 -86 L-2.4 ${bot + 1} L-${h + 2.6} ${bot} Q-${h + 1.2} ${(bot - 100) / 2} -${h} -100Z" fill="${p.shorts}"/>
    <path d="M-${h} -100 h${h * 2}" stroke="#ffd34d" stroke-width="1.2"/>
    <path d="M-${h + 2.2} ${bot - 2.4} L-2.6 ${bot - 1.6}M${h + 2.2} ${bot - 2.4} L2.6 ${bot - 1.6}" stroke="#3b4c70" stroke-width=".7" opacity=".7"/>`;
  return o;
}

function torso(p, { medal = true } = {}) {
  const sh = p.sh, w = p.waist, h = p.hip, s = p.skin;
  const neckW = p.female ? 4.3 : 6.2;
  let o = `<path d="M-${neckW} -158 h${neckW * 2} v12 h-${neckW * 2}z" fill="${p.skinD}"/>`;
  if (!p.female) o += `<path d="M-${neckW} -152 Q-12 -150 -18 -146 L18 -146 Q12 -150 ${neckW} -152z" fill="${s}"/>`;
  const shirt = p.female
    ? `M-5 -150 Q-14 -150 -${sh} -145 Q-${sh + 2.6} -141 -${sh - .5} -134 Q-${sh - 2} -128 -${sh - 3} -124 Q-${w + .6} -114 -${w} -108 Q-${h - .5} -102 -${h} -98 L${h} -98 Q${h - .5} -102 ${w} -108 Q${w + .6} -114 ${sh - 3} -124 Q${sh - 2} -128 ${sh - .5} -134 Q${sh + 2.6} -141 ${sh} -145 Q14 -150 5 -150Z`
    : `M-6 -151 Q-18 -150 -${sh} -144 Q-${sh + 3} -140 -${sh - .5} -132 L-${sh - 3} -124 Q-${w + 3} -112 -${w} -100 L-${w + .8} -97 L${w + .8} -97 L${w} -100 Q${w + 3} -112 ${sh - 3} -124 L${sh - .5} -132 Q${sh + 3} -140 ${sh} -144 Q18 -150 6 -151Z`;
  o += `<path d="${shirt}" fill="${NAVY}"/>`;
  // Kragen + Falten / Muskelandeutung
  o += `<path d="M-${neckW + .6} -150.6 Q0 ${p.female ? -143.5 : -144.5} ${neckW + .6} -150.6" fill="${s}"/>
    <path d="M-${neckW + 1.2} -150.8 Q0 ${p.female ? -142.6 : -143.6} ${neckW + 1.2} -150.8" stroke="${NAVYD}" stroke-width="1.4" fill="none"/>`;
  o += p.female
    ? `<path d="M-11 -128 q5 2.4 9 .6 M2 -127.4 q4.6 1.8 9 -.6" stroke="${NAVYD}" stroke-width=".8" fill="none" opacity=".8"/><path d="M-${w - 1} -108 q2 4 1 9" stroke="${NAVYD}" stroke-width=".7" fill="none" opacity=".6"/>`
    : `<path d="M-17 -134 q8 4.6 16.4 1.4 M.6 -132.6 q8.4 3.2 16.4 -1.4" stroke="${NAVYD}" stroke-width="1" fill="none" opacity=".85"/><path d="M0 -131 v8" stroke="${NAVYD}" stroke-width=".7" opacity=".5"/>`;
  o += `<path d="M-${sh - 4} -142 q-1 -3 2 -4" stroke="${NAVYL}" stroke-width=".8" fill="none" opacity=".6"/>`;
  // Logo der Schwimmschule
  {
    const r = p.female ? 4.2 : 4.8, cx = p.female ? 8.6 : 10.4, cy = p.female ? -134.4 : -136;
    o += `<circle cx="${cx}" cy="${cy}" r="${r + .5}" fill="#fff"/><image href="${LOGO}" x="${cx - r}" y="${cy - r}" width="${r * 2}" height="${r * 2}"/>`;
  }
  if (medal) {
    const my = p.female ? -127 : -128;
    o += `<path d="M-${neckW + .6} -150.4 L-2.2 ${my - 3} M${neckW + .6} -150.4 L2.2 ${my - 3}" stroke="#2f6fd6" stroke-width="2" stroke-linecap="round"/>
      <path d="M-${neckW - .4} -150.4 L-1.6 ${my - 3.4} M${neckW - .4} -150.4 L1.6 ${my - 3.4}" stroke="#e63946" stroke-width=".7" stroke-linecap="round"/>
      <circle cx="0" cy="${my}" r="4.4" fill="#e9b11c"/><circle cx="0" cy="${my}" r="3.5" fill="#ffd34d" stroke="#d99a00" stroke-width=".5"/>
      <text x="0" y="${my + 1.8}" font-size="5" font-weight="900" fill="#b07800" text-anchor="middle" font-family="system-ui, sans-serif">1</text>
      <path d="M-2.4 ${my - 1.8} q1 -1 2.2 -1.2" stroke="#fff" stroke-width=".6" fill="none" opacity=".8" stroke-linecap="round"/>`;
  }
  return o;
}

function face(p, who, mood = 'happy') {
  const s = p.skin, sd = p.skinD;
  const ears = `<ellipse cx="-12.4" cy="-166" rx="2.2" ry="3.4" fill="${sd}"/><ellipse cx="12.4" cy="-166" rx="2.2" ry="3.4" fill="${sd}"/>`;
  const shape = p.female
    ? `<path d="M-11.6 -170 Q-11.8 -184 0 -184 Q11.8 -184 11.6 -170 Q11.6 -160 8.6 -154.2 Q4.6 -148.4 0 -148.2 Q-4.6 -148.4 -8.6 -154.2 Q-11.6 -160 -11.6 -170Z" fill="${s}"/>`
    : `<path d="M-12.2 -170 Q-12.4 -184 0 -184.4 Q12.4 -184 12.2 -170 L12 -162 Q11.6 -154 7.6 -150 Q4 -147 0 -147 Q-4 -147 -7.6 -150 Q-11.6 -154 -12 -162Z" fill="${s}"/>`;
  const shadeR = `<path d="M10.8 -172 Q11.4 -160 6 -152" stroke="${sd}" stroke-width="1.6" fill="none" opacity=".35"/>`;
  const eyeY = -167, ex = p.female ? 5 : 5.2;
  const eye = (x) => {
    const sx = x < 0 ? -1 : 1;
    return `<path d="M${x - 3.3} ${eyeY} Q${x} ${eyeY - 3.6} ${x + 3.3} ${eyeY} Q${x} ${eyeY + 2} ${x - 3.3} ${eyeY}Z" fill="#fff"/>
      <circle cx="${x + .15}" cy="${eyeY - .5}" r="1.85" fill="${p.iris}"/><circle cx="${x + .15}" cy="${eyeY - .5}" r=".9" fill="#0d0805"/>
      <circle cx="${x + .8}" cy="${eyeY - 1.2}" r=".6" fill="#fff"/>
      <path d="M${x - 3.6} ${eyeY + .2} Q${x} ${eyeY - 4} ${x + 3.6} ${eyeY + .2}" stroke="#20130c" stroke-width="${p.female ? 1.2 : .9}" fill="none" stroke-linecap="round"/>
      ${p.female ? `<path d="M${x + sx * 3.4} ${eyeY - .2} q${sx * .9} -.3 ${sx * 1.3} -1" stroke="#20130c" stroke-width=".8" fill="none" stroke-linecap="round"/>` : ''}
      <path d="M${x - 2.6} ${eyeY + 1.9} Q${x} ${eyeY + 2.9} ${x + 2.6} ${eyeY + 1.9}" stroke="${sd}" stroke-width=".55" fill="none"/>`;
  };
  const brows = p.female
    ? `<path d="M-8.6 -171.2 Q-5.4 -173.8 -1.8 -172.2 M1.8 -172.2 Q5.4 -173.8 8.6 -171.2" stroke="${p.hair}" stroke-width="1.15" fill="none" stroke-linecap="round"/>`
    : `<path d="M-9.4 -171.4 Q-6 -174.4 -1.8 -172.6 L-2 -171.4 Q-5.6 -172.6 -9.2 -170.4Z M9.4 -171.4 Q6 -174.4 1.8 -172.6 L2 -171.4 Q5.6 -172.6 9.2 -170.4Z" fill="${p.hair}" stroke="${p.hair}" stroke-width=".7" stroke-linejoin="round"/>`;
  const nose = `<path d="M-.4 -167 Q.9 -162.6 1.6 -161 Q.4 -159.8 -1.4 -160.4" stroke="${sd}" stroke-width=".9" fill="none" stroke-linecap="round"/>`;
  const my = p.female ? -155.2 : -155;
  const mouth = `<path d="M-5.2 ${my} Q0 ${my + 6.4} 5.2 ${my} Q0 ${my + 1} -5.2 ${my}Z" fill="#7c2a2a"/>
    <path d="M-4.4 ${my + .5} Q0 ${my + 1.5} 4.4 ${my + .5} Q4 ${my + 2.2} 3.2 ${my + 2.4} Q0 ${my + 3} -3.2 ${my + 2.4} Q-4 ${my + 2.2} -4.4 ${my + .5}Z" fill="#fff"/>
    ${p.female ? `<path d="M-5.6 ${my - .1} Q0 ${my + .7} 5.6 ${my - .1}" stroke="${p.lip}" stroke-width=".9" fill="none" stroke-linecap="round"/><path d="M-2.8 ${my + 5} Q0 ${my + 5.9} 2.8 ${my + 5}" stroke="${p.lip}" stroke-width="1.1" fill="none" stroke-linecap="round" opacity=".85"/>` : ''}
    ${p.female ? '' : `<path d="M-3.8 ${my + 3.8} Q0 ${my + 6.2} 3.8 ${my + 3.8} Q0 ${my + 4.4} -3.8 ${my + 3.8}Z" fill="#b9705f"/>`}
    <path d="M-6 ${my - .8} q-.8 .6 -.6 1.6 M6 ${my - .8} q.8 .6 .6 1.6" stroke="${sd}" stroke-width=".6" fill="none" stroke-linecap="round"/>`;
  const blush = `<ellipse cx="-7.4" cy="-160.8" rx="2.6" ry="1.4" fill="#ff8f9c" opacity="${p.female ? .32 : 0}"/><ellipse cx="7.4" cy="-160.8" rx="2.6" ry="1.4" fill="#ff8f9c" opacity="${p.female ? .32 : 0}"/>`;
  let beard = '';
  if (who === 'mehrshad') {
    const b = '#2a1c17';
    beard = `<path d="M-12.2 -166 L-12 -161 Q-11.4 -153.6 -7.6 -150 Q-3.8 -147.2 0 -147.2 Q3.8 -147.2 7.6 -150 Q11.4 -153.6 12 -161 L12.2 -166 L11.6 -165.6 Q11.4 -159.4 9.2 -156 Q7 -151.4 4 -150.6 Q0 -150.4 -4 -150.6 Q-7 -151.4 -9.2 -156 Q-11.4 -159.4 -11.6 -165.6Z" fill="${b}" opacity=".78"/>
      <path d="M-5.4 -157.4 Q-2.6 -158.8 0 -158.2 Q2.6 -158.8 5.4 -157.4 Q4.2 -156.8 0 -157.2 Q-4.2 -156.8 -5.4 -157.4Z" fill="${b}" opacity=".85"/>
      <path d="M-1.4 -149.4 Q0 -149 1.4 -149.4 L1.1 -147.9 Q0 -147.5 -1.1 -147.9Z" fill="${b}" opacity=".7"/>`;
  }
  if (p.female) {
    const L = '#d76878', LD = '#b84c60';
    const fshape = `<path d="M-11.8 -170 Q-12 -184 0 -184 Q12 -184 11.8 -170 Q11.8 -161.4 9 -156.4 Q5 -150.4 0 -150.2 Q-5 -150.4 -9 -156.4 Q-11.8 -161.4 -11.8 -170Z" fill="${s}"/>`;
    const feye = (x) => {
      const d = x < 0 ? -1 : 1, y = -167;
      return `<path d="M${x - 3.4} ${y} Q${x} ${y - 3.9} ${x + 3.4} ${y} Q${x} ${y + 2.3} ${x - 3.4} ${y}Z" fill="#fff"/>
        <circle cx="${x + .1}" cy="${y - .4}" r="2.15" fill="#6b4426"/><circle cx="${x + .1}" cy="${y - .4}" r="1.05" fill="#1a0e08"/>
        <circle cx="${x + .85}" cy="${y - 1.2}" r=".7" fill="#fff"/><circle cx="${x - .6}" cy="${y + .5}" r=".3" fill="#fff" opacity=".8"/>
        <path d="M${x - 3.6} ${y + .3} Q${x - 1} ${y - 4.3} ${x + 3.4} ${y - .4} Q${x + d * 0 + 3.9} ${y - .9} ${x + 4.4} ${y - 1.9} Q${x + 3.6} ${y + .2} ${x + 3.2} ${y + .2} Q${x} ${y - 3.2} ${x - 3.6} ${y + .3}Z" fill="#1e120b" transform="${d < 0 ? `translate(${2 * x} 0) scale(-1 1)` : ''}"/>
        <path d="M${x - 2.4} ${y + 2.1} Q${x} ${y + 2.8} ${x + 2.4} ${y + 2.1}" stroke="${sd}" stroke-width=".4" fill="none" opacity=".8"/>`;
    };
    const fbrows = `<path d="M-8.8 -171 Q-6 -173.9 -2 -172.6 M2 -172.6 Q6 -173.9 8.8 -171" stroke="#4a2a1c" stroke-width="1" fill="none" stroke-linecap="round"/>`;
    const fnose = `<path d="M.5 -164.6 Q1.4 -161.8 .6 -161 M-1.3 -160.9 q.6 .4 1.2 .1" stroke="${sd}" stroke-width=".75" fill="none" stroke-linecap="round"/>`;
    const fmouth = `<path d="M-4.8 -157.2 Q-2.4 -154.6 0 -154.6 Q2.4 -154.6 4.8 -157.2 Q3 -152.6 0 -152.4 Q-3 -152.6 -4.8 -157.2Z" fill="${L}"/>
      <path d="M-4.8 -157.2 Q-2.4 -157.4 -1.2 -157 Q0 -157.4 1.2 -157 Q2.4 -157.4 4.8 -157.2 Q2.6 -155.6 0 -155.6 Q-2.6 -155.6 -4.8 -157.2Z" fill="${LD}"/>
      <path d="M-3.6 -156.2 Q0 -154.6 3.6 -156.2 Q0 -155.2 -3.6 -156.2Z" fill="#fff"/>
      <ellipse cx="0" cy="-153.4" rx="1.5" ry=".4" fill="#fff" opacity=".35"/>`;
    const earring = `<circle cx="-12.6" cy="-162.6" r=".8" fill="#ffd34d"/><circle cx="12.6" cy="-162.6" r=".8" fill="#ffd34d"/>`;
    return { ears: ears + earring, shape: fshape, shadeR, eyes: feye(-5) + feye(5), brows: fbrows, nose: fnose, mouth: mood === 'surprised' ? oMouth(p) : fmouth, blush, beard };
  }
  return { ears, shape, shadeR, eyes: eye(-ex) + eye(ex), brows, nose, mouth: mood === 'surprised' ? oMouth(p) : mouth, blush, beard };
}

// Staunender Mund
const oMouth = (p) => `<ellipse cx="0" cy="-154.4" rx="2.6" ry="3.2" fill="#7c2a2a"/>${p.female ? `<ellipse cx="0" cy="-154.4" rx="3.2" ry="3.8" fill="none" stroke="#d76878" stroke-width=".9"/>` : ''}`;

function hairBack(p, who) {
  if (who === 'lilly') {
    return `<path d="M0 -188.6 Q-17.4 -188.6 -16.4 -168 Q-16.4 -154 -18.6 -140 Q-20.6 -128 -19 -116 L19 -116 Q20.6 -128 18.6 -140 Q16.4 -154 16.4 -168 Q17.4 -188.6 0 -188.6Z" fill="${p.hairD}"/>`;
  }
  return '';
}

function hairFront(p, who, { goggles = false, headband = false } = {}) {
  if (who === 'lilly') {
    const h = p.hair, l = p.hairL;
    // Mittelscheitel, glatte lange Haare; eine Strähne über die rechte Schulter (Betrachter links) nach vorn
    let o = `<path d="M.8 -186.6 Q-11 -187 -13.2 -176 Q-14.2 -168 -13.8 -160 Q-13.4 -150 -16 -142 Q-18.6 -134 -17.6 -122 Q-15 -119.4 -11.4 -120.4 Q-10.6 -132 -10.4 -142 Q-10.2 -150 -11.6 -158 Q-12.4 -170 -9.4 -177 Q-5 -183.4 .8 -186.6Z" fill="${h}"/>
      <path d="M.8 -186.6 Q11.4 -187 13.4 -176 Q14.4 -168 13.8 -160 Q13.6 -153 15.6 -147.4 L11.6 -147 Q11.4 -151 11.6 -158 Q12.4 -170 9.6 -177 Q5.6 -183.4 .8 -186.6Z" fill="${h}"/>
      <path d="M.8 -186.4 Q-7.6 -186 -10.6 -177 M-12.4 -162 Q-12 -148 -14.6 -138 M-13.6 -134 q-1.2 7 -.4 12 M.8 -186.4 Q7.8 -186 10.8 -177 M12.4 -162 Q12.6 -152 14 -148" stroke="${l}" stroke-width=".8" fill="none" stroke-linecap="round" opacity=".9"/>`;
    if (headband) o += `<path d="M-13.4 -176.6 Q0 -186 13.4 -176.6" stroke="#ff7a8a" stroke-width="2" fill="none" stroke-linecap="round"/>`;
    if (goggles) o += goggleSvg(-183.4);
    return o;
  }
  // Mehrshad: voluminöse, nach hinten gekämmte schwarze Wellen, sichtbarer Haaransatz
  const h = p.hair, l = p.hairL;
  let o = `<path d="M-12.6 -170 Q-14.8 -176 -14 -182.6 Q-12.6 -190.6 -5 -193.6 Q1 -196.2 7.6 -194 Q14.4 -191 15.2 -183 Q15.2 -175.6 12.6 -170 L11.6 -169.6 Q11.4 -174 8.4 -178.4 Q4.4 -181.8 -1.6 -181.2 Q-8.4 -180.6 -10.8 -175.4 Q-11.8 -172 -11.6 -169.6Z" fill="${h}"/>
    <path d="M-10.6 -177 Q-11 -186 -5.6 -189.6 Q-1 -192 3.4 -191 Q-3 -189 -5.4 -184.4 Q-7.4 -180.4 -10.6 -177Z" fill="${l}" opacity=".55"/>
    <path d="M-8.4 -182 Q-5.4 -190 2.6 -192.4 M-3.6 -181.6 Q-.6 -188.4 7.6 -190.4 M1.6 -181.4 Q5.6 -186.6 12.2 -186.4 M6.6 -193.4 Q12.4 -191.6 14 -185.6 M-13.4 -178 Q-13 -184 -10 -188" stroke="${l}" stroke-width=".85" fill="none" stroke-linecap="round"/>`;
  if (goggles) o += goggleSvg(-186);
  return o;
}

function goggleSvg(y) {
  return `<path d="M-13.6 ${y + 4} Q0 ${y - 3} 13.6 ${y + 4}" stroke="#1f7fd0" stroke-width="1.4" fill="none"/>
    <ellipse cx="-5" cy="${y}" rx="4.2" ry="2.8" fill="#8ee2ff" stroke="#1a5f9e" stroke-width="1.1"/><ellipse cx="5" cy="${y}" rx="4.2" ry="2.8" fill="#8ee2ff" stroke="#1a5f9e" stroke-width="1.1"/>
    <path d="M-6.8 ${y - 1} l1.8 -1 M3.2 ${y - 1} l1.8 -1" stroke="#fff" stroke-width=".8" stroke-linecap="round"/>`;
}

function head(p, who, opts = {}) {
  const F = face(p, who, opts.mood);
  return `${F.ears}${F.shape}${F.shadeR}${F.beard}${F.blush}${F.brows}${F.eyes}${F.nose}${F.mouth}${hairFront(p, who, opts)}`;
}


// Zeigefinger-Hand am Ende des Arms
function pointHand(p, W) {
  const h = p.hand;
  return `<ellipse cx="${f(W[0] + h * .7)}" cy="${f(W[1])}" rx="${f(h * 1.05)}" ry="${f(h * .85)}" fill="${p.skin}"/>
    <path d="M${f(W[0] + h * 1.4)} ${f(W[1] - h * .35)} h${f(h * 1.5)}" stroke="${p.skin}" stroke-width="${f(h * .55)}" stroke-linecap="round"/>`;
}

// Ganze Figur. pose: stand | wave | cheer | thumb (Hände in der Hüfte) | point
export function sportTrainer(who, { pose = 'stand', mood = 'happy' } = {}) {
  const p = P[who];
  if (!p) return '';
  const sh = p.sh - 2.4, S = (d) => [d * sh, -141];
  const watch = who === 'mehrshad';
  const hang = (d, o = {}) => arm(p, S(d), [d * (sh + 3.4), -114], [d * (sh + 2.2), -90], { side: d, ...o });
  const up = (d, o = {}) => arm(p, S(d), [d * (sh + 14), -152], [d * (sh + 16), -176], { side: d, hand: 'open', ...o });
  const hip = (d, o = {}) => arm(p, S(d), [d * (sh + 11), -118], [d * (p.waist + 2.6), -103], { side: d, ...o });
  let left = '', right = '';
  if (pose === 'wave') { left = hang(-1, { watch }); right = `<g class="arm-wave">${up(1)}</g>`; }
  else if (pose === 'cheer') { left = up(-1, { watch }); right = up(1); }
  else if (pose === 'thumb') { left = hip(-1, { watch }); right = hip(1); }
  else if (pose === 'point') {
    left = hang(-1, { watch });
    const E = [sh + 13, -128], W = [sh + 27, -127];
    right = arm(p, S(1), E, W, { side: 1, hand: 'none' }) + pointHand(p, W);
  } else { left = hang(-1, { watch }); right = hang(1); }
  const opts = { mood, goggles: who === 'lilly' };
  return `<g transform="scale(${p.tall})">${hairBack(p, who)}${legs(p)}${torso(p)}${left}${right}${head(p, who, opts)}</g>`;
}

export const SPORT_SCALE = 0.7;
export const isSportTrainer = (id) => id in P;

// Rundes Kopf-und-Schulter-Porträt
export function sportPortrait(who, size = 64) {
  const p = P[who];
  const dy = who === 'lilly' ? 2.6 : -5;
  return `<svg viewBox="-28 -200 56 56" width="${size}" height="${size}" aria-hidden="true"><g transform="translate(0 ${dy})">${sportTrainer(who)}</g></svg>`;
}
