/* ===== PHYSICS & COLLISION SYSTEM ===== */
const Physics = (() => {
  const GRAVITY = 900; // px/s²
  const MAX_FALL = 800;
  const COYOTE_TIME = 0.1;

  function applyGravity(entity, dt) {
    if (!entity.onGround) {
      entity.vy += GRAVITY * entity.weight * dt;
      entity.vy = Math.min(entity.vy, MAX_FALL);
    }
  }

  function moveAndCollide(player, platforms, levelWidth, levelHeight) {
    // Fixed timestep for stable physics - use engine's stored dt
    const dt = player._physDt || (1/60);

    // --- HORIZONTAL ---
    const prevX = player.x;
    player.x += player.vx * dt;
    for (const p of platforms) {
      if (!p.active) continue;
      if (Utils.rectsOverlap(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)) {
        if (player.vx > 0) {
          player.x = p.x - player.w;
        } else if (player.vx < 0) {
          player.x = p.x + p.w;
        }
        player.vx = 0;
      }
    }

    // --- VERTICAL ---
    const wasOnGround = player.onGround;
    player.onGround = false;
    const prevY = player.y;
    player.y += player.vy * dt;

    for (const p of platforms) {
      if (!p.active) continue;
      if (Utils.rectsOverlap(player.x, player.y, player.w, player.h, p.x, p.y, p.w, p.h)) {
        // Landing on top: player was above the platform top before this frame
        const landingTolerance = Math.min(32, Math.abs(player.vy) * dt + 10);
        if (player.vy > 0 && prevY + player.h <= p.y + landingTolerance) {
          // Landing on top
          player.y = p.y - player.h;
          player.onGround = true;
          if (player.vy > 120 && !wasOnGround) {
            player.landing = true; player.landTimer = 0.12;
            Particles.spawnDust(player.x + player.w/2, player.y + player.h);
            AudioManager.sfx.land();
          }
          player.vy = 0;
          player.doubleJumpUsed = false;
        } else if (player.vy < 0) {
          // Head bump
          player.y = p.y + p.h;
          player.vy = Math.max(0, player.vy * -0.1);
        }
      }
    }

    // Moving platforms: ride on top
    for (const p of platforms) {
      if (!p.active || p.type !== 'moving') continue;
      if (
        player.y + player.h >= p.y &&
        player.y + player.h <= p.y + p.h + 6 &&
        player.x + player.w > p.x + 2 &&
        player.x < p.x + p.w - 2 &&
        player.vy >= 0
      ) {
        player.y = p.y - player.h;
        player.onGround = true;
        player.vy = 0;
        // Carry player
        if (p._dx !== undefined) player.x += p._dx;
        player.doubleJumpUsed = false;
      }
    }

    // Coyote time
    if (wasOnGround && !player.onGround) {
      player.coyoteTimer = COYOTE_TIME;
    }

    // Boundaries
    player.x = Math.max(0, Math.min(levelWidth - player.w, player.x));
    if (player.y > levelHeight + 100) {
      // Fell into pit
      player.takeDamage(player.health); // instant death
    }
  }

  function updateMovingPlatforms(platforms, dt) {
    for (const p of platforms) {
      if (p.type !== 'moving') continue;
      const prevX = p.x, prevY = p.y;
      p.timer = (p.timer || 0) + dt;
      if (p.vertical) {
        p.y = p.startY + Math.sin(p.timer * p.speed / 60) * p.dx;
      } else {
        p.x = p.startX + Math.sin(p.timer * p.speed / 60) * p.dx;
      }
      p._dx = p.x - prevX;
      p._dy = p.y - prevY;
    }
  }

  function checkEntityCollisions(player, entities, onCollect, onHit, onGoal) {
    const px = player.x, py = player.y, pw = player.w, ph = player.h;
    for (const e of entities) {
      if (e.collected || e.dead) continue;
      if (!Utils.rectsOverlap(px, py, pw, ph, e.x, e.y, e.w, e.h)) continue;

      if (e instanceof Gem) {
        e.collected = true;
        Particles.spawnCollect(e.x + e.w/2, e.y + e.h/2);
        Particles.spawnFloatText(e.x, e.y, '+10', '#FFD700');
        player.gems++;
        player.score += e.value;
        AudioManager.sfx.collect();
      } else if (e instanceof Heart) {
        e.collected = true;
        player.health = Math.min(player.health + 1, player.maxHealth);
        AudioManager.sfx.collect();
        Particles.spawnFloatText(e.x, e.y, '♥ +1', '#ff4444');
      } else if (e instanceof Powerup) {
        e.collected = true;
        player.activatePowerup(e.kind);
      } else if (e instanceof Checkpoint) {
        if (!e.activated) {
          e.activate();
          player.setCheckpoint(e.x, e.y - 20);
        }
      } else if (e instanceof Goal) {
        if (!e.reached) {
          e.reached = true;
          if (onGoal) onGoal();
        }
      } else if (e instanceof Hazard) {
        if (!player.invincible) player.takeDamage(1);
      } else if (e instanceof Enemy && !e.dead) {
        if (player.invincible && player.powerup === 'star') {
          e.stomp();
          player.score += 100;
        } else {
          // Stomp from above?
          const stompThresh = e.y + 8;
          const dt = player._physDt || (1/60);
          if (player.vy > 0 && py + ph - player.vy * dt <= stompThresh + 4) {
            const pts = e.stomp();
            player.score += pts;
            // Use character-specific bounce velocity
            player.vy = player.stompBounce || -320;
            player.stomping = true; player.stompTimer = 0.2;
            Particles.spawnFloatText(e.x, e.y, '+100', '#FF6B35');
            // Chidka area stomp: stun nearby enemies
            if (player.stompRadius > 0) {
              for (const other of entities) {
                if (other !== e && other instanceof Enemy && !other.dead) {
                  const dx = Math.abs(other.x - e.x), dy = Math.abs(other.y - e.y);
                  if (dx < player.stompRadius && dy < player.stompRadius * 0.6) {
                    other.stomp();
                    player.score += 50;
                    Particles.spawnFloatText(other.x, other.y, '+50', '#FF6B35');
                  }
                }
              }
            }
          } else {
            player.takeDamage(1);
          }
        }
      }
    }
  }

  return { applyGravity, moveAndCollide, updateMovingPlatforms, checkEntityCollisions, GRAVITY };
})();
