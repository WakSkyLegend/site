// Braises qui montent derrière la page, s'écartent du pointeur et jaillissent au clic.
// Aucune donnée n'est lue ni envoyée : c'est seulement du dessin.
const MAX = 140;

export function startEmbers(canvas) {
  const ctx = canvas.getContext('2d');
  const root = document.documentElement;
  const embers = [];
  const pointer = { x: -999, y: -999 };
  let colors = readColors();
  let width = 0, height = 0, ratio = 1, frame = 0, running = false, power = 1;

  function readColors() {
    const css = getComputedStyle(root);
    return ['--f1', '--f2', '--f3'].map((name) => css.getPropertyValue(name).trim());
  }
  function resize() {
    ratio = Math.min(window.devicePixelRatio || 1, 2);
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = width * ratio; canvas.height = height * ratio;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  }
  function spawn(x, y, burst = false) {
    if (embers.length >= MAX + 60) return;
    const angle = burst ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - .5) * .6;
    const speed = burst ? 2 + Math.random() * 4 : (0.4 + Math.random() * 1.1) * (0.7 + power * 0.3);
    embers.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      size: burst ? 1.5 + Math.random() * 2.5 : 0.8 + Math.random() * 2.4,
      life: 0, max: burst ? 50 + Math.random() * 40 : 220 + Math.random() * 260,
      wobble: Math.random() * Math.PI * 2, color: colors[(Math.random() * 3) | 0],
    });
  }
  function target() { return Math.min(MAX, Math.round((width * height) / 14000 * power)); }

  function step() {
    ctx.clearRect(0, 0, width, height);
    const ambient = embers.filter((e) => !e.burst).length;
    if (ambient < target() && Math.random() < 0.6) spawn(Math.random() * width, height + 10);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = embers.length - 1; i >= 0; i -= 1) {
      const e = embers[i];
      e.life += 1; e.wobble += 0.04;
      const dx = e.x - pointer.x, dy = e.y - pointer.y;
      const dist = Math.hypot(dx, dy);
      if (dist < 130 && dist > 0) {
        const push = (130 - dist) / 130 * 0.6;
        e.vx += (dx / dist) * push; e.vy += (dy / dist) * push;
      }
      e.vx = e.vx * 0.96 + Math.sin(e.wobble) * 0.03;
      e.vy = e.vy * 0.985 - 0.012;
      e.x += e.vx; e.y += e.vy;
      const fade = 1 - e.life / e.max;
      if (fade <= 0 || e.y < -20) { embers.splice(i, 1); continue; }
      ctx.globalAlpha = Math.min(1, fade * 1.4) * 0.85;
      ctx.fillStyle = e.color;
      ctx.shadowColor = e.color; ctx.shadowBlur = 12;
      ctx.beginPath(); ctx.arc(e.x, e.y, e.size * (0.6 + fade * 0.4), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1; ctx.shadowBlur = 0;
    frame = requestAnimationFrame(step);
  }
  function play() {
    if (running || root.dataset.motion === 'off' || document.hidden) return;
    running = true; frame = requestAnimationFrame(step);
  }
  function pause() {
    running = false; cancelAnimationFrame(frame); ctx.clearRect(0, 0, width, height);
    embers.length = 0;
  }

  resize();
  window.addEventListener('resize', resize);
  window.addEventListener('pointermove', (ev) => { pointer.x = ev.clientX; pointer.y = ev.clientY; },
    { passive: true });
  document.addEventListener('pointerleave', () => { pointer.x = -999; pointer.y = -999; });
  document.addEventListener('visibilitychange', () => (document.hidden ? pause() : play()));
  play();

  return {
    burst(x, y, count = 26) {
      if (!running) return;
      for (let i = 0; i < count; i += 1) { spawn(x, y, true); embers[embers.length - 1].burst = 1; }
    },
    refresh() { colors = readColors(); },
    setIntensity(k) { power = Math.max(0.2, Math.min(2, k)); },
    setMotion(on) { if (on) play(); else pause(); },
  };
}
