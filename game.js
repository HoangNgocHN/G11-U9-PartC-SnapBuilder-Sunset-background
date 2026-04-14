/**
 * GAME.JS - Snap Builder
 * ========================
 * Click thẻ theo đúng thứ tự câu → combo khi click nhanh liên tiếp.
 * Timer mỗi round. Sai → rung + reset chain. 3 sai → missed → retry.
 *
 * Phụ thuộc: data.js
 */

// ══════════════════════════════════
//  SOUND EFFECTS (Web Audio API — no files needed)
// ══════════════════════════════════
const AudioCtx = window.AudioContext || window.webkitAudioContext;
let audioCtx = null;

function ensureAudio() {
  if (!audioCtx) audioCtx = new AudioCtx();
  if (audioCtx.state === 'suspended') audioCtx.resume();
}

/**
 * Correct sound: bright ascending chime (C5 → E5 → G5)
 */
function playCorrect() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.45;
  masterGain.connect(audioCtx.destination);

  [523, 659, 784].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.6, now + i * 0.1);
    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.1 + 0.35);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now + i * 0.1);
    osc.stop(now + i * 0.1 + 0.4);
  });
}

/**
 * Wrong sound: harsh descending buzz (low freq + distortion feel)
 */
function playWrong() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.5;
  masterGain.connect(audioCtx.destination);

  // Buzz 1
  const osc1 = audioCtx.createOscillator();
  const g1 = audioCtx.createGain();
  osc1.type = 'sawtooth';
  osc1.frequency.setValueAtTime(180, now);
  osc1.frequency.linearRampToValueAtTime(100, now + 0.3);
  g1.gain.setValueAtTime(0.55, now);
  g1.gain.exponentialRampToValueAtTime(0.01, now + 0.4);
  osc1.connect(g1);
  g1.connect(masterGain);
  osc1.start(now);
  osc1.stop(now + 0.45);

  // Buzz 2 (dissonant layer)
  const osc2 = audioCtx.createOscillator();
  const g2 = audioCtx.createGain();
  osc2.type = 'square';
  osc2.frequency.setValueAtTime(150, now);
  osc2.frequency.linearRampToValueAtTime(80, now + 0.3);
  g2.gain.setValueAtTime(0.3, now);
  g2.gain.exponentialRampToValueAtTime(0.01, now + 0.35);
  osc2.connect(g2);
  g2.connect(masterGain);
  osc2.start(now);
  osc2.stop(now + 0.4);
}

/**
 * Combo sound: sparkle arpeggio (higher pitch, faster)
 */
function playCombo() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const masterGain = audioCtx.createGain();
  masterGain.gain.value = 0.4;
  masterGain.connect(audioCtx.destination);

  [784, 988, 1175, 1318].forEach((freq, i) => {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.5, now + i * 0.06);
    gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.06 + 0.25);
    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now + i * 0.06);
    osc.stop(now + i * 0.06 + 0.3);
  });
}

/**
 * Timeout sound: slow descending tone
 */
function playTimeout() {
  ensureAudio();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(400, now);
  osc.frequency.linearRampToValueAtTime(150, now + 0.6);
  gain.gain.setValueAtTime(0.5, now);
  gain.gain.exponentialRampToValueAtTime(0.01, now + 0.7);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.75);
}

// ══════════════════════════════════
//  STATE
// ══════════════════════════════════
let queue = [];
let completed = 0;
let totalAnswered = 0;
let mistakes = 0;
let mistakeMap = {};
let chain = [];
let roundMistakes = 0;
const MAX_ROUND_MISTAKES = 3;

let streak = 0;
let bestStreak = 0;
let lastClickTime = 0;

let timerRAF = null;
let timerStart = 0;
let timerDuration = 0;

// ══════════════════════════════════
//  UTILITY
// ══════════════════════════════════
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ══════════════════════════════════
//  GAME FLOW
// ══════════════════════════════════
function startGame() {
  queue = [];
  for (let i = 0; i < QUESTIONS.length; i++) queue.push(i);
  completed = 0; totalAnswered = 0; mistakes = 0; mistakeMap = {};
  streak = 0; bestStreak = 0;

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';

  updateProgress();
  updateStreakDisplay();
  showRound();
}

function updateProgress() {
  document.getElementById('progress-val').textContent = `${completed} / ${QUESTIONS.length}`;
  document.getElementById('mistakes-lbl').textContent = `Mistakes: ${mistakes}`;
  document.getElementById('progress-fill').style.width = `${(completed / QUESTIONS.length) * 100}%`;
}

function updateStreakDisplay() {
  const el = document.getElementById('streak-badge');
  if (streak >= 3) {
    el.textContent = `\uD83D\uDD25 x${streak}`;
    el.className = 'streak-badge hot';
  } else if (streak > 0) {
    el.textContent = `x${streak}`;
    el.className = 'streak-badge';
  } else {
    el.textContent = '-';
    el.className = 'streak-badge';
  }
}

// ══════════════════════════════════
//  ROUND
// ══════════════════════════════════
function showRound() {
  chain = [];
  roundMistakes = 0;
  lastClickTime = 0;
  updateProgress();

  const qIdx = queue[0];
  const q = QUESTIONS[qIdx];

  renderBuild(q);
  renderPieces(q);

  document.getElementById('hint-word').textContent = q.vocabWord;
  document.getElementById('hint-def').textContent = q.vocabDef;

  document.getElementById('feedback').className = 'feedback';
  document.getElementById('feedback').innerHTML = '';
  document.getElementById('next-btn').className = 'next-btn';

  startTimer();
}

function renderBuild(q) {
  const el = document.getElementById('build-slots');
  if (chain.length === 0) {
    el.innerHTML = `<span class="build-placeholder">Click words in order...</span>`;
  } else {
    el.innerHTML = '';
    chain.forEach(w => {
      const span = document.createElement('span');
      span.className = 'build-word';
      span.textContent = w;
      el.appendChild(span);
    });
  }
}

function renderPieces(q) {
  const area = document.getElementById('pieces-area');
  const shuffled = shuffle([...q.pieces]);
  area.innerHTML = '';

  shuffled.forEach(piece => {
    const btn = document.createElement('button');
    btn.className = 'piece-card';
    btn.textContent = piece;
    btn.dataset.piece = piece;

    const lp = piece.toLowerCase();
    const lv = q.vocabWord.toLowerCase();
    if (lv.includes(lp) || lp.includes(lv)) btn.classList.add('vocab-hl');

    btn.addEventListener('click', () => handleClick(btn, piece, queue[0]));
    area.appendChild(btn);
  });
}

// ══════════════════════════════════
//  TIMER
// ══════════════════════════════════
function startTimer() {
  stopTimer();
  timerDuration = getTimer(completed);
  timerStart = performance.now();

  const fill = document.getElementById('timer-fill');
  fill.style.width = '100%';
  fill.className = 'timer-fill';

  function tick(now) {
    const elapsed = now - timerStart;
    const remaining = Math.max(0, 1 - elapsed / timerDuration);
    fill.style.width = (remaining * 100) + '%';

    if (remaining <= 0.2) fill.className = 'timer-fill danger';
    else if (remaining <= 0.4) fill.className = 'timer-fill warn';

    if (remaining <= 0) { handleTimeout(); return; }
    timerRAF = requestAnimationFrame(tick);
  }
  timerRAF = requestAnimationFrame(tick);
}

function stopTimer() {
  if (timerRAF) { cancelAnimationFrame(timerRAF); timerRAF = null; }
}

function handleTimeout() {
  stopTimer();
  totalAnswered++;

  const qIdx = queue[0];
  const q = QUESTIONS[qIdx];
  mistakes++;
  mistakeMap[q.vocabWord] = (mistakeMap[q.vocabWord] || 0) + 1;
  streak = 0;
  updateStreakDisplay();

  queue.shift();
  reinsertQuestion(qIdx);

  // Show correct answer
  chain = [...q.answer];
  renderBuild(q);
  document.querySelectorAll('.piece-card').forEach(b => b.style.pointerEvents = 'none');

  playTimeout();
  showFeedback(false, qIdx, true);
}

// ══════════════════════════════════
//  CLICK HANDLER
// ══════════════════════════════════
function handleClick(btn, piece, qIdx) {
  if (btn.classList.contains('used')) return;

  const q = QUESTIONS[qIdx];
  const expected = q.answer[chain.length];

  if (piece.toLowerCase() === expected.toLowerCase()) {
    // ── CORRECT ──
    playCorrect();
    chain.push(piece);
    btn.classList.add('used');
    renderBuild(q);

    // Combo: fast clicks
    const now = performance.now();
    if (lastClickTime > 0 && (now - lastClickTime) < 1500) {
      streak++;
      if (streak > bestStreak) bestStreak = streak;
      if (streak >= 3) { showCombo(streak); playCombo(); }
    } else if (chain.length === 1) {
      // First word, start streak
    } else {
      streak = Math.max(1, streak);
    }
    lastClickTime = now;
    updateStreakDisplay();

    if (chain.length === q.answer.length) {
      handleComplete(qIdx);
    }
  } else {
    // ── WRONG ──
    playWrong();
    mistakes++;
    roundMistakes++;
    mistakeMap[q.vocabWord] = (mistakeMap[q.vocabWord] || 0) + 1;
    streak = 0;
    updateStreakDisplay();
    updateProgress();

    btn.classList.add('wrong-flash');
    setTimeout(() => btn.classList.remove('wrong-flash'), 400);

    resetChain(qIdx);

    if (roundMistakes >= MAX_ROUND_MISTAKES) {
      playTimeout();
      handleMissed(qIdx);
    }
  }
}

function resetChain(qIdx) {
  chain = [];
  renderBuild(QUESTIONS[qIdx]);
  document.querySelectorAll('.piece-card.used').forEach(b => b.classList.remove('used'));
}

// ══════════════════════════════════
//  COMPLETE / MISSED
// ══════════════════════════════════
function handleComplete(qIdx) {
  stopTimer();
  totalAnswered++;
  queue.shift();
  completed++;

  document.querySelectorAll('.piece-card').forEach(b => b.style.pointerEvents = 'none');
  showFeedback(true, qIdx);
}

function handleMissed(qIdx) {
  stopTimer();
  totalAnswered++;

  const q = QUESTIONS[qIdx];
  queue.shift();
  reinsertQuestion(qIdx);

  chain = [...q.answer];
  renderBuild(q);
  document.querySelectorAll('.piece-card').forEach(b => b.style.pointerEvents = 'none');

  showFeedback(false, qIdx);
}

// ══════════════════════════════════
//  COMBO
// ══════════════════════════════════
function showCombo(count) {
  const el = document.getElementById('combo-display');
  el.textContent = `${count}x COMBO!`;
  el.className = 'combo-display show';
  setTimeout(() => el.className = 'combo-display', 800);
}

// ══════════════════════════════════
//  RETRY
// ══════════════════════════════════
function reinsertQuestion(qIdx) {
  const minPos = Math.min(2, queue.length);
  const maxPos = queue.length;
  const insertAt = minPos + Math.floor(Math.random() * (maxPos - minPos + 1));
  queue.splice(insertAt, 0, qIdx);
}

// ══════════════════════════════════
//  FEEDBACK
// ══════════════════════════════════
function showFeedback(isCorrect, qIdx, isTimeout) {
  const q = QUESTIONS[qIdx];
  const fb = document.getElementById('feedback');

  if (isCorrect) {
    fb.className = 'feedback show correct-fb';
    fb.innerHTML = `
      <div class="fb-title">&#10003; Snapped!</div>
      <div class="fb-sentence">${q.sentence}</div>
      <div class="fb-definition"><strong>${q.vocabWord}</strong> = ${q.vocabDef}</div>
    `;
  } else {
    fb.className = 'feedback show wrong-fb';
    fb.innerHTML = `
      <div class="fb-title">${isTimeout ? '&#9200; Time\'s up!' : '&#10007; Too many mistakes!'}</div>
      <div class="fb-sentence">${q.sentence}</div>
      <div class="fb-definition"><strong>${q.vocabWord}</strong> = ${q.vocabDef}</div>
      <div class="fb-retry">This sentence will return at sunset!</div>
    `;
  }
  updateProgress();
  document.getElementById('next-btn').className = 'next-btn show';
}

// ══════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════
function nextRound() {
  if (queue.length === 0) endGame();
  else showRound();
}

// ══════════════════════════════════
//  END GAME
// ══════════════════════════════════
function endGame() {
  stopTimer();
  document.getElementById('game-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'flex';

  document.getElementById('final-completed').textContent = QUESTIONS.length;
  document.getElementById('final-mistakes').textContent = mistakes;
  document.getElementById('final-streak').textContent = bestStreak;

  let emoji = '\uD83C\uDF05';
  if (mistakes === 0) emoji = '\uD83C\uDF1F';
  else if (mistakes <= 5) emoji = '\uD83C\uDF05';
  else if (mistakes <= 10) emoji = '\uD83D\uDCAA';
  else emoji = '\uD83C\uDF04';
  document.getElementById('end-emoji').textContent = emoji;

  const tbody = document.getElementById('vocab-tbody');
  tbody.innerHTML = '';
  QUESTIONS.forEach(q => {
    const mc = mistakeMap[q.vocabWord] || 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="vt-word">${q.vocabWord}</td>
      <td>${q.vocabDef}</td>
      <td class="vt-sentence">${q.sentence}</td>
      ${mc > 0 ? `<td style="color:#FF6B6B;">${mc}x</td>` : `<td style="color:#66FF99;">&#10003;</td>`}
    `;
    tbody.appendChild(tr);
  });
}
