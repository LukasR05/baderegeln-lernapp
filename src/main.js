import './style.css';
import { registerSW } from 'virtual:pwa-register';
import rules from './content/rules.json';
import characters from './content/characters.json';
import { renderScene } from './scenes.js';
import { trainerPortrait, quappiPortrait, trainerById, props, trainer as trainerSvg, quappi as quappiSvg } from './art.js';
import { speak, stop, setSpeechEnabled, speechAvailable } from './speech.js';
import { QUIZ_RIGHT, CERT_HELLO } from './voice-lines.js';

const app = document.getElementById('app');
const STORE = 'baderegeln-lernapp.v1';
const SCENE_MS = 4600; // Szenen dauern höchstens ca. 4,6 Sekunden

// ---------- Fortschritt (nur lokal im Gerät) ----------
function load() {
  try {
    return { done: {}, review: {}, name: '', autoRead: true, quizBest: 0, ...JSON.parse(localStorage.getItem(STORE) || '{}') };
  } catch {
    return { done: {}, review: {}, name: '', autoRead: true, quizBest: 0 };
  }
}
let state = load();
function save() {
  localStorage.setItem(STORE, JSON.stringify(state));
}
setSpeechEnabled(state.autoRead !== false);

const stations = rules.stationen;
const byId = Object.fromEntries(stations.map((s) => [s.id, s]));
const doneCount = () => stations.filter((s) => state.done[s.id]).length;

// ---------- Hilfen ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const go = (hash) => { location.hash = hash; };
let timers = [];
function clearTimers() {
  timers.forEach(clearTimeout);
  timers = [];
}
function later(fn, ms) {
  timers.push(setTimeout(fn, ms));
}

function speakerBtn(id = 'say') {
  return `<button class="icon-btn say" id="${id}" aria-label="Vorlesen" title="Vorlesen">🔊</button>`;
}

function topbar({ title, back = '#/', right = '' }) {
  return `<header class="topbar">
    <button class="icon-btn" data-go="${back}" aria-label="Zurück">⬅️</button>
    <h1>${esc(title)}</h1>
    <div class="topbar-right">${right}<span class="starcount" aria-label="Sterne">⭐ ${doneCount()}</span></div>
  </header>`;
}

function talk(trainerId, text, extraClass = '') {
  const portrait = trainerId === 'quappi' ? quappiPortrait(72) : trainerPortrait(trainerId, 72);
  const name = trainerId === 'quappi' ? characters.quappi.name : trainerById(trainerId)?.name;
  return `<div class="talk ${extraClass}">
    <div class="talk-avatar">${portrait}<span>${esc(name || '')}</span></div>
    <div class="talk-bubble"><p class="talk-text">${text}</p>${speakerBtn()}</div>
  </div>`;
}

function bindCommon(root = app) {
  root.querySelectorAll('[data-go]').forEach((el) => el.addEventListener('click', () => go(el.dataset.go)));
}

// ---------- Startseite / Karte ----------
function renderHome() {
  const intro = rules.texte.willkommen;
  const area = (bereich) => {
    const list = stations.filter((s) => s.bereich === bereich.id);
    const done = list.filter((s) => state.done[s.id]).length;
    return `<section class="world world-${bereich.id}">
      <div class="world-head">
        <span class="world-kicker">${esc(bereich.untertitel)}</span>
        <h2>${esc(bereich.titel)}</h2>
        <span class="world-sub">${done}/${list.length} ⭐</span>
      </div>
      <ol class="path">
        ${list.map((s, i) => `<li class="stop ${i % 2 ? 'right' : 'left'} ${state.done[s.id] ? 'done' : ''}">
          <button class="stop-btn" data-go="#/station/${s.id}" aria-label="Station ${s.nummer}: ${esc(s.titel)}">
            <span class="stop-icon">${s.icon}</span>
            <span class="stop-num">${s.nummer}</span>
            ${state.done[s.id] ? '<span class="stop-star">⭐</span>' : ''}
          </button>
          <span class="stop-label">${esc(s.titel)}</span>
        </li>`).join('')}
      </ol>
      <button class="big-btn review-btn" data-go="#/quiz/${bereich.id}">${state.review?.[bereich.id] ? '🏅' : '🔁'} Wiederholung</button>
    </section>`;
  };
  app.innerHTML = `
    <header class="hero">
      <div class="hero-figs">${trainerPortrait('mehrshad', 86)}${quappiPortrait(86)}${trainerPortrait('lilly', 86)}</div>
      <h1>Baderegeln mit Quappi</h1>
      <div class="hero-talk"><p>${esc(intro)}</p>${speakerBtn()}</div>
      <div class="hero-meta">⭐ ${doneCount()} von ${stations.length} Stationen geschafft</div>
    </header>
    <main class="map">
      ${rules.bereiche.map(area).join('')}
      <section class="finale">
        <button class="big-btn quiz-btn" data-go="#/quiz">🏆 Großes Quiz</button>
        <button class="big-btn sticker-btn" data-go="#/sticker">🎁 Meine Sticker</button>
        ${state.quizBest ? '<button class="big-btn cert-btn" data-go="#/urkunde">📜 Meine Urkunde</button>' : ''}
      </section>
      <footer class="foot">
        <button class="link-btn" data-go="#/team">👋 Das Trainer-Team</button>
        <button class="link-btn" data-go="#/eltern">🔒 Elternbereich</button>
      </footer>
    </main>`;
  bindCommon();
  app.querySelector('#say').addEventListener('click', () => speak(intro, { who: 'lilly' }));
}

// ---------- Trainer-Team ----------
function renderTeam() {
  app.innerHTML = `${topbar({ title: 'Das Trainer-Team' })}
    <main class="team">
      ${characters.trainer.map((t) => `<div class="team-card ${t.hauptfigur ? 'main' : ''}">
        <svg viewBox="-60 -140 120 145" class="team-fig">${trainerFigure(t.id)}</svg>
        <div><h2>${esc(t.name)}</h2><p>${esc(t.vorstellung)}</p><button class="icon-btn say-t" data-who="${t.id}" data-text="${esc(t.vorstellung)}">🔊</button></div>
      </div>`).join('')}
      <div class="team-card"><svg viewBox="-78 -52 126 80" class="team-fig">${quappiFigure()}</svg>
        <div><h2>${esc(characters.quappi.name)}</h2><p>${esc(characters.quappi.beschreibung)}</p><button class="icon-btn say-t" data-who="quappi" data-text="${esc(characters.quappi.beschreibung)}">🔊</button></div></div>
    </main>`;
  bindCommon();
  app.querySelectorAll('.say-t').forEach((b) => b.addEventListener('click', () => speak(b.dataset.text, { who: b.dataset.who })));
}
const trainerFigure = (id) => `<g class="a-loop a-bob" style="animation-duration:1.4s">${trainerSvg(id, { pose: 'wave' })}</g>`;
const quappiFigure = () => `<g class="a-loop a-bounce" style="animation-duration:1s">${quappiSvg({ mood: 'happy' })}</g>`;

// ---------- Station ----------
function renderStation(id) {
  const s = byId[id];
  if (!s) return go('#/');
  const idx = stations.indexOf(s);
  const next = stations[idx + 1];
  const steps = s.schritte || [];

  app.innerHTML = `${topbar({ title: `${s.nummer}. ${s.titel}` })}
    <main class="station">
      ${steps.length ? `<nav class="step-dots" aria-label="Lernschritte">${[s, ...steps].map((_, i) => `<button class="step-dot" data-step="${i}" aria-label="Schritt ${i + 1}">${i + 1}</button>`).join('')}</nav>` : ''}
      <div class="rule-chip" id="chip">${s.icon} ${esc(s.kindgerecht)}</div>
      <div class="scene-box" id="scene"></div>
      <div id="talk"></div>
      <div class="actions" id="actions"></div>
    </main>`;
  bindCommon();
  const sceneEl = app.querySelector('#scene');
  const talkEl = app.querySelector('#talk');
  const actEl = app.querySelector('#actions');
  const chipEl = app.querySelector('#chip');

  // Punkte oben: zeigen, bei welchem Lernschritt man ist. Antippen springt dorthin.
  function mark(i) {
    chipEl.textContent = `${s.icon} ${i ? steps[i - 1].titel : s.kindgerecht}`;
    app.querySelectorAll('.step-dot').forEach((d, k) => {
      d.classList.toggle('now', k === i);
      d.classList.toggle('past', k < i);
    });
  }
  app.querySelectorAll('.step-dot').forEach((d) => d.addEventListener('click', () => {
    stop();
    const i = +d.dataset.step;
    if (i) stepLearn(i - 1);
    else stepWrong();
  }));

  const answerButtons = (answers) => `<div class="answers">${answers.map((a, i) => `
      <button class="answer" data-i="${i}">
        <span class="answer-pic">${a.bild}</span>
        <span class="answer-text">${esc(a.text)}</span>
      </button>`).join('')}</div>`;
  const nextButtons = (again, next) => {
    actEl.innerHTML = `<button class="big-btn ghost" id="again">🔁 Nochmal</button><button class="big-btn go" id="next">Weiter ▶</button>`;
    actEl.querySelector('#again').addEventListener('click', again);
    actEl.querySelector('#next').addEventListener('click', next);
  };
  // Falsche Antwort: Der Trainer erklärt, warum sie nicht stimmt.
  function wrongAnswer(btn, a) {
    btn.classList.add('wrong');
    btn.disabled = true;
    const msg = a.warumFalsch || pick(rules.texte.falschAntwort);
    setTalk(s.erzaehler, esc(msg), [msg]);
  }

  function playScene(name, onDone) {
    clearTimers();
    sceneEl.innerHTML = renderScene(name) + `<button class="skip-btn" aria-label="Überspringen">⏭</button>`;
    const svg = sceneEl.querySelector('svg');
    const finish = () => {
      svg.classList.add('skip');
      sceneEl.querySelector('.skip-btn')?.remove();
      onDone?.();
    };
    sceneEl.querySelector('.skip-btn').addEventListener('click', () => {
      clearTimers();
      finish();
    });
    later(finish, SCENE_MS);
  }

  function setTalk(who, text, speakTexts, interrupt = true) {
    talkEl.innerHTML = talk(who, text);
    const say = (auto) => speak(speakTexts || stripTags(text), { who, interrupt: auto === true ? interrupt : true });
    talkEl.querySelector('#say').addEventListener('click', say);
    if (state.autoRead !== false) say(true);
  }

  // Schritt 1: Was passiert, wenn …?
  function stepWrong() {
    mark(0);
    setTalk(s.erzaehler, `${esc(s.geschichte.falsch)}`, [s.geschichte.falsch]);
    actEl.innerHTML = '';
    playScene(s.szene.falsch, () => {
      setTalk(s.erzaehler, `${esc(s.geschichte.falsch)}<br><strong>${esc(s.geschichte.folge)}</strong>`, [s.geschichte.folge], false);
      nextButtons(stepWrong, stepQuestion);
    });
  }

  // Schritt 2: Frage mit Bildantworten
  function stepQuestion() {
    clearTimers();
    const answers = shuffle(s.antworten);
    setTalk(s.erzaehler, esc(s.frage), [s.frage, ...answers.map((a) => a.text)]);
    actEl.innerHTML = answerButtons(answers);
    actEl.querySelectorAll('.answer').forEach((btn) => btn.addEventListener('click', () => {
      const a = answers[+btn.dataset.i];
      if (a.richtig) {
        btn.classList.add('right');
        stepRight();
      } else wrongAnswer(btn, a);
    }));
  }

  // Schritt 3: Richtige Szene + Grund
  function stepRight() {
    playScene(s.szene.richtig, () => {
      nextButtons(stepRight, () => (steps.length ? stepLearn(0) : stepReward()));
    });
    setTalk(s.erzaehler, `${esc(s.geschichte.richtig)}<br><strong class="reason">💡 ${esc(s.grund.kind)}</strong>`, [s.geschichte.richtig, s.grund.kind]);
    actEl.innerHTML = '';
  }

  // Weitere Lernschritte: Szene + Erklärung + Grund, danach eine Frage
  function stepLearn(k) {
    const st = steps[k];
    mark(k + 1);
    const join = st.mitmachen ? ` ${rules.texte.mitmachen}` : '';
    setTalk(s.erzaehler, `${esc(st.text + join)}<br><strong class="reason">💡 ${esc(st.warum)}</strong>`, [st.text, ...(st.mitmachen ? [rules.texte.mitmachen] : []), st.warum]);
    actEl.innerHTML = '';
    playScene(st.szene, () => nextButtons(() => stepLearn(k), () => stepAsk(k)));
  }

  function stepAsk(k) {
    clearTimers();
    const st = steps[k];
    const answers = shuffle(st.antworten);
    setTalk(s.erzaehler, esc(st.frage), [st.frage, ...answers.map((a) => a.text)]);
    actEl.innerHTML = answerButtons(answers);
    actEl.querySelectorAll('.answer').forEach((btn) => btn.addEventListener('click', () => {
      const a = answers[+btn.dataset.i];
      if (!a.richtig) return wrongAnswer(btn, a);
      btn.classList.add('right');
      actEl.querySelectorAll('.answer').forEach((b) => (b.disabled = true));
      const yes = pick(QUIZ_RIGHT);
      setTalk(s.erzaehler, `<strong class="reason">${esc(yes)} ${esc(st.warum)}</strong>`, [yes, st.warum]);
      actEl.insertAdjacentHTML('beforeend', `<button class="big-btn go" id="next">Weiter ▶</button>`);
      actEl.querySelector('#next').addEventListener('click', () => (k + 1 < steps.length ? stepLearn(k + 1) : stepReward()));
    }));
  }

  // Belohnung
  function stepReward() {
    clearTimers();
    app.querySelectorAll('.step-dot').forEach((d) => { d.classList.remove('now'); d.classList.add('past'); });
    chipEl.textContent = `${s.icon} ${s.kindgerecht}`;
    const first = !state.done[s.id];
    state.done[s.id] = true;
    save();
    const helper = trainerById(s.helfer);
    const lob = pick(helper?.lob || ['Super!']);
    sceneEl.innerHTML = `<div class="reward">
      <div class="reward-star">${props.bigstar().replace('<path', '<svg viewBox="-30 -30 60 60" class="star-svg"><path') + '</svg>'}</div>
      <div class="reward-sticker">${s.sticker}</div>
      <p>${first ? 'Neuer Sticker für dein Album!' : 'Du kennst diese Regel schon. Super!'}</p>
    </div>`;
    app.querySelector('.starcount').textContent = `⭐ ${doneCount()}`;
    setTalk(s.helfer, `${esc(lob)} ${esc(s.kindgerecht)}`, [lob, s.kindgerecht]);
    actEl.innerHTML = `<button class="big-btn ghost" data-go="#/">🗺️ Karte</button>${next ? `<button class="big-btn go" data-go="#/station/${next.id}">Nächste ▶</button>` : '<button class="big-btn go" data-go="#/quiz">🏆 Zum Quiz</button>'}`;
    bindCommon(actEl);
  }

  stepWrong();
}

const stripTags = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>');

// ---------- Quiz ----------
// Ohne Bereich: Großes Quiz über alle Stationen (danach Urkunde).
// Mit Bereich: Wiederholung einer Kategorie, gemischt aus allen Lernschritten.
function quizItems(list, withSteps) {
  const items = [];
  for (const s of list) {
    items.push({ who: s.erzaehler, scene: s.szene.falsch, lead: s.geschichte.falsch, frage: s.frage, antworten: s.antworten, grund: s.grund.kind });
    if (withSteps) for (const st of s.schritte || []) items.push({ who: s.erzaehler, scene: st.szene, lead: '', frage: st.frage, antworten: st.antworten, grund: st.warum });
  }
  return items;
}

function renderQuiz(bereichId) {
  const bereich = rules.bereiche.find((b) => b.id === bereichId);
  const order = shuffle(bereich ? quizItems(stations.filter((s) => s.bereich === bereich.id), true) : quizItems(stations, false));
  const startText = bereich ? rules.texte.wiederholungStart : rules.texte.quizStart;
  const endText = bereich ? rules.texte.wiederholungEnde : rules.texte.quizEnde;
  let i = 0;
  let points = 0;
  let firstTry = true;
  app.innerHTML = `${topbar({ title: bereich ? 'Wiederholung' : 'Großes Quiz' })}
    <main class="station quiz">
      ${bereich ? `<div class="rule-chip">🔁 ${esc(bereich.titel)}</div>` : ''}
      <div class="quiz-progress"><div class="bar" id="bar"></div></div>
      <div class="scene-box" id="scene"></div>
      <div id="talk"></div>
      <div class="actions" id="actions"></div>
    </main>`;
  bindCommon();
  const sceneEl = app.querySelector('#scene');
  const talkEl = app.querySelector('#talk');
  const actEl = app.querySelector('#actions');

  function setTalk(who, html, texts) {
    talkEl.innerHTML = talk(who, html);
    const say = () => speak(texts, { who });
    talkEl.querySelector('#say').addEventListener('click', say);
    if (state.autoRead !== false) say();
  }

  function intro() {
    sceneEl.innerHTML = `<div class="reward"><div class="reward-sticker">${bereich ? '🔁' : '🏆'}</div><p>${order.length} Fragen</p></div>`;
    setTalk('lilly', esc(startText), [startText]);
    actEl.innerHTML = `<button class="big-btn go" id="start">Los geht's ▶</button>`;
    actEl.querySelector('#start').addEventListener('click', ask);
  }

  function ask() {
    const it = order[i];
    firstTry = true;
    app.querySelector('#bar').style.width = `${(i / order.length) * 100}%`;
    sceneEl.innerHTML = renderScene(it.scene);
    sceneEl.querySelector('svg').classList.add('skip');
    const who = it.who;
    const answers = shuffle(it.antworten);
    setTalk(who, esc(`${it.lead} ${it.frage}`.trim()), [...(it.lead ? [it.lead] : []), it.frage, ...answers.map((a) => a.text)]);
    actEl.innerHTML = `<div class="answers">${answers.map((a, k) => `
      <button class="answer" data-i="${k}"><span class="answer-pic">${a.bild}</span><span class="answer-text">${esc(a.text)}</span></button>`).join('')}</div>`;
    actEl.querySelectorAll('.answer').forEach((btn) => btn.addEventListener('click', () => {
      const a = answers[+btn.dataset.i];
      if (a.richtig) {
        if (firstTry) points++;
        btn.classList.add('right');
        actEl.querySelectorAll('.answer').forEach((b) => (b.disabled = true));
        const yes = pick(QUIZ_RIGHT);
        setTalk(who, `<strong>${esc(yes)} ${esc(it.grund)}</strong>`, [yes, it.grund]);
        actEl.insertAdjacentHTML('beforeend', `<button class="big-btn go" id="next">Weiter ▶</button>`);
        actEl.querySelector('#next').addEventListener('click', () => {
          i++;
          if (i < order.length) ask();
          else finish();
        });
      } else {
        firstTry = false;
        btn.classList.add('wrong');
        btn.disabled = true;
        const msg = a.warumFalsch || pick(rules.texte.falschAntwort);
        setTalk(who, esc(msg), [msg]);
      }
    }));
  }

  function finish() {
    app.querySelector('#bar').style.width = '100%';
    if (bereich) state.review = { ...state.review, [bereich.id]: true };
    else state.quizBest = Math.max(state.quizBest || 0, points || 1);
    save();
    sceneEl.innerHTML = `<div class="reward"><div class="reward-sticker">${bereich ? '🏅' : '🎉'}</div><p>${points} von ${order.length} beim ersten Versuch richtig!</p></div>`;
    setTalk('mehrshad', esc(endText), [endText]);
    actEl.innerHTML = bereich ? `<button class="big-btn go" data-go="#/">🗺️ Karte</button>` : `<button class="big-btn go" data-go="#/urkunde">📜 Urkunde</button>`;
    bindCommon(actEl);
  }

  intro();
}

// ---------- Urkunde ----------
function renderCertificate() {
  const today = new Date().toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' });
  app.innerHTML = `${topbar({ title: 'Urkunde' })}
    <main class="cert-wrap">
      <label class="name-field no-print">Wie heißt du?
        <input id="name" type="text" maxlength="30" value="${esc(state.name || '')}" placeholder="Dein Name" autocomplete="off">
      </label>
      <article class="certificate" id="cert">
        <div class="cert-top">${quappiPortrait(80)}</div>
        <h2>Urkunde</h2>
        <p class="cert-sub">Baderegeln-Profi</p>
        <p class="cert-name" id="certName">${esc(state.name || '________________')}</p>
        <p class="cert-text">${esc(rules.texte.urkundeText)}</p>
        <div class="cert-stickers">${stations.filter((s) => state.done[s.id]).map((s) => `<span>${s.sticker}</span>`).join('')}</div>
        <div class="cert-sign">
          <div>${trainerPortrait('mehrshad', 70)}<span class="sig">Mehrshad</span><small>Schwimmtrainer</small></div>
          <div>${trainerPortrait('lilly', 70)}<span class="sig">Lilly</span><small>Schwimmtrainerin</small></div>
        </div>
        <p class="cert-date">Schwimmschule Quappi · ${today}</p>
      </article>
      <button class="big-btn go no-print" id="print">🖨️ Drucken</button>
    </main>`;
  bindCommon();
  const input = app.querySelector('#name');
  input.addEventListener('input', () => {
    state.name = input.value;
    save();
    app.querySelector('#certName').textContent = input.value || '________________';
  });
  app.querySelector('#print').addEventListener('click', () => window.print());
  if (state.autoRead !== false) speak([CERT_HELLO, rules.texte.urkundeText], { who: 'lilly' });
}

// ---------- Sticker-Album ----------
function renderStickers() {
  app.innerHTML = `${topbar({ title: 'Meine Sticker' })}
    <main class="album">
      ${stations.map((s) => `<button class="sticker ${state.done[s.id] ? 'have' : ''}" data-go="#/station/${s.id}" aria-label="${esc(s.titel)}">
        <span>${state.done[s.id] ? s.sticker : '❔'}</span><small>${esc(s.titel)}</small></button>`).join('')}
    </main>`;
  bindCommon();
}

// ---------- Elternbereich ----------
function renderParentsGate() {
  const a = 3 + Math.floor(Math.random() * 7);
  const b = 4 + Math.floor(Math.random() * 6);
  app.innerHTML = `${topbar({ title: 'Elternbereich' })}
    <main class="gate">
      <p>Dieser Bereich ist für Erwachsene. Bitte rechne:</p>
      <p class="gate-q">${a} × ${b} = ?</p>
      <input id="ans" type="number" inputmode="numeric" autocomplete="off">
      <button class="big-btn go" id="ok">OK</button>
      <p class="gate-err" id="err" hidden>Leider falsch. Bitte noch einmal.</p>
    </main>`;
  bindCommon();
  const check = () => {
    if (+app.querySelector('#ans').value === a * b) {
      sessionStorage.setItem('eltern', '1');
      renderParents();
    } else app.querySelector('#err').hidden = false;
  };
  app.querySelector('#ok').addEventListener('click', check);
  app.querySelector('#ans').addEventListener('keydown', (e) => e.key === 'Enter' && check());
}

function renderParents() {
  const q = rules.quelle;
  const badge = (g) => g.herkunft === 'pdf'
    ? '<span class="badge pdf">Grund aus dem PDF</span>'
    : '<span class="badge abg">Grund abgeleitet</span>';
  app.innerHTML = `${topbar({ title: 'Elternbereich' })}
    <main class="parents">
      <section class="p-card">
        <h2>Quelle</h2>
        <p>Alle Regeln stammen ausschließlich aus: <a href="${esc(q.url)}" target="_blank" rel="noopener">${esc(q.titel)}</a> (${esc(q.herausgeber)}).<br><small>${esc(q.hinweis)}</small></p>
        <p>Nennt das PDF keinen Grund, ist die Begründung als <span class="badge abg">Grund abgeleitet</span> markiert: ein einfacher, sachlich richtiger Grund, der sich aus der Regel ergibt.</p>
      </section>
      <section class="p-card">
        <h2>Einstellungen</h2>
        <label class="toggle"><input type="checkbox" id="auto" ${state.autoRead !== false ? 'checked' : ''}> Texte automatisch vorlesen ${speechAvailable() ? '' : '(Vorlesen wird von diesem Browser nicht unterstützt)'}</label>
        <p>Fortschritt: ${doneCount()} von ${stations.length} Stationen.</p>
        <button class="big-btn ghost" id="reset">Fortschritt zurücksetzen</button>
      </section>
      ${rules.bereiche.map((b) => `<section class="p-card">
        <h2>${esc(b.titel)} <small>(PDF-Seite ${esc(b.pdfSeite)})</small></h2>
        ${stations.filter((s) => s.bereich === b.id).map((s) => `<details class="p-rule">
          <summary><strong>${s.nummer}. ${esc(s.titel)}</strong> ${badge(s.grund)}</summary>
          <h3>Originaltext (PDF)</h3><p class="orig">${esc(s.original).replace(/\n/g, '<br>')}</p>
          <h3>Kindgerechte Fassung</h3><p>${esc(s.kindgerecht)}</p>
          <h3>Warum?</h3><p>${esc(s.grund.erwachsene)}</p>
          ${s.grund.pdfBeleg ? `<p class="beleg">Beleg im PDF: ${esc(s.grund.pdfBeleg)}</p>` : ''}
          <h3>So erklärt es die App</h3><p>${esc(s.grund.kind)}</p>
          ${(s.schritte || []).map((st, k) => `<h3>Lernschritt ${k + 2}: ${esc(st.titel)} ${badge(st)}</h3>
            <p>${esc(st.text)}</p><p>💡 ${esc(st.warum)}</p><p class="beleg">${esc(st.erwachsene)}</p>`).join('')}
        </details>`).join('')}
      </section>`).join('')}
      <section class="p-card">
        <h2>Datenschutz</h2>
        <p>Keine Werbung, kein Login. Der Fortschritt wird nur auf diesem Gerät gespeichert (localStorage). Das Vorlesen nutzt die Sprachausgabe des Geräts. Die App lädt keine Inhalte aus dem Internet nach und funktioniert offline.</p>
        <p>Die Trainer sind gezeichnete Comicfiguren, keine Fotos.</p>
        <p>Stimmen erzeugt mit ElevenLabs (elevenlabs.io). Wo noch keine Audiodatei da ist, liest die Gerätestimme vor.</p>
      </section>
    </main>`;
  bindCommon();
  app.querySelector('#auto').addEventListener('change', (e) => {
    state.autoRead = e.target.checked;
    setSpeechEnabled(state.autoRead);
    save();
  });
  app.querySelector('#reset').addEventListener('click', () => {
    if (confirm('Wirklich allen Fortschritt löschen?')) {
      state = { done: {}, review: {}, name: '', autoRead: state.autoRead, quizBest: 0 };
      save();
      renderParents();
    }
  });
}

// ---------- Router ----------
function route() {
  stop();
  clearTimers();
  window.scrollTo(0, 0);
  const h = location.hash.replace(/^#\/?/, '');
  const [page, arg] = h.split('/');
  switch (page) {
    case 'station': return renderStation(arg);
    case 'quiz': return renderQuiz(arg);
    case 'urkunde': return renderCertificate();
    case 'sticker': return renderStickers();
    case 'team': return renderTeam();
    case 'eltern': return sessionStorage.getItem('eltern') ? renderParents() : renderParentsGate();
    default: return renderHome();
  }
}
window.addEventListener('hashchange', route);
route();

// Offline-Modus: neue Versionen (z. B. neue Stimmen) automatisch laden.
// Sucht beim Öffnen, beim Zurückkehren zur App und stündlich nach Updates
// und lädt die Seite neu, sobald eine neue Version bereitliegt.
registerSW({
  immediate: true,
  onRegisteredSW(_url, reg) {
    if (!reg) return;
    setInterval(() => reg.update(), 60 * 60 * 1000);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') reg.update();
    });
  },
});
