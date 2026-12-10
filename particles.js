/* ===== PARTICLE SYSTEM ===== */
const Particles = (() => {
  const pool = [];
  const MAX = 300;

  function spawn(x, y, opts = {}) {
    const p = {
      x, y,
      vx: opts.vx !== undefined ? opts.vx : Utils.randFloat(-3, 3),
      vy: opts.vy !== undefined ? opts.vy : Utils.randFloat(-5, -1),
      life: opts.life || 60,
      maxLife: opts.life || 60,
      color: opts.color || '#FFD700',
      size: opts.size || Utils.randFloat(3, 8),
      gravity: opts.gravity !== undefined ? opts.gravity : 0.2,
      fade: opts.fade !== undefined ? opts.fade : true,
      type: opts.type || 'circle',
      text: opts.text || null,
    };
    if (pool.length < MAX) pool.push(p);
  }

  function spawnBurst(x, y, count, opts = {}) {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 / count) * i;
      const speed = Utils.randFloat(opts.minSpeed || 1, opts.maxSpeed || 5);
      spawn(x, y, {
        ...opts,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
      });
    }
  }

  function spawnCollect(x, y) {
    spawnBurst(x, y, 8, { color: '#FFD700', size: 4, life: 40, minSpeed: 2, maxSpeed: 5 });
    spawnBurst(x, y, 4, { color: '#FFF', size: 3, life: 30, minSpeed: 3, maxSpeed: 6 });
  }

  function spawnStomp(x, y) {
    spawnBurst(x, y, 10, { color: '#FF6B35', size: 5, life: 35, minSpeed: 2, maxSpeed: 6, gravity: 0.3 });
  }

  function spawnDust(x, y) {
    for (let i = 0; i < 4; i++) {
      spawn(x + Utils.randFloat(-8, 8), y, {
        vx: Utils.randFloat(-1.5, 1.5), vy: Utils.randFloat(-2, 0),
        life: 25, color: '#c4a882', size: Utils.randFloat(2, 5), gravity: 0.05
      });
    }
  }

  function spawnCheckpoint(x, y) {
    spawnBurst(x, y, 12, { color: '#4CFF6E', size: 4, life: 50, minSpeed: 2, maxSpeed: 7 });
    spawnBurst(x, y, 6, { color: '#FFF', size: 3, life: 40, minSpeed: 3, maxSpeed: 5 });
  }

  function spawnHit(x, y) {
    spawnBurst(x, y, 8, { color: '#FF4444', size: 5, life: 30, minSpeed: 2, maxSpeed: 6 });
  }

  function spawnLevelComplete(x, y) {
    const colors = ['#FFD700','#FF6B35','#4CFF6E','#48C6EF','#FF69B4'];
    for (let i = 0; i < 30; i++) {
      spawn(x + Utils.randFloat(-50,50), y + Utils.randFloat(-30,10), {
        vx: Utils.randFloat(-5,5), vy: Utils.randFloat(-8,-2),
        life: 80, color: Utils.randChoice(colors), size: Utils.randFloat(4,10), gravity: 0.15
      });
    }
  }

  function spawnFloatText(x, y, text, color = '#FFD700') {
    spawn(x, y, { vx: 0, vy: -1, life: 60, color, type: 'text', text, gravity: 0, size: 14 });
  }

  function update() {
    for (let i = pool.length - 1; i >= 0; i--) {
      const p = pool[i];
      p.x += p.vx; p.y += p.vy;
      p.vy += p.gravity;
      p.vx *= 0.98;
      p.life--;
      if (p.life <= 0) pool.splice(i, 1);
    }
  }

  function draw(ctx, camX, camY) {
    for (const p of pool) {
      const alpha = p.fade ? p.life / p.maxLife : 1;
      ctx.globalAlpha = alpha;
      ctx.fillStyle = p.color;
      if (p.type === 'text') {
        ctx.font = `bold ${p.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x - camX, p.y - camY);
      } else {
        const sx = p.x - camX, sy = p.y - camY;
        ctx.beginPath();
        ctx.arc(sx, sy, p.size / 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'left';
  }

  function clear() { pool.length = 0; }

  return { spawn, spawnBurst, spawnCollect, spawnStomp, spawnDust, spawnCheckpoint, spawnHit, spawnLevelComplete, spawnFloatText, update, draw, clear };
})();
