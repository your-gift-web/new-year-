(() => {
  const $ = (id) => document.getElementById(id);
  const scenes = [...document.querySelectorAll('.scene')];
  const nav = document.querySelector('nav');
  const dots = $('dots');
  let current = 0;
  let opened = false;
  let audioCtx = null;
  let musicTimer = null;
  let musicOn = true;

  const memories = [
    ['Random talks', 'The conversations that started with nothing and somehow became the best part of the day.'],
    ['Silly arguments', 'We may not agree on everything, but the laughs afterwards are priceless.'],
    ['Little moments', 'Sometimes the smallest memories become the ones we keep closest.'],
    ['Always cheering', 'I hope we keep supporting each other through every new chapter.']
  ];
  const wishes = [
    ['Happiness', 'May your days be filled with genuine smiles and little reasons to celebrate.'],
    ['Success', 'May your hard work lead you towards the goals you dream about.'],
    ['Peace', 'May God bless you with peace, strength and clarity in every situation.'],
    ['Good people', 'May you always have kind and honest people around you.']
  ];
  function makeCards(target, data) {
    const root = $(target);
    data.forEach(([front, back]) => {
      const card = document.createElement('button');
      card.className = 'card'; card.type = 'button'; card.setAttribute('aria-label', `Reveal ${front}`);
      const a = document.createElement('span'); a.className = 'face'; a.textContent = front;
      const b = document.createElement('span'); b.className = 'face'; b.textContent = back;
      card.append(a, b);
      card.addEventListener('click', () => card.classList.toggle('flip'));
      root.append(card);
    });
  }
  makeCards('memories', memories);
  makeCards('wishes', wishes);

  const letterText = `I just want you to know that I genuinely value having you in my life.\n\nThank you for the random conversations, the laughter, the silly moments and the support. I hope the coming year brings you reasons to smile, confidence to chase your dreams and strength whenever things feel difficult.\n\nMay God guide you, protect your happiness and bless every step you take. Keep being your wonderful self. Here's to more memories and another beautiful chapter!`;
  let typing = null;
  function showLetter() {
    if (typing) clearInterval(typing);
    $('letter').textContent = letterText;
    $('skip').hidden = true;
  }
  function typeLetter() {
    let i = 0;
    typing = setInterval(() => {
      $('letter').textContent = letterText.slice(0, i++);
      if (i > letterText.length) { clearInterval(typing); typing = null; $('skip').hidden = true; }
    }, 24);
  }
  $('skip').addEventListener('click', showLetter);

  function setScene(index) {
    current = Math.max(0, Math.min(scenes.length - 1, index));
    scenes[current].scrollIntoView({ behavior: 'smooth' });
    [...dots.children].forEach((d, i) => i === current ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
  }
  scenes.forEach((scene, i) => {
    const dot = document.createElement('button'); dot.type = 'button'; dot.setAttribute('aria-label', `Go to section ${i + 1}`);
    dot.addEventListener('click', () => setScene(i)); dots.append(dot);
  });
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('seen');
      const i = scenes.indexOf(entry.target); if (i >= 0) { current = i; [...dots.children].forEach((d, n) => n === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')); }
    }
  }), { threshold: .45 });
  scenes.forEach(s => observer.observe(s));
  $('prev').addEventListener('click', () => setScene(current - 1));
  $('next').addEventListener('click', () => setScene(current + 1));
  $('replay').addEventListener('click', () => setScene(0));

  $('openBtn').addEventListener('click', () => {
    if (!opened) {
      opened = true; document.body.classList.remove('locked'); nav.hidden = false;
      document.querySelector('.sound').hidden = false;
      typeLetter(); startMusic();
    }
    setScene(1);
  });
  $('gift').addEventListener('click', () => {
    $('gift').classList.add('open'); $('giftHint').textContent = 'A little wish, just for you:'; $('secret').hidden = false;
  });
  $('again').addEventListener('click', fireworks);
  $('close').addEventListener('click', () => $('party').hidden = true);

  function updateCountdown() {
    const target = new Date('2027-01-01T00:00:00+05:30').getTime();
    const diff = Math.max(0, target - Date.now());
    const values = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
    ['d','h','m','s'].forEach((id, i) => $(id).textContent = String(values[i]).padStart(2, '0'));
    if (diff === 0) { $('countHead').textContent = 'A New Chapter Begins!'; $('count').hidden = true; $('arrived').hidden = false; $('party').hidden = false; fireworks(); }
  }
  updateCountdown(); setInterval(updateCountdown, 1000);

  // Original, gentle two-note generated background music; no external audio file.
  function startMusic() {
    if (!musicOn || musicTimer) return;
    try {
      audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
      const notes = [261.63, 329.63, 392, 329.63, 293.66, 349.23, 440, 349.23]; let n = 0;
      musicTimer = setInterval(() => {
        if (!musicOn || !audioCtx) return;
        const osc = audioCtx.createOscillator(), gain = audioCtx.createGain();
        osc.type = 'sine'; osc.frequency.value = notes[n++ % notes.length];
        gain.gain.setValueAtTime(.0001, audioCtx.currentTime); gain.gain.exponentialRampToValueAtTime(.025, audioCtx.currentTime + .08); gain.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime + 1.1);
        osc.connect(gain); gain.connect(audioCtx.destination); osc.start(); osc.stop(audioCtx.currentTime + 1.15);
      }, 650);
    } catch (_) { $('musicBtn').textContent = 'Music unavailable'; }
  }
  function stopMusic() { if (musicTimer) clearInterval(musicTimer); musicTimer = null; }
  $('musicBtn').addEventListener('click', () => { musicOn = !musicOn; $('musicBtn').textContent = musicOn ? 'Music: on' : 'Music: off'; musicOn ? startMusic() : stopMusic(); });
  $('muteBtn').addEventListener('click', () => { musicOn = false; stopMusic(); $('musicBtn').textContent = 'Music: off'; });

  const canvas = $('fx'), ctx = canvas.getContext('2d'); let sparks = [];
  function resize() { canvas.width = innerWidth * devicePixelRatio; canvas.height = innerHeight * devicePixelRatio; ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0); }
  resize(); addEventListener('resize', resize);
  function burst(x, y) { for (let i = 0; i < 42; i++) { const a = Math.random() * Math.PI * 2, speed = 1 + Math.random() * 4; sparks.push({ x, y, vx: Math.cos(a) * speed, vy: Math.sin(a) * speed, life: 55 + Math.random() * 25 }); } }
  function fireworks() { burst(innerWidth * (.2 + Math.random() * .6), innerHeight * (.2 + Math.random() * .45)); }
  function animate() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    sparks = sparks.filter(p => p.life-- > 0);
    sparks.forEach(p => { p.x += p.vx; p.y += p.vy; p.vy += .025; p.vx *= .99; ctx.globalAlpha = Math.max(0, p.life / 80); ctx.fillStyle = '#e8c77e'; ctx.beginPath(); ctx.arc(p.x, p.y, 2, 0, Math.PI * 2); ctx.fill(); });
    ctx.globalAlpha = 1; requestAnimationFrame(animate);
  }
  animate();
})();
