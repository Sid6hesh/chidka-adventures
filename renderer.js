/* ===== RENDERER — CARTOON ADVENTURE VISUAL STYLE ===== */
const Renderer = {
  bgTimer: 0,

  // ── MASTER DRAW BACKGROUND (4-layer parallax) ──────────────────
  drawBackground(ctx, world, cam, W, H, dt) {
    this.bgTimer += dt;
    const t = this.bgTimer;
    const id = world.id;
    if      (id === 'world1') this._bgGreenValley(ctx, cam, W, H, t);
    else if (id === 'world2') this._bgCrystalCave(ctx, cam, W, H, t);
    else if (id === 'world3') this._bgSkyIslands (ctx, cam, W, H, t);
    else if (id === 'world4') this._bgDesertRuins(ctx, cam, W, H, t);
    else if (id === 'world5') this._bgLavaFortress(ctx, cam, W, H, t);
    else {
      // Fallback sky
      const g = ctx.createLinearGradient(0,0,0,H);
      const c = world.bgColors || ['#87CEEB','#b0e0ff','#d4f5c0'];
      g.addColorStop(0,c[0]); g.addColorStop(1,c[2]||c[1]);
      ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    }
  },

  // ── WORLD 1: GREEN VALLEY ─────────────────────────────────────
  _bgGreenValley(ctx, cam, W, H, t) {
    // LAYER 1 — Sky gradient
    const sky = ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#4BA3D8'); sky.addColorStop(0.55,'#7DC8E8'); sky.addColorStop(1,'#B4E4A2');
    ctx.fillStyle = sky; ctx.fillRect(0,0,W,H);

    // Sun
    const sunX = W*0.82, sunY = H*0.14;
    const sunGrad = ctx.createRadialGradient(sunX,sunY,0,sunX,sunY,70);
    sunGrad.addColorStop(0,'rgba(255,240,150,0.95)');
    sunGrad.addColorStop(0.4,'rgba(255,210,80,0.6)');
    sunGrad.addColorStop(1,'rgba(255,180,50,0)');
    ctx.fillStyle = sunGrad; ctx.beginPath(); ctx.arc(sunX,sunY,70,0,Math.PI*2); ctx.fill();

    // LAYER 2 — Distant mountains (parallax 0.06)
    const mx = cam.x * 0.06;
    ctx.fillStyle = '#5a8a6a';
    for(let i=0;i<5;i++){
      const bx = ((i*320+80 - mx) % (W+400) + W+400) % (W+400) - 100;
      const bh = 90 + (i*37)%60;
      ctx.beginPath(); ctx.moveTo(bx,H*0.7); ctx.lineTo(bx+120,H*0.7-bh); ctx.lineTo(bx+240,H*0.7); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = '#4a7a58';
    for(let i=0;i<4;i++){
      const bx = ((i*380+200 - mx*1.2) % (W+400) + W+400) % (W+400) - 100;
      const bh = 70 + (i*43)%50;
      ctx.beginPath(); ctx.moveTo(bx,H*0.72); ctx.lineTo(bx+160,H*0.72-bh); ctx.lineTo(bx+320,H*0.72); ctx.closePath(); ctx.fill();
    }

    // LAYER 3 — Clouds (parallax 0.12)
    ctx.save();
    const cx2 = cam.x * 0.12;
    const clouds = [{x:120,y:60,s:1.3},{x:400,y:35,s:1},{x:700,y:70,s:1.5},{x:1050,y:45,s:0.9},{x:1380,y:55,s:1.2}];
    for(const c of clouds){
      const bx = ((c.x - cx2 % 1800 + 3600)) % (W+400);
      this._drawCartoonCloud(ctx, bx, c.y, c.s, t);
    }
    ctx.restore();

    // LAYER 4 — Rolling hills midground (parallax 0.3)
    const hx = cam.x * 0.3;
    ctx.fillStyle = '#52a248';
    for(let i=0;i<6;i++){
      const bx = ((i*350+30 - hx) % (W+500) + W+500) % (W+500) - 80;
      ctx.beginPath(); ctx.ellipse(bx+140, H*0.82, 200, 80, 0, 0, Math.PI); ctx.fill();
    }
    // Trees on hills (parallax 0.35)
    const tx = cam.x * 0.35;
    for(let i=0;i<7;i++){
      const bx = ((i*280+60 - tx) % (W+400) + W+400) % (W+400) - 40;
      const sway = Math.sin(t*0.6 + i) * 1.5;
      this._drawCartoonTree(ctx, bx, H*0.77, 0.85 + (i%3)*0.15, sway);
    }

    // Bushes / foreground grass (parallax 0.6)
    const fx = cam.x * 0.6;
    ctx.fillStyle = '#3a8a30';
    for(let i=0;i<10;i++){
      const bx = ((i*180+10 - fx) % (W+300) + W+300) % (W+300) - 30;
      this._drawBush(ctx, bx, H*0.935, 0.7 + (i%3)*0.2);
    }

    // Floating leaves
    for(let i=0;i<5;i++){
      const lx = ((i*320 + t*30) % (W+100)) - 50;
      const ly = H*0.5 + Math.sin(t*0.4+i*1.2)*40;
      ctx.save(); ctx.globalAlpha=0.55;
      ctx.fillStyle='#5aba48'; ctx.translate(lx,ly); ctx.rotate(t*0.5+i);
      ctx.beginPath(); ctx.ellipse(0,0,6,3,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },

  // ── WORLD 2: CRYSTAL CAVE ─────────────────────────────────────
  _bgCrystalCave(ctx, cam, W, H, t) {
    // Deep cave gradient
    const bg = ctx.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#080820'); bg.addColorStop(0.5,'#0d1040'); bg.addColorStop(1,'#1a0830');
    ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);

    // Stalactites from ceiling (parallax 0.15)
    const s1x = cam.x*0.15;
    ctx.fillStyle='#1a1050';
    for(let i=0;i<8;i++){
      const bx=((i*240+60-s1x)%(W+300)+W+300)%(W+300)-40;
      const bh=40+(i%4)*25; const bw=16+(i%3)*8;
      ctx.beginPath(); ctx.moveTo(bx,0); ctx.lineTo(bx+bw,0); ctx.lineTo(bx+bw/2,bh); ctx.closePath(); ctx.fill();
    }

    // Back crystals (parallax 0.2)
    const c2x=cam.x*0.2;
    const cols=['#3a2a8a','#6a3aaa','#2a4a8a','#4a2a7a'];
    for(let i=0;i<10;i++){
      const bx=((i*200+80-c2x)%(W+300)+W+300)%(W+300)-30;
      const ch=50+(i%4)*30; const cc=cols[i%cols.length];
      const glow=ctx.createRadialGradient(bx+10,H*0.7-ch,0,bx+10,H*0.7-ch,ch*0.6);
      glow.addColorStop(0,cc+'cc'); glow.addColorStop(1,cc+'22');
      ctx.fillStyle=glow;
      ctx.beginPath(); ctx.moveTo(bx,H*0.7); ctx.lineTo(bx+8,H*0.7-ch); ctx.lineTo(bx+20,H*0.7); ctx.closePath(); ctx.fill();
    }

    // Glowing crystals mid (parallax 0.35)
    const c3x=cam.x*0.35;
    const cols2=['#9B7AF5','#48C6EF','#E040FB','#7C4DFF'];
    for(let i=0;i<12;i++){
      const bx=((i*180+40-c3x)%(W+300)+W+300)%(W+300)-30;
      const ch=45+(i%5)*20; const cc=cols2[i%cols2.length];
      const pulse=0.7+Math.sin(t*1.2+i*0.9)*0.3;
      ctx.save(); ctx.globalAlpha=pulse;
      const g2=ctx.createLinearGradient(bx+9,H*0.75-ch,bx+9,H*0.75);
      g2.addColorStop(0,cc); g2.addColorStop(1,cc+'44');
      ctx.fillStyle=g2;
      ctx.beginPath(); ctx.moveTo(bx+2,H*0.75); ctx.lineTo(bx+9,H*0.75-ch); ctx.lineTo(bx+18,H*0.75); ctx.closePath(); ctx.fill();
      // Shine
      ctx.fillStyle='rgba(255,255,255,0.3)';
      ctx.beginPath(); ctx.moveTo(bx+5,H*0.75-5); ctx.lineTo(bx+9,H*0.75-ch+8); ctx.lineTo(bx+11,H*0.75-5); ctx.closePath(); ctx.fill();
      ctx.restore();
    }

    // Underground pool reflection
    const poolY=H*0.82;
    const pool=ctx.createLinearGradient(0,poolY,0,H);
    pool.addColorStop(0,'rgba(30,15,80,0.6)'); pool.addColorStop(1,'rgba(10,5,40,0.9)');
    ctx.fillStyle=pool; ctx.fillRect(0,poolY,W,H-poolY);
    // Pool shimmer
    ctx.strokeStyle=`rgba(120,80,255,${0.2+Math.sin(t)*0.1})`; ctx.lineWidth=1;
    for(let i=0;i<5;i++){
      const wx=((i*220+t*15)%(W+100))-50;
      ctx.beginPath(); ctx.moveTo(wx,poolY+8); ctx.quadraticCurveTo(wx+40,poolY+4,wx+80,poolY+8); ctx.stroke();
    }

    // Floating dust particles
    ctx.fillStyle='rgba(150,100,255,0.5)';
    for(let i=0;i<8;i++){
      const px=((i*190+t*12)%(W+60))-30;
      const py=H*0.3+Math.sin(t*0.4+i)*H*0.15;
      ctx.globalAlpha=0.3+Math.sin(t+i)*0.2;
      ctx.beginPath(); ctx.arc(px,py,1.5,0,Math.PI*2); ctx.fill();
    }
    ctx.globalAlpha=1;
  },

  // ── WORLD 3: SKY ISLANDS ──────────────────────────────────────
  _bgSkyIslands(ctx, cam, W, H, t) {
    // Bright airy sky
    const sky=ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#60b8f8'); sky.addColorStop(0.5,'#a8dcff'); sky.addColorStop(1,'#d8f4ff');
    ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);

    // Sun haze
    const sg=ctx.createRadialGradient(W*0.7,H*0.1,0,W*0.7,H*0.1,200);
    sg.addColorStop(0,'rgba(255,255,200,0.5)'); sg.addColorStop(1,'rgba(255,255,200,0)');
    ctx.fillStyle=sg; ctx.fillRect(0,0,W,H);

    // LAYER — Distant floating islands (parallax 0.08)
    const d1x=cam.x*0.08;
    ctx.fillStyle='rgba(80,160,120,0.5)';
    for(let i=0;i<4;i++){
      const bx=((i*500+150-d1x)%(W+600)+W+600)%(W+600)-80;
      const by=H*(0.3+i*0.05);
      ctx.beginPath(); ctx.ellipse(bx+100,by,100,18,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='rgba(50,120,80,0.4)';
      ctx.beginPath(); ctx.ellipse(bx+100,by-6,90,10,0,0,Math.PI*2); ctx.fill();
      ctx.fillStyle='rgba(80,160,120,0.5)';
    }

    // LAYER — Big clouds (parallax 0.12)
    const c2x=cam.x*0.12;
    const cloudData=[{x:60,y:50,s:2.2},{x:380,y:30,s:1.6},{x:750,y:65,s:2},{x:1100,y:25,s:1.4},{x:1450,y:55,s:1.8}];
    ctx.fillStyle='rgba(255,255,255,0.92)';
    for(const c of cloudData){
      const bx=((c.x-c2x%(W+400)+W+400*2))%(W+400);
      this._drawCartoonCloud(ctx,bx,c.y,c.s,t);
    }

    // Wispy cloud streaks
    ctx.strokeStyle='rgba(255,255,255,0.35)'; ctx.lineWidth=2;
    for(let i=0;i<4;i++){
      const wx=((i*350+t*20-c2x)%(W+200)+W+200)%(W+200)-50;
      ctx.beginPath(); ctx.moveTo(wx,H*(0.25+i*0.08));
      ctx.bezierCurveTo(wx+60,H*(0.23+i*0.08),wx+120,H*(0.27+i*0.08),wx+180,H*(0.25+i*0.08));
      ctx.stroke();
    }

    // Birds (parallax 0.25)
    const bx3=cam.x*0.25;
    ctx.strokeStyle='#1a3a60'; ctx.lineWidth=1.5;
    for(let i=0;i<5;i++){
      const bxb=((i*290+80+t*18-bx3)%(W+200)+W+200)%(W+200)-40;
      const byb=H*(0.2+i*0.04)+Math.sin(t*0.8+i)*8;
      const wing=Math.sin(t*3+i)*4;
      ctx.beginPath(); ctx.moveTo(bxb,byb); ctx.quadraticCurveTo(bxb+6,byb-wing,bxb+12,byb); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(bxb+12,byb); ctx.quadraticCurveTo(bxb+18,byb-wing,bxb+24,byb); ctx.stroke();
    }
  },

  // ── WORLD 4: DESERT RUINS ────────────────────────────────────
  _bgDesertRuins(ctx, cam, W, H, t) {
    // ── SKY: warm gradient ──
    const sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0,   '#c85a10');
    sky.addColorStop(0.35,'#e88030');
    sky.addColorStop(0.65,'#f5c050');
    sky.addColorStop(1,   '#f0d878');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);

    // ── SUN ──
    const sunX = W * 0.76, sunY = H * 0.16;
    const sg = ctx.createRadialGradient(sunX, sunY, 4, sunX, sunY, 85);
    sg.addColorStop(0,   'rgba(255,245,160,1)');
    sg.addColorStop(0.45,'rgba(255,210,70,0.55)');
    sg.addColorStop(1,   'rgba(255,160,30,0)');
    ctx.fillStyle = sg;
    ctx.beginPath(); ctx.arc(sunX, sunY, 85, 0, Math.PI * 2); ctx.fill();

    // ── LAYER 1: HUGE DISTANT PYRAMIDS (parallax 0.05) ──────────
    // These are the large iconic silhouettes on the far horizon
    const p1x = cam.x * 0.05;
    const pyData = [
      { ox: 0.08, baseW: 0.38, peakY: 0.22 },  // tallest, leftish
      { ox: 0.30, baseW: 0.28, peakY: 0.31 },  // medium, centre
      { ox: 0.58, baseW: 0.22, peakY: 0.36 },  // shorter, right
      { ox: 0.76, baseW: 0.18, peakY: 0.38 },  // small, far right
    ];
    for (const pd of pyData) {
      const baseX  = ((pd.ox * W * 3 - p1x) % (W * 3 + W) + W * 3 + W) % (W * 3 + W) - W * 0.5;
      const halfW  = pd.baseW * W * 0.5;
      const peakY  = H * pd.peakY;
      const baseY  = H * 0.68;

      // Shadow side (right face)
      const shadow = ctx.createLinearGradient(baseX, peakY, baseX + halfW, baseY);
      shadow.addColorStop(0, 'rgba(80,30,0,0.85)');
      shadow.addColorStop(1, 'rgba(60,20,0,0.6)');
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.moveTo(baseX, peakY);
      ctx.lineTo(baseX + halfW, baseY);
      ctx.lineTo(baseX + halfW * 2, baseY);
      ctx.closePath(); ctx.fill();

      // Light side (left face)
      const light = ctx.createLinearGradient(baseX - halfW, baseY, baseX, peakY);
      light.addColorStop(0, 'rgba(200,140,40,0.9)');
      light.addColorStop(1, 'rgba(230,170,60,0.75)');
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.moveTo(baseX, peakY);
      ctx.lineTo(baseX - halfW, baseY);
      ctx.lineTo(baseX, baseY);
      ctx.closePath(); ctx.fill();

      // Capstone highlight
      ctx.fillStyle = 'rgba(255,240,160,0.7)';
      ctx.beginPath();
      ctx.moveTo(baseX, peakY);
      ctx.lineTo(baseX - 6, peakY + 12);
      ctx.lineTo(baseX + 6, peakY + 12);
      ctx.closePath(); ctx.fill();

      // Stone-block lines on light face
      ctx.strokeStyle = 'rgba(160,100,20,0.25)';
      ctx.lineWidth = 1;
      const levels = 5;
      for (let lv = 1; lv <= levels; lv++) {
        const frac = lv / (levels + 1);
        const lx1  = baseX + (baseX - halfW - baseX) * frac; // interpolate left edge
        const lx2  = baseX + (baseX          - baseX) * frac; // right edge of light face (= baseX at base)
        const ly   = peakY + (baseY - peakY) * frac;
        const ex1  = baseX - halfW + (baseX - (baseX - halfW)) * frac;
        const ex2  = baseX;
        ctx.beginPath();
        ctx.moveTo(ex1, ly);
        ctx.lineTo(ex2, ly);
        ctx.stroke();
      }
    }

    // ── LAYER 2: MID PYRAMIDS + RUINS (parallax 0.18) ──────────
    const r1x = cam.x * 0.18;
    const midPyData = [
      { ox: 0.05, baseW: 0.16, peakY: 0.38 },
      { ox: 0.38, baseW: 0.12, peakY: 0.42 },
      { ox: 0.65, baseW: 0.14, peakY: 0.40 },
      { ox: 0.88, baseW: 0.10, peakY: 0.44 },
    ];
    for (const pd of midPyData) {
      const baseX = ((pd.ox * W * 3 - r1x) % (W * 3 + W) + W * 3 + W) % (W * 3 + W) - W * 0.3;
      const halfW = pd.baseW * W * 0.5;
      const peakY = H * pd.peakY;
      const baseY = H * 0.72;

      // Shadow face
      ctx.fillStyle = 'rgba(100,45,8,0.82)';
      ctx.beginPath();
      ctx.moveTo(baseX, peakY); ctx.lineTo(baseX + halfW, baseY); ctx.lineTo(baseX + halfW * 2, baseY); ctx.closePath(); ctx.fill();
      // Light face
      ctx.fillStyle = 'rgba(195,130,35,0.85)';
      ctx.beginPath();
      ctx.moveTo(baseX, peakY); ctx.lineTo(baseX - halfW, baseY); ctx.lineTo(baseX, baseY); ctx.closePath(); ctx.fill();

      // Entrance arch on base
      ctx.fillStyle = 'rgba(50,18,0,0.7)';
      ctx.beginPath();
      ctx.arc(baseX - halfW * 0.35, baseY, halfW * 0.12, Math.PI, 0);
      ctx.closePath(); ctx.fill();
    }

    // Broken pillars / obelisks (parallax 0.18, same layer)
    ctx.fillStyle = '#9a6828';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 420 + 220 - r1x) % (W + 500) + W + 500) % (W + 500) - 50;
      const ph = H * (0.15 + (i % 3) * 0.05);
      const pw = 12 + (i % 2) * 5;
      ctx.fillRect(bx, H * 0.74 - ph, pw, ph);
      // Top damage — broken edge
      ctx.fillStyle = '#7a4a18';
      ctx.beginPath();
      ctx.moveTo(bx, H * 0.74 - ph);
      ctx.lineTo(bx + pw * 0.4, H * 0.74 - ph - 8);
      ctx.lineTo(bx + pw, H * 0.74 - ph + 5);
      ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#9a6828';
      // Horizontal groove lines
      ctx.strokeStyle = 'rgba(80,40,8,0.4)'; ctx.lineWidth = 1;
      for (let g = 1; g < 4; g++) {
        const gy = H * 0.74 - ph + g * (ph / 4);
        ctx.beginPath(); ctx.moveTo(bx, gy); ctx.lineTo(bx + pw, gy); ctx.stroke();
      }
    }

    // ── LAYER 3: FAR DUNES (parallax 0.22) ──────────────────────
    const d1x = cam.x * 0.22;
    ctx.fillStyle = '#c07818';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 420 + 60 - d1x) % (W + 520) + W + 520) % (W + 520) - 90;
      ctx.beginPath(); ctx.moveTo(bx - 190, H); ctx.quadraticCurveTo(bx, H * 0.56, bx + 190, H); ctx.closePath(); ctx.fill();
    }

    // ── LAYER 4: NEAR DUNES midground (parallax 0.38) ───────────
    const d2x = cam.x * 0.38;
    ctx.fillStyle = '#d88e1a';
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 360 + 40 - d2x) % (W + 460) + W + 460) % (W + 460) - 80;
      ctx.beginPath(); ctx.moveTo(bx - 170, H); ctx.quadraticCurveTo(bx, H * 0.63, bx + 170, H); ctx.closePath(); ctx.fill();
    }
    // Dune highlight
    ctx.strokeStyle = 'rgba(255,220,120,0.25)'; ctx.lineWidth = 2;
    for (let i = 0; i < 5; i++) {
      const bx = ((i * 360 + 40 - d2x) % (W + 460) + W + 460) % (W + 460) - 80;
      ctx.beginPath(); ctx.moveTo(bx - 120, H * 0.7); ctx.quadraticCurveTo(bx, H * 0.61, bx + 120, H * 0.7); ctx.stroke();
    }

    // ── BLOWING SAND PARTICLES ───────────────────────────────────
    for (let i = 0; i < 12; i++) {
      const px = ((i * 170 + t * 58) % (W + 90)) - 45;
      const py = H * (0.68 + Math.sin(i * 1.6) * 0.08);
      ctx.globalAlpha = 0.18 + Math.sin(t * 0.7 + i) * 0.12;
      ctx.fillStyle   = '#e8c060';
      ctx.beginPath(); ctx.arc(px, py, 1.4, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // ── FOREGROUND DESERT PLANTS (parallax 0.6) ──────────────────
    const fx = cam.x * 0.6;
    ctx.fillStyle = '#6a8820';
    for (let i = 0; i < 6; i++) {
      const bx = ((i * 250 + 70 - fx) % (W + 220) + W + 220) % (W + 220) - 30;
      const sway = Math.sin(t * 0.5 + i) * 1.8;
      ctx.save(); ctx.translate(bx + sway, 0);
      ctx.fillRect(0, H * 0.77, 5, 22);
      ctx.fillRect(-7, H * 0.80, 7, 4);  // left arm
      ctx.fillRect(5,  H * 0.78, 7, 4);  // right arm
      ctx.beginPath(); ctx.ellipse(2.5, H * 0.74, 5, 9, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
  },

  // ── WORLD 5: LAVA FORTRESS ────────────────────────────────────
  _bgLavaFortress(ctx, cam, W, H, t) {
    // Dark volcanic sky
    const sky = ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#0a0008'); sky.addColorStop(0.5,'#200010'); sky.addColorStop(1,'#3a0808');
    ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);

    // Volcanic glow on horizon
    const glow = ctx.createRadialGradient(W*0.5,H,0,W*0.5,H,H*0.7);
    glow.addColorStop(0,'rgba(220,60,0,0.5)'); glow.addColorStop(0.4,'rgba(180,30,0,0.2)'); glow.addColorStop(1,'rgba(0,0,0,0)');
    ctx.fillStyle=glow; ctx.fillRect(0,0,W,H);

    // LAYER — Distant fortress towers (parallax 0.07)
    const t1x = cam.x*0.07;
    ctx.fillStyle='#150508';
    for(let i=0;i<6;i++){
      const bx=((i*320+50-t1x)%(W+400)+W+400)%(W+400)-50;
      const th=80+(i%3)*50;
      ctx.fillRect(bx,H-th,40,th);
      ctx.fillRect(bx-6,H-th-18,12,18); // battlement left
      ctx.fillRect(bx+16,H-th-22,12,22); // battlement mid
      ctx.fillRect(bx+34,H-th-16,12,16); // battlement right
    }

    // LAYER — Chains (parallax 0.12)
    const c1x=cam.x*0.12;
    ctx.strokeStyle='#2a1010'; ctx.lineWidth=3;
    for(let i=0;i<4;i++){
      const bx=((i*380+100-c1x)%(W+400)+W+400)%(W+400)-40;
      for(let j=0;j<8;j++){
        const cy=H*0.2+j*30;
        ctx.beginPath(); ctx.arc(bx+Math.sin(j*0.8)*8,cy,4,0,Math.PI*2); ctx.stroke();
      }
    }

    // LAYER — Lava rivers in midground (parallax 0.25)
    const l1x=cam.x*0.25;
    for(let i=0;i<3;i++){
      const bx=((i*450+80-l1x)%(W+500)+W+500)%(W+500)-80;
      const lava=ctx.createLinearGradient(bx,H*0.7,bx,H*0.85);
      lava.addColorStop(0,'rgba(255,80,0,0.9)'); lava.addColorStop(0.5,'rgba(220,40,0,0.8)'); lava.addColorStop(1,'rgba(140,10,0,0.6)');
      ctx.fillStyle=lava;
      ctx.beginPath(); ctx.moveTo(bx,H*0.72); ctx.lineTo(bx+200,H*0.68); ctx.lineTo(bx+200,H*0.85); ctx.lineTo(bx,H*0.85); ctx.closePath(); ctx.fill();
      // Lava glow
      ctx.save(); ctx.globalAlpha=0.3+Math.sin(t*1.5+i)*0.1;
      const lg=ctx.createRadialGradient(bx+100,H*0.76,0,bx+100,H*0.76,80);
      lg.addColorStop(0,'rgba(255,120,0,0.8)'); lg.addColorStop(1,'rgba(255,60,0,0)');
      ctx.fillStyle=lg; ctx.fillRect(bx,H*0.6,200,H*0.3);
      ctx.restore();
      // Bubbles
      for(let b=0;b<3;b++){
        const bub=((b*60+t*20)%200);
        const by=H*0.76-Math.sin(bub*0.05)*8;
        ctx.save(); ctx.globalAlpha=0.6;
        ctx.fillStyle='rgba(255,100,0,0.8)';
        ctx.beginPath(); ctx.arc(bx+30+bub,by,3+Math.sin(t*2+b)*1,0,Math.PI*2); ctx.fill();
        ctx.restore();
      }
    }

    // Smoke rising
    for(let i=0;i<6;i++){
      const sx=((i*220+t*8)%(W+100))-50;
      const sy=H*0.5-((t*15+i*40)%200);
      ctx.save(); ctx.globalAlpha=0.12+Math.sin(t*0.5+i)*0.05;
      ctx.fillStyle='#483030';
      ctx.beginPath(); ctx.ellipse(sx,sy,18+i*3,12,0,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }

    // Sparks
    for(let i=0;i<8;i++){
      const spx=((i*170+t*60)%(W+60))-30;
      const spy=H*0.7-((t*40+i*30)%H*0.5);
      ctx.save(); ctx.globalAlpha=0.5+Math.sin(t*4+i)*0.4;
      ctx.fillStyle='rgba(255,200,0,0.9)';
      ctx.beginPath(); ctx.arc(spx,spy,1.5,0,Math.PI*2); ctx.fill();
      ctx.restore();
    }
  },

  // ── SHARED DRAWING HELPERS ───────────────────────────────────
  _drawCartoonCloud(ctx, x, y, s, t) {
    const bob = Math.sin(t * 0.3) * 2;
    ctx.save();
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    ctx.beginPath();
    ctx.arc(x, y+bob, 22*s, 0, Math.PI*2);
    ctx.arc(x+28*s, y-8*s+bob, 28*s, 0, Math.PI*2);
    ctx.arc(x+56*s, y+bob, 20*s, 0, Math.PI*2);
    ctx.arc(x+28*s, y+14*s+bob, 24*s, 0, Math.PI*2);
    ctx.fill();
    // Inner highlight
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.arc(x+18*s, y-4*s+bob, 10*s, 0, Math.PI*2);
    ctx.fill();
    ctx.restore();
  },

  _drawCartoonTree(ctx, x, y, scale, sway) {
    ctx.save(); ctx.translate(x, y);
    // Trunk
    ctx.fillStyle = '#6a3a18';
    ctx.save(); ctx.rotate(sway * 0.02);
    ctx.beginPath();
    ctx.moveTo(-7*scale, 0); ctx.lineTo(7*scale, 0);
    ctx.lineTo(5*scale, -40*scale); ctx.lineTo(-5*scale, -40*scale);
    ctx.closePath(); ctx.fill();
    ctx.restore();
    // Foliage layers
    const colors = ['#2d7a28','#3a9a34','#4ab840'];
    const sOff = sway * 0.04;
    ctx.save(); ctx.rotate(sOff);
    ctx.fillStyle = colors[0];
    ctx.beginPath(); ctx.ellipse(0,-60*scale,32*scale,28*scale,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = colors[1];
    ctx.beginPath(); ctx.ellipse(0,-80*scale,26*scale,24*scale,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = colors[2];
    ctx.beginPath(); ctx.ellipse(0,-96*scale,18*scale,18*scale,0,0,Math.PI*2); ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.ellipse(-6*scale,-68*scale,10*scale,8*scale,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.restore();
  },

  _drawBush(ctx, x, y, scale) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = '#2a7a24';
    ctx.beginPath(); ctx.ellipse(0,0,24*scale,14*scale,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = '#38a032';
    ctx.beginPath(); ctx.ellipse(-8*scale,-5*scale,14*scale,10*scale,0,0,Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(8*scale,-4*scale,12*scale,9*scale,0,0,Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.beginPath(); ctx.ellipse(-5*scale,-3*scale,5*scale,4*scale,0,0,Math.PI*2); ctx.fill();
    ctx.restore();
  },

  // ── ORGANIC PLATFORM DRAWING ─────────────────────────────────
  drawPlatforms(ctx, platforms, world, cam) {
    const id = world.id;
    for (const p of platforms) {
      if (!p.active) continue;
      const sx = p.x - cam.x, sy = p.y - cam.y;
      if (sx + p.w < -40 || sx > cam.viewW + 40) continue;
      if (sy + p.h < -40 || sy > cam.viewH + 40) continue;

      if (p.type === 'moving') {
        this._drawMovingPlatform(ctx, sx, sy, p.w, p.h, world, p.vertical);
      } else if (p.h >= 28) {
        this._drawGroundSection(ctx, sx, sy, p.w, p.h, id);
      } else {
        this._drawLedge(ctx, sx, sy, p.w, p.h, id);
      }
    }
  },

  _drawGroundSection(ctx, sx, sy, w, h, worldId) {
    const styles = {
      world1: { top:'#5aba44', mid:'#7a5a28', bot:'#5a3a18', topH:10, grass:true },
      world2: { top:'#4a3a7a', mid:'#2a1a5a', bot:'#1a0a3a', topH:8,  crystal:true },
      world3: { top:'#7adab4', mid:'#4a9a70', bot:'#2a6a48', topH:9,  cloud:true },
      world4: { top:'#c8a048', mid:'#a07828', bot:'#784a10', topH:8,  sand:true },
      world5: { top:'#4a2828', mid:'#2a1010', bot:'#1a0808', topH:8,  lava:true },
    };
    const s = styles[worldId] || styles.world1;

    // Base body
    ctx.fillStyle = s.mid;
    ctx.fillRect(sx, sy, w, h);

    // World-specific surface
    if (s.grass) {
      // Earthy layers
      ctx.fillStyle = s.bot;
      ctx.fillRect(sx, sy + h*0.45, w, h*0.55);
      // Dirt patches
      ctx.fillStyle = 'rgba(90,50,20,0.4)';
      for(let i=0;i<Math.floor(w/18);i++) ctx.fillRect(sx+i*18+2, sy+h*0.5, 10, 6);
      // Grass top
      ctx.fillStyle = s.top;
      ctx.fillRect(sx, sy, w, s.topH);
      // Grass blades
      ctx.fillStyle = '#70cc54';
      for(let i=0;i<Math.floor(w/8);i++){
        const gx=sx+i*8+2;
        ctx.beginPath(); ctx.moveTo(gx,sy); ctx.lineTo(gx+2,sy-5); ctx.lineTo(gx+4,sy); ctx.fill();
      }
      // Surface highlight
      ctx.fillStyle='rgba(255,255,255,0.15)';
      ctx.fillRect(sx,sy,w,3);
    } else if (s.crystal) {
      ctx.fillStyle = s.bot;
      ctx.fillRect(sx, sy + h*0.4, w, h*0.6);
      ctx.fillStyle = s.top;
      ctx.fillRect(sx, sy, w, s.topH);
      // Crystal spikes
      ctx.fillStyle = 'rgba(150,100,255,0.6)';
      for(let i=0;i<Math.floor(w/14);i++){
        const cx=sx+i*14+4;
        ctx.beginPath(); ctx.moveTo(cx,sy); ctx.lineTo(cx+4,sy-7); ctx.lineTo(cx+8,sy); ctx.fill();
      }
      // Glow
      ctx.fillStyle='rgba(100,80,200,0.08)';
      ctx.fillRect(sx,sy,w,h);
    } else if (s.cloud) {
      ctx.fillStyle = s.top;
      ctx.fillRect(sx, sy, w, h);
      // Soft edges
      ctx.fillStyle='rgba(255,255,255,0.3)';
      ctx.fillRect(sx,sy,w,s.topH);
      ctx.fillStyle='rgba(255,255,255,0.15)';
      ctx.fillRect(sx,sy,w,3);
      ctx.fillStyle = '#a8e8c8';
      for(let i=0;i<Math.floor(w/20);i++){
        const cx=sx+i*20+4;
        ctx.beginPath(); ctx.ellipse(cx,sy,8,4,0,0,Math.PI); ctx.fill();
      }
    } else if (s.sand) {
      ctx.fillStyle = s.bot;
      ctx.fillRect(sx, sy + h*0.4, w, h*0.6);
      ctx.fillStyle = s.top;
      ctx.fillRect(sx, sy, w, s.topH);
      // Sand ripples
      ctx.strokeStyle='rgba(180,130,50,0.4)'; ctx.lineWidth=1;
      for(let i=0;i<Math.floor(w/16);i++){
        ctx.beginPath(); ctx.moveTo(sx+i*16,sy+s.topH+2); ctx.lineTo(sx+i*16+10,sy+s.topH+2); ctx.stroke();
      }
      // Stone blocks
      ctx.strokeStyle='rgba(140,90,30,0.3)'; ctx.lineWidth=1;
      for(let i=0;i<Math.floor(w/24);i++) ctx.strokeRect(sx+i*24,sy+s.topH,24,Math.min(h-s.topH,16));
    } else if (s.lava) {
      ctx.fillStyle = s.bot;
      ctx.fillRect(sx, sy + h*0.4, w, h*0.6);
      ctx.fillStyle = s.top;
      ctx.fillRect(sx, sy, w, s.topH);
      // Glowing cracks
      ctx.strokeStyle='rgba(255,80,0,0.5)'; ctx.lineWidth=1.5;
      for(let i=0;i<Math.floor(w/20);i++){
        const lx=sx+i*20+2;
        ctx.beginPath(); ctx.moveTo(lx,sy); ctx.lineTo(lx+5,sy+h*0.3); ctx.lineTo(lx+2,sy+h*0.6); ctx.stroke();
      }
      // Rim glow
      ctx.fillStyle='rgba(255,60,0,0.15)'; ctx.fillRect(sx,sy,w,6);
    }

    // Universal dark bottom edge
    ctx.fillStyle='rgba(0,0,0,0.3)';
    ctx.fillRect(sx, sy+h-3, w, 3);
    // Side shadows
    ctx.fillStyle='rgba(0,0,0,0.18)';
    ctx.fillRect(sx, sy, 2, h);
    ctx.fillRect(sx+w-2, sy, 2, h);
  },

  _drawLedge(ctx, sx, sy, w, h, worldId) {
    const styles = {
      world1: { body:'#5a8a3c', top:'#6aba4a', edge:'#3d6b28', bot:'#7a5a28' },
      world2: { body:'#3a2a7a', top:'#5a3a9a', edge:'#8070d8', bot:'#1a0a4a' },
      world3: { body:'#6acaa0', top:'#88e4b8', edge:'#ffffff', bot:'#4a8a68' },
      world4: { body:'#b88830', top:'#d8a848', edge:'#f0d060', bot:'#785010' },
      world5: { body:'#3a2020', top:'#4a2a28', edge:'#ff5500', bot:'#180808' },
    };
    const s = styles[worldId] || styles.world1;

    // Rounded body
    ctx.fillStyle = s.body;
    ctx.beginPath(); ctx.roundRect(sx, sy, w, h, 4); ctx.fill();

    // Top surface
    ctx.fillStyle = s.top;
    ctx.fillRect(sx+2, sy, w-4, Math.min(5, h));

    // Bright edge line
    ctx.fillStyle = s.edge;
    ctx.fillRect(sx+2, sy, w-4, 2);

    // Bottom shade
    ctx.fillStyle = s.bot;
    ctx.fillRect(sx+2, sy+h-3, w-4, 3);

    // World-specific details
    if (worldId==='world1') {
      // Tiny grass blades
      ctx.fillStyle='#70cc54';
      for(let i=0;i<Math.floor(w/10);i++){
        const gx=sx+4+i*10;
        ctx.beginPath(); ctx.moveTo(gx,sy); ctx.lineTo(gx+2,sy-4); ctx.lineTo(gx+4,sy); ctx.fill();
      }
    } else if (worldId==='world2') {
      // Glow top
      ctx.fillStyle='rgba(150,100,255,0.3)';
      ctx.fillRect(sx, sy, w, 3);
    } else if (worldId==='world5') {
      // Lava crack
      ctx.fillStyle='rgba(255,80,0,0.4)';
      ctx.fillRect(sx, sy, w, 2);
    }
  },

  _drawMovingPlatform(ctx, sx, sy, w, h, world, vertical) {
    const id = world.id;
    const colors = {
      world1:['#4a8a30','#70c048'], world2:['#3a2a8a','#6040b8'],
      world3:['#50b888','#80d8a8'], world4:['#a07028','#c89040'],
      world5:['#3a1818','#5a2020'],
    };
    const [c1,c2] = colors[id] || colors.world1;

    ctx.save();
    ctx.shadowColor = c2; ctx.shadowBlur = 8;
    ctx.fillStyle = c1;
    ctx.beginPath(); ctx.roundRect(sx, sy, w, h, 5); ctx.fill();
    ctx.fillStyle = c2;
    ctx.fillRect(sx+2, sy, w-4, 4);
    // Glow rim
    ctx.strokeStyle = c2; ctx.lineWidth = 1.5; ctx.globalAlpha = 0.6;
    ctx.beginPath(); ctx.roundRect(sx, sy, w, h, 5); ctx.stroke();
    ctx.restore();
    // Arrow indicator
    ctx.save();
    ctx.fillStyle='rgba(255,255,255,0.55)';
    ctx.font='bold 11px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.fillText(vertical?'↕':'↔', sx+w/2, sy+h/2);
    ctx.restore();
  },

  // ── HUD ───────────────────────────────────────────────────────
  drawHUD(ctx, player, world, levelNum, canvasW) {
    ctx.save();
    const canvasH = ctx.canvas ? ctx.canvas.height : 450;

    // HUD panel — top bar with rounded bottom corners
    ctx.fillStyle = 'rgba(10,6,20,0.7)';
    ctx.beginPath(); ctx.roundRect(0, 0, canvasW, 46, [0,0,12,12]); ctx.fill();
    // Thin color accent line
    ctx.fillStyle = world.platformEdge || '#6aba4a';
    ctx.fillRect(0, 44, canvasW, 2);

    // Character portrait
    Sprites.drawCharacter(ctx, player.charName, 6, 3, 30, 38, 'idle', Math.floor(Date.now()/60), true);
    // Portrait frame
    ctx.strokeStyle = world.platformEdge || '#6aba4a';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.roundRect(5,2,32,40,4); ctx.stroke();

    // Health hearts
    const hp=player.health, maxHp=player.maxHealth;
    for(let i=0;i<maxHp;i++){
      const hx=44+i*22, hy=8;
      if(i<hp){
        // Filled heart
        ctx.fillStyle='#ff4466';
        ctx.beginPath();
        ctx.moveTo(hx+8,hy+4);
        ctx.bezierCurveTo(hx+8,hy+1,hx+2,hy+1,hx+2,hy+7);
        ctx.bezierCurveTo(hx+2,hy+12,hx+8,hy+16,hx+8,hy+18);
        ctx.bezierCurveTo(hx+8,hy+16,hx+14,hy+12,hx+14,hy+7);
        ctx.bezierCurveTo(hx+14,hy+1,hx+8,hy+1,hx+8,hy+4);
        ctx.fill();
        ctx.fillStyle='rgba(255,255,255,0.4)';
        ctx.beginPath(); ctx.ellipse(hx+5,hy+5,2,2,0,0,Math.PI*2); ctx.fill();
      } else {
        ctx.strokeStyle='#553344'; ctx.lineWidth=1.5;
        ctx.beginPath();
        ctx.moveTo(hx+8,hy+4);
        ctx.bezierCurveTo(hx+8,hy+1,hx+2,hy+1,hx+2,hy+7);
        ctx.bezierCurveTo(hx+2,hy+12,hx+8,hy+16,hx+8,hy+18);
        ctx.bezierCurveTo(hx+8,hy+16,hx+14,hy+12,hx+14,hy+7);
        ctx.bezierCurveTo(hx+14,hy+1,hx+8,hy+1,hx+8,hy+4);
        ctx.stroke();
      }
    }

    // Gems counter
    const gemX = 44 + maxHp*22 + 8;
    ctx.fillStyle='#FFD700';
    ctx.font='bold 11px Nunito,Arial'; ctx.textBaseline='middle';
    // Diamond icon
    ctx.beginPath();
    ctx.moveTo(gemX+6,6); ctx.lineTo(gemX+12,13); ctx.lineTo(gemX+6,20); ctx.lineTo(gemX,13); ctx.closePath(); ctx.fill();
    ctx.fillStyle='#fff'; ctx.font='bold 12px Nunito,Arial';
    ctx.fillText(player.gems, gemX+16, 14);

    // Score
    const scoreX = gemX + 42;
    ctx.fillStyle='#FFD93D';
    ctx.font='bold 12px Nunito,Arial'; ctx.textBaseline='middle';
    ctx.fillText(`⭐ ${player.score}`, scoreX, 14);

    // Level timer
    const elapsed = Math.floor(player.levelTime || 0);
    const mm = String(Math.floor(elapsed/60)).padStart(2,'0');
    const ss = String(elapsed%60).padStart(2,'0');
    ctx.fillStyle='rgba(255,255,255,0.75)'; ctx.font='11px Nunito,Arial';
    ctx.textAlign='center';
    ctx.fillText(`${world.name}  LV.${String(levelNum).padStart(2,'0')}`, canvasW/2, 14);
    ctx.fillText(`⏱ ${mm}:${ss}`, canvasW/2, 30);

    // Power-up indicator (right side)
    if(player.powerup){
      const icons={speed:'⚡',shield:'🛡',doublejump:'✦',star:'⭐'};
      const col={speed:'#FFD93D',shield:'#48C6EF',doublejump:'#a855f7',star:'#FF6B35'};
      const pct=Math.max(0,player.powerupTimer/8);
      const px=canvasW-55;
      ctx.fillStyle=col[player.powerup]||'#FFD93D';
      // Timer arc
      ctx.beginPath(); ctx.arc(px+12,22,14,-(Math.PI/2),-(Math.PI/2)+pct*Math.PI*2,false);
      ctx.lineTo(px+12,22); ctx.closePath();
      ctx.globalAlpha=0.35; ctx.fill(); ctx.globalAlpha=1;
      ctx.strokeStyle=col[player.powerup]; ctx.lineWidth=2;
      ctx.beginPath(); ctx.arc(px+12,22,14,0,Math.PI*2); ctx.stroke();
      ctx.font='14px Arial'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillStyle='#fff'; ctx.fillText(icons[player.powerup]||'★',px+12,22);
    }

    // Lives (right edge)
    ctx.textAlign='right'; ctx.textBaseline='middle';
    ctx.fillStyle='rgba(255,255,255,0.8)'; ctx.font='bold 12px Nunito,Arial';
    ctx.fillText(`✦×${player.lives}`, canvasW-6, 14);
    ctx.fillStyle='rgba(255,255,255,0.35)'; ctx.font='10px Arial';
    ctx.fillText('[P]Pause', canvasW-6, 32);

    ctx.restore();
  },

  drawDeathOverlay(ctx, W, H, timer) {
    const alpha = Math.max(0, 1 - timer/1.5);
    ctx.save();
    // Red vignette
    const vgn=ctx.createRadialGradient(W/2,H/2,H*0.2,W/2,H/2,H*0.8);
    vgn.addColorStop(0,`rgba(100,0,0,${alpha*0.3})`);
    vgn.addColorStop(1,`rgba(180,0,0,${alpha*0.7})`);
    ctx.fillStyle=vgn; ctx.fillRect(0,0,W,H);
    if(timer>1.2){
      ctx.font='bold 40px Fredoka One,Arial';
      ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillStyle=`rgba(255,255,255,${(timer-1.2)*2.5})`;
      ctx.fillText('Oh no!',W/2,H/2-8);
      ctx.font='18px Nunito,Arial';
      ctx.fillStyle=`rgba(255,200,180,${(timer-1.2)*2})`;
      ctx.fillText('Respawning...', W/2, H/2+28);
    }
    ctx.restore();
  }
};
