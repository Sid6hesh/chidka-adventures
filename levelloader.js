/* ===== LEVEL LOADER - Turns level config into game objects ===== */
const LevelLoader = {
  load(config) {
    const world = config.world;
    const platforms = [];
    const entities = [];

    for (const cfg of config.entities) {
      switch (cfg.type) {
        case 'platform':
          platforms.push({ ...cfg, active: true });
          break;
        case 'moving':
          platforms.push({ ...cfg, active: true, timer: 0, _dx: 0, _dy: 0 });
          break;
        case 'enemy':
          entities.push(new Enemy(cfg, world));
          break;
        case 'gem':
          entities.push(new Gem(cfg));
          break;
        case 'heart':
          entities.push(new Heart(cfg));
          break;
        case 'powerup':
          entities.push(new Powerup(cfg));
          break;
        case 'checkpoint':
          entities.push(new Checkpoint(cfg));
          break;
        case 'goal':
          entities.push(new Goal(cfg));
          break;
        case 'hazard':
          entities.push(new Hazard(cfg, world));
          break;
      }
    }

    return {
      width: config.width,
      height: config.height,
      world: config.world,
      levelNum: config.levelNum,
      playerStart: config.playerStart,
      platforms,
      entities,
      music: config.music,
      bgColors: config.bgColors,
    };
  }
};
