/* ===== UI MANAGER ===== */
const UI = (() => {
  // ===== SCREEN MANAGEMENT =====
  function showScreen(id) {
    document.querySelectorAll('.screen:not(.overlay-screen)').forEach(s => {
      s.classList.remove('active');
      s.style.display = '';
    });
    const el = document.getElementById(id);
    if (el) {
      el.style.display = 'flex';
      el.classList.add('active');
    }
  }

  function showOverlay(id) {
    const el = document.getElementById(id);
    if (el) { el.style.display = 'flex'; }
  }

  function hideOverlay(id) {
    const el = document.getElementById(id);
    if (el) el.style.display = 'none';
  }

  // ===== PAUSE =====
  function showPause() { showOverlay('screen-pause'); }
  function hidePause() { hideOverlay('screen-pause'); }

  // ===== LEVEL COMPLETE =====
  function showLevelComplete(score, gems, elapsed, hasNext) {
    document.getElementById('complete-score').textContent = score;
    document.getElementById('complete-gems').textContent = gems;
    document.getElementById('complete-time').textContent = Utils.formatTime(elapsed);
    // Stars based on score
    const stars = score > 800 ? '★★★' : score > 400 ? '★★☆' : '★☆☆';
    document.getElementById('complete-stars').textContent = stars;
    document.getElementById('complete-next').style.display = hasNext ? 'block' : 'none';
    showOverlay('screen-level-complete');
  }
  function hideLevelComplete() { hideOverlay('screen-level-complete'); }

  // ===== GAME OVER =====
  function showGameOver(score) {
    document.getElementById('gameover-score').textContent = score;
    showOverlay('screen-game-over');
  }
  function hideGameOver() { hideOverlay('screen-game-over'); }

  // ===== SETTINGS OVERLAY =====
  function showSettings() { showOverlay('screen-settings'); }
  function hideSettings() { hideOverlay('screen-settings'); }

  // ===== CREDITS =====
  function showCredits() { showOverlay('screen-credits'); }
  function hideCredits() { hideOverlay('screen-credits'); }

  // ===== MAP SELECT =====
  function buildMapSelect() {
    const grid = document.getElementById('map-grid');
    grid.innerHTML = '';
    WorldData.worlds.forEach((world, i) => {
      const card = document.createElement('div');
      card.className = 'map-card'; card.dataset.world = world.id;
      // Thumbnail canvas
      const cvs = document.createElement('canvas');
      cvs.className = 'map-thumbnail'; cvs.width = 160; cvs.height = 110;
      _drawMapThumbnail(cvs, world);
      const info = document.createElement('div'); info.className = 'map-info';
      info.innerHTML = `<div class="map-num">WORLD ${world.num}</div><div class="map-name">${world.name}</div><div class="map-desc">${world.desc}</div>`;
      card.appendChild(cvs); card.appendChild(info);
      card.addEventListener('click', () => {
        document.querySelectorAll('.map-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');
        document.getElementById('map-confirm').disabled = false;
        AudioManager.sfx.button();
        GameState.selectedWorld = world;
      });
      grid.appendChild(card);
    });
  }

  function _drawMapThumbnail(canvas, world) {
    const ctx = canvas.getContext('2d');
    const W = canvas.width, H = canvas.height;
    const id = world.id;

    // Sky gradient per world
    const skyColors = {
      world1:['#4ba3d8','#7dc8e8','#a8dda0'],
      world2:['#080820','#0d1040','#1a0830'],
      world3:['#60b8f8','#a8dcff','#d8f4ff'],
      world4:['#e88030','#f0a850','#f5d070'],
      world5:['#0a0008','#200010','#3a0808'],
    };
    const cols = skyColors[id] || skyColors.world1;
    const g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,cols[0]); g.addColorStop(0.6,cols[1]); g.addColorStop(1,cols[2]);
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);

    // World-specific scene
    if(id==='world1'){
      ctx.fillStyle='#4aaa40'; ctx.beginPath(); ctx.ellipse(W*0.3,H*0.85,W*0.4,H*0.2,0,0,Math.PI); ctx.fill();
      ctx.fillStyle='#52b848'; ctx.fillRect(0,H*0.78,W,H*0.22);
      ctx.fillStyle='#3a8a30';
      ctx.beginPath(); ctx.moveTo(W*0.15,H*0.78); ctx.lineTo(W*0.22,H*0.55); ctx.lineTo(W*0.3,H*0.78); ctx.fill();
      ctx.beginPath(); ctx.moveTo(W*0.6,H*0.78); ctx.lineTo(W*0.68,H*0.5); ctx.lineTo(W*0.76,H*0.78); ctx.fill();
      ctx.fillStyle='rgba(255,240,100,0.8)'; ctx.beginPath(); ctx.arc(W*0.82,H*0.12,14,0,Math.PI*2); ctx.fill();
    } else if(id==='world2'){
      ctx.fillStyle='rgba(80,50,180,0.5)';
      for(let i=0;i<4;i++){ ctx.beginPath(); ctx.moveTo(W*(0.15+i*0.25),H*0.7); ctx.lineTo(W*(0.2+i*0.25),H*0.4); ctx.lineTo(W*(0.25+i*0.25),H*0.7); ctx.closePath(); ctx.fill(); }
      ctx.fillStyle='rgba(100,80,220,0.7)';
      for(let i=0;i<5;i++){ ctx.beginPath(); ctx.moveTo(W*(0.08+i*0.22),H*0.85); ctx.lineTo(W*(0.13+i*0.22),H*0.55); ctx.lineTo(W*(0.18+i*0.22),H*0.85); ctx.closePath(); ctx.fill(); }
      const pool=ctx.createLinearGradient(0,H*0.85,0,H);
      pool.addColorStop(0,'rgba(30,15,80,0.7)'); pool.addColorStop(1,'rgba(10,5,40,0.95)');
      ctx.fillStyle=pool; ctx.fillRect(0,H*0.85,W,H*0.15);
    } else if(id==='world3'){
      ctx.fillStyle='rgba(255,255,255,0.88)';
      [[W*0.15,H*0.25,1.2],[W*0.55,H*0.15,1],[W*0.85,H*0.3,0.9]].forEach(([x,y,s])=>{
        ctx.beginPath(); ctx.arc(x,y,18*s,0,Math.PI*2); ctx.arc(x+22*s,y-8*s,22*s,0,Math.PI*2); ctx.arc(x+44*s,y,16*s,0,Math.PI*2); ctx.fill();
      });
      ctx.fillStyle='#5aba8a';
      for(let i=0;i<3;i++){ ctx.beginPath(); ctx.ellipse(W*(0.2+i*0.32),H*(0.55+i*0.05),W*0.14,H*0.06,0,0,Math.PI*2); ctx.fill(); }
    } else if(id==='world4'){
      // Dunes
      ctx.fillStyle='#c87820';
      for(let i=0;i<3;i++){ ctx.beginPath(); ctx.moveTo(W*(i*0.38)-W*0.15,H); ctx.quadraticCurveTo(W*(i*0.38+0.15),H*0.65,W*(i*0.38+0.3)+W*0.05,H); ctx.closePath(); ctx.fill(); }
      // Pyramids — three with light/shadow faces
      const pyDefs=[[0.08,0.5,0.28],[0.42,0.58,0.2],[0.68,0.65,0.15]];
      for(const [ox,py2,bw] of pyDefs){
        const px=W*ox, peakY=H*py2, halfW=W*bw, baseY=H*0.82;
        ctx.fillStyle='rgba(90,35,5,0.88)';
        ctx.beginPath(); ctx.moveTo(px,peakY); ctx.lineTo(px+halfW,baseY); ctx.lineTo(px+halfW*2,baseY); ctx.closePath(); ctx.fill();
        ctx.fillStyle='rgba(198,135,36,0.92)';
        ctx.beginPath(); ctx.moveTo(px,peakY); ctx.lineTo(px-halfW,baseY); ctx.lineTo(px,baseY); ctx.closePath(); ctx.fill();
        ctx.fillStyle='rgba(255,238,140,0.7)';
        ctx.beginPath(); ctx.arc(px,peakY,1.5,0,Math.PI*2); ctx.fill();
      }
      // Sand ground
      const sg3=ctx.createLinearGradient(0,H*0.82,0,H); sg3.addColorStop(0,'#d8921a'); sg3.addColorStop(1,'#a06010');
      ctx.fillStyle=sg3; ctx.fillRect(0,H*0.82,W,H*0.18);
    } else if(id==='world5'){
      ctx.fillStyle='#200a0a';
      for(let i=0;i<4;i++){ const fx=W*(0.1+i*0.25); ctx.fillRect(fx,H*(0.3+i*0.04),W*0.12,H*(0.7-i*0.04)); }
      const lava=ctx.createLinearGradient(0,H*0.8,0,H);
      lava.addColorStop(0,'rgba(255,80,0,0.9)'); lava.addColorStop(1,'rgba(140,10,0,0.95)');
      ctx.fillStyle=lava; ctx.fillRect(0,H*0.8,W,H*0.2);
    }

    // World title bar
    ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(0,0,W,22);
    ctx.fillStyle=world.platformEdge||'#6aba4a';
    ctx.font='bold 10px Fredoka One,Arial'; ctx.textAlign='left'; ctx.textBaseline='middle';
    ctx.fillText(`W${world.num}: ${world.name}`, 5, 11);
  }

  // ===== LEVEL SELECT =====
  function buildLevelSelect(world) {
    document.getElementById('level-select-title').textContent = `${world.name} — Select Level`;
    const grid = document.getElementById('level-grid');
    grid.innerHTML = '';
    const unlocked = Utils.load('unlocked', {});
    const progress = Utils.load('progress', {});

    const levels = LevelRegistry.getWorldLevels(world.id);
    if (!levels.length) {
      grid.innerHTML = '<p style="color:#aaa;padding:1rem">No levels available.</p>';
      return;
    }

    const diffColors = { Intro:'#4CFF6E', Easy:'#88dd44', Medium:'#FFD700', Hard:'#FF8C00', 'Very Hard':'#FF4444', BOSS:'#FF00FF' };

    levels.forEach(meta => {
      const key = `${world.id}_lvl${meta.num}`;
      const isUnlocked = meta.num === 1 || unlocked[key];
      const saved = progress[key];
      const stars = saved ? (saved.score > 800 ? '★★★' : saved.score > 400 ? '★★☆' : '★☆☆') : '';

      const card = document.createElement('div');
      card.className = 'level-card' + (isUnlocked ? '' : ' locked');
      const diffCol = diffColors[meta.diff] || '#fff';

      card.innerHTML = `
        <div class="lc-num">${String(meta.num).padStart(2,'0')}</div>
        <div class="lc-name">${meta.name}</div>
        <div class="lc-diff" style="color:${diffCol}">${meta.diff}</div>
        ${stars ? `<div class="lc-stars">${stars}</div>` : ''}
        ${saved ? `<div class="lc-score">⭐ ${saved.score}</div>` : ''}
        ${saved ? `<div class="lc-time">⏱ ${Utils.formatTime(saved.time)}</div>` : ''}
        ${!isUnlocked ? '<div class="lc-lock">🔒</div>' : ''}
      `;

      if (isUnlocked) {
        card.addEventListener('click', () => {
          document.querySelectorAll('.level-card').forEach(c => c.classList.remove('selected'));
          card.classList.add('selected');
          document.getElementById('level-confirm').disabled = false;
          AudioManager.sfx.button();
          GameState.selectedLevel = meta.num;
        });
      }
      grid.appendChild(card);
    });
  }

  return {
    showScreen, showOverlay, hideOverlay,
    showPause, hidePause,
    showLevelComplete, hideLevelComplete,
    showGameOver, hideGameOver,
    showSettings, hideSettings,
    showCredits, hideCredits,
    buildMapSelect, buildLevelSelect
  };
})();
