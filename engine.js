/* ===== GAME ENGINE ===== */
const Engine = (() => {
  let canvas, ctx;
  let lastTime = 0;
  let animId = null;
  let paused = false;
  let state = 'idle'; // idle, playing, complete, gameover

  let player = null;
  let camera = null;
  let level = null;
  let platforms = [];
  let entities = [];

  let selectedChar = 'happy';
  let selectedWorld = null;
  let selectedLevel = 1;
  let levelStartTime = 0;
  let deathPending = false;
  let deathTimeoutId = null;
  let _sessionId = 0;
  let goalReached = false;

  let canvasW = 800, canvasH = 450;

  function init() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    _resize();
    window.addEventListener('resize', _resize);
  }

  function _resize() {
    const container = document.getElementById('screen-game');
    const cw = container.clientWidth || window.innerWidth;
    const ch = container.clientHeight || window.innerHeight;
    const aspect = 16 / 9;
    let w = cw, h = cw / aspect;
    if (h > ch) { h = ch; w = ch * aspect; }
    canvasW = Math.floor(w); canvasH = Math.floor(h);
    canvas.width = canvasW; canvas.height = canvasH;
    canvas.style.width = canvasW + 'px'; canvas.style.height = canvasH + 'px';
    if (camera) camera.resize(canvasW, canvasH);
  }

  function startLevel(charName, world, levelNum) {
    selectedChar = charName;
    selectedWorld = world;
    selectedLevel = levelNum;
    paused = false;
    state = 'playing';
    deathPending = false;
    goalReached = false;

    Particles.clear();

    const config = LevelData.getLevelConfig(world.id, levelNum);
    level = LevelLoader.load(config);
    platforms = level.platforms;
    entities = level.entities;

    player = new Player(level.playerStart.x, level.playerStart.y, charName);

    camera = new Camera(canvasW, canvasH, level.width, level.height);
    camera.x = Math.max(0, player.x - canvasW * 0.35);
    // Start camera centred on player vertically so ground is immediately visible
    camera.y = Utils.clamp(
      player.y + player.h / 2 - canvasH * 0.55,
      0,
      Math.max(0, level.height - canvasH)
    );

    levelStartTime = Date.now();

    AudioManager.resume();
    AudioManager.playMusicTheme(level.music || 'world1');

    if (!animId) _loop(performance.now());
  }

  function _loop(timestamp) {
    animId = requestAnimationFrame(_loop);
    if (lastTime === 0) lastTime = timestamp;
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    if (!paused && state === 'playing') _update(dt);
    else if (state === 'complete' || state === 'gameover') {
      // Keep particles running and player victory anim
      Particles.update();
      if (player) { player.frame += dt * 60; camera.follow(player, dt); }
    }
    _draw(dt);
    Input.update();
  }

  function _update(dt) {
    if (!player || !level) return;
    if (state !== 'playing') return;

    // Pause check
    if (Input.axis.pause) { pause(); return; }

    // Apply gravity
    Physics.applyGravity(player, dt);
    // Update moving platforms
    Physics.updateMovingPlatforms(platforms, dt);
    // Player input + state
    player._physDt = dt;
    player.update(dt, Input, platforms, level);
    // Move & collide
    if (!player.dead) Physics.moveAndCollide(player, platforms, level.width, level.height);
    // Entity collisions
    if (!player.dead) {
      Physics.checkEntityCollisions(player, entities, null, null, () => {
        if (!goalReached) _onGoal();
      });
    }

    // Update entities
    for (const e of entities) {
      if (e.update) e.update(dt, platforms);
    }

    // Remove stale enemies
    for (let i = entities.length - 1; i >= 0; i--) {
      if (entities[i] instanceof Enemy && entities[i].dead && entities[i].deadTimer <= 0) {
        entities.splice(i, 1);
      }
    }

    // Particles
    Particles.update();

    // Camera
    camera.follow(player, dt);

    // Death handling
    if (player.dead && !deathPending) {
      deathPending = true;
      const sessionId = ++_sessionId;
      deathTimeoutId = setTimeout(() => {
        if (sessionId !== _sessionId) return; // stale — level was restarted
        if (player.lives > 1) {
          player.lives--;
          player.respawn();
          deathPending = false;
          camera.shake(8, 0.3);
        } else {
          state = 'gameover';
          UI.showGameOver(player.score);
        }
      }, 1800);
    }
  }

  function _draw(dt = 1/60) {
    if (!ctx || !level) return;
    ctx.clearRect(0, 0, canvasW, canvasH);
    if (!level.world) return;

    Renderer.drawBackground(ctx, level.world, camera, canvasW, canvasH, dt);
    Renderer.drawPlatforms(ctx, platforms, level.world, camera);

    // Draw entities back to front
    for (const e of entities) {
      if (e.draw) e.draw(ctx, camera.x, camera.y);
    }

    // Draw player
    if (player) player.draw(ctx, camera.x, camera.y);

    // Particles (draw only - update happens in _update)
    Particles.draw(ctx, camera.x, camera.y);

    // Death overlay
    if (player && player.dead && deathPending) {
      Renderer.drawDeathOverlay(ctx, canvasW, canvasH, player.deadTimer);
    }

    // HUD
    if (player && level.world) {
      Renderer.drawHUD(ctx, player, level.world, selectedLevel, canvasW);
    }
  }

  function _onGoal() {
    goalReached = true;
    player.victory = true;
    player.vx = 0;
    state = 'complete';
    AudioManager.sfx.levelcomplete();
    Particles.spawnLevelComplete(player.x + player.w/2, player.y);
    const elapsed = Date.now() - levelStartTime;
    // Save progress
    const key = `${selectedWorld.id}_lvl${selectedLevel}`;
    const saved = Utils.load('progress', {});
    if (!saved[key] || saved[key].score < player.score) {
      saved[key] = { score: player.score, gems: player.gems, time: elapsed };
      Utils.save('progress', saved);
    }
    // Unlock next level
    const maxLevels = LevelData.getLevelCount(selectedWorld.id) || 10;
    if (selectedLevel < maxLevels) {
      const unlocked = Utils.load('unlocked', {});
      const nextKey = `${selectedWorld.id}_lvl${selectedLevel + 1}`;
      unlocked[nextKey] = true;
      Utils.save('unlocked', unlocked);
    }
    const hasNext = selectedLevel < maxLevels;

    setTimeout(() => {
      UI.showLevelComplete(player.score, player.gems, elapsed, hasNext);
    }, 1200);
  }

  function pause() {
    paused = true;
    AudioManager.stopMusic();
    UI.showPause();
  }

  function resume() {
    paused = false;
    AudioManager.playMusicTheme(level?.music || 'world1');
    UI.hidePause();
  }

  function restartLevel() {
    AudioManager.stopMusic();
    stop();
    startLevel(selectedChar, selectedWorld, selectedLevel);
  }

  function nextLevel() {
    const maxLevels = LevelData.getLevelCount(selectedWorld ? selectedWorld.id : null) || 10;
    if (selectedLevel < maxLevels) {
      stop();
      startLevel(selectedChar, selectedWorld, selectedLevel + 1);
    }
  }

  function stop() {
    if (animId) { cancelAnimationFrame(animId); animId = null; }
    if (deathTimeoutId) { clearTimeout(deathTimeoutId); deathTimeoutId = null; }
    _sessionId++; // invalidate any pending death timeout
    paused = false; state = 'idle';
    lastTime = 0;
  }

  function getState() { return { state, player, selectedChar, selectedWorld, selectedLevel }; }

  return { init, startLevel, pause, resume, restartLevel, nextLevel, stop, getState };
})();
