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
  junk: ['Junk Volume', 'Sets done far from failure with sloppy form mostly add fatigue. Fewer hard, clean sets close to failure beat endless easy sets. Quality reps count.']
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
}
function addSetRow(weight = '', reps = '') {
  const row = document.createElement('div');
  row.className = 'set-row';
  row.innerHTML =
    '<span class="set-no">' + (setsBody.children.length + 1) + '</span>' +
    '<input class="set-weight" type="number" inputmode="decimal" min="0" step="0.5" value="' + weight + '" aria-label="Weight in kg">' +
    '<input class="set-reps" type="number" inputmode="numeric" min="0" step="1" value="' + reps + '" aria-label="Reps">' +
    '<input class="set-done" type="checkbox" aria-label="Mark set done">';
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
  ex.sets.forEach(([w, r]) => addSetRow(w, r));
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
  loadExercise(p.exercise);
  showTab('tracker');
  $('#hub').scrollIntoView({ behavior: 'smooth' });
}));
loadExercise('bench');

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

/* ---------- FAQ accordion ---------- */
$$('.faq-q').forEach(btn => btn.addEventListener('click', () => {
  const answer = btn.nextElementSibling;
  const open = btn.getAttribute('aria-expanded') === 'true';
  btn.setAttribute('aria-expanded', String(!open));
  btn.querySelector('span').textContent = open ? '+' : '−';
  answer.hidden = open;
}));

$('#year').textContent = new Date().getFullYear();
