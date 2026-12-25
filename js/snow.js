// ===== Снег для меню и паузы =====
function createSnowfall(canvas, options) {
  const opts = Object.assign({
    density: 0.00018,   // снежинок на пиксель площади
    maxFlakes: 160,
    minFlakes: 24,
    speed: 1,
    drift: 18
  }, options || {});

  const ctx = canvas.getContext('2d');
  const state = {
    canvas,
    ctx,
    w: 0,
    h: 0,
    dpr: 1,
    flakes: [],
    raf: 0,
    last: 0,
    running: false
  };

  function rand(a, b) { return a + Math.random() * (b - a); }

  function makeFlake(anywhere) {
    const depth = Math.random();
    return {
      x: rand(0, state.w || 1),
      y: anywhere ? rand(-state.h * 0.2, state.h) : rand(-30, -6),
      r: 0.7 + depth * 2.2,
      speed: (16 + depth * 46) * opts.speed,
      drift: rand(-opts.drift, opts.drift) * (0.4 + depth),
      phase: rand(0, Math.PI * 2),
      depth,
      alpha: 0.35 + depth * 0.55
    };
  }

  function resize() {
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width));
    const h = Math.max(1, Math.round(rect.height));
    state.dpr = Math.min(window.devicePixelRatio || 1, 2);
    state.w = w;
    state.h = h;
    canvas.width = Math.round(w * state.dpr);
    canvas.height = Math.round(h * state.dpr);
    ctx.setTransform(state.dpr, 0, 0, state.dpr, 0, 0);

    const target = Math.max(
      opts.minFlakes,
      Math.min(opts.maxFlakes, Math.round(w * h * opts.density))
    );
    while (state.flakes.length < target) state.flakes.push(makeFlake(true));
    if (state.flakes.length > target) state.flakes.length = target;
  }

  function frame(time) {
    if (!state.running) return;
    const dt = state.last ? Math.min((time - state.last) / 1000, 0.05) : 0.016;
    state.last = time;

    ctx.clearRect(0, 0, state.w, state.h);
    ctx.fillStyle = '#ffffff';
    for (const f of state.flakes) {
      f.phase += dt * 1.4;
      f.y += f.speed * dt;
      f.x += (f.drift + Math.sin(f.phase) * 10) * dt;
      if (f.y - f.r > state.h) {
        f.y = rand(-30, -6);
        f.x = rand(0, state.w);
      }
      if (f.x < -10) f.x = state.w + 5;
      if (f.x > state.w + 10) f.x = -5;

      ctx.globalAlpha = f.alpha;
      ctx.beginPath();
      ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    state.raf = requestAnimationFrame(frame);
  }

  function start() {
    if (state.running) return;
    resize();
    if (state.w <= 2 || state.h <= 2) return;
    state.running = true;
    state.last = 0;
    state.raf = requestAnimationFrame(frame);
  }

  function stop() {
    state.running = false;
    if (state.raf) cancelAnimationFrame(state.raf);
    state.raf = 0;
    ctx.clearRect(0, 0, state.w, state.h);
  }

  window.addEventListener('resize', () => {
    if (!state.running) return;
    resize();
  });

  return { start, stop, resize, state };
}

// Экземпляры создаются в game.js, когда элементы уже в DOM.
