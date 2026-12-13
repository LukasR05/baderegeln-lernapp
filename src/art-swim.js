// Schwimm-Figuren in der Seitenansicht (für Selbstrettung: Rückenlage, Bauchlage, Dehnungen)
// und große Hände zum Mitmachen. Ursprung: Wasseroberfläche bei y = 0, Kopf links, Füße rechts.
import { P, seg } from './art-trainer.js';

const NAVY = '#1d3160';

// Kopf im Profil (Blick nach rechts, Mitte 0/0, Radius 10). Wird je nach Lage gedreht.
function profileHead(p, who, mood) {
  const eye = mood === 'calm'
    ? `<path d="M3.4 -2 q2 1.8 4 0" stroke="#2a1a12" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
    : mood === 'hurt'
      ? `<path d="M3.6 -3.4 l3.4 1.6 l-3.4 1.6" stroke="#2a1a12" stroke-width="1.1" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
      : `<ellipse cx="5.4" cy="-2" rx="1.3" ry="1.7" fill="#2a1a12"/><circle cx="5.8" cy="-2.5" r=".45" fill="#fff"/>`;
  const mouth = mood === 'hurt'
    ? `<path d="M5.4 6 q2 -1.6 3.6 -.4" stroke="#8a3b36" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
    : `<path d="M5 4.8 q2.2 2 4.2 .2" stroke="#8a3b36" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  const long = p.female ? `<path d="M-9 -3 Q-15 8 -11 22 Q-6 25 -3 20 Q-7 10 -3 2Z" fill="${p.hair}"/>` : '';
  const beard = who === 'mehrshad' ? `<path d="M-1.5 4.5 Q1 10.6 7 8.6 Q9.6 7 9.4 4.6 Q6 8 1.8 5.2Z" fill="${p.hairD}" opacity=".32"/>` : '';
  return `${long}<circle r="10" fill="${p.skin}"/>
    <path d="M9.2 -2.4 q3.6 2.6 .6 4.6z" fill="${p.skin}"/>
    <ellipse cx="-1.4" cy="1" rx="1.9" ry="2.7" fill="${p.skinD}"/>
    ${beard}
    <path d="M7.6 -7.2 A10.6 10.6 0 0 0 -8.6 6.4 Q-4.6 2.4 -3.4 -3 Q2.4 -3.6 7.6 -7.2Z" fill="${p.hair}"/>
    <path d="M2 -7.6 q-5 0 -8 5" stroke="${p.hairL}" stroke-width="1" fill="none" opacity=".7"/>
    <path d="M3 -5 q2.4 -1.2 4.6 -.2" stroke="${p.brow || p.hairD}" stroke-width="1" fill="none" stroke-linecap="round"/>
    ${eye}${mouth}`;
}

// Körperhaltungen: Gelenkpunkte. head: [x, y, Drehung, gespiegelt]
const POSES = {
  // Rückenlage: flach, Ohren im Wasser, Kinn leicht zur Brust
  back: {
    head: [-52, -4, -78], sh: [-38, 2], hip: [2, 4],
    legs: [{ knee: [31, 7], ankle: [59, 10], toe: [64, 2], far: true }, { knee: [32, 5], ankle: [61, 6], toe: [65, -3], kick: true }],
    arms: [{ elbow: [-22, 10], hand: [-7, 14], far: true }, { elbow: [-20, 9], hand: [-2, 12], scull: true }],
  },
  // Oberschenkel dehnen: Fußgelenk fassen, Ferse zum Po
  thigh: {
    head: [-52, -4, -78], sh: [-38, 2], hip: [2, 5],
    legs: [{ knee: [31, 8], ankle: [59, 11], toe: [64, 3], far: true }, { knee: [29, 14], ankle: [3, 21], toe: [-7, 24] }],
    arms: [{ elbow: [-22, 10], hand: [-7, 14], far: true, scull: true }, { elbow: [-17, 15], hand: [2, 20] }],
  },
  // Wade dehnen: Fußspitze zum Körper ziehen, andere Hand drückt über dem Knie
  calf: {
    head: [-17, -27, -40], sh: [-12, -13], hip: [0, 20],
    legs: [{ knee: [30, 23], ankle: [58, 27], toe: [63, 19], far: true }, { knee: [18, -2], ankle: [30, -27], toe: [21, -34] }],
    arms: [{ elbow: [6, -25], hand: [20, -35] }, { elbow: [-2, 2], hand: [13, 0], front: true }],
  },
  // Bauchlage: Gesicht im Wasser, langsam ausatmen
  belly: {
    head: [-50, 5, -90, true], sh: [-36, 3], hip: [3, 3],
    legs: [{ knee: [31, 8], ankle: [58, 14], toe: [66, 18], far: true }, { knee: [32, 6], ankle: [60, 10], toe: [68, 13] }],
    arms: [{ elbow: [-41, 18], hand: [-53, 30], far: true }, { elbow: [-45, 16], hand: [-59, 26] }],
  },
  // Bauchlage, kurz einatmen: Mund über Wasser
  bellyBreath: {
    head: [-51, -3, -18, true], sh: [-36, 3], hip: [3, 4],
    legs: [{ knee: [31, 9], ankle: [58, 15], toe: [66, 19], far: true }, { knee: [32, 7], ankle: [60, 11], toe: [68, 14] }],
    arms: [{ elbow: [-43, 17], hand: [-57, 24], far: true }, { elbow: [-47, 15], hand: [-63, 20] }],
  },
};

export function swimmer(who, { pose = 'back', mood = 'happy' } = {}) {
  const p = P[who] || P.lilly;
  const J = POSES[pose] || POSES.back;
  const leg = (l) => {
    const c = l.far ? p.skinD : p.skin;
    const m = [J.hip[0] + (l.knee[0] - J.hip[0]) * 0.5, J.hip[1] + (l.knee[1] - J.hip[1]) * 0.5];
    const lower = seg(l.knee[0], l.knee[1], l.ankle[0], l.ankle[1], 5, 3.3, c, 0.6, 0.2) + seg(l.ankle[0], l.ankle[1], l.toe[0], l.toe[1], 3.1, 2.2, c);
    return seg(J.hip[0], J.hip[1], l.knee[0], l.knee[1], 7.2, 5, c, 0.5, 0.5)
      + (l.kick ? `<g class="swim-kick">${lower}</g>` : lower)
      + seg(J.hip[0], J.hip[1], m[0], m[1], 7.9, 6.6, p.shorts);
  };
  const arm = (a) => {
    const c = a.far ? p.skinD : p.skin;
    const m = [(J.sh[0] + a.elbow[0]) / 2, (J.sh[1] + a.elbow[1]) / 2];
    let fore = seg(a.elbow[0], a.elbow[1], a.hand[0], a.hand[1], 3.4, 2.7, c) + `<circle cx="${a.hand[0]}" cy="${a.hand[1]}" r="3.7" fill="${c}"/>`;
    if (who === 'mehrshad' && !a.far) {
      const t = 0.72, x = a.elbow[0] + (a.hand[0] - a.elbow[0]) * t, y = a.elbow[1] + (a.hand[1] - a.elbow[1]) * t;
      fore += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.1" fill="#f4f4f2"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="1.9" fill="#121212"/>`;
    }
    return seg(J.sh[0], J.sh[1], a.elbow[0], a.elbow[1], 4.3, 3.4, c)
      + seg(J.sh[0], J.sh[1], m[0], m[1], 5, 4.4, a.far ? '#14244a' : NAVY)
      + (a.scull ? `<g class="swim-scull">${fore}</g>` : fore);
  };
  const [hx, hy, rot, flip] = J.head;
  const dx = J.hip[0] - J.sh[0], dy = J.hip[1] - J.sh[1];
  const far = (l) => l.far, front = (l) => l.front, mid = (l) => !l.far && !l.front;
  return `<g class="swimmer swimmer-${who}">
    ${J.arms.filter(far).map(arm).join('')}${J.legs.filter(far).map(leg).join('')}
    ${seg(J.sh[0], J.sh[1], hx, hy, 4, 4, p.skinD)}
    ${seg(J.sh[0] + dx * 0.04, J.sh[1] + dy * 0.04, J.hip[0], J.hip[1], 9.4, 8.4, NAVY, 0.6, 0.4)}
    ${J.legs.filter(mid).map(leg).join('')}
    <g transform="translate(${hx} ${hy}) rotate(${rot})${flip ? ' scale(-1 1)' : ''}">${profileHead(p, who, mood)}</g>
    ${J.arms.filter(mid).map(arm).join('')}${J.legs.filter(front).map(leg).join('')}${J.arms.filter(front).map(arm).join('')}
  </g>`;
}

// Große Hand zum Mitmachen: 'open' = Finger lang gestreckt, 'fist' = Faust. Ursprung: Handmitte.
export function bigHand(who, kind = 'open') {
  const p = P[who] || P.mehrshad;
  const s = p.skin, d = p.skinD;
  const wrist = `<path d="M-13 20 h26 l3 46 h-32z" fill="${s}"/>${who === 'mehrshad' ? `<rect x="-17" y="34" width="34" height="11" rx="3" fill="#f4f4f2"/><rect x="-9" y="30" width="18" height="19" rx="5" fill="#121212"/><rect x="-6" y="33" width="12" height="13" rx="3" fill="#25384d"/>` : ''}`;
  if (kind === 'fist') {
    return `<g>${wrist}<rect x="-19" y="-12" width="38" height="36" rx="13" fill="${s}"/>
      ${[-13.5, -4.5, 4.5, 13.5].map((x) => `<circle cx="${x}" cy="-11" r="6" fill="${s}"/>`).join('')}
      <path d="M-9 -12 v12 M0 -13 v13 M9 -12 v12" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/>
      <path d="M-20 10 Q-8 0 8 6" stroke="${s}" stroke-width="11" stroke-linecap="round" fill="none"/>
      <path d="M-18 16 Q-6 8 9 12" stroke="${d}" stroke-width="1.4" stroke-linecap="round" fill="none"/></g>`;
  }
  return `<g>${wrist}
    <g stroke="${s}" stroke-width="9.5" stroke-linecap="round"><path d="M-13.5 -8 L-17 -40"/><path d="M-4.5 -10 L-5.5 -50"/><path d="M4.5 -10 L6.5 -48"/><path d="M13.5 -8 L18.5 -36"/></g>
    <path d="M-17 10 L-33 -8" stroke="${s}" stroke-width="10.5" stroke-linecap="round"/>
    <rect x="-19" y="-14" width="38" height="38" rx="12" fill="${s}"/>
    <path d="M-9 4 q8 8 17 1 M-10 12 q9 5 16 0" stroke="${d}" stroke-width="1.4" stroke-linecap="round" fill="none"/></g>`;
}
