/* ===== MAIN - Game State & Navigation Controller ===== */

// ===== GLOBAL GAME STATE =====
const GameState = {
  selectedChar: Utils.load('selectedChar', 'happy'),
  selectedWorld: null,
  selectedLevel: 1,
  fromPause: false,
};

// ===== MENU BACKGROUND ANIMATION =====
let _menuBgRaf = null;
function initMenuBackground() {
  const canvas = document.getElementById('menu-bg-canvas');
  if (!canvas) return;
  if (_menuBgRaf) { cancelAnimationFrame(_menuBgRaf); _menuBgRaf = null; }
  const ctx = canvas.getContext('2d');
  let frame = 0;
  // Clouds
  const clouds = Array.from({length:6}, (_, i) => ({
    x: Math.random() * 1920, y: 40 + Math.random() * 120,
    s: 0.9 + Math.random() * 0.8, speed: 0.3 + Math.random() * 0.4
  }));
  // Decorative chars walking in the valley
  const chars = [
    {name:'happy',  x:140, y:0, dir:1,  speed:1.1},
    {name:'chidka', x:380, y:0, dir:1,  speed:0.85},
    {name:'laila',  x:620, y:0, dir:-1, speed:1.3},
    {name:'aaku',   x:860, y:0, dir:1,  speed:1.0},
  ];
  // Flowers
  const flowers = Array.from({length:14}, (_, i) => ({
    x: 60 + i * 130, color: ['#ff6b9d','#ffcc44','#ff8844','#88ddff'][i%4]
  }));

  function loop() {
    _menuBgRaf = requestAnimationFrame(loop);
    const W = canvas.offsetWidth || window.innerWidth;
    const H = canvas.offsetHeight || window.innerHeight;
    canvas.width = W; canvas.height = H;
    frame++;

    // Sky
    const sky = ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#3a8ad8'); sky.addColorStop(0.5,'#68b8e8'); sky.addColorStop(1,'#a8dda0');
    ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);

    // Sun
    const sg = ctx.createRadialGradient(W*0.78,H*0.15,4,W*0.78,H*0.15,80);
    sg.addColorStop(0,'rgba(255,240,140,1)');
    sg.addColorStop(0.5,'rgba(255,210,80,0.55)');
    sg.addColorStop(1,'rgba(255,180,50,0)');
    ctx.fillStyle=sg; ctx.beginPath(); ctx.arc(W*0.78,H*0.15,80,0,Math.PI*2); ctx.fill();

    // Distant mountains
    ctx.fillStyle='#5a8a68';
    for(let i=0;i<5;i++){
      const mx=(i*W/4.2+30)%W;
      const mh=H*(0.28+i*0.03);
      ctx.beginPath(); ctx.moveTo(mx,H*0.65); ctx.lineTo(mx+W/8,H*0.65-mh); ctx.lineTo(mx+W/4,H*0.65); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle='#4a7a58';
    for(let i=0;i<4;i++){
      const mx=(i*W/3.5+W/7)%W;
      const mh=H*(0.2+i*0.02);
      ctx.beginPath(); ctx.moveTo(mx,H*0.68); ctx.lineTo(mx+W/6,H*0.68-mh); ctx.lineTo(mx+W/3,H*0.68); ctx.closePath(); ctx.fill();
    }

    // Clouds
    ctx.fillStyle='rgba(255,255,255,0.88)';
    for(const c of clouds){
      c.x -= c.speed;
      if(c.x + 80*c.s < 0) c.x = W + 60;
      const bob = Math.sin(frame*0.015+c.x*0.003)*3;
      ctx.beginPath();
      ctx.arc(c.x,c.y+bob,20*c.s,0,Math.PI*2);
      ctx.arc(c.x+26*c.s,c.y-8*c.s+bob,26*c.s,0,Math.PI*2);
      ctx.arc(c.x+52*c.s,c.y+bob,18*c.s,0,Math.PI*2);
      ctx.arc(c.x+26*c.s,c.y+12*c.s+bob,22*c.s,0,Math.PI*2);
      ctx.fill();
    }

    // Rolling hills
    ctx.fillStyle='#4aaa40';
    for(let i=0;i<5;i++){
      const hx=i*(W/4);
      ctx.beginPath(); ctx.ellipse(hx,H*0.88,W/5.5,H*0.14,0,0,Math.PI); ctx.fill();
    }
    // Grass ground
    const gg=ctx.createLinearGradient(0,H*0.82,0,H);
    gg.addColorStop(0,'#52b848'); gg.addColorStop(0.3,'#3a8a30'); gg.addColorStop(1,'#2a6020');
    ctx.fillStyle=gg; ctx.fillRect(0,H*0.82,W,H*0.18);
    // Grass edge wiggles
    ctx.fillStyle='#5aba44';
    for(let i=0;i<Math.floor(W/10);i++){
      ctx.beginPath(); ctx.moveTo(i*10,H*0.82); ctx.lineTo(i*10+4,H*0.82-8); ctx.lineTo(i*10+8,H*0.82); ctx.fill();
    }

    // Flowers
    for(const f of flowers){
      const fx=(f.x)%(W+50);
      const fy=H*0.85;
      const sway=Math.sin(frame*0.04+f.x*0.05)*2;
      ctx.save(); ctx.translate(fx+sway, fy);
      ctx.fillStyle='#6a9820';
      ctx.fillRect(-1.5,0,3,12);
      ctx.fillStyle=f.color;
      for(let p=0;p<5;p++){
        const pa=p*(Math.PI*2/5);
        ctx.beginPath(); ctx.ellipse(Math.cos(pa)*5,-12+Math.sin(pa)*4,3,5,pa,0,Math.PI*2); ctx.fill();
      }
      ctx.fillStyle='#fff176';
      ctx.beginPath(); ctx.arc(0,-12,3.5,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }

    // Trees
    for(let i=0;i<5;i++){
      const tx=80+i*(W/4.5);
      const ty=H*0.82;
      const sway=Math.sin(frame*0.025+i)*1.8;
      ctx.save(); ctx.translate(tx,ty);
      ctx.fillStyle='#7a4a20';
      ctx.beginPath(); ctx.moveTo(-6,0); ctx.lineTo(6,0); ctx.lineTo(4,-36); ctx.lineTo(-4,-36); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.rotate(sway*0.015);
      ['#2d7a28','#3a9a34','#4ab840'].forEach((c,j)=>{
        ctx.fillStyle=c;
        ctx.beginPath(); ctx.ellipse(0,-48-j*16,(28-j*4),(24-j*3),0,0,Math.PI*2); ctx.fill();
      });
      ctx.restore();
      ctx.restore();
    }

    // Characters
    for(const c of chars){
      c.x += c.dir * c.speed;
      const gy = H*0.82 - 52;
      const bx = c.x % (W + 120) - 60;
      if(c.x > W+80) c.x = -80; if(c.x < -80) c.x = W+80;
      const st = (Math.abs(Math.sin(frame*0.03))>0.1) ? 'walk' : 'idle';
      // Shadow
      ctx.save(); ctx.globalAlpha=0.25;
      ctx.fillStyle='#1a4a10';
      ctx.beginPath(); ctx.ellipse(bx+22,H*0.82-2,16,5,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
      Sprites.drawCharacter(ctx, c.name, bx, gy, 44, 58, st, frame, c.dir>0, 1.0);
    }
  }
  loop();
}

// ===== HOW TO PLAY DEMO =====
let htpDemoPlayer = null;
let htpDemoFrame = 0;
function initHTPDemo() {
  const canvas = document.getElementById('htp-demo-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  const W = 600, H = 180;
  const platforms2 = [
    {x:0,y:145,w:600,h:35}, {x:200,y:100,w:80,h:14},
    {x:380,y:80,w:70,h:14}, {x:480,y:60,w:80,h:14}
  ];
  htpDemoPlayer = {x:40, y:100, vx:0, vy:0, onGround:false, facingRight:true, state:'idle', frame:0};
  const demoEnemy = {x:320, y:109, w:24, h:24, dir:1, frame:0};
  const demoGem = {x:220, y:75, frame:0};
  const demoCheckpoint = {x:420, y:40, activated:false, frame:0};

  function demoLoop() {
    requestAnimationFrame(demoLoop);
    htpDemoFrame++;
    // Background
    const grad = ctx.createLinearGradient(0,0,0,H);
    grad.addColorStop(0,'#1a2a4a'); grad.addColorStop(1,'#0d1a2a');
    ctx.fillStyle = grad; ctx.fillRect(0,0,W,H);

    // Auto-move demo player
    const p = htpDemoPlayer;
    const cycle = htpDemoFrame % 320;
    if (cycle < 80) { p.vx = 120; p.facingRight = true; }
    else if (cycle === 80) { p.vy = -280; }
    else if (cycle < 160) { p.vx = 80; }
    else if (cycle === 160) { p.vx = -80; p.facingRight = false; }
    else if (cycle < 220) {}
    else if (cycle < 280) { p.vx = 100; p.facingRight = true; }
    else { p.vx = 0; }

    p.vy += 600 * (1/60);
    p.x += p.vx * (1/60); p.y += p.vy * (1/60);
    p.onGround = false;
    for (const pl of platforms2) {
      if (Utils.rectsOverlap(p.x, p.y, 24, 36, pl.x, pl.y, pl.w, pl.h)) {
        if (p.vy > 0 && p.y + 36 - p.vy*(1/60) <= pl.y + 6) {
          p.y = pl.y - 36; p.vy = 0; p.onGround = true;
        }
      }
    }
    p.x = Math.max(0, Math.min(W-24, p.x));
    p.frame = htpDemoFrame;
    p.state = !p.onGround ? (p.vy < 0 ? 'jump' : 'fall') : Math.abs(p.vx) > 5 ? 'walk' : 'idle';

    // Draw platforms
    for (const pl of platforms2) {
      ctx.fillStyle = '#3d6b32'; ctx.fillRect(pl.x, pl.y, pl.w, pl.h);
      ctx.fillStyle = '#5A8A3C'; ctx.fillRect(pl.x, pl.y, pl.w, 4);
    }
    // Demo enemy
    demoEnemy.x += demoEnemy.dir * 50 * (1/60);
    demoEnemy.frame += 1;
    if (demoEnemy.x > 380 || demoEnemy.x < 280) demoEnemy.dir *= -1;
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(demoEnemy.x, demoEnemy.y, 24, 24);
    ctx.fillStyle = '#fff';
    ctx.beginPath(); ctx.arc(demoEnemy.x+8, demoEnemy.y+9, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(demoEnemy.x+16, demoEnemy.y+9, 3, 0, Math.PI*2); ctx.fill();
    // Gem
    const gemBob = Math.sin(htpDemoFrame*0.08)*3;
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(demoGem.x+7, demoGem.y+gemBob); ctx.lineTo(demoGem.x+14, demoGem.y+7+gemBob);
    ctx.lineTo(demoGem.x+7, demoGem.y+14+gemBob); ctx.lineTo(demoGem.x, demoGem.y+7+gemBob);
    ctx.closePath(); ctx.fill();
    // Checkpoint
    ctx.fillStyle = '#aaa'; ctx.fillRect(demoCheckpoint.x+6, demoCheckpoint.y, 3, 25);
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(demoCheckpoint.x+9, demoCheckpoint.y+2);
    ctx.lineTo(demoCheckpoint.x+18, demoCheckpoint.y+7);
    ctx.lineTo(demoCheckpoint.x+9, demoCheckpoint.y+12);
    ctx.closePath(); ctx.fill();
    // Player
    Sprites.drawCharacter(ctx, GameState.selectedChar || 'happy', p.x, p.y, 24, 36, p.state, Math.floor(p.frame), p.facingRight);
    // Controls hint overlay
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.font = '10px Arial'; ctx.textAlign = 'left';
    ctx.fillText('← move →', 5, H-5);
    ctx.fillText('↑/Space = Jump', W/2-40, H-5);
  }
  demoLoop();
}

// ===== NAVIGATION SETUP =====
function setupNavigation() {
  // ---- MAIN MENU ----
  document.getElementById('btn-play').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-char-select');
    initCharSelect();
  });
  document.getElementById('btn-how-to-play').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-how-to-play');
    initHTPDemo();
  });
  document.getElementById('btn-settings').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showSettings();
  });
  document.getElementById('btn-credits').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showCredits();
  });

  // ---- HOW TO PLAY ----
  document.getElementById('htp-back').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-main-menu');
  });
  document.getElementById('htp-skip').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-char-select');
    initCharSelect();
  });
  document.querySelectorAll('.htp-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      AudioManager.sfx.button();
      document.querySelectorAll('.htp-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.htp-panel').forEach(p => p.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('tab-' + tab.dataset.tab).classList.add('active');
    });
  });

  // ---- CHARACTER SELECT ----
  document.getElementById('char-back').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-main-menu');
  });
  document.getElementById('char-confirm').addEventListener('click', () => {
    AudioManager.sfx.select();
    Utils.save('selectedChar', GameState.selectedChar);
    UI.showScreen('screen-map-select');
    UI.buildMapSelect();
  });

  // ---- MAP SELECT ----
  document.getElementById('map-back').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-char-select');
  });
  document.getElementById('map-confirm').addEventListener('click', () => {
    AudioManager.sfx.select();
    UI.showScreen('screen-level-select');
    UI.buildLevelSelect(GameState.selectedWorld);
    GameState.selectedLevel = null;
    document.getElementById('level-confirm').disabled = true;
  });

  // ---- LEVEL SELECT ----
  document.getElementById('level-back').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.showScreen('screen-map-select');
  });
  document.getElementById('level-confirm').addEventListener('click', () => {
    if (!GameState.selectedLevel) return;
    AudioManager.sfx.select();
    AudioManager.stopMusic();
    UI.showScreen('screen-game');
    Engine.startLevel(GameState.selectedChar, GameState.selectedWorld, GameState.selectedLevel);
  });

  // ---- PAUSE ----
  document.getElementById('pause-resume').addEventListener('click', () => {
    AudioManager.sfx.button(); Engine.resume();
  });
  document.getElementById('pause-restart').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.hidePause(); UI.hideGameOver(); UI.hideLevelComplete();
    Engine.restartLevel();
  });
  document.getElementById('pause-howto').addEventListener('click', () => {
    AudioManager.sfx.button(); Engine.resume();
    UI.showScreen('screen-how-to-play'); initHTPDemo();
  });
  document.getElementById('pause-settings').addEventListener('click', () => {
    AudioManager.sfx.button(); UI.showSettings();
  });
  document.getElementById('pause-map').addEventListener('click', () => {
    AudioManager.sfx.button();
    Engine.stop(); AudioManager.stopMusic();
    UI.hidePause();
    UI.showScreen('screen-map-select');
    UI.buildMapSelect();
    AudioManager.playMusicTheme('menu');
  });
  document.getElementById('pause-main').addEventListener('click', () => {
    AudioManager.sfx.button();
    Engine.stop(); AudioManager.stopMusic();
    UI.hidePause();
    UI.showScreen('screen-main-menu');
    AudioManager.playMusicTheme('menu');
  });

  // ---- LEVEL COMPLETE ----
  document.getElementById('complete-replay').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.hideLevelComplete(); Engine.restartLevel();
  });
  document.getElementById('complete-next').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.hideLevelComplete(); Engine.nextLevel();
  });
  document.getElementById('complete-map').addEventListener('click', () => {
    AudioManager.sfx.button();
    Engine.stop(); UI.hideLevelComplete();
    UI.showScreen('screen-map-select');
    UI.buildMapSelect();
    AudioManager.playMusicTheme('menu');
  });
  document.getElementById('complete-menu').addEventListener('click', () => {
    AudioManager.sfx.button();
    Engine.stop(); UI.hideLevelComplete();
    UI.showScreen('screen-main-menu');
    AudioManager.playMusicTheme('menu');
  });

  // ---- GAME OVER ----
  document.getElementById('gameover-retry').addEventListener('click', () => {
    AudioManager.sfx.button();
    UI.hideGameOver(); Engine.restartLevel();
  });
  document.getElementById('gameover-map').addEventListener('click', () => {
    AudioManager.sfx.button();
    Engine.stop(); UI.hideGameOver();
    UI.showScreen('screen-map-select');
    UI.buildMapSelect();
    AudioManager.playMusicTheme('menu');
  });
  document.getElementById('gameover-menu').addEventListener('click', () => {
    AudioManager.sfx.button();
    Engine.stop(); UI.hideGameOver();
    UI.showScreen('screen-main-menu');
    AudioManager.playMusicTheme('menu');
  });

  // ---- SETTINGS ----
  const musicSlider = document.getElementById('music-vol');
  const sfxSlider   = document.getElementById('sfx-vol');
  musicSlider.addEventListener('input', () => {
    document.getElementById('music-vol-display').textContent = musicSlider.value + '%';
    AudioManager.setMusicVol(parseInt(musicSlider.value));
    Utils.save('musicVol', musicSlider.value);
  });
  sfxSlider.addEventListener('input', () => {
    document.getElementById('sfx-vol-display').textContent = sfxSlider.value + '%';
    AudioManager.setSFXVol(parseInt(sfxSlider.value));
    Utils.save('sfxVol', sfxSlider.value);
  });
  document.getElementById('fullscreen-btn').addEventListener('click', () => {
    const btn = document.getElementById('fullscreen-btn');
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.();
      btn.textContent = 'ON'; btn.classList.add('on');
    } else {
      document.exitFullscreen?.();
      btn.textContent = 'OFF'; btn.classList.remove('on');
    }
  });
  document.getElementById('reset-progress').addEventListener('click', () => {
    if (confirm('Reset all progress? This cannot be undone.')) {
      localStorage.removeItem('chidka_progress');
      localStorage.removeItem('chidka_unlocked');
      alert('Progress reset!');
    }
  });
  document.getElementById('settings-close').addEventListener('click', () => {
    AudioManager.sfx.button(); UI.hideSettings();
  });

  // ---- CREDITS ----
  document.getElementById('credits-close').addEventListener('click', () => {
    AudioManager.sfx.button(); UI.hideCredits();
  });
}

// ===== CHARACTER SELECT INIT =====
function initCharSelect() {
  // Start preview animations
  document.querySelectorAll('.char-preview-canvas').forEach(cvs => {
    Sprites.drawPreview(cvs, cvs.dataset.char);
  });
  // Card selection
  const savedChar = Utils.load('selectedChar', 'happy');
  document.querySelectorAll('.char-card').forEach(card => {
    card.classList.remove('selected');
    if (card.dataset.char === savedChar) {
      card.classList.add('selected');
      GameState.selectedChar = savedChar;
      document.getElementById('char-confirm').disabled = false;
    }
    card.addEventListener('click', () => {
      document.querySelectorAll('.char-card').forEach(c => c.classList.remove('selected'));
      card.classList.add('selected');
      GameState.selectedChar = card.dataset.char;
      document.getElementById('char-confirm').disabled = false;
      AudioManager.sfx.button();
    });
  });
}

// ===== LOAD SETTINGS =====
function loadSettings() {
  const mv = Utils.load('musicVol', 70);
  const sv = Utils.load('sfxVol', 80);
  document.getElementById('music-vol').value = mv;
  document.getElementById('sfx-vol').value = sv;
  document.getElementById('music-vol-display').textContent = mv + '%';
  document.getElementById('sfx-vol-display').textContent = sv + '%';
  AudioManager.setMusicVol(mv);
  AudioManager.setSFXVol(sv);
}

// ===== BOOT =====
window.addEventListener('load', () => {
  AudioManager.init();
  Input.init();
  Engine.init();
  loadSettings();
  setupNavigation();
  initMenuBackground();
  // Start menu music on first user interaction
  const startAudio = () => {
    AudioManager.resume();
    AudioManager.playMusicTheme('menu');
    window.removeEventListener('click', startAudio);
    window.removeEventListener('keydown', startAudio);
    window.removeEventListener('touchstart', startAudio);
  };
  window.addEventListener('click', startAudio);
  window.addEventListener('keydown', startAudio);
  window.addEventListener('touchstart', startAudio);
  // Show main menu
  UI.showScreen('screen-main-menu');
});
