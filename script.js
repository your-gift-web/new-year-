const $ = id => document.getElementById(id);
const scenes = [...document.querySelectorAll('.scene')];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
let current = 0;

// Cards
function cards(id, list) {
  list.forEach(([front, back]) => {
    const b = document.createElement('button');
    b.className = 'card';
    b.innerHTML = `<span class="face">${front}</span><span class="face" aria-hidden="true">${back}</span>`;
    b.setAttribute('aria-expanded', 'false');
    b.onclick = () => {
      const on = b.classList.toggle('flip');
      b.setAttribute('aria-expanded', on);
      [...b.children].forEach((f, i) => f.setAttribute('aria-hidden', on ? !i : !!i));
      chime([660]);
    };
    $(id).append(b);
  });
}
cards('memories', [
  ['Random conversations', 'Started with "suno", ended three hours later. Topic kya tha? Nobody knows.'],
  ['Silly jokes', 'Terrible jokes, full laughter. Quality zero, memories hundred.'],
  ['Unexpected smiles', 'One message on a dull day, and suddenly the day is not so dull.'],
  ['Being understood', 'When "I\'m fine" is heard, and the real meaning is understood too.'],
  ['Someone to talk to', 'No perfect words needed. Just someone who listens.'],
  ['Supporting each other', 'Kabhi tum strong, kabhi main. That is how we manage.'],
  ['Small moments', 'They looked ordinary then. Now they are the ones I would not trade.']
]);
cards('wishes', [
  ['✦ Happiness', 'May happiness find you in unexpected places.'],
  ['★ Success', 'May your hard work turn into beautiful achievements. Mehnat rang laaye!'],
  ['❂ Peace', 'May your heart find peace even on difficult days.'],
  ['☾ Dreams', 'May you get closer to everything you dream about.'],
  ['◆ Strength', 'May you become stronger through every challenge.'],
  ['✧ Blessings', 'May Allah fill your life with endless blessings and goodness. Ameen.']
]);

// Sound: original piano-like music generated in the browser, no audio files
let ac, master, timer, step = 0, music = true, muted = false;
function initAudio() {
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) { document.querySelector('.sound').hidden = true; return; }
  if (!ac) { ac = new A(); master = ac.createGain(); master.connect(ac.destination); }
  ac.resume();
}
function note(f, t, len, vol) {
  [1, 2].forEach(h => {
    const o = ac.createOscillator(), g = ac.createGain();
    o.frequency.value = f * h;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol / (h * h), t + .02);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g).connect(master); o.start(t); o.stop(t + len);
  });
}
const chords = [[261.6,329.6,392,493.9],[220,261.6,329.6,392],[174.6,220,261.6,329.6],[196,246.9,293.7,392]];
function play() {
  if (!ac || !music || document.hidden) return;
  const c = chords[Math.floor(step / 8) % 4], t = ac.currentTime + .05;
  note(c[[0,1,2,3,2,1,3,2][step % 8]] * (current > 4 ? 2 : 1), t, 2.2, .07);
  if (step % 8 === 0) note(c[0] / 2, t, 4.5, .08);
  step++;
}
function chime(fs) { if (ac && !muted) fs.forEach((f, i) => note(f, ac.currentTime + i * .13, 1.5, .08)); }
$('musicBtn').onclick = () => { music = !music; $('musicBtn').textContent = 'Music: ' + (music ? 'on' : 'off'); };
$('muteBtn').onclick = () => {
  muted = !muted; if (master) master.gain.value = muted ? 0 : 1;
  $('muteBtn').textContent = muted ? 'Unmute' : 'Mute';
};

// Navigation
const go = i => scenes[Math.max(0, Math.min(7, i))].scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
scenes.forEach((_, i) => {
  const b = document.createElement('button');
  b.setAttribute('aria-label', 'Scene ' + (i + 1));
  b.onclick = () => go(i);
  $('dots').append(b);
});
function setScene(i) {
  current = i;
  [...$('dots').children].forEach((d, n) => n === i ? d.setAttribute('aria-current', 'step') : d.removeAttribute('aria-current'));
  $('prev').disabled = i === 0; $('next').disabled = i === 7;
  if (i === 3) typeLetter();
  if (i === 6 && Date.now() >= target) fireworks(5);
  if (i === 7) fireworks(3);
}
$('prev').onclick = () => go(current - 1);
$('next').onclick = () => go(current + 1);
$('openBtn').onclick = () => {
  document.body.classList.remove('locked');
  document.querySelector('nav').hidden = document.querySelector('.sound').hidden = false;
  initAudio(); clearInterval(timer); timer = setInterval(play, 520);
  go(1);
};

// Letter
const text = `Dear friend,

Friendship is not about talking every second or being available every minute. It's about knowing that someone genuinely cares.

No matter how complicated life becomes, I hope you always have reasons to smile, people who understand you and the courage to keep moving forward.

Never feel that you have to pretend to be happy all the time. Your feelings matter, and you deserve kindness, respect and happiness.

Allah tumharay naseeb achay kare.`;
let typing, typed = 0;
function typeLetter() {
  if (calm) return finishLetter();
  if (typing || typed >= text.length) return;
  typing = setInterval(() => {
    $('letter').textContent = text.slice(0, ++typed);
    if (typed >= text.length) finishLetter();
  }, 35);
}
function finishLetter() {
  clearInterval(typing); typing = 0; typed = text.length;
  $('letter').textContent = text; $('skip').hidden = true;
}
$('skip').onclick = finishLetter;

// Gift
$('gift').onclick = () => {
  $('gift').classList.add('open'); $('secret').hidden = false; $('giftHint').hidden = true;
  chime([523, 659, 784, 1047]); confetti(); fireworks(2);
};

// Canvas
const bg = $('bg'), fx = $('fx'), b = bg.getContext('2d'), f = fx.getContext('2d');
let W, H, bits = [];
function size() {
  const r = Math.min(devicePixelRatio || 1, 1.5);
  W = innerWidth; H = innerHeight;
  [[bg, b], [fx, f]].forEach(([c, x]) => { c.width = W * r; c.height = H * r; x.setTransform(r, 0, 0, r, 0, 0); });
}
addEventListener('resize', size); size();
const dust = Array.from({ length: innerWidth < 700 ? 55 : 110 }, () => ({ x: Math.random(), y: Math.random(), r: Math.random() * 2 + .5, p: Math.random() * 6 }));
// drift per scene: [x, y]
const flow = [[0,-.5],[.25,.3],[.1,-.2],[-.15,.2],[0,-.05],[.3,-.6],[1.6,0],[0,-.9]];
function frame(t) {
  b.clearRect(0, 0, W, H); f.clearRect(0, 0, W, H);
  const [vx, vy] = flow[current];
  dust.forEach(d => {
    if (!calm) {
      d.x = (d.x + (vx + Math.sin(t / 1500 + d.p) * .2) / W + 1) % 1;
      d.y = (d.y + vy * d.r / H + 1) % 1;
    }
    b.globalAlpha = .25 + .6 * Math.abs(Math.sin(t / 900 + d.p));
    b.fillStyle = '#f2d597';
    const y = (d.y * H - scrollY * d.r * .08 % H + H) % H;
    b.beginPath();
    b.ellipse(d.x * W, y, d.r * (current === 6 ? 6 : 1), d.r * (current === 2 ? 1.6 : 1), 0, 0, 7);
    b.fill();
  });
  bits = bits.filter(p => p.life-- > 0);
  bits.forEach(p => {
    p.x += p.vx; p.y += p.vy; p.vy += p.g;
    f.globalAlpha = Math.min(1, p.life / 30); f.fillStyle = p.c;
    f.fillRect(p.x, p.y, p.s, p.s * (p.flat ? Math.abs(Math.sin(p.life / 6)) * 2 : 1));
  });
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
const colors = ['#e8c77e', '#fbf7ef', '#f6a94a', '#9fd4ff'];
const pick = () => colors[Math.random() * colors.length | 0];
function fireworks(n) {
  if (calm) return;
  for (let k = 0; k < n; k++) setTimeout(() => {
    const x = W * (.15 + Math.random() * .7), y = H * (.12 + Math.random() * .35), c = pick();
    for (let i = 0; i < 50; i++) {
      const a = i / 50 * 6.283, s = 1 + Math.random() * 3;
      bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, g: .03, s: 3, c, life: 70 });
    }
  }, k * 450);
}
function confetti() {
  if (calm) return;
  for (let i = 0; i < 130; i++) bits.push({ x: Math.random() * W, y: -Math.random() * H / 2, vx: Math.random() * 2 - 1, vy: 2 + Math.random() * 2, g: .01, s: 6, c: pick(), life: 220, flat: true });
}

// Countdown (visitor's local time)
const target = new Date(2027, 0, 1).getTime();
let wasCounting = Date.now() < target;
function celebrate() { fireworks(8); confetti(); chime([523, 659, 784, 1047, 1319]); }
function tick() {
  const left = Math.max(0, target - Date.now()), s = Math.floor(left / 1000);
  [['d', s / 86400], ['h', s / 3600 % 24], ['m', s / 60 % 60], ['s', s % 60]].forEach(([id, v]) => {
    const n = String(Math.floor(v)).padStart(2, '0'), el = $(id);
    if (el.textContent !== n) { el.textContent = n; el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
  });
  if (!left) {
    $('count').hidden = true; $('arrived').hidden = false; $('countHead').textContent = 'It\'s Here!';
    if (wasCounting) { wasCounting = false; $('party').hidden = false; $('close').focus(); celebrate(); }
  }
}
tick(); setInterval(tick, 500);
$('close').onclick = () => $('party').hidden = true;
$('again').onclick = celebrate;

$('replay').onclick = () => {
  clearInterval(typing); typing = typed = 0; $('letter').textContent = ''; $('skip').hidden = false;
  document.querySelectorAll('.flip').forEach(c => c.click());
  $('gift').classList.remove('open'); $('secret').hidden = true; $('giftHint').hidden = false;
  scenes.slice(1).forEach(s => s.classList.remove('seen'));
  go(0);
};

const watch = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  e.target.classList.add('seen'); setScene(scenes.indexOf(e.target));
}), { rootMargin: '-45% 0px -45% 0px' });
scenes.forEach(s => watch.observe(s));
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
scrollTo(0, 0);
