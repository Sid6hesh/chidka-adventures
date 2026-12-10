/* ===== ENTITIES: Player, Enemies, Collectibles, Hazards ===== */

// ===== PLAYER =====
class Player {
  constructor(x, y, charName) {
    this.x = x; this.y = y;
    this.w = 28; this.h = 44;
    this.vx = 0; this.vy = 0;
    this.charName = charName;
    this.onGround = false;
    this.facingRight = true;
    this.state = 'idle';
    this.frame = 0;
    this.animTimer = 0;
    // Stats
    this.health = 3; this.maxHealth = 3;
    this.lives = 3;
    this.score = 0;
    this.gems = 0;
    // Physics params per character
    this._initCharStats(charName);
    // Jump
    this.jumpHeld = false;
    this.jumpHoldTime = 0;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.canDoubleJump = false;
    this.doubleJumpUsed = false;
    // Power-ups
    this.powerup = null; this.powerupTimer = 0;
    this.invincible = false; this.invincibleTimer = 0;
    this.shield = false;
    this.hasDoubleJump = false;
    // State
    this.dead = false; this.deadTimer = 0;
    this.landing = false; this.landTimer = 0;
    this.stomping = false; this.stompTimer = 0;
    this.damaged = false; this.damagedTimer = 0;
    this.victory = false;
    // Checkpoint
    this.checkpointX = x; this.checkpointY = y;
    // Level timing
    this.levelTime = 0;
  }

  _initCharStats(name) {
    // Each character has genuinely different gameplay feel
    const stats = {
      // HAPPY: High bouncy jump, moderate speed. Bonus: auto-bounce on stomp (higher bounce)
      happy:  { speed:230, runMult:1.6,  jumpV:-510, weight:0.95, stompBounce:-400 },
      // CHIDKA: Slow but powerful. Bonus: stomp stuns nearby enemies in radius
      chidka: { speed:200, runMult:1.45, jumpV:-440, weight:1.2,  stompBounce:-280, stompRadius:60 },
      // LAILA: Fastest character, great air control. Bonus: faster acceleration
      laila:  { speed:280, runMult:1.9,  jumpV:-470, weight:0.9,  accelMult:1.4 },
      // AAKU: Double jump native, good all-around. Bonus: hasDoubleJump always
      aaku:   { speed:240, runMult:1.65, jumpV:-470, weight:0.95, hasDoubleJump:true, stompBounce:-340 },
    };
    const s = stats[name] || stats.happy;
    this.speed = s.speed;
    this.runMult = s.runMult;
    this.baseJumpV = s.jumpV;
    this.weight = s.weight;
    this.stompBounce = s.stompBounce || -320;
    this.stompRadius = s.stompRadius || 0;   // Chidka area stomp
    this.accelMult = s.accelMult || 1.0;     // Laila faster accel
    if (s.hasDoubleJump) this.hasDoubleJump = true;
  }

  update(dt, input, platforms, level) {
    if (this.dead) {
      this.deadTimer -= dt;
      this.state = 'death';
      return;
    }
    if (this.victory) { this.state = 'victory'; this._animate(dt); return; }

    this.levelTime += dt;
    this.frame += dt * 60;
    this._animate(dt);

    // Timers
    if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;
    if (this.damagedTimer > 0) this.damagedTimer -= dt;
    if (this.invincibleTimer > 0) { this.invincibleTimer -= dt; if (this.invincibleTimer <= 0) this.invincible = false; }
    if (this.landTimer > 0) { this.landTimer -= dt; if (this.landTimer <= 0) this.landing = false; }
    if (this.stompTimer > 0) { this.stompTimer -= dt; if (this.stompTimer <= 0) this.stomping = false; }
    if (this.powerupTimer > 0) {
      this.powerupTimer -= dt;
      if (this.powerupTimer <= 0) this._expirePowerup();
    }

    // Movement — Laila gets accelMult bonus
    const isRun = input.axis.run;
    const maxSpd = this.speed * (isRun ? this.runMult : 1) * (this.powerup === 'speed' ? 1.6 : 1);
    const accel = (this.onGround ? 1800 : 900) * this.accelMult;
    const friction = this.onGround ? 1400 : 400;

    if (input.axis.left) {
      this.vx -= accel * dt;
      this.facingRight = false;
    } else if (input.axis.right) {
      this.vx += accel * dt;
      this.facingRight = true;
    } else {
      // Friction
      if (this.vx > 0) { this.vx -= friction * dt; if (this.vx < 0) this.vx = 0; }
      else if (this.vx < 0) { this.vx += friction * dt; if (this.vx > 0) this.vx = 0; }
    }
    this.vx = Utils.clamp(this.vx, -maxSpd, maxSpd);

    // Jump buffering
    if (input.axis.jumpJP) this.jumpBuffer = 0.1;

    // Jumping
    const canJump = this.onGround || this.coyoteTimer > 0;
    if (this.jumpBuffer > 0 && canJump && !this.jumpHeld) {
      this.vy = this.baseJumpV;
      this.jumpHeld = true;
      this.jumpHoldTime = 0;
      this.jumpBuffer = 0;
      this.coyoteTimer = 0;
      this.doubleJumpUsed = false;
      AudioManager.sfx.jump();
    }
    // Variable jump height
    if (input.axis.jump && this.jumpHeld && this.vy < 0) {
      this.jumpHoldTime += dt;
      if (this.jumpHoldTime < 0.18) {
        this.vy += 300 * dt; // hold reduces gravity effect
      } else { this.jumpHeld = false; }
    }
    if (!input.axis.jump) this.jumpHeld = false;

    // Double jump (Aaku or power-up)
    if ((this.hasDoubleJump || this.powerup === 'doublejump') && input.axis.jumpJP && !this.onGround && !this.doubleJumpUsed) {
      this.vy = this.baseJumpV * 0.85;
      this.doubleJumpUsed = true;
      this.jumpHeld = false;
      AudioManager.sfx.jump();
      Particles.spawnBurst(this.x + this.w/2, this.y + this.h/2, 6, { color:'#a855f7', size:4, minSpeed:2, maxSpeed:5 });
    }

    // Crouching
    if (input.axis.down && this.onGround) {
      this.state = 'crouch';
      this.vx *= 0.7;
    }
  }

  _animate(dt) {
    if (this.dead) { this.state = 'death'; return; }
    if (this.victory) { this.state = 'victory'; return; }
    if (this.landing) { this.state = 'land'; return; }
    if (this.stomping) { this.state = 'stomp'; return; }
    if (this.damagedTimer > 0) { this.state = 'damage'; return; }
    if (!this.onGround) {
      this.state = this.vy < 0 ? 'jump' : 'fall';
    } else if (Math.abs(this.vx) > 10) {
      this.state = Math.abs(this.vx) > this.speed * 1.2 ? 'run' : 'walk';
    } else {
      this.state = 'idle';
    }
  }

  takeDamage(amt = 1) {
    if (this.invincible || this.damagedTimer > 0) return;
    if (this.shield) { this.shield = false; this.powerup = null; AudioManager.sfx.hit(); return; }
    this.health -= amt;
    this.damagedTimer = 1.2;
    this.invincibleTimer = 1.5;
    this.invincible = true;
    this.vx = this.facingRight ? -200 : 200;
    this.vy = -220;
    AudioManager.sfx.hit();
    Particles.spawnHit(this.x + this.w/2, this.y + this.h/2);
    if (this.health <= 0) this.die();
  }

  die() {
    this.dead = true; this.deadTimer = 1.8;
    this.vx = 0; this.vy = -300;
    AudioManager.sfx.death();
  }

  activatePowerup(kind) {
    this.powerup = kind;
    this.powerupTimer = 8;
    AudioManager.sfx.powerup();
    Particles.spawnBurst(this.x+this.w/2, this.y+this.h/2, 12, { color:'#FFD700', size:5, minSpeed:3, maxSpeed:7 });
    if (kind === 'shield') { this.shield = true; }
    if (kind === 'star')   { this.invincible = true; this.invincibleTimer = 8; }
  }

  _expirePowerup() {
    if (this.powerup === 'star') this.invincible = false;
    this.powerup = null; this.shield = false;
  }

  setCheckpoint(x, y) {
    this.checkpointX = x; this.checkpointY = y;
    AudioManager.sfx.checkpoint();
    Particles.spawnCheckpoint(x, y);
  }

  respawn() {
    this.x = this.checkpointX; this.y = this.checkpointY;
    this.vx = 0; this.vy = 0;
    this.dead = false; this.deadTimer = 0;
    this.health = this.maxHealth;
    this.damagedTimer = 0;
    this.invincible = true; this.invincibleTimer = 2;
    this.doubleJumpUsed = false;
  }

  draw(ctx, camX, camY) {
    const sx = this.x - camX;
    const sy = this.y - camY;
    // Invincibility flicker
    if (this.invincible && this.invincibleTimer > 0) {
      if (Math.floor(this.invincibleTimer * 12) % 2 === 0) return;
    }
    const alpha = this.dead ? Math.max(0, this.deadTimer / 1.8) : 1;
    Sprites.drawCharacter(ctx, this.charName, sx, sy, this.w, this.h, this.state, Math.floor(this.frame), this.facingRight, alpha);

    // Power-up aura
    if (this.powerup === 'shield' || this.shield) {
      ctx.save();
      ctx.strokeStyle = '#48C6EF'; ctx.lineWidth = 3;
      ctx.globalAlpha = 0.5 + Math.sin(Date.now()/200)*0.3;
      ctx.beginPath(); ctx.arc(sx+this.w/2, sy+this.h/2, this.w*0.7, 0, Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    if (this.powerup === 'star') {
      ctx.save();
      ctx.strokeStyle = '#FFD700'; ctx.lineWidth = 2;
      ctx.globalAlpha = 0.4 + Math.sin(Date.now()/100)*0.4;
      ctx.beginPath(); ctx.arc(sx+this.w/2, sy+this.h/2, this.w*0.75, 0, Math.PI*2); ctx.stroke();
      ctx.restore();
    }
    if (this.powerup === 'speed') {
      ctx.save();
      ctx.globalAlpha = 0.3;
      ctx.fillStyle = '#FFD700';
      for(let t=1;t<3;t++) {
        ctx.fillRect(sx - t*8*(this.facingRight?1:-1) - this.w/2, sy+this.h*0.4, this.w*0.4, this.h*0.2);
      }
      ctx.restore();
    }
  }
}

// ===== ENEMY =====
class Enemy {
  constructor(cfg, world) {
    this.x = cfg.x; this.y = cfg.y;
    this.enemyType = cfg.enemyType || 'walker';
    this.dir = cfg.dir || 1;
    this.world = world;
    this.dead = false; this.deadTimer = 0;
    this.frame = 0;
    this._init();
  }

  _init() {
    switch(this.enemyType) {
      case 'walker':
        this.w=24; this.h=24; this.speed=60; this.vx=this.speed*this.dir; this.vy=0;
        this.color='#e74c3c'; this.eyeColor='#fff';
        break;
      case 'patrol':
        this.w=26; this.h=28; this.speed=80; this.vx=this.speed*this.dir; this.vy=0;
        this.color='#e67e22'; this.eyeColor='#fff';
        this.patrolRange=120; this.startX=this.x; this.patrolTimer=0;
        break;
      case 'flyer':
        this.w=28; this.h=20; this.speed=50; this.vx=this.speed*this.dir; this.vy=0;
        this.color='#8e44ad'; this.eyeColor='#ffe';
        this.flyAmplitude=40; this.flyFreq=1.5; this.startY=this.y; this.flyTimer=0;
        break;
    }
    this.onGround = false;
  }

  update(dt, platforms) {
    if (this.dead) {
      this.deadTimer -= dt;
      this.vy += 600 * dt;
      this.y += this.vy * dt;
      return;
    }
    this.frame += dt * 60;

    if (this.enemyType === 'flyer') {
      this.flyTimer += dt;
      this.y = this.startY + Math.sin(this.flyTimer * this.flyFreq * Math.PI * 2) * this.flyAmplitude;
      this.x += this.vx * dt;
      // Reverse on boundary
      if (this.vx > 0 && this.x > this.startX + 200) this.vx = -this.speed;
      if (this.vx < 0 && this.x < this.startX - 200) this.vx = this.speed;
      return;
    }

    // Patrol enemy reversal
    if (this.enemyType === 'patrol') {
      if (Math.abs(this.x - this.startX) > this.patrolRange) {
        this.vx *= -1; this.dir *= -1;
      }
    }

    this.vy += 900 * dt * 1.0; // gravity
    this.x += this.vx * dt;
    this.y += this.vy * dt;

    // Collision with platforms
    this.onGround = false;
    for (const p of platforms) {
      if (!p.active) continue;
      const px = p.x, py = p.y, pw = p.w, ph = p.h;
      if (Utils.rectsOverlap(this.x, this.y, this.w, this.h, px, py, pw, ph)) {
        const overlapX = Math.min(this.x+this.w-px, px+pw-this.x);
        const overlapY = Math.min(this.y+this.h-py, py+ph-this.y);
        if (overlapY < overlapX) {
          if (this.vy >= 0 && this.y+this.h <= py+ph) {
            this.y = py - this.h; this.vy = 0; this.onGround = true;
          }
        } else {
          this.vx *= -1; this.dir *= -1; this.x += this.vx * dt * 2;
        }
      }
    }
    // Turn at edges (prevent walking off platforms for walkers)
    if (this.onGround && this.enemyType === 'walker') {
      const edgeX = this.dir > 0 ? this.x + this.w + 2 : this.x - 2;
      let hasPlatformBelow = false;
      for (const p of platforms) {
        if (!p.active) continue;
        if (edgeX >= p.x && edgeX <= p.x+p.w && Math.abs(this.y+this.h - p.y) < 8) {
          hasPlatformBelow = true; break;
        }
      }
      if (!hasPlatformBelow) { this.vx *= -1; this.dir *= -1; }
    }
  }

  stomp() {
    this.dead = true; this.deadTimer = 0.5;
    this.vy = -200; this.vx = 0;
    AudioManager.sfx.stomp();
    Particles.spawnStomp(this.x+this.w/2, this.y+this.h/2);
    return 100;
  }

  draw(ctx, camX, camY) {
    const sx = this.x - camX, sy = this.y - camY;
    const alpha = this.dead ? Math.max(0, this.deadTimer / 0.5) : 1;
    ctx.globalAlpha = alpha;
    const bob = Math.sin(this.frame * 0.15) * 2;

    if (this.enemyType === 'walker') {
      this._drawWalker(ctx, sx, sy + bob);
    } else if (this.enemyType === 'patrol') {
      this._drawPatrol(ctx, sx, sy + bob);
    } else if (this.enemyType === 'flyer') {
      this._drawFlyer(ctx, sx, sy + Math.sin(this.frame*0.1)*3);
    }
    ctx.globalAlpha = 1;
  }

  _drawWalker(ctx, sx, sy) {
    const wc = this.world?.platformColor || '#e74c3c';
    ctx.fillStyle = this.color;
    // Body
    ctx.beginPath(); ctx.roundRect(sx, sy, this.w, this.h, 4); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.stroke();
    // Eyes
    ctx.fillStyle = this.eyeColor;
    ctx.beginPath(); ctx.arc(sx+7, sy+8, 4, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx+this.w-7, sy+8, 4, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#222';
    const eyeOff = this.dir > 0 ? 1.5 : -1.5;
    ctx.beginPath(); ctx.arc(sx+7+eyeOff, sy+8, 2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx+this.w-7+eyeOff, sy+8, 2, 0, Math.PI*2); ctx.fill();
    // Angry brows
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(sx+3,sy+3); ctx.lineTo(sx+11,sy+5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx+this.w-3,sy+3); ctx.lineTo(sx+this.w-11,sy+5); ctx.stroke();
    // Mouth zigzag
    ctx.beginPath();
    ctx.moveTo(sx+5, sy+16);
    for(let i=0;i<3;i++) {
      ctx.lineTo(sx+5+i*5+2.5, sy+14);
      ctx.lineTo(sx+5+(i+1)*5, sy+16);
    }
    ctx.strokeStyle = '#333'; ctx.stroke();
    // Feet
    ctx.fillStyle = '#555';
    const walkOff = Math.sin(this.frame*0.3)*3;
    ctx.fillRect(sx+2, sy+this.h-4+walkOff, 8, 5);
    ctx.fillRect(sx+this.w-10, sy+this.h-4-walkOff, 8, 5);
  }

  _drawPatrol(ctx, sx, sy) {
    ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.roundRect(sx, sy, this.w, this.h, 4); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.stroke();
    // Shell pattern
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    ctx.beginPath(); ctx.arc(sx+this.w/2, sy+this.h/2-2, 8, 0, Math.PI*2); ctx.fill();
    // Eyes
    ctx.fillStyle = this.eyeColor;
    ctx.beginPath(); ctx.arc(sx+8, sy+10, 4, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx+this.w-8, sy+10, 4, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(sx+8+this.dir*1.5, sy+10, 2, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx+this.w-8+this.dir*1.5, sy+10, 2, 0, Math.PI*2); ctx.fill();
    // Antennae
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(sx+8,sy+2); ctx.lineTo(sx+4,sy-5); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sx+this.w-8,sy+2); ctx.lineTo(sx+this.w-4,sy-5); ctx.stroke();
  }

  _drawFlyer(ctx, sx, sy) {
    const wing = Math.sin(this.frame * 0.25) * 8;
    // Wings
    ctx.fillStyle = 'rgba(156,39,176,0.6)';
    ctx.beginPath();
    ctx.moveTo(sx+this.w/2, sy+this.h/2);
    ctx.quadraticCurveTo(sx-10, sy+wing, sx-5, sy+this.h/2+10);
    ctx.closePath(); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(sx+this.w/2, sy+this.h/2);
    ctx.quadraticCurveTo(sx+this.w+10, sy+wing, sx+this.w+5, sy+this.h/2+10);
    ctx.closePath(); ctx.fill();
    // Body
    ctx.fillStyle = this.color;
    ctx.beginPath(); ctx.ellipse(sx+this.w/2, sy+this.h/2, this.w/2-2, this.h/2-1, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#333'; ctx.lineWidth = 1.5; ctx.stroke();
    // Eyes
    ctx.fillStyle = this.eyeColor;
    ctx.beginPath(); ctx.arc(sx+this.w/2-5, sy+this.h/2-2, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx+this.w/2+5, sy+this.h/2-2, 3, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(sx+this.w/2-4+this.dir, sy+this.h/2-2, 1.5, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(sx+this.w/2+6+this.dir, sy+this.h/2-2, 1.5, 0, Math.PI*2); ctx.fill();
  }
}

// ===== GEM =====
class Gem {
  constructor(cfg) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = 18; this.h = 18;
    this.collected = false;
    this.frame = Math.random() * 100;
    this.value = 10;
    this.baseY = cfg.y;
  }
  update(dt) {
    this.frame += dt * 60;
    this.y = this.baseY + Math.sin(this.frame * 0.05) * 4;
  }
  draw(ctx, camX, camY) {
    if (this.collected) return;
    const sx = this.x - camX, sy = this.y - camY;
    const glow = Math.sin(this.frame * 0.06) * 0.3 + 0.7;
    ctx.save();
    ctx.shadowColor = '#FFD700'; ctx.shadowBlur = 10 * glow;
    // Diamond shape
    ctx.fillStyle = `rgba(255,215,0,${glow})`;
    ctx.beginPath();
    ctx.moveTo(sx+9, sy); ctx.lineTo(sx+18, sy+9);
    ctx.lineTo(sx+9, sy+18); ctx.lineTo(sx, sy+9);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#FFF8'; ctx.lineWidth = 1; ctx.stroke();
    // Inner shine
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath();
    ctx.moveTo(sx+9, sy+3); ctx.lineTo(sx+14, sy+8);
    ctx.lineTo(sx+9, sy+7); ctx.lineTo(sx+4, sy+8);
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
}

// ===== HEART =====
class Heart {
  constructor(cfg) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = 18; this.h = 18;
    this.collected = false;
    this.frame = Math.random() * 100;
    this.baseY = cfg.y;
  }
  update(dt) {
    this.frame += dt * 60;
    this.y = this.baseY + Math.sin(this.frame * 0.05) * 3;
  }
  draw(ctx, camX, camY) {
    if (this.collected) return;
    const sx = this.x - camX, sy = this.y - camY;
    ctx.save();
    ctx.shadowColor = '#ff4444'; ctx.shadowBlur = 8;
    ctx.fillStyle = '#ff4444';
    ctx.beginPath();
    ctx.moveTo(sx+9, sy+4);
    ctx.bezierCurveTo(sx+9, sy+1, sx+3, sy+1, sx+3, sy+7);
    ctx.bezierCurveTo(sx+3, sy+12, sx+9, sy+16, sx+9, sy+18);
    ctx.bezierCurveTo(sx+9, sy+16, sx+15, sy+12, sx+15, sy+7);
    ctx.bezierCurveTo(sx+15, sy+1, sx+9, sy+1, sx+9, sy+4);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(sx+6, sy+6, 2, 2.5, -0.5, 0, Math.PI*2); ctx.fill();
    ctx.restore();
  }
}

// ===== POWERUP =====
class Powerup {
  constructor(cfg) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = 22; this.h = 22;
    this.kind = cfg.kind || 'speed';
    this.collected = false;
    this.frame = Math.random() * 100;
    this.baseY = cfg.y;
  }
  update(dt) {
    this.frame += dt * 60;
    this.y = this.baseY + Math.sin(this.frame * 0.06) * 4;
  }
  draw(ctx, camX, camY) {
    if (this.collected) return;
    const sx = this.x - camX, sy = this.y - camY;
    const colors = { speed:'#FFD700', shield:'#48C6EF', doublejump:'#a855f7', star:'#FF6B35' };
    const icons  = { speed:'⚡', shield:'🛡', doublejump:'◈', star:'✦' };
    const col = colors[this.kind] || '#FFD700';
    ctx.save();
    ctx.shadowColor = col; ctx.shadowBlur = 12;
    ctx.fillStyle = col;
    ctx.beginPath();
    Utils.drawRoundRect(ctx, sx, sy, this.w, this.h, 5);
    ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5;
    ctx.beginPath();
    Utils.drawRoundRect(ctx, sx, sy, this.w, this.h, 5);
    ctx.stroke();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px Arial'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(icons[this.kind] || '★', sx+this.w/2, sy+this.h/2);
    ctx.restore();
  }
}

// ===== CHECKPOINT =====
class Checkpoint {
  constructor(cfg) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = 20; this.h = 36;
    this.activated = false;
    this.frame = 0;
    this.animTimer = 0;
  }
  update(dt) {
    this.frame += dt * 60;
    if (this.animTimer > 0) this.animTimer -= dt;
  }
  activate() {
    this.activated = true; this.animTimer = 1;
  }
  draw(ctx, camX, camY) {
    const sx = this.x - camX, sy = this.y - camY;
    const glow = this.activated ? '#4CFF6E' : '#FFD700';
    ctx.save();
    ctx.shadowColor = glow; ctx.shadowBlur = this.activated ? 15 : 6;
    // Flag pole
    ctx.fillStyle = '#888';
    ctx.fillRect(sx+9, sy, 3, this.h);
    // Flag
    const flagBob = Math.sin(this.frame * 0.08) * 3;
    ctx.fillStyle = this.activated ? '#4CFF6E' : '#FFD700';
    ctx.beginPath();
    ctx.moveTo(sx+12, sy+2);
    ctx.lineTo(sx+22, sy+8+flagBob);
    ctx.lineTo(sx+12, sy+14);
    ctx.closePath(); ctx.fill();
    // Star on top
    ctx.fillStyle = this.activated ? '#fff' : '#FFD700';
    ctx.font = '10px Arial'; ctx.textAlign = 'center';
    ctx.fillText('★', sx+10, sy-2);
    ctx.restore();
  }
}

// ===== GOAL =====
class Goal {
  constructor(cfg) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = 32; this.h = 64;
    this.frame = 0;
    this.reached = false;
  }
  update(dt) { this.frame += dt * 60; }
  draw(ctx, camX, camY) {
    const sx = this.x - camX, sy = this.y - camY;
    ctx.save();
    ctx.shadowColor = '#FFD700'; ctx.shadowBlur = 20;
    // Pole
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(sx+14, sy, 4, this.h);
    // Spinning flag
    const wave = Math.sin(this.frame * 0.06) * 4;
    const grad = ctx.createLinearGradient(sx+18, sy, sx+40, sy+20);
    grad.addColorStop(0, '#FF6B35');
    grad.addColorStop(1, '#FFD700');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(sx+18, sy+4);
    ctx.quadraticCurveTo(sx+36, sy+6+wave, sx+38, sy+16+wave);
    ctx.quadraticCurveTo(sx+36, sy+22+wave, sx+18, sy+24);
    ctx.closePath(); ctx.fill();
    // Star burst
    ctx.fillStyle = '#FFD700';
    ctx.font = 'bold 18px Arial'; ctx.textAlign = 'center';
    const starScale = 1 + Math.sin(this.frame*0.1)*0.15;
    ctx.save(); ctx.scale(starScale, starScale);
    ctx.fillText('★', (sx+16)/starScale, (sy-8)/starScale);
    ctx.restore();
    ctx.restore();
  }
}

// ===== HAZARD =====
class Hazard {
  constructor(cfg, world) {
    this.x = cfg.x; this.y = cfg.y;
    this.w = cfg.w || 32; this.h = cfg.h || 12;
    this.kind = cfg.kind || 'spike';
    this.world = world;
    this.frame = Math.random() * 100;
  }
  update(dt) { this.frame += dt * 60; }
  draw(ctx, camX, camY) {
    const sx = this.x - camX, sy = this.y - camY;
    ctx.save();
    if (this.kind === 'spike') {
      ctx.fillStyle = '#aaa';
      const count = Math.floor(this.w / 12);
      for (let i = 0; i < count; i++) {
        const cx = sx + i * 12 + 6;
        ctx.beginPath(); ctx.moveTo(cx-6,sy+this.h); ctx.lineTo(cx,sy); ctx.lineTo(cx+6,sy+this.h); ctx.closePath(); ctx.fill();
        ctx.strokeStyle = '#666'; ctx.lineWidth = 1; ctx.stroke();
      }
    } else if (this.kind === 'lava') {
      const lavaAnim = Math.sin(this.frame * 0.08) * 3;
      const grad = ctx.createLinearGradient(sx,sy,sx,sy+this.h);
      grad.addColorStop(0,'#FF4500'); grad.addColorStop(1,'#8B0000');
      ctx.fillStyle = grad;
      ctx.fillRect(sx, sy, this.w, this.h);
      // Bubbles
      ctx.fillStyle = '#FF6B35';
      for (let b=0;b<Math.floor(this.w/18);b++) {
        const bx = sx + 9 + b*18;
        const by = sy + lavaAnim + b*3 % 4;
        ctx.beginPath(); ctx.arc(bx, by, 3, 0, Math.PI*2); ctx.fill();
      }
    }
    ctx.restore();
  }
}
