// REPS SENTINEL - vanilla JavaScript, no libraries needed
const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => [...c.querySelectorAll(s)];

/* ---------- Theme toggle ---------- */
const themeBtn = $('#themeBtn');
function setTheme(dark) {
  document.body.classList.toggle('dark', dark);
  themeBtn.textContent = dark ? '☀️' : '🌙';
  themeBtn.setAttribute('aria-pressed', String(dark));
  try { localStorage.setItem('rs-theme', dark ? 'dark' : 'light'); } catch (e) {}
}
try { setTheme(localStorage.getItem('rs-theme') === 'dark'); } catch (e) {}
themeBtn.addEventListener('click', () => setTheme(!document.body.classList.contains('dark')));

/* ---------- Navigation drawer ---------- */
const drawer = $('#drawer'), overlay = $('#overlay'), menuBtn = $('#menuBtn');
function setDrawer(open) {
  drawer.classList.toggle('open', open);
  drawer.setAttribute('aria-hidden', String(!open));
  menuBtn.setAttribute('aria-expanded', String(open));
  overlay.hidden = !open;
  if (open) $('#closeDrawer').focus();
}
menuBtn.addEventListener('click', () => setDrawer(true));
$('#closeDrawer').addEventListener('click', () => setDrawer(false));
overlay.addEventListener('click', () => setDrawer(false));
$$('#drawer a').forEach(a => a.addEventListener('click', () => setDrawer(false)));
document.addEventListener('keydown', e => { if (e.key === 'Escape') setDrawer(false); });

/* ---------- Myth busting ---------- */
const myths = {
  spot: ['Spot Reduction', 'Crunches do not melt belly fat. Fat loss comes from a sustained calorie deficit, enough protein, sleep, and training the whole body. Train abs for strength, eat for fat loss.'],
  many: ['Too Many Exercises', 'You do not need 9 chest exercises. Pick 2 or 3 movements you can load and progress, do them hard, and repeat them for weeks. Mastery beats variety.'],
  random: ['Random Workouts', 'A new workout every day feels fun and builds almost nothing you can measure. Follow a plan for 8 to 12 weeks so progressive overload can actually happen.'],
  junk: ['Junk Volume', 'Sets done far from failure with sloppy form mostly add fatigue. Fewer hard, clean sets close to failure beat endless easy sets. Quality reps count.'],
  cardio: ['Cardio Kills Gains', 'Cardio does not kill gains. Too much hard cardio with too little food and sleep does. Keep it moderate, eat enough, and lift first. Your heart is a muscle too.'],
  carbs: ['No Carbs After 6', 'Your body does not check the clock. Total calories and protein across the day decide fat loss. Carbs at night are fine if the day adds up.'],
  failure: ['Train To Failure', 'Failure is a tool, not a religion. Take safe isolation sets close to failure. Keep 1 or 2 reps in reserve on heavy compounds so form and recovery survive.']
};
$$('.myth-pill').forEach(btn => btn.addEventListener('click', () => {
  $$('.myth-pill').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const [title, text] = myths[btn.dataset.myth];
  $('#mythTitle').textContent = 'Let me fix that: ' + title;
  $('#mythText').textContent = text;
}));

/* ---------- Sentinel Hub tabs ---------- */
function showTab(name) {
  $$('.tab').forEach(t => {
    const on = t.dataset.tab === name;
    t.classList.toggle('active', on);
    t.setAttribute('aria-selected', String(on));
  });
  $$('.panel').forEach(p => {
    const on = p.id === 'panel-' + name;
    p.classList.toggle('active', on);
    p.hidden = !on;
  });
}
$$('.tab').forEach(t => t.addEventListener('click', () => showTab(t.dataset.tab)));

/* ---------- Workout tracker ---------- */
const exercises = {
  bench:   { tags: ['Chest', 'Triceps', 'Front Delts'], sets: [[60, 8], [60, 8], [60, 7], [55, 10]] },
  incline: { tags: ['Upper Chest', 'Shoulders'], sets: [[24, 10], [24, 10], [22, 12]] },
  squat:   { tags: ['Quads', 'Glutes', 'Core'], sets: [[80, 6], [80, 6], [80, 5], [70, 8]] },
  rdl:     { tags: ['Hamstrings', 'Glutes', 'Back'], sets: [[70, 10], [70, 10], [70, 9]] },
  row:     { tags: ['Lats', 'Upper Back', 'Biceps'], sets: [[50, 12], [50, 11], [50, 10]] }
};
const programs = {
  fullbody:   { label: 'Full Body', exercise: 'squat' },
  upperlower: { label: 'Upper Day', exercise: 'bench' },
  ppl:        { label: 'Push Day', exercise: 'incline' }
};
const setsBody = $('#setsBody'), exerciseSelect = $('#exerciseSelect');

/* Saved tracker data (this device only) */
const STORE_KEY = 'rs-hub-v1';
function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
let hubState = { exercise: 'bench', program: 'Push Day', date: todayKey(), sets: {}, history: {} };
try {
  const saved = JSON.parse(localStorage.getItem(STORE_KEY) || 'null');
  if (saved && typeof saved === 'object') hubState = Object.assign(hubState, saved);
} catch (e) {}
if (hubState.date !== todayKey()) {
  // New day: keep weights and reps, untick yesterday's done sets
  Object.values(hubState.sets || {}).forEach(rows => rows.forEach(r => { r[2] = false; }));
  hubState.date = todayKey();
}
function saveHub() {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(hubState)); } catch (e) {}
}
function dayVolume(dateKey) {
  const day = (hubState.history || {})[dateKey] || {};
  return Object.values(day).reduce((a, b) => a + (b || 0), 0);
}
function renderProgress() {
  const bars = $('#progressBars');
  if (!bars) return;
  const days = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    days.push({ key: todayKey(d), label: 'SMTWTFS'[d.getDay()], vol: dayVolume(todayKey(d)) });
  }
  const max = Math.max(...days.map(d => d.vol), 1);
  bars.innerHTML = days.map(d =>
    '<div style="--h:' + Math.max(10, Math.round(d.vol / max * 100)) + '%" title="' + Math.round(d.vol) + ' kg">' +
    (d.vol ? '<em>' + (d.vol >= 1000 ? (d.vol / 1000).toFixed(1) + 't' : Math.round(d.vol)) + '</em>' : '') +
    '<span>' + d.label + '</span></div>').join('');
  const total7 = days.reduce((a, d) => a + d.vol, 0);
  $('#statWorkouts').textContent = days.filter(d => d.vol > 0).length;
  $('#statVolume').textContent = total7 >= 1000 ? (total7 / 1000).toFixed(1) + 't' : Math.round(total7) + ' kg';
  let streak = 0;
  const cursor = new Date();
  if (!dayVolume(todayKey(cursor))) cursor.setDate(cursor.getDate() - 1);
  while (dayVolume(todayKey(cursor)) > 0) { streak++; cursor.setDate(cursor.getDate() - 1); }
  $('#statStreak').textContent = streak;
}

function updateVolume() {
  let volume = 0, done = 0;
  $$('.set-row', setsBody).forEach(row => {
    const checked = $('.set-done', row).checked;
    row.classList.toggle('done', checked);
    if (checked) {
      done++;
      volume += (parseFloat($('.set-weight', row).value) || 0) * (parseFloat($('.set-reps', row).value) || 0);
    }
  });
  $('#volumeTotal').textContent = Math.round(volume).toLocaleString() + ' kg';
  $('#doneCount').textContent = done;
  const key = exerciseSelect.value;
  hubState.exercise = key;
  hubState.date = todayKey();
  hubState.sets[key] = $$('.set-row', setsBody).map(row => [
    $('.set-weight', row).value, $('.set-reps', row).value, $('.set-done', row).checked
  ]);
  hubState.history[todayKey()] = hubState.history[todayKey()] || {};
  hubState.history[todayKey()][key] = volume;
  saveHub();
  renderProgress();
}
function addSetRow(weight = '', reps = '', done = false) {
  const row = document.createElement('div');
  row.className = 'set-row';
  row.innerHTML =
    '<span class="set-no">' + (setsBody.children.length + 1) + '</span>' +
    '<input class="set-weight" type="number" inputmode="decimal" min="0" step="0.5" value="' + weight + '" aria-label="Weight in kg">' +
    '<input class="set-reps" type="number" inputmode="numeric" min="0" step="1" value="' + reps + '" aria-label="Reps">' +
    '<input class="set-done" type="checkbox" aria-label="Mark set done"' + (done ? ' checked' : '') + '>';
  $$('input', row).forEach(i => i.addEventListener('input', updateVolume));
  setsBody.appendChild(row);
  updateVolume();
}
function loadExercise(key) {
  const ex = exercises[key];
  if (!ex) return;
  exerciseSelect.value = key;
  $('#muscleTags').innerHTML = ex.tags.map(t => '<span>' + t + '</span>').join('');
  setsBody.innerHTML = '';
  const savedRows = hubState.sets[key];
  if (savedRows && savedRows.length) savedRows.forEach(([w, r, d]) => addSetRow(w, r, d));
  else ex.sets.forEach(([w, r]) => addSetRow(w, r));
}
exerciseSelect.addEventListener('change', () => loadExercise(exerciseSelect.value));
$('#addSet').addEventListener('click', () => {
  const last = setsBody.lastElementChild;
  addSetRow(last ? $('.set-weight', last).value : '', last ? $('.set-reps', last).value : '');
});
$$('.load-program').forEach(btn => btn.addEventListener('click', () => {
  const p = programs[btn.dataset.program];
  if (!p) return;
  $('#hubProgram').textContent = p.label;
  hubState.program = p.label; saveHub();
  loadExercise(p.exercise);
  showTab('tracker');
  $('#hub').scrollIntoView({ behavior: 'smooth' });
}));
$('#hubProgram').textContent = hubState.program || 'Push Day';
loadExercise(exercises[hubState.exercise] ? hubState.exercise : 'bench');
renderProgress();
$('#clearData').addEventListener('click', () => {
  if (!confirm('Clear all saved sets and progress on this device?')) return;
  try { localStorage.removeItem(STORE_KEY); } catch (e) {}
  hubState = { exercise: 'bench', program: 'Push Day', date: todayKey(), sets: {}, history: {} };
  $('#hubProgram').textContent = 'Push Day';
  loadExercise('bench');
  renderProgress();
});

/* ---------- Rest timer ---------- */
let timerTotal = 90, timerLeft = 90, timerId = null;
const timerDisplay = $('#timerDisplay'), timerBar = $('#timerBar'), timerStart = $('#timerStart');
function drawTimer() {
  const m = String(Math.floor(timerLeft / 60)).padStart(2, '0');
  const s = String(timerLeft % 60).padStart(2, '0');
  timerDisplay.textContent = m + ':' + s;
  timerBar.style.width = (timerTotal ? (timerLeft / timerTotal) * 100 : 0) + '%';
}
function stopTimer(label) {
  clearInterval(timerId); timerId = null;
  timerStart.textContent = label || 'Start';
}
$$('.timer-presets button').forEach(btn => btn.addEventListener('click', () => {
  $$('.timer-presets button').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  timerTotal = timerLeft = parseInt(btn.dataset.seconds, 10);
  stopTimer(); drawTimer();
}));
timerStart.addEventListener('click', () => {
  if (timerId) { stopTimer('Resume'); return; }
  if (timerLeft <= 0) timerLeft = timerTotal;
  timerStart.textContent = 'Pause';
  timerId = setInterval(() => {
    timerLeft--;
    drawTimer();
    if (timerLeft <= 0) {
      stopTimer('Start again');
      timerDisplay.textContent = 'GO!';
      if (navigator.vibrate) navigator.vibrate(200);
    }
  }, 1000);
});
$('#timerReset').addEventListener('click', () => { stopTimer(); timerLeft = timerTotal; drawTimer(); });
drawTimer();

/* ---------- Calculators ---------- */
$('#bmiBtn').addEventListener('click', () => {
  const h = parseFloat($('#bmiHeight').value) / 100;
  const w = parseFloat($('#bmiWeight').value);
  const out = $('#bmiResult');
  if (!h || !w) { out.textContent = 'Height ar weight dao age.'; return; }
  const bmi = w / (h * h);
  const label = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Healthy range' : bmi < 30 ? 'Overweight' : 'Obese range';
  out.textContent = 'BMI: ' + bmi.toFixed(1) + ' (' + label + ')';
});
$('#ormBtn').addEventListener('click', () => {
  const w = parseFloat($('#ormWeight').value);
  const r = parseFloat($('#ormReps').value);
  const out = $('#ormResult');
  if (!w || !r) { out.textContent = 'Weight ar reps dao age.'; return; }
  const orm = r === 1 ? w : w * (1 + r / 30); // Epley formula
  out.textContent = 'Estimated 1RM: ' + orm.toFixed(1) + ' kg';
});

/* Calorie and macro calculator (Mifflin-St Jeor estimate) */
$('#calBtn').addEventListener('click', () => {
  const sex = $('#calSex').value;
  const age = parseFloat($('#calAge').value);
  const h = parseFloat($('#calHeight').value);
  const w = parseFloat($('#calWeight').value);
  const activity = parseFloat($('#calActivity').value);
  const goal = parseFloat($('#calGoal').value);
  const out = $('#calResult');
  if (!age || !h || !w) { out.textContent = 'Age, height ar weight dao age.'; return; }
  if (age < 18) { out.textContent = 'Ei formula ta adult der jonno. 18 er niche hole guardian ba professional er poramorsho nao.'; return; }
  const bmr = 10 * w + 6.25 * h - 5 * age + (sex === 'male' ? 5 : -161);
  const maintenance = bmr * activity;
  const floor = sex === 'male' ? 1500 : 1200;
  const target = Math.max(floor, Math.round(maintenance + goal));
  const protein = Math.round(w * 2);
  const fat = Math.round(target * 0.25 / 9);
  const carbs = Math.max(0, Math.round((target - protein * 4 - fat * 9) / 4));
  out.innerHTML = 'Target: ' + target.toLocaleString() + ' kcal/day' +
    '<small>Maintenance: ' + Math.round(maintenance).toLocaleString() + ' kcal<br>' +
    'Protein: ' + protein + 'g • Carbs: ' + carbs + 'g • Fat: ' + fat + 'g</small>';
});

/* Body fat calculator (US Navy tape method estimate) */
$('#bfSex').addEventListener('change', e => {
  $('#bfHipWrap').hidden = e.target.value !== 'female';
});
$('#bfBtn').addEventListener('click', () => {
  const sex = $('#bfSex').value;
  const h = parseFloat($('#bfHeight').value);
  const neck = parseFloat($('#bfNeck').value);
  const waist = parseFloat($('#bfWaist').value);
  const hip = parseFloat($('#bfHip').value);
  const out = $('#bfResult');
  if (!h || !neck || !waist || (sex === 'female' && !hip)) { out.textContent = 'Sob measurement dao age.'; return; }
  let bf;
  if (sex === 'male') {
    if (waist <= neck) { out.textContent = 'Waist measurement ta abar check koro.'; return; }
    bf = 86.010 * Math.log10(waist - neck) - 70.041 * Math.log10(h) + 30.30;
  } else {
    if (waist + hip <= neck) { out.textContent = 'Measurement gulo abar check koro.'; return; }
    bf = 163.205 * Math.log10(waist + hip - neck) - 97.684 * Math.log10(h) - 104.91;
  }
  bf = Math.max(2, Math.min(60, bf));
  const ranges = sex === 'male'
    ? [[6, 'Essential'], [14, 'Athlete'], [18, 'Fitness'], [25, 'Average'], [999, 'High']]
    : [[14, 'Essential'], [21, 'Athlete'], [25, 'Fitness'], [32, 'Average'], [999, 'High']];
  const label = ranges.find(r => bf < r[0])[1];
  out.innerHTML = 'Body fat: ' + bf.toFixed(1) + '%' +
    '<small>Range: ' + label + '. Tape measurement e 2-3% edik odik hote pare.</small>';
});

/* ---------- FAQ accordion ---------- */
$$('.faq-q').forEach(btn => btn.addEventListener('click', () => {
  const answer = btn.nextElementSibling;
  const open = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', String(!open));
  btn.querySelector('span').textContent = open ? '+' : '−';
  answer.hidden = open;
}));

$('#year').textContent = new Date().getFullYear();


/* ---------- Step 3: animation polish ---------- */
(function () {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Scroll progress bar + header shadow */
  const bar = document.createElement('div');
  bar.id = 'scrollProgress';
  bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  const header = $('.header');
  function onScroll() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, window.scrollY / max) : 0) + ')';
    header.classList.toggle('scrolled', window.scrollY > 24);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Scroll reveal with stagger */
  const targets = $$('.hero > *, .section > .kicker, .section > h2, .section > .lead, .myth-pills, .bubble, .comic-panel, .card, .phone, .faq-item, .footer-grid > *, .mock-phone, .trust-bar, .dm-phone, .equation-card, .equation-result, .paths-panel, .path-card, .topic-card, .quiz-card, .motion-stage');
  targets.forEach(el => {
    el.classList.add('reveal');
    const siblings = el.parentElement ? [...el.parentElement.children].filter(c => c.classList.contains('reveal')) : [];
    const i = Math.max(0, siblings.indexOf(el));
    el.style.setProperty('--d', Math.min(i, 5) * 90 + 'ms');
  });
  if (reduceMotion || !('IntersectionObserver' in window)) {
    targets.forEach(el => el.classList.add('in', 'done'));
  } else {
    const io = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('in');
        io.unobserve(el);
        setTimeout(() => el.classList.add('done'), 900);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => io.observe(el));
  }

  /* Myth bubble pop on change */
  const bubble = $('.bubble');
  $$('.myth-pill').forEach(btn => btn.addEventListener('click', () => {
    if (!bubble || reduceMotion) return;
    bubble.classList.remove('pop');
    void bubble.offsetWidth;
    bubble.classList.add('pop');
  }));

  /* Pop numbers when results or volume change */
  function popOnChange(el) {
    if (!el || reduceMotion || !('MutationObserver' in window)) return;
    new MutationObserver(() => {
      el.classList.remove('pop');
      void el.offsetWidth;
      el.classList.add('pop');
    }).observe(el, { childList: true, characterData: true, subtree: true });
  }
  $$('.result').forEach(popOnChange);
  popOnChange($('#volumeTotal'));

  /* Timer pulse each second while running */
  const timerDisplay = $('#timerDisplay');
  if (timerDisplay && !reduceMotion && 'MutationObserver' in window) {
    new MutationObserver(() => {
      timerDisplay.classList.add('tick');
      setTimeout(() => timerDisplay.classList.remove('tick'), 160);
    }).observe(timerDisplay, { childList: true, characterData: true, subtree: true });
  }
})();


/* ---------- Phase 2: body check-in ---------- */
(function () {
  const KEY = 'rs-body-v1';
  let entries = [];
  try { entries = JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) {}
  if (!Array.isArray(entries)) entries = [];
  const fields = [['weight', '#bodyWeight', 'kg'], ['waist', '#bodyWaist', 'cm'],
    ['chest', '#bodyChest', 'cm'], ['arm', '#bodyArm', 'cm'], ['thigh', '#bodyThigh', 'cm']];
  function fmt(v) { return (Math.round(v * 10) / 10).toString(); }
  function render() {
    const box = $('#bodyHistory');
    if (!entries.length) {
      box.innerHTML = '<p class="note">No check-in yet. Your first one becomes your starting point.</p>';
      return;
    }
    box.innerHTML = entries.slice(-5).reverse().map((en, i, arr) => {
      const prev = entries[entries.length - 1 - i - 1];
      const parts = fields.filter(([k]) => en[k]).map(([k, , unit]) => {
        let s = k + ' ' + fmt(en[k]) + unit;
        if (prev && prev[k]) {
          const d = en[k] - prev[k];
          if (Math.abs(d) >= 0.05) s += ' (' + (d > 0 ? '+' : '') + fmt(d) + ')';
        }
        return s;
      });
      return '<div class="body-entry"><strong>' + en.date + '</strong><span>' + parts.join(' • ') + '</span></div>';
    }).join('');
  }
  $('#bodySave').addEventListener('click', () => {
    const entry = { date: todayKey() };
    let any = false;
    fields.forEach(([k, sel]) => {
      const v = parseFloat($(sel).value);
      if (v > 0) { entry[k] = v; any = true; }
    });
    const out = $('#bodyResult');
    if (!any) { out.textContent = 'At least one measurement dao age.'; return; }
    const todayIdx = entries.findIndex(en => en.date === entry.date);
    if (todayIdx >= 0) entries[todayIdx] = Object.assign({}, entries[todayIdx], entry);
    else entries.push(entry);
    try { localStorage.setItem(KEY, JSON.stringify(entries)); } catch (e) {}
    out.textContent = 'Check-in saved ✓';
    render();
  });
  render();
})();

/* ---------- Phase 2: supplements checklist ---------- */
(function () {
  const KEY = 'rs-supps-v1';
  const defaults = [
    { name: 'Creatine', note: 'Your usual daily amount' },
    { name: 'Whey Protein', note: 'To hit your protein target' },
    { name: 'Vitamin D3', note: 'With food, as on the label' },
    { name: 'Magnesium', note: 'As on the label' },
    { name: 'Fish Oil', note: 'As on the label' },
    { name: 'Multivitamin', note: 'As on the label' }
  ];
  let state = { date: todayKey(), items: defaults, done: {} };
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (saved && Array.isArray(saved.items)) state = saved;
  } catch (e) {}
  if (state.date !== todayKey()) { state.date = todayKey(); state.done = {}; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} }
  function render() {
    const list = $('#suppList');
    list.innerHTML = '';
    state.items.forEach(item => {
      const label = document.createElement('label');
      label.className = 'supp-row' + (state.done[item.name] ? ' done' : '');
      const box = document.createElement('input');
      box.type = 'checkbox';
      box.checked = !!state.done[item.name];
      box.addEventListener('change', () => {
        state.done[item.name] = box.checked;
        save(); render();
      });
      const text = document.createElement('span');
      const strong = document.createElement('strong');
      strong.textContent = item.name;
      const note = document.createElement('span');
      note.textContent = item.note || 'Your usual amount';
      text.appendChild(strong); text.appendChild(note);
      label.appendChild(box); label.appendChild(text);
      list.appendChild(label);
    });
    const doneCount = state.items.filter(i => state.done[i.name]).length;
    $('#suppCount').textContent = doneCount + ' / ' + state.items.length;
  }
  $('#suppAdd').addEventListener('click', () => {
    const input = $('#suppName');
    const name = input.value.trim();
    if (!name) return;
    if (!state.items.some(i => i.name.toLowerCase() === name.toLowerCase())) {
      state.items.push({ name: name, note: 'Your usual amount' });
      save();
    }
    input.value = '';
    render();
  });
  save(); render();
})();

/* ---------- Phase 2: find my program quiz ---------- */
(function () {
  const questions = [
    { kicker: 'Your experience', q: "What's your experience with strength training?", options: [
      ['New to training', "I've never strength trained", { fullbody: 3 }],
      ['Beginner', "I've tried strength training before", { fullbody: 3 }],
      ['Intermediate', "I've trained regularly for 6+ months", { upperlower: 2, ppl: 1 }],
      ['Advanced', "I've trained for several years", { ppl: 3, upperlower: 1 }]] },
    { kicker: 'Where you train', q: 'Where do you want to train most of the time?', options: [
      ['In a fully equipped gym', 'Barbells, cables, machines', { upperlower: 1, ppl: 1 }],
      ['In a basic or small gym', 'Dumbbells and the essentials', { fullbody: 1, upperlower: 1 }],
      ['At home', 'Little or no equipment', { fullbody: 2 }],
      ['Anywhere', 'I want something flexible', { fullbody: 2 }]] },
    { kicker: 'Your schedule', q: 'How many days a week can you realistically train?', options: [
      ['2 days', 'Busy schedule', { fullbody: 3 }],
      ['3 days', 'The classic sweet spot', { fullbody: 2, upperlower: 1 }],
      ['4 days', 'I can commit', { upperlower: 3 }],
      ['5+ days', 'Training is my thing', { ppl: 3 }]] },
    { kicker: 'Your goal', q: "What's your main goal right now?", options: [
      ['Build muscle', 'Size first', { upperlower: 1, ppl: 1 }],
      ['Get stronger', 'Bigger numbers on the big lifts', { upperlower: 2 }],
      ['Lose fat, keep muscle', 'Leaner and stronger', { fullbody: 1, upperlower: 1 }],
      ['Athletic physique', 'Look like a hero', { ppl: 1, upperlower: 1 }]] },
    { kicker: 'Session time', q: 'How long can one session be?', options: [
      ['About 45 minutes', 'In and out', { fullbody: 2 }],
      ['About 60 minutes', 'Standard session', { fullbody: 1, upperlower: 1 }],
      ['About 90 minutes', 'I like to take my time', { upperlower: 1, ppl: 1 }],
      ['No limit', 'Gym is home', { ppl: 2 }]] },
    { kicker: 'Your priority', q: 'What matters most to you?', options: [
      ['Learning proper form', 'Technique before load', { fullbody: 3 }],
      ['Maximizing muscle growth', 'Every set counts', { ppl: 2 }],
      ['Strength numbers', 'Beat last week', { upperlower: 2 }],
      ['A simple routine', 'Something I can stick to', { fullbody: 2 }]] }
  ];
  const results = {
    fullbody: ['Full Body Foundation', '3x a week, every muscle trained often, simple progression. Perfect for building the base and learning the big patterns.'],
    upperlower: ['Upper / Lower Sentinel', '4x a week with the perfect balance of strength and hypertrophy. Enough volume to grow, enough rest to recover.'],
    ppl: ['Push Pull Legs+', '5x a week for lifters who recover well and log every set. Maximum focused volume, muscle group by muscle group.']
  };
  let step = 0, answers = new Array(questions.length).fill(-1), winner = 'fullbody';
  const startBox = $('#quizStart'), mainBox = $('#quizMain'), resultBox = $('#quizResult');
  function render() {
    const item = questions[step];
    $('#quizStep').textContent = 'Question ' + (step + 1) + ' of ' + questions.length;
    const pct = Math.round((step + 1) / questions.length * 100);
    $('#quizPct').textContent = pct + '%';
    $('#quizBar').style.width = pct + '%';
    $('#quizKicker').textContent = item.kicker;
    $('#quizQuestion').textContent = item.q;
    const box = $('#quizOptions');
    box.innerHTML = '';
    item.options.forEach(([title, sub], i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'quiz-option' + (answers[step] === i ? ' selected' : '');
      btn.innerHTML = title + '<small>' + sub + '</small>';
      btn.addEventListener('click', () => { answers[step] = i; render(); });
      box.appendChild(btn);
    });
    $('#quizBack').disabled = step === 0;
    $('#quizNext').disabled = answers[step] < 0;
    $('#quizNext').textContent = step === questions.length - 1 ? 'See my program →' : 'Continue →';
  }
  function finish() {
    const score = { fullbody: 0, upperlower: 0, ppl: 0 };
    questions.forEach((item, i) => {
      const pts = item.options[answers[i]][2];
      Object.keys(pts).forEach(k => { score[k] += pts[k]; });
    });
    winner = Object.keys(score).sort((a, b) => score[b] - score[a])[0];
    $('#quizResultTitle').textContent = results[winner][0];
    let text = results[winner][1];
    if (answers[1] >= 2) text += ' Training at home or anywhere? Swap barbell moves for dumbbell versions and keep the same sets and reps.';
    $('#quizResultText').textContent = text;
    mainBox.hidden = true;
    resultBox.hidden = false;
  }
  $('#quizBegin').addEventListener('click', () => {
    startBox.hidden = true; resultBox.hidden = true; mainBox.hidden = false;
    step = 0; render();
  });
  $('#quizBack').addEventListener('click', () => { if (step > 0) { step--; render(); } });
  $('#quizNext').addEventListener('click', () => {
    if (answers[step] < 0) return;
    if (step < questions.length - 1) { step++; render(); } else finish();
  });
  $('#quizRestart').addEventListener('click', () => {
    answers = new Array(questions.length).fill(-1);
    resultBox.hidden = true; mainBox.hidden = false; step = 0; render();
  });
  $('#quizLoad').addEventListener('click', () => {
    const p = programs[winner];
    if (!p) return;
    $('#hubProgram').textContent = p.label;
    hubState.program = p.label; saveHub();
    loadExercise(p.exercise);
    showTab('tracker');
    $('#hub').scrollIntoView({ behavior: 'smooth' });
  });
})();


/* Rotate exercise scenes inside How It Works */
(() => {
  const stage = document.querySelector('.motion-stage');
  if (!stage) return;
  const scenes = [...stage.querySelectorAll('.motion-scene')];
  const dots = [...stage.querySelectorAll('.motion-dots button')];
  if (scenes.length < 2) return;
  let current = 0;
  let timer = null;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(index) {
    current = (index + scenes.length) % scenes.length;
    scenes.forEach((scene, i) => scene.classList.toggle('active', i === current));
    dots.forEach((dot, i) => dot.classList.toggle('active', i === current));
  }
  function stageVisible() {
    const r = stage.getBoundingClientRect();
    return r.bottom > 0 && r.top < window.innerHeight;
  }
  function schedule() {
    window.clearTimeout(timer);
    if (reduceMotion) return;
    timer = window.setTimeout(() => {
      if (!document.hidden && stageVisible()) show(current + 1);
      schedule();
    }, 4200);
  }
  dots.forEach((dot, i) => dot.addEventListener('click', () => { show(i); schedule(); }));
  schedule();
})();
