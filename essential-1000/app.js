/* ════════════════════════════════════════════════════════════════
   Essential 1,000 — K-단어 스티커 카드 PWA v1.1.2 (app.js)
   - 바닐라 JS, 빌드 스텝 없음
   - 상태: localStorage 'ess1k:v1' (진도·즐겨찾기·평생권 데모·마지막 카드·재생 속도)
   ════════════════════════════════════════════════════════════════ */
'use strict';

window.__APP_ERRORS = [];
window.addEventListener('error', (e) => window.__APP_ERRORS.push('error: ' + String(e.message || e.error)));
window.addEventListener('unhandledrejection', (e) => window.__APP_ERRORS.push('rejection: ' + String(e.reason)));

const $ = (id) => document.getElementById(id);
const LS_KEY = 'ess1k:v1';
const QUIZ_LEN = 10;
const SPEEDS = [0.8, 0.9, 1.0, 1.1, 1.2];
const DEFAULT_SPEED = 1.0;
function normSpeed(v) {
  const n = Number(v);
  return SPEEDS.indexOf(n) !== -1 ? n : DEFAULT_SPEED;
}
function fmtSpeed(v) { return normSpeed(v).toFixed(1) + '×'; }

const els = {};

/* ───────────── 저장소 ───────────── */
function defaultStore() {
  return { v: 1, lifetime: false, series: 'essential', progress: {}, last: null, notify: false, speed: DEFAULT_SPEED, quizLast: null };
}
function loadStore() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (raw) {
      const s = JSON.parse(raw);
      if (s && typeof s === 'object') {
        const merged = Object.assign(defaultStore(), s);
        // v1.1.1 이하의 '느리게 0.75×' 설정은 가장 가까운 0.8×로 이어받는다
        if (SPEEDS.indexOf(Number(s.speed)) === -1) merged.speed = s.slow ? 0.8 : DEFAULT_SPEED;
        merged.speed = normSpeed(merged.speed);
        delete merged.slow;
        return merged;
      }
    }
  } catch (e) { /* ignore */ }
  return defaultStore();
}
let store = loadStore();
function persist() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(store)); } catch (e) { /* ignore */ }
}
function prog(volId) {
  if (!store.progress || typeof store.progress !== 'object') store.progress = {};
  if (!store.progress[volId]) store.progress[volId] = { done: {}, fav: {} };
  const p = store.progress[volId];
  if (!p.done) p.done = {};
  if (!p.fav) p.fav = {};
  return p;
}
function doneCount(volId) {
  if (!store.progress || !store.progress[volId]) return 0;
  const d = store.progress[volId].done || {};
  return Object.keys(d).filter((k) => d[k]).length;
}

/* ───────────── 앱 상태 ───────────── */
let catalog = null;
const seriesById = {};
const seasonMetaById = {};
const seasonData = {};

const state = {
  screen: 'home',
  series: store.series === 'kpop' ? 'kpop' : 'essential',
  volId: 'vol1',
  idx: 0,
  season: null,
  auto: false,
  speed: normSpeed(store.speed),
  quiz: null,
  sheet: null,
  coming: null,
};
let quizSetupState = { type: 'meaning', volId: null };
let precacheInfo = { assets: 0, shell: 0, total: 0 };

/* ───────────── 유틸 ───────────── */
function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}
function pad3(n) { return String(n).padStart(3, '0'); }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
let toastTimer = null;
function toast(msg, ms = 2400) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), ms);
}

/* ───────────── 시즌 접근 ───────────── */
function isUnlocked(volId, n) {
  if (store.lifetime) return true;
  const meta = seasonMetaById[volId];
  return !!meta && n <= (meta.freeCount || 0);
}
function currentCard() {
  return state.season ? state.season.cards[state.idx] : null;
}
async function ensureSeason(volId) {
  if (seasonData[volId]) return seasonData[volId];
  const meta = seasonMetaById[volId];
  if (!meta || !meta.data) return null;
  const res = await fetch(meta.data);
  if (!res.ok) throw new Error('season fetch failed: ' + volId);
  seasonData[volId] = await res.json();
  return seasonData[volId];
}

/* ───────────── 화면 전환 ───────────── */
function setHash(h) {
  const target = '#' + h;
  if (location.hash !== target) {
    try { history.replaceState(null, '', target); } catch (e) { location.hash = h; }
  }
}
function showScreen(name) {
  state.screen = name;
  document.body.dataset.screen = name;
  ['home', 'study', 'quiz', 'series'].forEach((s) => {
    const el = $('screen-' + s);
    if (el) el.classList.toggle('active', s === name);
  });
  document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t.dataset.tab === name));
  const quizPlaying = name === 'quiz' && state.quiz && state.quiz.phase === 'play';
  const immersive = name === 'study' || quizPlaying;
  document.body.classList.toggle('immersive', !!immersive);
  document.body.classList.toggle('no-topbar', !!immersive);
  if (name !== 'study') stopAuto();
  if (name !== 'study') stopAudio();
  window.scrollTo(0, 0);
}

function routeFromHash() {
  const raw = location.hash.replace(/^#\/?/, '');
  const parts = raw.split('/');
  const p0 = parts[0];
  if (p0 === 'study') {
    const volId = parts[1] && seasonMetaById[parts[1]] ? parts[1] : ((store.last && store.last.volId) || 'vol1');
    const n = parts[2] ? parseInt(parts[2], 10) : null;
    openStudy(volId, isNaN(n) ? null : n, { updateHash: false });
  } else if (p0 === 'quiz') {
    state.quiz = null;
    showScreen('quiz');
    renderQuizSetup();
  } else if (p0 === 'series') {
    showScreen('series');
    renderSeries();
  } else {
    showScreen('home');
    renderHome();
  }
}

/* ───────────── 홈 렌더 ───────────── */
function renderSeriesTabs() {
  document.querySelectorAll('.series-tab').forEach((b) => {
    const on = b.dataset.series === state.series;
    b.classList.toggle('active', on);
    b.setAttribute('aria-selected', on ? 'true' : 'false');
  });
  $('homeEssential').hidden = state.series !== 'essential';
  $('homeKpop').hidden = state.series !== 'kpop';
}
function setSeriesTab(id) {
  state.series = id === 'kpop' ? 'kpop' : 'essential';
  store.series = state.series;
  persist();
  renderSeriesTabs();
}

function renderHero() {
  const lastVolId = (store.last && seasonMetaById[store.last.volId] && seasonMetaById[store.last.volId].status !== 'coming')
    ? store.last.volId : 'vol1';
  const m = seasonMetaById[lastVolId];
  const p = prog(lastVolId);
  const avail = m.available || 0;
  const limit = store.lifetime ? avail : Math.min(avail, m.freeCount || 0);
  let done = 0;
  for (let n = 1; n <= avail; n++) if (p.done[n]) done++;
  let nextN = null;
  for (let n = 1; n <= limit; n++) { if (!p.done[n]) { nextN = n; break; } }
  const pct = avail ? Math.round((done / avail) * 100) : 0;

  let sub, cta, mode = 'study';
  if (nextN != null) {
    sub = `${done} / ${avail} 외웠어요 · 다음은 ${nextN}번`;
    cta = done > 0 ? '이어서 학습하기 →' : '학습 시작하기 →';
  } else if (!store.lifetime && (m.freeCount || 0) < avail) {
    nextN = m.freeCount;
    sub = `무료 맛보기 ${m.freeCount}단어 완주! · 평생권으로 ${m.freeCount + 1}번부터`;
    cta = '평생권으로 열기 ✨';
    mode = 'lifetime';
  } else {
    nextN = 1;
    sub = `${avail} / ${avail} 완주! 복습해요`;
    cta = '처음부터 복습하기 →';
  }

  const C = 201.06;
  const off = C * (1 - pct / 100);
  $('heroCard').innerHTML = `
    <div class="hero-left">
      <div class="hero-kicker">오늘도 한 단어 🍰</div>
      <div class="hero-title">Vol. ${m.no} · ${esc(m.title)}</div>
      <div class="hero-sub" id="heroSub">${esc(sub)}</div>
      <button class="hero-cta" id="heroContinueBtn" type="button">${esc(cta)}</button>
    </div>
    <div class="hero-ring" aria-hidden="true">
      <svg viewBox="0 0 80 80">
        <circle class="ring-bg" cx="40" cy="40" r="32"></circle>
        <circle class="ring-fg" cx="40" cy="40" r="32" style="stroke-dasharray:${C.toFixed(1)};stroke-dashoffset:${off.toFixed(1)}"></circle>
      </svg>
      <div class="ring-label"><b>${pct}%</b><span>Vol.${m.no}</span></div>
    </div>`;
  $('heroContinueBtn').addEventListener('click', () => {
    if (mode === 'lifetime') openLifetime();
    else openStudy(lastVolId, nextN);
  });
}

function seasonCardHtml(se) {
  const done = doneCount(se.id);
  const avail = se.available || 0;
  const pct = avail ? Math.round((done / avail) * 100) : 0;
  const coming = se.status === 'coming';
  const meta = coming ? '곧 공개 예정' : `${done} / ${avail} · ${pct}%`;
  return `
    <div class="season-top">
      <span class="season-emoji">${se.emoji}</span>
      <span class="season-badge">${esc(se.badge)}</span>
    </div>
    <div class="season-vol">VOL. ${String(se.no).padStart(2, '0')}</div>
    <div class="season-title">${esc(se.title)}</div>
    ${coming ? '' : `<div class="season-bar"><span style="width:${pct}%"></span></div>`}
    <div class="season-meta">${esc(meta)}</div>`;
}

function renderSeasonGrid() {
  const grid = $('seasonGrid');
  grid.innerHTML = '';
  for (const se of seriesById['essential'].seasons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'season-card status-' + se.status;
    b.dataset.vol = se.id;
    b.style.setProperty('--accent', se.accent);
    b.style.setProperty('--soft', se.soft);
    b.style.setProperty('--ink-c', se.ink);
    b.innerHTML = seasonCardHtml(se);
    b.addEventListener('click', () => {
      if (se.status === 'coming') openComing(se);
      else openStudy(se.id, null);
    });
    grid.appendChild(b);
  }
}

function renderKpopHome() {
  const s = seriesById['kpop'];
  if (!s) return;
  const box = $('homeKpop');
  box.innerHTML = `
    <div class="kpop-hero">
      <div class="kpop-badge">COMING SOON</div>
      <div class="kpop-title">🎵 K-POP Fan 1,000</div>
      <div class="kpop-sub">최애에게 한 마디, 콘서트에서 한 마디!<br>팬심으로 배우는 한국어 1,000단어 · 10시즌</div>
      <button class="kpop-notify ${store.notify ? 'on' : ''}" id="kpopNotifyBtn" type="button">${store.notify ? '🔔 관심 표시 완료' : '🔔 출시 알림 받기'}</button>
    </div>
    <div class="section-head"><h2>준비 중인 10시즌</h2><span class="section-note">스켈레톤 미리보기</span></div>
    <div class="season-grid" id="kpopGrid"></div>
    <p class="footnote">K-POP Fan 1,000 시즌 구성은 기획안(가제)이며, 출시 전에 바뀔 수 있어요.</p>`;
  const grid = box.querySelector('#kpopGrid');
  for (const se of s.seasons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'season-card status-coming';
    b.style.setProperty('--accent', se.accent);
    b.style.setProperty('--soft', se.soft);
    b.style.setProperty('--ink-c', se.ink);
    b.innerHTML = `
      <div class="season-top"><span class="season-emoji">${se.emoji}</span><span class="season-badge">준비 중</span></div>
      <div class="season-vol">VOL. ${String(se.no).padStart(2, '0')}</div>
      <div class="season-title">${esc(se.title)}</div>
      <div class="season-meta">${esc(se.desc)}</div>`;
    b.addEventListener('click', () => openComing(se));
    grid.appendChild(b);
  }
  box.querySelector('#kpopNotifyBtn').addEventListener('click', toggleNotify);
}

function renderHome() {
  renderSeriesTabs();
  renderHero();
  renderSeasonGrid();
  renderKpopHome();
}

/* ───────────── 학습 화면 ───────────── */
async function openStudy(volId, n, opts) {
  opts = opts || {};
  const meta = seasonMetaById[volId];
  if (!meta) return;
  if (meta.status === 'coming') { openComing(meta); return; }
  try {
    await ensureSeason(volId);
  } catch (e) {
    toast('단어 데이터를 불러오지 못했어요');
    return;
  }
  state.volId = volId;
  state.season = seasonData[volId];
  const cards = state.season.cards;
  let idx = 0;
  if (n != null) {
    const i = cards.findIndex((c) => c.n === n);
    if (i >= 0) idx = i;
  } else if (store.last && store.last.volId === volId) {
    const i = cards.findIndex((c) => c.n === store.last.n);
    if (i >= 0) idx = i;
  }
  state.idx = idx;
  showScreen('study');
  renderStudy();
  if (opts.updateHash !== false) setHash(`study/${volId}/${cards[idx].n}`);
}

const prefetched = new Set();
function prefetchAudio(c) {
  for (const u of [c.w, c.e]) {
    if (prefetched.has(u)) continue;
    prefetched.add(u);
    fetch(u).catch(() => {});
  }
}
function prefetchImage(c) {
  try { const im = new Image(); im.src = c.img; } catch (e) { /* ignore */ }
}

function renderStudy() {
  if (!state.season) return;
  const cards = state.season.cards;
  const i = state.idx;
  const c = cards[i];
  const meta = seasonMetaById[state.volId];
  const unlocked = isUnlocked(state.volId, c.n);
  const p = prog(state.volId);
  const isDone = !!p.done[c.n];
  const isFav = !!p.fav[c.n];

  $('studyTitle').textContent = `Vol. ${meta.no} · ${meta.short}`;
  $('studyCounter').textContent = `${i + 1} / ${cards.length}`;
  const fill = $('studyProgressFill');
  fill.style.width = `${((i + 1) / cards.length) * 100}%`;
  fill.style.background = meta.accent || '';

  const fc = $('flashcard');
  fc.classList.toggle('is-locked', !unlocked);
  fc.classList.toggle('is-done', isDone && unlocked);
  fc.classList.toggle('is-fav', isFav && unlocked);
  fc.style.transform = '';
  fc.style.opacity = '';

  const img = $('cardImg');
  if (unlocked) {
    if (img.getAttribute('src') !== c.img) img.src = c.img;
    img.alt = c.ko;
    prefetchAudio(c);
    if (cards[i + 1] && isUnlocked(state.volId, cards[i + 1].n)) prefetchImage(cards[i + 1]);
    if (cards[i - 1] && isUnlocked(state.volId, cards[i - 1].n)) prefetchImage(cards[i - 1]);
  } else {
    img.removeAttribute('src');
    img.alt = '';
  }

  $('lockSub').textContent = `무료 맛보기는 ${meta.freeCount}번까지 · Vol.${meta.no} ${c.n}번 단어`;
  const wp = $('wordPanel');
  wp.classList.toggle('is-locked', !unlocked);
  $('lockedNote').hidden = unlocked;
  $('wordKo').textContent = c.ko;
  $('wordRom').textContent = c.rom;
  $('wordEn').textContent = c.en;
  $('exKo').textContent = c.ex_ko;
  $('exEn').textContent = c.ex_en;

  const favBtn = $('favBtn');
  favBtn.textContent = isFav ? '♥' : '♡';
  favBtn.classList.toggle('active', isFav);
  favBtn.disabled = !unlocked;
  favBtn.setAttribute('aria-pressed', isFav ? 'true' : 'false');

  const doneBtn = $('btnDone');
  doneBtn.disabled = !unlocked;
  doneBtn.classList.toggle('is-done', isDone);
  doneBtn.textContent = !unlocked ? '🔒 평생권 단어' : (isDone ? '외웠어요 완료 ✓' : '외웠어요 ✓');

  $('btnWord').disabled = !unlocked;
  $('btnEx').disabled = !unlocked;
  $('btnSpeed').disabled = !unlocked;
  $('btnAuto').disabled = !unlocked;

  $('btnPrev').disabled = i === 0;
  $('btnNext').disabled = i === cards.length - 1;

  updateAudioButtons();
}

function goTo(idx, opts) {
  opts = opts || {};
  if (!state.season) return;
  const cards = state.season.cards;
  const ni = Math.max(0, Math.min(cards.length - 1, idx));
  stopAudio();
  state.idx = ni;
  store.last = { volId: state.volId, n: cards[ni].n };
  persist();
  renderStudy();
  setHash(`study/${state.volId}/${cards[ni].n}`);
  if (opts.auto && state.auto) playCardAudio('w');
}

function toggleDone() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  const p = prog(state.volId);
  const meta = seasonMetaById[state.volId];
  if (p.done[c.n]) {
    delete p.done[c.n];
  } else {
    p.done[c.n] = 1;
  }
  persist();
  renderStudy();
  renderHero();
  renderSeasonGrid();
  if (p.done[c.n] && !store.lifetime && state.volId === 'vol1' && c.n === meta.freeCount) {
    toast(`무료 맛보기 ${meta.freeCount}단어 완주! 🎉 평생권으로 ${meta.freeCount + 1}번부터 열려요`);
  }
}

function toggleFav() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  const p = prog(state.volId);
  if (p.fav[c.n]) delete p.fav[c.n];
  else p.fav[c.n] = 1;
  persist();
  renderStudy();
}

/* ───────────── 오디오 ───────────── */
let playingKind = null;
let autoTimer = null;

function clearAutoTimer() {
  if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
}
function updateAudioButtons() {
  $('btnWord').classList.toggle('playing', playingKind === 'w');
  $('btnEx').classList.toggle('playing', playingKind === 'e');
  const sp = $('btnSpeed');
  const rate = normSpeed(state.speed);
  sp.classList.toggle('active', rate !== DEFAULT_SPEED);
  sp.textContent = `⚡ 속도 ${fmtSpeed(rate)}`;
  sp.setAttribute('aria-label', `재생 속도 ${fmtSpeed(rate)} · 누르면 다음 속도로`);
  const auto = $('btnAuto');
  auto.classList.toggle('active', !!state.auto);
  auto.textContent = state.auto ? '⏹ 자동재생 정지' : '▶ 자동 연속재생';
}
function setPlayerSpeed(player) {
  if (!player) return;
  const rate = normSpeed(state.speed);
  try {
    player.defaultPlaybackRate = rate;
    player.playbackRate = rate;
  } catch (e) { /* ignore */ }
  // 목소리 톤(피치)은 유지 — 표준 + 브라우저별 속성 모두 설정
  try {
    player.preservesPitch = true;
    player.webkitPreservesPitch = true;
    player.mozPreservesPitch = true;
  } catch (e) { /* ignore */ }
}
function stopAudio() {
  clearAutoTimer();
  try { els.player.pause(); } catch (e) { /* ignore */ }
  playingKind = null;
  updateAudioButtons();
}
function stopAuto() {
  clearAutoTimer();
  if (state.auto) { state.auto = false; updateAudioButtons(); }
}
function playCardAudio(kind) {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  clearAutoTimer();
  const player = els.player;
  try { player.pause(); } catch (e) { /* ignore */ }
  player.src = kind === 'w' ? c.w : c.e;
  setPlayerSpeed(player);
  playingKind = kind;
  updateAudioButtons();
  const p = player.play();
  if (p && p.catch) {
    p.catch(() => { playingKind = null; updateAudioButtons(); });
  }
}
function cycleSpeed() {
  const cur = normSpeed(state.speed);
  const next = SPEEDS[(SPEEDS.indexOf(cur) + 1) % SPEEDS.length];
  state.speed = next;
  store.speed = next;
  persist();
  // 재생 중이어도 즉시 새 속도로 반영
  if (els.player) setPlayerSpeed(els.player);
  updateAudioButtons();
}
function toggleAuto() {
  const c = currentCard();
  if (!c || !isUnlocked(state.volId, c.n)) return;
  state.auto = !state.auto;
  if (state.auto) playCardAudio('w');
  else stopAudio();
  updateAudioButtons();
}

function bindAudioEvents() {
  const player = els.player;
  // 카드가 바뀌거나 재생이 시작될 때도 속도·피치 유지 설정을 다시 보장
  player.addEventListener('loadedmetadata', () => setPlayerSpeed(player));
  player.addEventListener('play', () => setPlayerSpeed(player));
  player.addEventListener('ended', () => {
    const endedKind = playingKind;
    playingKind = null;
    updateAudioButtons();
    if (state.screen !== 'study' || !state.auto || !endedKind) return;
    if (endedKind === 'w') {
      playCardAudio('e');
    } else if (endedKind === 'e') {
      autoTimer = setTimeout(() => {
        autoTimer = null;
        if (!state.auto || state.screen !== 'study') return;
        if (state.idx < state.season.cards.length - 1) {
          goTo(state.idx + 1);
          playCardAudio('w');
        } else {
          state.auto = false;
          updateAudioButtons();
          toast('이 시즌의 마지막 카드까지 들었어요! 🎉');
        }
      }, 800);
    }
  });
  player.addEventListener('pause', () => {
    if (state.screen !== 'study') return;
    // 자연 종료가 아닌 일시정지(수동) 시 상태 정리는 stopAudio/ended가 담당
  });
  player.addEventListener('error', () => {
    if (playingKind) { playingKind = null; updateAudioButtons(); }
  });
}

/* ───────────── 스와이프(드래그) ───────────── */
let dragState = null;
let suppressClickUntil = 0;
function bindSwipe() {
  const stage = $('cardStage');
  const fc = $('flashcard');
  stage.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button')) return;
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragState = { x: e.clientX, y: e.clientY, dx: 0, dy: 0, id: e.pointerId };
    fc.classList.add('dragging');
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragState || e.pointerId !== dragState.id) return;
    dragState.dx = e.clientX - dragState.x;
    dragState.dy = e.clientY - dragState.y;
    if (Math.abs(dragState.dx) > Math.abs(dragState.dy)) {
      const dx = dragState.dx;
      fc.style.transform = `translateX(${dx}px) rotate(${dx / 28}deg)`;
      fc.style.opacity = String(Math.max(0.55, 1 - Math.abs(dx) / 420));
    }
  });
  const finish = (e) => {
    if (!dragState || e.pointerId !== dragState.id) return;
    const d = dragState;
    dragState = null;
    fc.classList.remove('dragging');
    fc.style.transform = '';
    fc.style.opacity = '';
    if (Math.abs(d.dx) > 56 && Math.abs(d.dx) > Math.abs(d.dy)) {
      suppressClickUntil = Date.now() + 300;
      goTo(state.idx + (d.dx < 0 ? 1 : -1), { auto: state.auto });
    }
  };
  window.addEventListener('pointerup', finish);
  window.addEventListener('pointercancel', finish);
}

/* ───────────── 단어 목록 시트 ───────────── */
function openList() {
  if (!state.season) return;
  const cards = state.season.cards;
  const p = prog(state.volId);
  const meta = seasonMetaById[state.volId];
  $('listTitle').textContent = `Vol. ${meta.no} · ${state.season.title} (${cards.length})`;
  const body = $('listBody');
  body.innerHTML = '';
  cards.forEach((c, i) => {
    const unlocked = isUnlocked(state.volId, c.n);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'list-row' + (i === state.idx ? ' current' : '') + (unlocked ? '' : ' locked');
    row.dataset.n = String(c.n);
    row.innerHTML = `
      <span class="list-num">${String(c.n).padStart(2, '0')}</span>
      <span class="list-txt"><b>${esc(c.ko)}</b><em>${esc(c.en)}</em></span>
      <span class="list-marks">${unlocked ? '' : '🔒'}${p.fav[c.n] ? '<i class="mk-fav">♥</i>' : ''}${p.done[c.n] ? '<i class="mk-done">✓</i>' : ''}</span>`;
    row.addEventListener('click', () => {
      closeSheets();
      goTo(i, { auto: state.auto });
    });
    body.appendChild(row);
  });
  if (state.season.upcoming && state.season.upcoming.length) {
    const label = document.createElement('div');
    label.className = 'list-head-label';
    label.textContent = `준비 중인 단어 (${state.season.upcoming.length}) — Vol.2 66~100`;
    body.appendChild(label);
    for (const u of state.season.upcoming) {
      const row = document.createElement('div');
      row.className = 'list-row upcoming';
      row.innerHTML = `
        <span class="list-num">${String(u.n).padStart(2, '0')}</span>
        <span class="list-txt"><b>${esc(u.ko)}</b><em>${esc(u.en)} · 준비 중</em></span>
        <span class="list-marks">🔒</span>`;
      body.appendChild(row);
    }
  }
  openSheet('list');
}

/* ───────────── 바텀시트 공통 ───────────── */
function openSheet(name) {
  const map = { lifetime: 'lifetimeSheet', coming: 'comingSheet', list: 'listSheet' };
  const el = $(map[name]);
  if (!el) return;
  document.querySelectorAll('.sheet').forEach((s) => s.classList.remove('open'));
  state.sheet = name;
  $('sheetBackdrop').classList.add('show');
  el.classList.add('open');
  document.body.classList.add('sheet-open');
  if (name === 'lifetime') updateLifetimeUI();
}
function closeSheets() {
  document.querySelectorAll('.sheet').forEach((s) => s.classList.remove('open'));
  $('sheetBackdrop').classList.remove('show');
  document.body.classList.remove('sheet-open');
  state.sheet = null;
}
function openLifetime() {
  openSheet('lifetime');
}
function updateLifetimeUI() {
  const on = !!store.lifetime;
  const tb = $('toggleLifetimeBtn');
  tb.textContent = on ? '평생권 체험 중 ✓ · 무료 맛보기로 되돌리기' : '평생권 체험하기 (데모 · 결제 없음)';
  tb.classList.toggle('is-on', on);
  $('lifetimeSub').textContent = on ? '체험 중 · 전체 1,000단어가 열려 있어요' : '1회 결제 · 평생 이용';
  const pp = $('openLifetimeBtn');
  pp.textContent = on ? '💎 평생권 ✓' : '✨ 평생권';
  pp.classList.toggle('is-lifetime', on);
}
function toggleLifetime() {
  store.lifetime = !store.lifetime;
  persist();
  updateLifetimeUI();
  renderHero();
  renderSeasonGrid();
  renderSeries();
  if (state.screen === 'study') { stopAudio(); renderStudy(); }
  if (state.screen === 'quiz' && !state.quiz) renderQuizSetup();
  toast(store.lifetime ? '평생권 체험 ON — 전체 단어가 열렸어요 (데모)' : '무료 맛보기 모드로 돌아왔어요');
}

function openComing(se) {
  state.coming = se;
  $('comingEmoji').textContent = se.emoji;
  const prefix = se.id.indexOf('kvol') === 0 ? 'K-POP Fan · ' : `Vol. ${se.no} · `;
  $('comingTitle').textContent = prefix + se.title;
  $('comingDesc').textContent = se.desc ? `${se.desc} — ${se.total || 100}단어가 차곡차곡 준비되고 있어요.` : `${se.total || 100}단어가 준비되고 있어요.`;
  $('comingNote').textContent = se.tentative ? '가제 기획안 · 준비 중인 시즌이에요' : '준비 중인 시즌이에요';
  renderComingNotify();
  openSheet('coming');
}
function renderComingNotify() {
  const b = $('comingNotifyBtn');
  if (!b) return;
  b.textContent = store.notify ? '🔔 관심 표시 완료' : '🔔 출시 알림 받기';
}
function toggleNotify() {
  store.notify = !store.notify;
  persist();
  renderKpopHome();
  renderSeries();
  renderComingNotify();
  toast(store.notify ? '관심 표시를 저장했어요 (데모 · 실제 알림 발송은 출시 후)' : '관심 표시를 취소했어요');
}

/* ───────────── 시리즈 & 평생권 화면 ───────────── */
function renderSeries() {
  const box = $('seriesCards');
  if (!box || !seriesById['essential']) return;
  const kp = seriesById['kpop'];
  const v1 = seasonMetaById['vol1'];
  const v2 = seasonMetaById['vol2'];
  const done1 = doneCount('vol1');
  const done2 = doneCount('vol2');
  const lt = catalog.lifetime;
  box.innerHTML = `
    <div class="series-card ess">
      <div class="sc-head">
        <span class="sc-emoji">🍰</span>
        <div><div class="sc-name">Essential 1,000</div><div class="sc-sub">매일 쓰는 한국어 1,000단어 · 10시즌</div></div>
        <span class="sc-pill live">LIVE</span>
      </div>
      <div class="sc-stats">
        <div><b>${v1.available}</b><span>Vol.1 수록</span></div>
        <div><b>${v2.available}<small>/100</small></b><span>Vol.2 수록</span></div>
        <div><b>${done1 + done2}</b><span>내가 외운 단어</span></div>
      </div>
    </div>
    <div class="series-card kpop">
      <div class="sc-head">
        <span class="sc-emoji">🎵</span>
        <div><div class="sc-name">K-POP Fan 1,000</div><div class="sc-sub">K-POP 팬을 위한 한국어 1,000단어 · 10시즌</div></div>
        <span class="sc-pill soon">COMING SOON</span>
      </div>
      <div class="sc-desc">최애에게 한 마디, 콘서트에서 한 마디! 팬심으로 배우는 1,000단어.</div>
      <div class="kpop-mini-list">${kp.seasons.map((s) => `<span class="kpop-mini">${s.emoji} ${esc(s.short)}</span>`).join('')}</div>
      <button class="kpop-notify ${store.notify ? 'on' : ''}" id="seriesKpopNotifyBtn" type="button">${store.notify ? '🔔 관심 표시 완료' : '🔔 출시 알림 받기'}</button>
    </div>
    <div class="lifetime-panel">
      <div class="lp-head">
        <span class="lp-emoji">💎</span>
        <div><div class="lp-title">Essential 1,000 평생권</div>
          <div class="lp-sub">1회 결제 · 평생 이용 · ${esc(lt.priceLabel)} <small>(${esc(lt.priceNote)})</small></div></div>
      </div>
      <ul class="lp-list">
        <li>Vol.1~10 전체 1,000단어 · 10시즌</li>
        <li>원어민 SunHi 단어·예문 발음 2,000트랙</li>
        <li>시즌별 PDF + MP3 풀 번들</li>
        <li>K-POP Fan 1,000 전 시즌 포함</li>
        <li>평생 업데이트 · 오프라인 저장</li>
      </ul>
      <button class="primary-btn ${store.lifetime ? 'is-on' : ''}" id="seriesLifetimeOpenBtn" type="button">${store.lifetime ? '평생권 체험 중 ✓ · 자세히 보기' : '평생권 자세히 보기'}</button>
    </div>`;
  box.querySelector('#seriesLifetimeOpenBtn').addEventListener('click', openLifetime);
  box.querySelector('#seriesKpopNotifyBtn').addEventListener('click', toggleNotify);
  updateOfflineStatus();
}

/* ───────────── 오프라인 저장 ───────────── */
async function loadPrecacheInfo() {
  try {
    const res = await fetch('data/precache-info.json');
    if (res.ok) precacheInfo = await res.json();
  } catch (e) { /* ignore */ }
}
async function updateOfflineStatus() {
  const el = $('offlineSaveStatus');
  if (!el) return;
  if (!('caches' in window)) { el.textContent = '지원 안 함'; return; }
  try {
    const keys = await caches.keys();
    let cached = 0;
    for (const k of keys) {
      if (k.endsWith('-assets')) {
        const c = await caches.open(k);
        cached += (await c.keys()).length;
      }
    }
    const total = precacheInfo.assets || 0;
    if (total && cached >= total) el.textContent = `저장됨 ✓ ${cached}/${total}`;
    else if (total) el.textContent = cached ? `저장 ${cached}/${total}` : `미저장 · ${total}개 파일`;
    else el.textContent = cached ? `저장 ${cached}개` : '미저장';
  } catch (e) { el.textContent = '확인 실패'; }
}
async function startOfflineSave() {
  if (!('serviceWorker' in navigator)) { toast('이 브라우저는 오프라인 저장을 지원하지 않아요'); return; }
  try {
    const reg = await navigator.serviceWorker.ready;
    const sw = reg.active || reg.waiting || reg.installing;
    if (!sw) { toast('잠시 후 다시 시도해 주세요'); return; }
    const el = $('offlineSaveStatus');
    if (el) el.textContent = '저장 시작…';
    sw.postMessage({ type: 'CACHE_ALL' });
    toast('오프라인 저장을 시작했어요 📥');
  } catch (e) { toast('오프라인 저장을 시작하지 못했어요'); }
}
function onSwMessage(e) {
  const d = e.data || {};
  if (d.type === 'CACHE_PROGRESS') {
    const el = $('offlineSaveStatus');
    if (el) el.textContent = `저장 중… ${Math.round((d.done / d.total) * 100)}% (${d.done}/${d.total})`;
  }
  if (d.type === 'CACHE_DONE') {
    toast(`오프라인 저장 완료! ${d.total}개 파일 📥`);
    updateOfflineStatus();
  }
}

/* ───────────── 미니 퀴즈 ───────────── */
function quizPoolCount(volId) {
  const m = seasonMetaById[volId];
  if (!m) return 0;
  return store.lifetime ? (m.available || 0) : Math.min(m.available || 0, m.freeCount || 0);
}
function quizTypeLabel(type) { return type === 'listening' ? '발음 듣고 맞추기' : '뜻 맞추기'; }

function renderQuizSetup() {
  const setup = $('quizSetup');
  const chips = $('quizSeasonChips');
  chips.innerHTML = '';
  const availSeasons = seriesById['essential'].seasons.filter((s) => s.status !== 'coming');
  if (!quizSetupState.volId || !availSeasons.find((s) => s.id === quizSetupState.volId)) {
    const lastVol = store.last && seasonMetaById[store.last.volId];
    quizSetupState.volId = (lastVol && lastVol.status !== 'coming') ? lastVol.id : 'vol1';
  }
  for (const s of availSeasons) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'chip' + (s.id === quizSetupState.volId ? ' active' : '');
    b.dataset.vol = s.id;
    b.textContent = `${s.emoji} Vol.${s.no} ${s.short}`;
    b.addEventListener('click', () => { quizSetupState.volId = s.id; renderQuizSetup(); });
    chips.appendChild(b);
  }
  document.querySelectorAll('.quiz-type-card').forEach((el) => el.classList.toggle('active', el.dataset.qtype === quizSetupState.type));

  const m = seasonMetaById[quizSetupState.volId];
  const poolN = quizPoolCount(quizSetupState.volId);
  let note;
  if (store.lifetime) note = `Vol.${m.no} 전체 ${poolN}단어에서 출제돼요 (평생권 체험 ON)`;
  else if (poolN < (m.available || 0)) note = `Vol.${m.no} 무료 맛보기 1~${m.freeCount}번 · ${poolN}단어에서 출제돼요`;
  else note = `Vol.${m.no} 프리뷰 ${poolN}단어에서 출제돼요`;
  $('quizRangeNote').textContent = note;
  $('startQuizBtn').disabled = poolN < 4;
  if (poolN < 4) $('quizRangeNote').textContent = '출제할 단어가 부족해요';

  const lastEl = $('quizLast');
  if (store.quizLast) {
    const q = store.quizLast;
    const d = new Date(q.at || Date.now());
    const ds = `${d.getMonth() + 1}/${d.getDate()}`;
    lastEl.textContent = `지난 기록 · ${quizTypeLabel(q.type)} · ${q.score}/${q.total}점 (${ds})`;
  } else {
    lastEl.textContent = '아직 퀴즈 기록이 없어요 — 첫 라운드에 도전해 보세요!';
  }

  setup.hidden = false;
  $('quizPlay').hidden = true;
  $('quizResult').hidden = true;
}

function buildQuestions(pool, type, count) {
  const key = type === 'meaning' ? 'en' : 'ko';
  const targets = shuffle(pool).slice(0, Math.min(count, pool.length));
  return targets.map((t) => {
    const others = pool.filter((c) => c.n !== t.n && c[key] !== t[key]);
    const distract = shuffle(others).slice(0, 3);
    const opts = shuffle([t].concat(distract)).map((c) => ({ n: c.n, text: c[key], correct: c.n === t.n }));
    return { target: t, options: opts };
  });
}

async function startQuiz() {
  const volId = quizSetupState.volId;
  const meta = seasonMetaById[volId];
  if (!meta) return;
  try { await ensureSeason(volId); } catch (e) { toast('퀴즈 데이터를 불러오지 못했어요'); return; }
  const season = seasonData[volId];
  const pool = season.cards.filter((c) => isUnlocked(volId, c.n));
  if (pool.length < 4) { toast('출제할 단어가 부족해요'); return; }
  const questions = buildQuestions(pool, quizSetupState.type, QUIZ_LEN);
  state.quiz = {
    type: quizSetupState.type, volId, questions, qIdx: 0, score: 0, answers: [], phase: 'play', answered: false,
  };
  showScreen('quiz');
  setHash('quiz');
  renderQuizDots();
  renderQuizPlay();
}

function renderQuizDots() {
  const q = state.quiz;
  if (!q) return;
  $('quizDots').innerHTML = q.questions.map((_, i) => {
    let cls = 'qdot';
    if (i < q.qIdx || (i === q.qIdx && q.answered)) {
      const a = q.answers[i];
      cls += (a && a.correct) ? ' ok' : ' ng';
    }
    if (i === q.qIdx) cls += ' current';
    return `<span class="${cls}"></span>`;
  }).join('');
}

function playQuizAudio(card) {
  const player = els.player;
  try { player.pause(); } catch (e) { /* ignore */ }
  playingKind = null;
  player.src = card.w;
  setPlayerSpeed(player);
  updateAudioButtons();
  const p = player.play();
  if (p && p.catch) p.catch(() => {});
}

function renderQuizPlay() {
  const q = state.quiz;
  if (!q) return;
  const cur = q.questions[q.qIdx];
  const t = cur.target;
  q.answered = false;

  document.body.classList.add('immersive', 'no-topbar');
  $('quizSetup').hidden = true;
  $('quizResult').hidden = true;
  $('quizPlay').hidden = false;
  $('quizScorePill').textContent = `⭐ ${q.score}`;
  renderQuizDots();

  const prompt = $('quizPrompt');
  if (q.type === 'meaning') {
    prompt.innerHTML = `
      <div class="quiz-thumb"><img src="${t.img}" alt="" draggable="false"></div>
      <div class="quiz-word">${esc(t.ko)}</div>
      <div class="quiz-rom">${esc(t.rom)}</div>
      <div class="quiz-q-label">영어 뜻을 골라 보세요</div>`;
  } else {
    prompt.innerHTML = `
      <button class="big-speaker" id="quizReplayBtn" type="button" aria-label="발음 다시 듣기">🔊</button>
      <div class="quiz-q-label">발음을 듣고 알맞은 단어를 고르세요 · 🔊 탭하면 다시 재생</div>`;
    $('quizReplayBtn').addEventListener('click', () => playQuizAudio(t));
  }

  const optBox = $('quizOptions');
  optBox.innerHTML = '';
  cur.options.forEach((o, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'quiz-option';
    b.dataset.idx = String(i);
    b.innerHTML = `<span class="opt-key">${'ABCD'[i]}</span><span class="opt-text">${esc(o.text)}</span>`;
    b.addEventListener('click', () => answerQuiz(i));
    optBox.appendChild(b);
  });

  const fb = $('quizFeedback');
  fb.hidden = true;
  fb.className = 'quiz-feedback';
  fb.innerHTML = '';
  const nb = $('quizNextBtn');
  nb.hidden = true;
  nb.textContent = q.qIdx === q.questions.length - 1 ? '결과 보기 →' : '다음 문제 →';

  if (q.type === 'listening') playQuizAudio(t);
}

function answerQuiz(i) {
  const q = state.quiz;
  if (!q || q.answered) return;
  q.answered = true;
  const cur = q.questions[q.qIdx];
  const t = cur.target;
  const chosen = cur.options[i];
  const correct = !!chosen.correct;
  if (correct) q.score++;
  q.answers.push({
    n: t.n, ko: t.ko, en: t.en, ex_ko: t.ex_ko, ex_en: t.ex_en, img: t.img, w: t.w,
    chosen: chosen.text, correct,
  });
  const btns = Array.from($('quizOptions').querySelectorAll('.quiz-option'));
  btns.forEach((b, bi) => {
    b.disabled = true;
    if (cur.options[bi].correct) b.classList.add('correct');
    else if (bi === i) b.classList.add('wrong');
    else b.classList.add('dim');
  });
  const fb = $('quizFeedback');
  fb.hidden = false;
  fb.className = 'quiz-feedback ' + (correct ? 'ok' : 'ng');
  const correctOpt = cur.options.find((o) => o.correct);
  if (correct) {
    fb.innerHTML = `<b>정답! 🎉</b><span>${esc(t.ko)} — ${esc(t.en)}</span><small>${esc(t.ex_ko)} · ${esc(t.ex_en)}</small>`;
  } else {
    fb.innerHTML = `<b>아쉬워요!</b><span>정답은 <strong>${esc(correctOpt.text)}</strong>예요</span><small>${esc(t.ko)} — ${esc(t.en)} · ${esc(t.ex_ko)}</small>`;
  }
  $('quizScorePill').textContent = `⭐ ${q.score}`;
  renderQuizDots();
  $('quizNextBtn').hidden = false;
}

function quizNext() {
  const q = state.quiz;
  if (!q) return;
  q.qIdx++;
  if (q.qIdx >= q.questions.length) showQuizResult();
  else renderQuizPlay();
}

function showQuizResult() {
  const q = state.quiz;
  if (!q) return;
  q.phase = 'result';
  document.body.classList.remove('immersive', 'no-topbar');
  document.body.dataset.screen = 'quiz';
  $('quizPlay').hidden = true;
  $('quizSetup').hidden = true;
  $('quizResult').hidden = false;

  const total = q.questions.length;
  const score = q.score;
  const pct = Math.round((score / total) * 100);
  let emoji, msg;
  if (score === total) { emoji = '🏆'; msg = '완벽해요! 천재 같아요'; }
  else if (score >= Math.ceil(total * 0.7)) { emoji = '🎉'; msg = '잘했어요! 이 감각 그대로'; }
  else if (score >= Math.ceil(total * 0.4)) { emoji = '💪'; msg = '좋아요, 조금만 더!'; }
  else { emoji = '🌱'; msg = '괜찮아요, 다시 한번 도전!'; }
  store.quizLast = { type: q.type, volId: q.volId, score, total, at: Date.now() };
  persist();

  const wrong = q.answers.filter((a) => !a.correct);
  const m = seasonMetaById[q.volId];
  $('quizResult').innerHTML = `
    <div class="result-card">
      <div class="result-emoji">${emoji}</div>
      <div class="result-score" id="resultScore">${score}<span> / ${total}</span></div>
      <div class="result-msg">${msg}</div>
      <div class="result-sub">${quizTypeLabel(q.type)} · Vol.${m.no} ${esc(m.short)} · 정답률 ${pct}%</div>
    </div>
    <div class="result-wrong">
      <div class="rw-title">${wrong.length ? `오답 복습 (${wrong.length})` : '틀린 문제가 없어요! ✨'}</div>
      ${wrong.map((w) => `
        <div class="rw-item">
          <div class="rw-word">${esc(w.ko)} <small>${esc(w.en)}</small></div>
          <div class="rw-ex">${esc(w.ex_ko)} · ${esc(w.ex_en)}</div>
        </div>`).join('')}
    </div>
    <div class="result-actions">
      <button class="ghost-btn" id="quizAgainBtn" type="button">다시 풀기</button>
      <button class="primary-btn" id="quizReviewBtn" type="button">${wrong.length ? '틀린 단어 학습' : '학습으로 가기'}</button>
    </div>`;
  $('quizAgainBtn').addEventListener('click', () => startQuiz());
  $('quizReviewBtn').addEventListener('click', () => {
    const first = wrong.length ? wrong[0] : q.answers[0];
    if (!first) return;
    state.quiz = null;
    openStudy(q.volId, first.n);
  });
  window.scrollTo(0, 0);
}

/* ───────────── 탭바 / 전역 이벤트 ───────────── */
function onTab(tab) {
  if (tab === 'home') {
    showScreen('home'); setHash('home'); renderHome();
  } else if (tab === 'study') {
    const last = store.last || { volId: 'vol1', n: 1 };
    openStudy(last.volId || 'vol1', last.n == null ? null : last.n);
  } else if (tab === 'quiz') {
    state.quiz = null;
    showScreen('quiz'); setHash('quiz'); renderQuizSetup();
  } else if (tab === 'series') {
    showScreen('series'); setHash('series'); renderSeries();
  }
}

function bindStaticEvents() {
  document.querySelectorAll('.series-tab').forEach((b) => b.addEventListener('click', () => setSeriesTab(b.dataset.series)));
  $('openLifetimeBtn').addEventListener('click', openLifetime);
  $('homeLifetimeBanner').addEventListener('click', openLifetime);

  // 학습
  $('studyBackBtn').addEventListener('click', () => onTab('home'));
  $('openListBtn').addEventListener('click', openList);
  $('favBtn').addEventListener('click', (e) => { e.stopPropagation(); toggleFav(); });
  $('btnWord').addEventListener('click', () => playCardAudio('w'));
  $('btnEx').addEventListener('click', () => playCardAudio('e'));
  $('btnSpeed').addEventListener('click', cycleSpeed);
  $('btnAuto').addEventListener('click', toggleAuto);
  $('btnPrev').addEventListener('click', () => goTo(state.idx - 1, { auto: state.auto }));
  $('btnNext').addEventListener('click', () => goTo(state.idx + 1, { auto: state.auto }));
  $('btnDone').addEventListener('click', toggleDone);
  $('lockOpenBtn').addEventListener('click', (e) => { e.stopPropagation(); openLifetime(); });
  $('flashcard').addEventListener('click', () => {
    if (Date.now() < suppressClickUntil) return;
    const c = currentCard();
    if (!c) return;
    if (!isUnlocked(state.volId, c.n)) { openLifetime(); return; }
    playCardAudio('w');
  });

  // 퀴즈
  document.querySelectorAll('.quiz-type-card').forEach((el) => {
    el.addEventListener('click', () => { quizSetupState.type = el.dataset.qtype; renderQuizSetup(); });
  });
  $('startQuizBtn').addEventListener('click', startQuiz);
  $('quizQuitBtn').addEventListener('click', () => {
    stopAudio();
    state.quiz = null;
    showScreen('quiz'); renderQuizSetup(); setHash('quiz');
  });
  $('quizNextBtn').addEventListener('click', quizNext);

  // 탭바
  document.querySelectorAll('.tab').forEach((t) => t.addEventListener('click', () => onTab(t.dataset.tab)));

  // 시트
  $('sheetBackdrop').addEventListener('click', closeSheets);
  document.querySelectorAll('[data-close-sheet]').forEach((b) => b.addEventListener('click', closeSheets));
  $('toggleLifetimeBtn').addEventListener('click', toggleLifetime);
  $('comingNotifyBtn').addEventListener('click', toggleNotify);
  $('comingPassBtn').addEventListener('click', () => { closeSheets(); openLifetime(); });
  $('offlineSaveBtn').addEventListener('click', startOfflineSave);

  // 키보드
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.sheet) { closeSheets(); return; }
    if (state.sheet) return;
    if (state.screen === 'study') {
      if (e.key === 'ArrowLeft') goTo(state.idx - 1, { auto: state.auto });
      if (e.key === 'ArrowRight') goTo(state.idx + 1, { auto: state.auto });
    }
  });

  // 서비스워커 메시지 / 해시 라우팅
  if ('serviceWorker' in navigator) navigator.serviceWorker.addEventListener('message', onSwMessage);
  window.addEventListener('hashchange', routeFromHash);
}

function registerSW() {
  if (!('serviceWorker' in navigator)) return;
  const secure = location.protocol === 'https:' || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  if (!secure) return;
  navigator.serviceWorker.register('./sw.js', { scope: './' }).catch((e) => {
    console.warn('[Essential1000] SW register failed:', e && e.message ? e.message : e);
  });
}

/* ───────────── 부트 ───────────── */
async function init() {
  els.cardImg = $('cardImg');
  els.cardStage = $('cardStage');
  els.flashcard = $('flashcard');
  els.wordPanel = $('wordPanel');
  els.favBtn = $('favBtn');
  els.btnWord = $('btnWord');
  els.btnEx = $('btnEx');
  els.btnSpeed = $('btnSpeed');
  els.btnAuto = $('btnAuto');
  els.btnPrev = $('btnPrev');
  els.btnNext = $('btnNext');
  els.btnDone = $('btnDone');
  els.player = $('player');
  els.toast = $('toast');

  const res = await fetch('data/essential-1000.json');
  catalog = await res.json();
  for (const s of catalog.series) {
    seriesById[s.id] = s;
    for (const se of s.seasons) seasonMetaById[se.id] = se;
  }
  await loadPrecacheInfo();

  bindStaticEvents();
  bindSwipe();
  bindAudioEvents();

  if (store.last && seasonMetaById[store.last.volId] && seasonMetaById[store.last.volId].status !== 'coming') {
    state.volId = store.last.volId;
  }
  state.speed = normSpeed(store.speed);

  renderHome();
  renderSeries();
  renderQuizSetup();
  updateLifetimeUI();

  routeFromHash();
  registerSW();
  document.body.classList.add('ready');
}

window.__ESS = {
  get state() { return state; },
  get store() { return store; },
  get catalog() { return catalog; },
  SPEEDS, cycleSpeed,
  isUnlocked, openStudy, openLifetime, toggleLifetime, goTo, toggleDone, toggleFav, startQuiz, answerQuiz,
  renderHome, renderSeries, quizSetupState,
};

init().catch((e) => {
  window.__APP_ERRORS.push('init: ' + String(e && e.message ? e.message : e));
  console.error('init failed', e);
});
