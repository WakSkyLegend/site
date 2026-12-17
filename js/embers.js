// Braises qui montent derrière la page, s'écartent du pointeur et jaillissent au clic.
// Aucune donnée n'est lue ni envoyée : c'est seulement du dessin.
const MAX = 90;
const FRAME_MS = 1000 / 30; // 30 images par seconde suffisent pour des braises
const SPRITE = 32;

// Une braise lumineuse dessinée une seule fois par couleur, puis recopiée : bien plus léger
// qu'un flou recalculé pour chaque braise à chaque image.
function glowSprite(color) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = SPRITE;
  const g = sprite.getContext('2d');
  const half = SPRITE / 2;
  const grad = g.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, color); grad.addColorStop(0.22, color);
  grad.addColorStop(0.45, color.startsWith('#') && color.length === 7 ? `${color}55` : color);
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = grad; g.fillRect(0, 0, SPRITE, SPRITE);
  return sprite;
}

export function startEmbers(canvas) {
  const ctx = canvas.getContext('2d');
  const root = document.documentElement;
  const embers = [];
  const pointer = { x: -999, y: -999 };
  let colors = readColors();
  let sprites = colors.map(glowSprite);
  let width = 0, height = 0, frame = 0, running = false, power = 1, last = 0;

  function readColors() {
    const css = getComputedStyle(root);
    return ['--f1', '--f2', '--f3'].map((name) => css.getPropertyValue(name).trim());
  }
  function resize() {
    // Taille réelle de l'écran, sans doubler les pixels : les braises sont floues de toute façon.
    width = canvas.clientWidth; height = canvas.clientHeight;
    canvas.width = width; canvas.height = height;
  }
  function spawn(x, y, burst = false) {
    if (embers.length >= MAX + 60) return;
    const angle = burst ? Math.random() * Math.PI * 2 : -Math.PI / 2 + (Math.random() - .5) * .6;
    const speed = burst ? 2 + Math.random() * 4 : (0.4 + Math.random() * 1.1) * (0.7 + power * 0.3);
    embers.push({
      x, y, vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      size: burst ? 1.5 + Math.random() * 2.5 : 0.8 + Math.random() * 2.4,
      life: 0, max: burst ? 50 + Math.random() * 40 : 220 + Math.random() * 260,
      wobble: Math.random() * Math.PI * 2, tint: (Math.random() * 3) | 0,
    });
  }
  function target() { return Math.min(MAX, Math.round((width * height) / 14000 * power)); }

  function step(now) {
    frame = requestAnimationFrame(step);
    if (now - last < FRAME_MS) return;
    last = now;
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
      const d = e.size * (0.6 + fade * 0.4) * 9;
      ctx.drawImage(sprites[e.tint], e.x - d / 2, e.y - d / 2, d, d);
    }
    ctx.globalAlpha = 1;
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
    refresh() { colors = readColors(); sprites = colors.map(glowSprite); },
    setIntensity(k) { power = Math.max(0.2, Math.min(2, k)); },
    setMotion(on) { if (on) play(); else pause(); },
  };
}
