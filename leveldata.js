/* ===== WORLD & LEVEL DATA ===== */

// Helper: push a ground segment (avoids duplicate ground)
function entities_push_ground(ents, T, startX, H, fromX, toX) {
  if (toX > fromX) ents.push(T.makePlatform(fromX, H - 32, toX - fromX, 32));
}

const WorldData = {
  worlds: [
    {
      id: 'world1', name: 'Green Valley', num: 1,
      desc: 'Lush meadows and rolling hills',
      music: 'world1',
      bgColors: ['#87CEEB','#98D8C8','#5DBB63'],
      platformColor: '#5A8A3C', platformEdge: '#3D6B28', platformBase: '#8B6914',
      bgElements: 'hills',
      hazardColor: '#FF4444',
    },
    {
      id: 'world2', name: 'Crystal Cave', num: 2,
      desc: 'Glowing crystals deep underground',
      music: 'world2',
      bgColors: ['#0d1b4b','#1a2a7a','#2a3a9a'],
      platformColor: '#6A4FC8', platformEdge: '#9B7AF5', platformBase: '#3a2a6a',
      bgElements: 'crystals',
      hazardColor: '#B800FF',
    },
    {
      id: 'world3', name: 'Sky Islands', num: 3,
      desc: 'Floating islands high above the clouds',
      music: 'world3',
      bgColors: ['#c8f0ff','#e0f7ff','#f5fbff'],
      platformColor: '#5BC8E8', platformEdge: '#fff', platformBase: '#7DD4A4',
      bgElements: 'clouds',
      hazardColor: '#FF8C00',
    },
    {
      id: 'world4', name: 'Desert Ruins', num: 4,
      desc: 'Ancient temples lost in the sand',
      music: 'world4',
      bgColors: ['#e8c56a','#d4a84b','#c49040'],
      platformColor: '#C49040', platformEdge: '#E8C56A', platformBase: '#8B6914',
      bgElements: 'dunes',
      hazardColor: '#FF6B00',
    },
    {
      id: 'world5', name: 'Lava Fortress', num: 5,
      desc: 'Dark fortress above a sea of lava',
      music: 'world5',
      bgColors: ['#1a0500','#3a0800','#6a1000'],
      platformColor: '#3a2020', platformEdge: '#FF4500', platformBase: '#1a0505',
      bgElements: 'lava',
      hazardColor: '#FF4500',
    },
  ],

  // Level builder helpers
  makePlatform(x, y, w, h=16, opts={}) {
    return { type:'platform', x, y, w, h, ...opts };
  },
  makeMoving(x, y, w, h=14, dx=80, speed=60, vertical=false) {
    return { type:'moving', x, y, w, h, startX:x, startY:y, dx, speed, vertical, timer:0 };
  },
  makeEnemy(x, y, type='walker', dir=1) {
    return { type:'enemy', enemyType:type, x, y, dir };
  },
  makeGem(x, y) { return { type:'gem', x, y }; },
  makeHeart(x, y) { return { type:'heart', x, y }; },
  makeCheckpoint(x, y) { return { type:'checkpoint', x, y }; },
  makeGoal(x, y) { return { type:'goal', x, y }; },
  makePowerup(x, y, kind='speed') { return { type:'powerup', x, y, kind }; },
  makeHazard(x, y, w, h=12, kind='spike') { return { type:'hazard', x, y, w, h, kind }; },
};

// ===== LEVEL REGISTRY =====
// Each entry is a hand-crafted level config or a generated one.
// The engine reads from here — adding a new entry makes it auto-appear in Level Select.
// To add a new level: push an entry into LevelRegistry.levels[worldId]
const LevelRegistry = {
  // levels[worldId] = array of level metadata objects
  levels: {},

  // Metadata for each level (name, difficulty label, etc.)
  // Generated lazily — actual entity data comes from LevelData._generate()
  _meta: {
    world1: [
      { num:1,  name:'Green Beginnings',   diff:'Intro',     diffN:1  },
      { num:2,  name:'Rolling Hills',      diff:'Easy',      diffN:2  },
      { num:3,  name:'Mushroom Grove',     diff:'Easy',      diffN:2  },
      { num:4,  name:'Hidden Hollow',      diff:'Medium',    diffN:3  },
      { num:5,  name:'Treacherous Trail',  diff:'Medium',    diffN:3  },
      { num:6,  name:'Storm Peaks',        diff:'Hard',      diffN:4  },
      { num:7,  name:'Ancient Roots',      diff:'Hard',      diffN:4  },
      { num:8,  name:'Valley of Shadows',  diff:'Very Hard', diffN:5  },
      { num:9,  name:'The Final Meadow',   diff:'Very Hard', diffN:5  },
      { num:10, name:'Valley Boss',        diff:'BOSS',      diffN:6  },
    ],
    world2: [
      { num:1,  name:'Crystal Entrance',   diff:'Intro',     diffN:1  },
      { num:2,  name:'Glow Tunnels',       diff:'Easy',      diffN:2  },
      { num:3,  name:'Gem Cavern',         diff:'Easy',      diffN:2  },
      { num:4,  name:'Deep Darkness',      diff:'Medium',    diffN:3  },
      { num:5,  name:'Crystal Maze',       diff:'Medium',    diffN:3  },
      { num:6,  name:'Shatter Falls',      diff:'Hard',      diffN:4  },
      { num:7,  name:'Echo Chambers',      diff:'Hard',      diffN:4  },
      { num:8,  name:'Abyss Edge',         diff:'Very Hard', diffN:5  },
      { num:9,  name:'Core Descent',       diff:'Very Hard', diffN:5  },
      { num:10, name:'Cave Boss',          diff:'BOSS',      diffN:6  },
    ],
    world3: [
      { num:1,  name:'Cloud Landing',      diff:'Intro',     diffN:1  },
      { num:2,  name:'Breezy Isles',       diff:'Easy',      diffN:2  },
      { num:3,  name:'Sky Gardens',        diff:'Easy',      diffN:2  },
      { num:4,  name:'Wind Crossing',      diff:'Medium',    diffN:3  },
      { num:5,  name:'Storm Passage',      diff:'Medium',    diffN:3  },
      { num:6,  name:'Thunderhead',        diff:'Hard',      diffN:4  },
      { num:7,  name:'Falling Isles',      diff:'Hard',      diffN:4  },
      { num:8,  name:'Stratosphere',       diff:'Very Hard', diffN:5  },
      { num:9,  name:'Void\'s Edge',       diff:'Very Hard', diffN:5  },
      { num:10, name:'Sky Boss',           diff:'BOSS',      diffN:6  },
    ],
    world4: [
      { num:1,  name:'Dune Entry',         diff:'Intro',     diffN:1  },
      { num:2,  name:'Sandy Trail',        diff:'Easy',      diffN:2  },
      { num:3,  name:'Temple Approach',    diff:'Easy',      diffN:2  },
      { num:4,  name:'Buried Halls',       diff:'Medium',    diffN:3  },
      { num:5,  name:'Scorpion Run',       diff:'Medium',    diffN:3  },
      { num:6,  name:'Pyramid Depths',     diff:'Hard',      diffN:4  },
      { num:7,  name:'Sand Storm',         diff:'Hard',      diffN:4  },
      { num:8,  name:'Cursed Tombs',       diff:'Very Hard', diffN:5  },
      { num:9,  name:'Pharaoh\'s Trap',    diff:'Very Hard', diffN:5  },
      { num:10, name:'Desert Boss',        diff:'BOSS',      diffN:6  },
    ],
    world5: [
      { num:1,  name:'Fortress Gate',      diff:'Intro',     diffN:1  },
      { num:2,  name:'Lava Halls',         diff:'Easy',      diffN:2  },
      { num:3,  name:'Fire Bridge',        diff:'Easy',      diffN:2  },
      { num:4,  name:'Magma Vaults',       diff:'Medium',    diffN:3  },
      { num:5,  name:'Ash Fields',         diff:'Medium',    diffN:3  },
      { num:6,  name:'Molten Core',        diff:'Hard',      diffN:4  },
      { num:7,  name:'Inferno Pass',       diff:'Hard',      diffN:4  },
      { num:8,  name:'Hell\'s Gate',       diff:'Very Hard', diffN:5  },
      { num:9,  name:'Throne Approach',    diff:'Very Hard', diffN:5  },
      { num:10, name:'Fortress Boss',      diff:'BOSS',      diffN:6  },
    ],
  },

  // Get metadata array for a world
  getWorldLevels(worldId) {
    return this._meta[worldId] || [];
  },

  // Get count of levels for a world
  getCount(worldId) {
    return (this._meta[worldId] || []).length;
  },

  // Get specific level meta
  getMeta(worldId, levelNum) {
    const arr = this._meta[worldId] || [];
    return arr.find(m => m.num === levelNum) || { num: levelNum, name: `Level ${levelNum}`, diff: 'Unknown', diffN: 3 };
  },

  // Add a new level at runtime (for extensibility)
  registerLevel(worldId, meta) {
    if (!this._meta[worldId]) this._meta[worldId] = [];
    // Replace if exists, otherwise add
    const idx = this._meta[worldId].findIndex(m => m.num === meta.num);
    if (idx >= 0) this._meta[worldId][idx] = meta;
    else this._meta[worldId].push(meta);
    this._meta[worldId].sort((a,b) => a.num - b.num);
  }
};

// ===== LEVEL DATA (generates actual level content) =====
const LevelData = {
  getLevelConfig(worldId, levelNum) {
    const world = WorldData.worlds.find(w => w.id === worldId);
    if (!world) return null;
    return LevelData._generate(world, levelNum);
  },

  // Used by Engine.nextLevel() to know when to stop
  getLevelCount(worldId) {
    return LevelRegistry.getCount(worldId);
  },

  _generate(world, lvl) {
    const W = 3600 + lvl * 700;
    const H = 600;
    const diff = lvl;
    const T = WorldData;
    const entities = [];

    // Ground base (start area always solid)
    entities.push(T.makePlatform(0, H-32, 320, 32));
    const playerStart = { x: 60, y: H - 100 };

    if (lvl === 1)       LevelData._buildLevel1(world, entities, H, W);
    else if (lvl <= 3)   LevelData._buildEasyLevel(world, entities, H, W, diff);
    else if (lvl <= 6)   LevelData._buildMediumLevel(world, entities, H, W, diff);
    else if (lvl <= 9)   LevelData._buildHardLevel(world, entities, H, W, diff);
    else                 LevelData._buildBossLevel(world, entities, H, W);

    // Goal always near end on a solid platform
    entities.push(T.makePlatform(W - 220, H - 60, 240, 20));
    entities.push(T.makeGoal(W - 130, H - 60 - 64));

    const meta = LevelRegistry.getMeta(world.id, lvl);
    return {
      id: `${world.id}_lvl${lvl}`,
      name: meta.name,
      width: W, height: H,
      world,
      levelNum: lvl,
      playerStart,
      entities,
      music: world.music,
      bgColors: world.bgColors,
      difficulty: diff,
      totalGems: entities.filter(e => e.type === 'gem').length,
    };
  },

  _buildLevel1(world, ents, H, W) {
    const T = WorldData;
    // Ground Y = H-32 = 568 (top surface). Player stands at H-32-44 = 524.
    // Items above ground: place at H-32-30 = 538 (gems float above ground)
    const GY = H - 32 - 28; // gem y above ground
    const GND = H - 32;     // ground top y

    // Extend start ground section
    ents.push(T.makePlatform(320, GND, 700, 32));
    for (let i = 0; i < 6; i++) ents.push(T.makeGem(380 + i * 90, GY));
    ents.push(T.makeHeart(710, GY));

    // Stepping stones (elevated platforms above ground level)
    const stones = [[1080,H-80],[1220,H-115],[1370,H-95],[1510,H-130],[1650,H-90]];
    stones.forEach(([x, y]) => {
      ents.push(T.makePlatform(x, y, 100, 16));
      ents.push(T.makeGem(x + 40, y - 28));
    });

    // First checkpoint — on ground
    ents.push(T.makePlatform(1790, GND, 220, 32));
    ents.push(T.makeCheckpoint(1830, GND - 38));
    ents.push(T.makeEnemy(1900, GND - 24, 'walker', 1));
    ents.push(T.makeGem(1800, GND - 28));
    ents.push(T.makeGem(1960, GND - 28));

    // Power-up island
    ents.push(T.makePlatform(2070, GND, 180, 32));
    ents.push(T.makePowerup(2150, GND - 32, 'speed'));
    ents.push(T.makeGem(2080, GND - 28));

    // Gap then moving platform
    ents.push(T.makeMoving(2320, H - 115, 90, 14, 70, 45));
    // Land platform after moving
    ents.push(T.makePlatform(2460, H - 95, 200, 16));
    ents.push(T.makeGem(2500, H - 123));
    ents.push(T.makeGem(2580, H - 123));

    // Second checkpoint — on elevated platform
    ents.push(T.makeCheckpoint(2620, H - 95 - 38));

    // Ground section resuming
    ents.push(T.makePlatform(2730, GND, 220, 32));
    ents.push(T.makeEnemy(2840, GND - 24, 'walker', -1));
    ents.push(T.makeGem(2745, GND - 28));

    // Two more stepping stones toward goal
    ents.push(T.makePlatform(3020, H - 105, 100, 16));
    ents.push(T.makePlatform(3180, H - 75, 130, 16));
    ents.push(T.makeGem(3040, H - 133));
    ents.push(T.makeGem(3100, H - 133));

    // SECRET AREA: hidden high platform above stepping stones (requires good jump)
    ents.push(T.makePlatform(1580, H - 235, 80, 12));
    ents.push(T.makeGem(1590, H - 263));
    ents.push(T.makeGem(1615, H - 263));
    ents.push(T.makeGem(1600, H - 291));
    ents.push(T.makePowerup(1600, H - 320, 'doublejump'));
  },

  // ======== EASY LEVELS (2-3) ========
  _buildEasyLevel(world, ents, H, W, diff) {
    const T = WorldData;
    // Short safe start
    ents.push(T.makePlatform(320, H-32, 280, 32));
    for (let i = 0; i < 4; i++) ents.push(T.makeGem(380 + i * 70, H - 57));

    let cursor = 680;
    let y = H - 60;
    let ck2 = false;
    let sectionIdx = 0;

    while (cursor < W - 400) {
      sectionIdx++;
      // Guaranteed cursor advance per section
      const pat = sectionIdx % 5;
      let advance = 280; // default advance

      if (pat === 0) {
        // Staircase up
        for (let s = 0; s < 4; s++) {
          ents.push(T.makePlatform(cursor + s * 65, y - s * 30, 80, 16));
          ents.push(T.makeGem(cursor + s * 65 + 30, y - s * 30 - 28));
        }
        y = Utils.clamp(y - 90, H - 280, H - 60);
        advance = 280;
      } else if (pat === 1) {
        // Ground stretch with enemy
        const gw = 180 + diff * 20;
        ents.push(T.makePlatform(cursor, H - 32, gw, 32));
        ents.push(T.makeEnemy(cursor + gw / 2, H - 32 - 24, 'walker', 1));
        ents.push(T.makeGem(cursor + 30, H - 32 - 28));
        y = H - 60;
        advance = gw + 90;
      } else if (pat === 2) {
        // Gap with optional moving platform
        ents.push(T.makePlatform(cursor, y, 90, 16));
        if (Math.random() < 0.5) {
          ents.push(T.makeMoving(cursor + 130, y - 20, 70, 14, 50, 40));
        } else {
          ents.push(T.makePlatform(cursor + 130, y - 20, 70, 16));
        }
        ents.push(T.makePlatform(cursor + 250, y, 100, 16));
        for (let g = 0; g < 2; g++) ents.push(T.makeGem(cursor + 260 + g * 28, y - 28));
        advance = 390;
      } else if (pat === 3) {
        // Checkpoint rest platform
        ents.push(T.makePlatform(cursor, H - 32, 160, 32));
        ents.push(T.makeCheckpoint(cursor + 20, H - 32 - 38));
        if (Math.random() < 0.5) ents.push(T.makePowerup(cursor + 100, H - 62, 'shield'));
        y = H - 60;
        advance = 210;
      } else {
        // Single platform with hazard + gem
        const pw = 100;
        ents.push(T.makePlatform(cursor, y, pw, 16));
        ents.push(T.makeGem(cursor + pw / 2 - 9, y - 28));
        if (diff >= 2) ents.push(T.makeHazard(cursor + pw - 20, y - 14, 20, 14, 'spike'));
        y = Utils.clamp(y + Utils.randInt(-1, 1) * 35, H - 280, H - 60);
        advance = pw + 100;
      }

      if (!ck2 && cursor > W * 0.6) {
        ents.push(T.makeCheckpoint(cursor, y - 38));
        ck2 = true;
      }

      cursor += advance;
    }

    // Secret elevated area (accessible by careful jumping)
    const sX = W * 0.5 | 0;
    ents.push(T.makePlatform(sX, H - 285, 60, 12));
    ents.push(T.makePlatform(sX + 100, H - 320, 60, 12));
    ents.push(T.makePowerup(sX + 110, H - 348, 'star'));
    for (let i = 0; i < 4; i++) ents.push(T.makeGem(sX + 5 + i * 12, H - 313));
  },

  // ======== MEDIUM LEVELS (4-6) ========
  _buildMediumLevel(world, ents, H, W, diff) {
    const T = WorldData;
    const isLava = world.id === 'world5';
    // Safe start ground
    ents.push(T.makePlatform(320, H-32, 200, 32));
    ents.push(T.makeCheckpoint(380, H-32-38));
    for (let i = 0; i < 3; i++) ents.push(T.makeGem(380+i*50, H-57));

    let cursor = 580, y = H-90, ck2 = false;
    while (cursor < W - 400) {
      const pw  = Math.max(70, 130 - diff*6 + Utils.randInt(-10, 10));
      const gap = 90 + diff*10 + Utils.randInt(0, 25);
      y = Utils.clamp(y + Utils.randInt(-1,1)*40, H-300, H-65);
      const pat = Utils.randInt(0, 4);

      if (pat === 0) {
        ents.push(T.makePlatform(cursor, y, pw, 16));
      } else if (pat === 1) {
        ents.push(T.makeMoving(cursor, y, pw, 14, 70+diff*8, 55+diff*4, diff>=5 && Math.random()<0.35));
      } else if (pat === 2) {
        // Two staggered platforms — no extra cursor shift
        ents.push(T.makePlatform(cursor, y, 60, 16));
        ents.push(T.makePlatform(cursor + pw - 60, y - 35, 60, 16));
        ents.push(T.makeGem(cursor + pw - 40, y - 63));
      } else if (pat === 3) {
        ents.push(T.makePlatform(cursor, y, pw+30, 16));
        ents.push(T.makeHazard(cursor + (pw+30)/2 - 10, y - 14, 24, 14, isLava ? 'lava' : 'spike'));
      } else {
        ents.push(T.makeMoving(cursor, y, pw, 14, 60, 50));
        for (let g = 0; g < 3; g++) ents.push(T.makeGem(cursor+10+g*20, y-35));
      }

      // Gems on platform
      if (Math.random() < 0.6) {
        for (let g = 0; g < Utils.randInt(1,3); g++) ents.push(T.makeGem(cursor+12+g*22, y-30));
      }
      // Enemy
      if (Math.random() < 0.22 + diff*0.03) {
        ents.push(T.makeEnemy(cursor+pw/2-14, y-38, Utils.randChoice(['walker','patrol','flyer']), Math.random()<0.5?1:-1));
      }
      // Power-up
      if (Math.random() < 0.07) {
        ents.push(T.makePowerup(cursor+10, y-50, Utils.randChoice(['speed','shield','doublejump'])));
      }
      // Midpoint checkpoint
      if (!ck2 && cursor > W * 0.52) {
        ents.push(T.makeCheckpoint(cursor+5, y-38));
        ck2 = true;
      }
      if (Math.random() < 0.06) ents.push(T.makeHeart(cursor+15, y-35));

      cursor += pw + gap;
    }

    // Flying enemies overhead
    const flyCount = diff >> 1;
    for (let f = 0; f < flyCount; f++) {
      const fx = 500 + f * Math.max(1, ((W-800) / Math.max(flyCount,1)) | 0);
      ents.push(T.makeEnemy(fx, H-200-Utils.randInt(0,80), 'flyer'));
    }
    // Secret ground nook
    const sX = W * 0.4 | 0;
    ents.push(T.makePlatform(sX, H-32, 160, 20));
    for (let i = 0; i < 5; i++) ents.push(T.makeGem(sX+15+i*28, H-57));
    ents.push(T.makePowerup(sX+75, H-85, 'star'));
  },

  // ======== HARD LEVELS (7-9) ========
  _buildHardLevel(world, ents, H, W, diff) {
    const T = WorldData;
    const isLava = world.id === 'world5';
    ents.push(T.makePlatform(320, H-32, 80, 32));
    ents.push(T.makeCheckpoint(330, H-32-38));

    let cursor = 460, y = H-130, ck2 = false;
    while (cursor < W - 400) {
      const pw  = Math.max(55, 110 - (diff-6)*8 + Utils.randInt(-12, 12));
      const gap = 95 + (diff-6)*14 + Utils.randInt(0, 30);
      y = Utils.clamp(y + Utils.randInt(-2,2)*38, H-330, H-85);
      const pat = Utils.randInt(0, 4);

      if (pat === 0) {
        ents.push(T.makeMoving(cursor, y, pw, 14, 80+diff*6, 60+diff*5, Math.random()<0.4));
      } else if (pat === 1) {
        ents.push(T.makePlatform(cursor, y, pw, 16));
        for (let h2 = 0; h2 < Utils.randInt(1,2); h2++) {
          ents.push(T.makeHazard(cursor+h2*30+10, y-14, 20, 14, isLava?'lava':'spike'));
        }
      } else if (pat === 2) {
        // Three short platforms in a row — no extra cursor shift
        ents.push(T.makePlatform(cursor,    y,    55, 16));
        ents.push(T.makePlatform(cursor+80, y-35, 55, 16));
        ents.push(T.makePlatform(cursor+160,y,    55, 16));
        for (let g = 0; g < 2; g++) ents.push(T.makeGem(cursor+165+g*15, y-28));
      } else if (pat === 3) {
        // Two moving platforms side by side — no extra cursor shift
        ents.push(T.makeMoving(cursor,     y,    60, 14, 65, 55));
        ents.push(T.makeMoving(cursor+105, y-40, 60, 14, 65, 55));
      } else {
        ents.push(T.makePlatform(cursor, y, pw, 16));
      }

      if (Math.random() < 0.55) {
        for (let g = 0; g < Utils.randInt(1,2); g++) ents.push(T.makeGem(cursor+10+g*24, y-28));
      }
      if (Math.random() < 0.32 + (diff-6)*0.05) {
        ents.push(T.makeEnemy(cursor+pw/2-14, y-38, Utils.randChoice(['walker','patrol','flyer'])));
        if (diff >= 9 && Math.random() < 0.3) {
          ents.push(T.makeEnemy(cursor+10, y-38, 'patrol'));
        }
      }
      if (Math.random() < 0.08) {
        ents.push(T.makePowerup(cursor+10, y-52, Utils.randChoice(['speed','shield','doublejump','star'])));
      }
      if (!ck2 && cursor > W * 0.55) {
        ents.push(T.makeCheckpoint(cursor+5, y-38));
        ck2 = true;
      }
      if (Math.random() < 0.08) ents.push(T.makeHeart(cursor+10, y-35));

      cursor += pw + gap;
    }

    // Dense flying enemies
    const flyCount = 3 + (diff - 6);
    for (let f = 0; f < flyCount; f++) {
      const fx = 400 + f * Math.max(1, ((W-600) / flyCount) | 0);
      ents.push(T.makeEnemy(fx, H-180-Utils.randInt(0,100), 'flyer'));
    }
    // Secret high platform with gems
    const sX = W * 0.55 | 0;
    ents.push(T.makePlatform(sX,     H-340, 60, 12));
    ents.push(T.makePlatform(sX+100, H-380, 60, 12));
    ents.push(T.makePowerup(sX+110,  H-408, 'star'));
    for (let i = 0; i < 6; i++) ents.push(T.makeGem(sX+5+i*9, H-368));
  },

  // ======== BOSS LEVEL (10) ========
  _buildBossLevel(world, ents, H, W) {
    const T = WorldData;
    const GND = H - 32;
    ents.push(T.makePlatform(320, GND, 500, 32));
    for (let i = 0; i < 5; i++) ents.push(T.makeGem(380+i*80, GND-28));
    ents.push(T.makeHeart(750, GND-28));
    ents.push(T.makePowerup(600, GND-32, 'shield'));
    ents.push(T.makeCheckpoint(790, GND-38));
    for (let s = 0; s < 5; s++) {
      const px = 980+s*105, py = H-80-s*30;
      ents.push(T.makePlatform(px, py, 90, 16));
      ents.push(T.makeGem(px+35, py-28));
      ents.push(T.makeEnemy(px+20, py-24, 'walker', s%2===0?1:-1));
    }
    for (let m = 0; m < 4; m++) ents.push(T.makeMoving(1550+m*130, H-160-m*20, 80, 14, 80, 60, m%2===1));
    ents.push(T.makePlatform(2050, GND, 170, 32));
    ents.push(T.makeCheckpoint(2100, GND-38));
    ents.push(T.makePowerup(2150, GND-32, 'star'));
    ents.push(T.makeHeart(2060, GND-28));
    const arenaX = 2300, arenaW = W - arenaX - 100;
    ents.push(T.makePlatform(arenaX, GND, arenaW+100, 32));
    for (let i = 0; i < 4; i++) ents.push(T.makeEnemy(arenaX+80+i*(arenaW/5|0), GND-28, 'patrol', i%2===0?1:-1));
    for (let i = 0; i < 3; i++) ents.push(T.makeEnemy(arenaX+120+i*(arenaW/4|0), H-180, 'flyer', i%2===0?1:-1));
    for (let i = 0; i < 8; i++) ents.push(T.makeGem(arenaX+50+i*(arenaW/9|0), GND-28));
    ents.push(T.makePowerup(W-280, GND-32, 'shield'));
    ents.push(T.makeHeart(W-330, GND-28));
  },

  _buildTutorialLevel(w,e,H,W) { LevelData._buildLevel1(w,e,H,W); },
  _buildNormalLevel(w,e,H,W,s,diff) {
    if(diff<=3) LevelData._buildEasyLevel(w,e,H,W,diff);
    else if(diff<=6) LevelData._buildMediumLevel(w,e,H,W,diff);
    else LevelData._buildHardLevel(w,e,H,W,diff);
  }
};
