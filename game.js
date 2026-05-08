/* ===== SIGN SPARK — GAME.JS ===== */

// ── Config ─────────────────────────────────────────────────────
const ROUNDS        = 10;
const CHOICES_COUNT = 3;      // how many letter buttons per question
const NEXT_DELAY    = 1800;   // ms after correct before next round
const WRONG_DELAY   = 2200;

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

const TEACHER_TIPS = {
  A: 'Make a fist with your thumb resting on the side 👍',
  B: 'Hold all four fingers straight up, thumb tucked in 🖐️',
  C: 'Curve your hand into a C shape 🌙',
  D: 'Touch your thumb to your middle, ring and pinky fingers. Index points up ☝️',
  E: 'Bend all fingers down, thumb tucked underneath 🤜',
  F: 'Make an OK sign — touch thumb and index finger together 👌',
  G: 'Point sideways with your index finger, thumb up 👉',
  H: 'Point two fingers sideways (index + middle together) ✌️',
  I: 'Only your pinky finger goes up! 🤙',
  J: 'Pinky up, then trace a J shape in the air ✍️',
  K: 'Index finger up, middle finger angled out, thumb between them ✌️',
  L: 'Make an L shape — index up, thumb out to the side 👆',
  M: 'Fold three fingers over your thumb 🤛',
  N: 'Fold two fingers over your thumb 🤜',
  O: 'Curve all fingers to meet your thumb — make a circle ⭕',
  P: 'Like a K but pointing downward — index finger points to floor',
  Q: 'Like a G but pointing downward 👇',
  R: 'Cross your index and middle fingers 🤞',
  S: 'Make a fist with your thumb across your fingers ✊',
  T: 'Fist with thumb between index and middle fingers',
  U: 'Index and middle fingers up together, others curled ✌️',
  V: 'Peace sign! Two fingers spread apart in a V ✌️',
  W: 'Three fingers up — index, middle, and ring finger 🤟',
  X: 'Hook your index finger like a hook — bend it forward 🪝',
  Y: 'Thumb and pinky out, other fingers folded 🤙',
  Z: 'Index finger up, trace a Z shape in the air ✍️',
};

const CORRECT_FEEDBACK = [
  { emoji: '🎉', title: 'Correct!',    sub: 'Great signing!' },
  { emoji: '⭐', title: 'Amazing!',    sub: 'You got it right!' },
  { emoji: '🌟', title: 'Brilliant!',  sub: 'Keep it up!' },
  { emoji: '🥳', title: 'Woohoo!',     sub: 'That\'s the one!' },
  { emoji: '🤩', title: 'Superstar!',  sub: 'Excellent work!' },
];
const WRONG_FEEDBACK = [
  { emoji: '🤔', title: 'Not quite!',  sub: 'The green button shows the right letter.' },
  { emoji: '💪', title: 'Try again!',  sub: 'Look at the correct letter below.' },
  { emoji: '🙃', title: 'Oops!',       sub: 'The correct answer is highlighted.' },
];

// ── State ──────────────────────────────────────────────────────
let state = { screen:'intro', round:0, score:0, queue:[], current:null, choices:[], answered:false };

// ── DOM ────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const screens   = { intro:$('screen-intro'), game:$('screen-game'), result:$('screen-result') };
const scoreEl   = $('score');
const roundEl   = $('round-label');
const progFill  = $('progress-fill');
const progBar   = document.querySelector('.progress-wrap');
const signDisp  = $('sign-display');
const choicesEl = $('choices');
const tipEl     = $('teacher-tip');
const fbOverlay = $('feedback-overlay');
const fbContent = $('feedback-content');
const finalScEl = $('final-score');
const resTitleEl= $('result-title');
const resMsgEl  = $('result-msg');
const resEmoji  = $('result-emoji');
const canvas    = $('confetti');
const ctx       = canvas.getContext('2d');

// ── Screens ────────────────────────────────────────────────────
function showScreen(name) {
  Object.values(screens).forEach(s => s.classList.remove('active'));
  screens[name].classList.add('active');
  state.screen = name;
}

// ── Game flow ──────────────────────────────────────────────────
function startGame() {
  state.queue    = shuffle([...ALPHABET]).slice(0, ROUNDS);
  state.round    = 0;
  state.score    = 0;
  state.answered = false;
  scoreEl.textContent = '0';
  setProgress(0);
  showScreen('game');
  setTimeout(nextRound, 300);
}

function nextRound() {
  state.round++;
  if (state.round > ROUNDS) { endGame(); return; }

  state.current  = state.queue[state.round - 1];
  state.answered = false;

  // Pick wrong choices
  const wrongs = shuffle(ALPHABET.filter(l => l !== state.current)).slice(0, CHOICES_COUNT - 1);
  state.choices  = shuffle([state.current, ...wrongs]);

  // Update header
  roundEl.textContent = `${state.round}/${ROUNDS}`;
  setProgress(state.round - 1);
  progBar.setAttribute('aria-valuenow', state.round - 1);

  // Show sign
  signDisp.innerHTML = ASL_SIGNS[state.current] || '';

  // Teacher tip
  tipEl.textContent = `✋ ${TEACHER_TIPS[state.current]}`;

  // Render choices — letters hidden behind ? until child picks
  choicesEl.innerHTML = '';
  state.choices.forEach(letter => {
    const btn = document.createElement('button');
    btn.className = 'choice-btn';
    btn.dataset.letter = letter;
    btn.textContent = '?';
    btn.setAttribute('aria-label', 'Choice button');
    btn.addEventListener('click', () => handleChoice(letter, btn));
    choicesEl.appendChild(btn);
  });

  hideFeedback();
}

function handleChoice(letter, btn) {
  if (state.answered) return;
  state.answered = true;

  // Reveal all letters and disable buttons
  document.querySelectorAll('.choice-btn').forEach(b => {
    b.textContent = b.dataset.letter;
    b.setAttribute('aria-label', `Letter ${b.dataset.letter}`);
    b.disabled = true;
  });

  const correct = letter === state.current;

  if (correct) {
    btn.classList.add('correct');
    state.score++;
    scoreEl.textContent = state.score;
    const fb = CORRECT_FEEDBACK[Math.floor(Math.random() * CORRECT_FEEDBACK.length)];
    showFeedback(fb, 'ok');
    playTones([523, 659, 784], 0.14);
    burst(10);
    setTimeout(() => { hideFeedback(); nextRound(); }, NEXT_DELAY);
  } else {
    btn.classList.add('wrong');
    // Reveal and highlight the correct button
    document.querySelectorAll('.choice-btn').forEach(b => {
      if (b.dataset.letter === state.current) {
        b.textContent = state.current;
        b.setAttribute('aria-label', `Letter ${state.current}`);
        b.classList.add('reveal');
      }
    });
    playTones([220], 0.3, 'sawtooth');
    setTimeout(() => nextRound(), WRONG_DELAY);
  }
}

// ── Feedback ───────────────────────────────────────────────────
function showFeedback({ emoji, title, sub }, type) {
  fbContent.innerHTML = `
    <span class="feedback-emoji">${emoji}</span>
    <div class="feedback-title ${type}">${title}</div>
    <div class="feedback-sub">${sub}</div>
  `;
  fbOverlay.classList.remove('hidden');
}
function hideFeedback() { fbOverlay.classList.add('hidden'); }

// ── End game ───────────────────────────────────────────────────
function endGame() {
  showScreen('result');
  const pct = state.score / ROUNDS;
  let emoji, title, msg;
  if (pct === 1)      { emoji='🏆'; title='Perfect Score!'; msg='You got every sign right! You are an ASL superstar! 🌟'; burst(30); }
  else if (pct >= .7) { emoji='🥇'; title='Awesome Job!';   msg='You know your signs really well! Keep practising!'; burst(15); }
  else if (pct >= .4) { emoji='🌟'; title='Good Try!';       msg='You\'re learning fast! Play again to beat your score!'; }
  else                { emoji='💪'; title='Keep Going!';      msg='Signs take practice — let\'s try again!'; }

  resEmoji.textContent   = emoji;
  resTitleEl.textContent = title;
  resMsgEl.textContent   = msg;
  finalScEl.textContent  = state.score;
  setProgress(ROUNDS);
}

// ── Progress ───────────────────────────────────────────────────
function setProgress(done) {
  progFill.style.width = (done / ROUNDS * 100) + '%';
}

// ── Audio ──────────────────────────────────────────────────────
let audioCtx;
function ac() {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  // Resume if browser suspended it (required after user gesture)
  if (audioCtx.state === 'suspended') audioCtx.resume();
  return audioCtx;
}
function playTones(freqs, dur, type='sine') {
  freqs.forEach((f, i) => setTimeout(() => {
    try {
      const ctx = ac();
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.connect(g); g.connect(ctx.destination);
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.28, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
      o.start(); o.stop(ctx.currentTime + dur);
    } catch(e) { console.warn('Audio error:', e); }
  }, i * 120));
}

// ── Confetti ───────────────────────────────────────────────────
let particles = [], animId = null;
const COLS = ['#3a86ff','#ffbe0b','#06d6a0','#ef476f','#8338ec','#fb5607'];
function resizeCanvas() { canvas.width = innerWidth; canvas.height = innerHeight; }
addEventListener('resize', resizeCanvas); resizeCanvas();

function burst(count) {
  const cx = innerWidth/2, cy = innerHeight/3;
  for (let i=0; i<count*10; i++) {
    const a = Math.random()*Math.PI*2, sp = 4+Math.random()*9;
    particles.push({
      x:cx+(Math.random()-.5)*100, y:cy,
      vx:Math.cos(a)*sp, vy:Math.sin(a)*sp-5,
      size:5+Math.random()*8, color:COLS[Math.floor(Math.random()*COLS.length)],
      rot:Math.random()*360, rs:(Math.random()-.5)*12,
      life:1, decay:.011+Math.random()*.009,
      rect:Math.random()>.5,
    });
  }
  if (!animId) animate();
}
function animate() {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  particles = particles.filter(p=>p.life>0);
  for (const p of particles) {
    ctx.save();
    ctx.globalAlpha = p.life;
    ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180);
    ctx.fillStyle = p.color;
    if (p.rect) ctx.fillRect(-p.size/2,-p.size/4,p.size,p.size/2);
    else { ctx.beginPath(); ctx.arc(0,0,p.size/2,0,Math.PI*2); ctx.fill(); }
    ctx.restore();
    p.x+=p.vx; p.y+=p.vy; p.vy+=.3; p.vx*=.99;
    p.rot+=p.rs; p.life-=p.decay;
  }
  animId = particles.length ? requestAnimationFrame(animate) : (ctx.clearRect(0,0,canvas.width,canvas.height), null);
}

// ── Util ───────────────────────────────────────────────────────
function shuffle(arr) { return [...arr].sort(()=>Math.random()-.5); }

// ── Events ────────────────────────────────────────────────────
$('btn-start').addEventListener('click', startGame);
$('btn-again').addEventListener('click', startGame);
$('btn-menu').addEventListener('click', () => showScreen('intro'));

// Keyboard: number keys 1/2/3 pick choice, Enter starts
document.addEventListener('keydown', e => {
  if (state.screen==='intro' && (e.key==='Enter'||e.key===' ')) { e.preventDefault(); startGame(); return; }
  if (state.screen==='result' && (e.key==='Enter'||e.key===' ')) { e.preventDefault(); startGame(); return; }
  if (state.screen!=='game' || state.answered) return;
  const idx = parseInt(e.key) - 1;
  if (idx >= 0 && idx < state.choices.length) {
    const btns = document.querySelectorAll('.choice-btn');
    if (btns[idx] && !btns[idx].disabled) { e.preventDefault(); btns[idx].click(); }
  }
});
