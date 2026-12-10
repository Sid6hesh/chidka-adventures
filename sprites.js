/* ===== SPRITE RENDERER - Procedural pixel-art characters ===== */
const Sprites = (() => {

  // Color palettes per character
  const PALETTES = {
    happy: {
      skin:'#FFD97D', hair:'#FF6B35', shirt:'#4CAF50', pants:'#2196F3',
      shoes:'#795548', eye:'#1565C0', mouth:'#E53935', outline:'#333'
    },
    chidka: {
      skin:'#D4956A', hair:'#212121', shirt:'#E53935', pants:'#37474F',
      shoes:'#212121', eye:'#E53935', mouth:'#BF360C', outline:'#111'
    },
    laila: {
      skin:'#FFCC80', hair:'#7B1FA2', shirt:'#00BCD4', pants:'#FF9800',
      shoes:'#5D4037', eye:'#6A1B9A', mouth:'#E91E63', outline:'#333'
    },
    aaku: {
      skin:'#FFAB76', hair:'#1565C0', shirt:'#FDD835', pants:'#9C27B0',
      shoes:'#F44336', eye:'#1565C0', mouth:'#D32F2F', outline:'#333'
    }
  };

  // Draw a character onto a canvas context at given position, scale, state, frame
  function drawCharacter(ctx, charName, x, y, w, h, state='idle', frame=0, facingRight=true, alpha=1) {
    const pal = PALETTES[charName] || PALETTES.happy;
    ctx.save();
    ctx.globalAlpha = alpha;
    if (!facingRight) {
      ctx.scale(-1, 1);
      x = -x - w;
    }
    _drawChar(ctx, charName, pal, x, y, w, h, state, frame);
    ctx.restore();
  }

  function _drawChar(ctx, name, p, x, y, w, h, state, frame) {
    // Squash & stretch per state
    let scaleX = w / 32;
    let scaleY = h / 48;
    let originY = y;

    if (state === 'land') {
      scaleX = (w / 32) * 1.35;
      scaleY = (h / 48) * 0.65;
      originY = y + h * 0.35; // anchor feet
    } else if (state === 'jump' || state === 'fall') {
      scaleX = (w / 32) * 0.85;
      scaleY = (h / 48) * 1.15;
    } else if (state === 'damage') {
      scaleX = (w / 32) * (1 + Math.sin(frame * 0.8) * 0.15);
    }

    const offsetX = (w - scaleX * 32) / 2;

    ctx.save();
    ctx.translate(x + offsetX, originY);
    ctx.scale(scaleX, scaleY);

    const bob = (state === 'walk') ? Math.sin(frame * 0.9) * 2.2 :
                (state === 'run')  ? Math.sin(frame * 1.2) * 3.0 : 0;
    const breathe = (state === 'idle') ? Math.sin(frame * 0.04) * 0.8 : 0;
    const jumpOff = (state === 'jump') ? -5 : (state === 'fall') ? 4 : 0;
    const sq = (state === 'crouch') ? 7 : (state === 'land') ? 5 : 0;

    const headY = 2 + bob * 0.3 + jumpOff * 0.5 - sq * 0.3 + breathe;
    _head(ctx, p, name, state, frame, headY, sq);

    const bodyY = 18 + bob * 0.1 - sq + breathe * 0.5;
    _body(ctx, p, name, state, frame, bodyY, sq);

    const legY = 30 + sq * 0.5;
    _legs(ctx, p, name, state, frame, legY, sq);
    _arms(ctx, p, name, state, frame, bodyY, bob);

    ctx.restore();
  }

  function _head(ctx, p, name, state, frame, headY, sq) {
    // Base head shape
    let headW = 20, headH = 18;
    if (name === 'chidka') { headW = 22; headH = 20; } // bigger head for muscular
    if (sq > 0) { headH -= 2; headW += 2; } // squash on crouch

    const hx = (32 - headW) / 2;
    // Head fill
    ctx.fillStyle = p.skin;
    ctx.beginPath();
    ctx.roundRect(hx, headY, headW, headH, 4);
    ctx.fill();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(hx, headY, headW, headH, 4);
    ctx.stroke();

    // Hair
    ctx.fillStyle = p.hair;
    if (name === 'happy') {
      // Spiky happy hair
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(hx + 2 + i * 5, headY + 2);
        ctx.lineTo(hx + 4 + i * 5, headY - 4);
        ctx.lineTo(hx + 6 + i * 5, headY + 2);
        ctx.fill();
      }
      ctx.fillRect(hx, headY, headW, 5);
    } else if (name === 'chidka') {
      // Short flat hair with widow's peak
      ctx.fillRect(hx, headY, headW, 4);
      ctx.beginPath();
      ctx.moveTo(hx + headW/2 - 3, headY + 4);
      ctx.lineTo(hx + headW/2, headY + 7);
      ctx.lineTo(hx + headW/2 + 3, headY + 4);
      ctx.fill();
    } else if (name === 'laila') {
      // Long flowing hair
      ctx.fillRect(hx, headY, headW, 6);
      ctx.fillRect(hx - 2, headY + 4, 5, 14);
      ctx.fillRect(hx + headW - 3, headY + 4, 5, 14);
    } else if (name === 'aaku') {
      // Pigtails
      ctx.fillRect(hx, headY, headW, 5);
      ctx.beginPath();
      ctx.arc(hx - 2, headY + 2, 4, 0, Math.PI*2); ctx.fill();
      ctx.beginPath();
      ctx.arc(hx + headW + 2, headY + 2, 4, 0, Math.PI*2); ctx.fill();
    }

    // Eyes
    const eyeY = headY + 7;
    const blinkFrame = (state === 'idle' && frame % 120 > 115) ? 0.5 : 1;
    ctx.fillStyle = p.eye;
    // Left eye
    ctx.beginPath();
    ctx.ellipse(hx + 5, eyeY, 2.5, 2.5 * blinkFrame, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(hx + 6, eyeY - 0.5, 1, 1 * blinkFrame, 0, 0, Math.PI*2); ctx.fill();
    // Right eye
    ctx.fillStyle = p.eye;
    ctx.beginPath();
    ctx.ellipse(hx + headW - 5, eyeY, 2.5, 2.5 * blinkFrame, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.ellipse(hx + headW - 4, eyeY - 0.5, 1, 1 * blinkFrame, 0, 0, Math.PI*2); ctx.fill();

    // Eyebrows
    ctx.strokeStyle = p.hair; ctx.lineWidth = 1.5;
    if (name === 'chidka') {
      // Angry angled brows
      ctx.beginPath(); ctx.moveTo(hx+3, eyeY-4); ctx.lineTo(hx+8, eyeY-2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx+headW-3, eyeY-4); ctx.lineTo(hx+headW-8, eyeY-2); ctx.stroke();
    } else if (state === 'jump') {
      ctx.beginPath(); ctx.moveTo(hx+3, eyeY-5); ctx.lineTo(hx+8, eyeY-3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx+headW-3, eyeY-5); ctx.lineTo(hx+headW-8, eyeY-3); ctx.stroke();
    } else {
      ctx.beginPath(); ctx.moveTo(hx+3, eyeY-3); ctx.lineTo(hx+8, eyeY-4); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(hx+headW-3, eyeY-3); ctx.lineTo(hx+headW-8, eyeY-4); ctx.stroke();
    }

    // Mouth
    ctx.strokeStyle = p.mouth; ctx.lineWidth = 1.5;
    if (name === 'happy') {
      // Big smile always
      ctx.beginPath();
      ctx.arc(hx + headW/2, eyeY + 4, 5, 0.2, Math.PI - 0.2); ctx.stroke();
      // Teeth
      ctx.fillStyle = '#fff';
      ctx.fillRect(hx + headW/2 - 3, eyeY + 4, 7, 2);
    } else if (name === 'chidka') {
      // Frown / gritting teeth
      ctx.beginPath();
      ctx.moveTo(hx+5, eyeY+6); ctx.lineTo(hx+headW-5, eyeY+6); ctx.stroke();
      ctx.fillStyle = '#fff';
      for (let t=0;t<3;t++) ctx.fillRect(hx+5+t*4, eyeY+5, 3, 2);
    } else if (name === 'laila') {
      // Smirk
      ctx.beginPath();
      ctx.moveTo(hx+5, eyeY+5);
      ctx.quadraticCurveTo(hx+headW/2, eyeY+9, hx+headW-5, eyeY+4);
      ctx.stroke();
    } else {
      // Playful grin
      ctx.beginPath();
      ctx.arc(hx + headW/2, eyeY + 4, 4, 0.3, Math.PI - 0.3); ctx.stroke();
    }

    // Cheeks for happy/aaku
    if (name === 'happy' || name === 'aaku') {
      ctx.fillStyle = 'rgba(255,100,100,0.3)';
      ctx.beginPath(); ctx.ellipse(hx+3, eyeY+3, 3, 2, 0, 0, Math.PI*2); ctx.fill();
      ctx.beginPath(); ctx.ellipse(hx+headW-3, eyeY+3, 3, 2, 0, 0, Math.PI*2); ctx.fill();
    }
  }

  function _body(ctx, p, name, state, frame, bodyY, sq) {
    const bw = name === 'chidka' ? 22 : 18;
    const bh = name === 'chidka' ? 16 : (14 - sq);
    const bx = (32 - bw) / 2;

    ctx.fillStyle = p.shirt;
    ctx.beginPath();
    ctx.roundRect(bx, bodyY, bw, bh, 3);
    ctx.fill();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, bodyY, bw, bh, 3);
    ctx.stroke();

    // Shirt details
    if (name === 'happy') {
      // Smiley on shirt
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(bx + bw/2, bodyY + bh/2, 4, 0.3, Math.PI-0.3); ctx.stroke();
    } else if (name === 'chidka') {
      // Muscle lines
      ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(bx+bw/2,bodyY+2); ctx.lineTo(bx+bw/2,bodyY+bh-2); ctx.stroke();
      // Star badge
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = '6px serif'; ctx.fillText('★', bx+4, bodyY+9);
    } else if (name === 'laila') {
      // Diagonal stripe
      ctx.strokeStyle = 'rgba(255,255,255,0.3)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx+4, bodyY+2); ctx.lineTo(bx+bw-4, bodyY+bh-2); ctx.stroke();
    } else if (name === 'aaku') {
      // Star pattern
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.font = '7px serif';
      ctx.fillText('★', bx+3, bodyY+10);
      ctx.fillText('★', bx+bw-9, bodyY+7);
    }
  }

  function _legs(ctx, p, name, state, frame, legY, sq) {
    const legW = name === 'chidka' ? 10 : 8;
    const legH = 10 + sq;
    const legX1 = (32 - legW*2 - 2) / 2;
    const legX2 = legX1 + legW + 2;

    let leg1Y = legY, leg2Y = legY;
    if (state === 'walk' || state === 'run') {
      const swing = Math.sin(frame * 0.8) * 3;
      leg1Y += swing; leg2Y -= swing;
    }

    // Pants
    ctx.fillStyle = p.pants;
    ctx.beginPath(); ctx.roundRect(legX1, leg1Y, legW, legH, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(legX2, leg2Y, legW, legH, 2); ctx.fill();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1;
    ctx.strokeRect(legX1, leg1Y, legW, legH);
    ctx.strokeRect(legX2, leg2Y, legW, legH);

    // Shoes
    const shoeH = 4;
    ctx.fillStyle = p.shoes;
    ctx.beginPath(); ctx.roundRect(legX1-1, leg1Y+legH-1, legW+2, shoeH, 2); ctx.fill();
    ctx.beginPath(); ctx.roundRect(legX2-1, leg2Y+legH-1, legW+2, shoeH, 2); ctx.fill();
  }

  function _arms(ctx, p, name, state, frame, bodyY, bob) {
    const armW = name === 'chidka' ? 8 : 6;
    const armH = 12;
    const bw = name === 'chidka' ? 22 : 18;
    const bx = (32 - bw) / 2;

    let arm1Rot = 0, arm2Rot = 0;
    if (state === 'walk' || state === 'run') {
      arm1Rot = Math.sin(frame * 0.8) * 0.4;
      arm2Rot = -arm1Rot;
    } else if (state === 'jump') {
      arm1Rot = -0.5; arm2Rot = -0.5;
    } else if (state === 'crouch') {
      arm1Rot = 0.4; arm2Rot = 0.4;
    } else if (state === 'victory') {
      arm1Rot = -1; arm2Rot = -1;
    }

    // Left arm
    ctx.save();
    ctx.translate(bx - armW/2 + 2, bodyY + 2);
    ctx.rotate(arm1Rot);
    ctx.fillStyle = p.shirt;
    ctx.beginPath(); ctx.roundRect(0, 0, armW, armH, 2); ctx.fill();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(0, 0, armW, armH, 2); ctx.stroke();
    // Hand
    ctx.fillStyle = p.skin;
    ctx.beginPath(); ctx.arc(armW/2, armH, 3, 0, Math.PI*2); ctx.fill();
    ctx.restore();

    // Right arm
    ctx.save();
    ctx.translate(bx + bw - armW/2 - 2, bodyY + 2);
    ctx.rotate(arm2Rot);
    ctx.fillStyle = p.shirt;
    ctx.beginPath(); ctx.roundRect(0, 0, armW, armH, 2); ctx.fill();
    ctx.strokeStyle = p.outline; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.roundRect(0, 0, armW, armH, 2); ctx.stroke();
    ctx.fillStyle = p.skin;
    ctx.beginPath(); ctx.arc(armW/2, armH, 3, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }

  // Track active preview loops so we can cancel them on re-entry
  const _previewLoops = new Map();

  // Draw character preview on menu canvas
  function drawPreview(canvas, charName) {
    // Cancel any existing loop for this canvas
    if (_previewLoops.has(canvas)) {
      cancelAnimationFrame(_previewLoops.get(canvas));
      _previewLoops.delete(canvas);
    }

    const ctx = canvas.getContext('2d');
    const pal = PALETTES[charName] || PALETTES.happy;
    let frame = 0;
    let state = 'idle';
    const states = ['idle','walk','jump','idle'];
    let stateIdx = 0, stateTimer = 0;
    let rafId;

    function loop() {
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const CW = canvas.width, CH = canvas.height;

      // Themed gradient background per character
      const themes = {
        happy:  { bg:['#1a5a1a','#0d2a0d'], accent:'#52cc48', floor:'#2a7a24' },
        chidka: { bg:['#3a0a0a','#1a0505'], accent:'#ff3a3a', floor:'#4a1818' },
        laila:  { bg:['#0a1a3a','#050d1a'], accent:'#00d4e8', floor:'#1a2a5a' },
        aaku:   { bg:['#1a0a2a','#0a0514'], accent:'#ffdd44', floor:'#2a1040' },
      };
      const th = themes[charName] || themes.happy;
      const grad = ctx.createLinearGradient(0,0,0,CH);
      grad.addColorStop(0, th.bg[0]); grad.addColorStop(1, th.bg[1]);
      ctx.fillStyle = grad; ctx.fillRect(0,0,CW,CH);

      // Accent glow behind character
      const glow = ctx.createRadialGradient(CW/2, CH*0.5, 0, CW/2, CH*0.5, 60);
      glow.addColorStop(0, th.accent + '22'); glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle=glow; ctx.fillRect(0,0,CW,CH);

      // Floor
      ctx.fillStyle = th.floor;
      ctx.beginPath(); ctx.roundRect(10, CH-20, CW-20, 14, 6); ctx.fill();
      ctx.fillStyle = th.accent + '80';
      ctx.fillRect(10, CH-20, CW-20, 3);

      // Shadow
      ctx.save(); ctx.globalAlpha=0.4;
      ctx.fillStyle='#000';
      ctx.beginPath(); ctx.ellipse(CW/2, CH-14, 20, 5, 0, 0, Math.PI*2); ctx.fill();
      ctx.restore();

      drawCharacter(ctx, charName, (CW-72)/2, CH-130, 72, 108, state, frame, true);

      frame++;
      stateTimer++;
      if (stateTimer > 90) {
        stateTimer=0; stateIdx=(stateIdx+1)%states.length; state=states[stateIdx];
      }
      rafId = requestAnimationFrame(loop);
      _previewLoops.set(canvas, rafId);
    }
    rafId = requestAnimationFrame(loop);
    _previewLoops.set(canvas, rafId);
  }

  return { drawCharacter, drawPreview, PALETTES };
})();
