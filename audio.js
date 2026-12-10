/* ===== AUDIO MANAGER - Procedural Web Audio ===== */
const AudioManager = (() => {
  let ctx = null;
  let musicGain = null, sfxGain = null;
  let currentMusic = null;
  let musicInterval = null;
  let musicVol = 0.35, sfxVol = 0.5;
  let enabled = true;

  function init() {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      musicGain = ctx.createGain(); musicGain.gain.value = musicVol; musicGain.connect(ctx.destination);
      sfxGain = ctx.createGain(); sfxGain.gain.value = sfxVol; sfxGain.connect(ctx.destination);
    } catch(e) { enabled = false; }
  }

  function resume() { if (ctx && ctx.state === 'suspended') ctx.resume(); }

  function playTone(freq, type, duration, gain, gainNode, delay=0, ramp=true) {
    if (!enabled || !ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.connect(g); g.connect(gainNode);
    osc.type = type; osc.frequency.value = freq;
    const t = ctx.currentTime + delay;
    g.gain.setValueAtTime(gain, t);
    if (ramp) g.gain.exponentialRampToValueAtTime(0.001, t + duration);
    osc.start(t); osc.stop(t + duration + 0.05);
  }

  // SFX bank
  const SFX = {
    jump() {
      playTone(300, 'square', 0.08, 0.4, sfxGain);
      playTone(600, 'square', 0.12, 0.3, sfxGain, 0.05);
    },
    land() { playTone(120, 'triangle', 0.08, 0.5, sfxGain); },
    collect() {
      [523,659,784,1047].forEach((f,i)=> playTone(f,'sine',0.1,0.25,sfxGain,i*0.04));
    },
    powerup() {
      [523,659,784,1047,1319].forEach((f,i)=> playTone(f,'square',0.15,0.2,sfxGain,i*0.07));
    },
    hit() {
      playTone(150,'sawtooth',0.15,0.5,sfxGain);
      playTone(80,'sawtooth',0.2,0.4,sfxGain,0.08);
    },
    death() {
      [400,300,200,100].forEach((f,i)=> playTone(f,'sawtooth',0.2,0.4,sfxGain,i*0.12));
    },
    stomp() {
      playTone(200,'square',0.12,0.5,sfxGain);
      playTone(100,'triangle',0.15,0.4,sfxGain,0.04);
    },
    checkpoint() {
      [440,554,659,880].forEach((f,i)=> playTone(f,'sine',0.2,0.3,sfxGain,i*0.08));
    },
    levelcomplete() {
      const melody=[523,659,784,1047,784,880,1047,1319];
      melody.forEach((f,i)=> playTone(f,'square',0.18,0.3,sfxGain,i*0.1));
    },
    button() { playTone(440,'sine',0.07,0.3,sfxGain); },
    button2() { playTone(550,'sine',0.07,0.25,sfxGain); },
    select() { [440,550,660].forEach((f,i)=>playTone(f,'sine',0.08,0.2,sfxGain,i*0.04)); }
  };

  // Music themes per world
  const MUSIC_THEMES = {
    menu:    { notes:[523,587,659,698,784,880,988,1047], type:'triangle', tempo:250 },
    world1:  { notes:[523,659,784,659,523,392,440,523], type:'square', tempo:200 },
    world2:  { notes:[440,494,523,494,440,392,349,392], type:'triangle', tempo:300 },
    world3:  { notes:[659,784,880,988,880,784,659,587], type:'sine', tempo:220 },
    world4:  { notes:[349,392,440,392,349,294,330,349], type:'sawtooth', tempo:280 },
    world5:  { notes:[220,247,294,330,294,247,220,196], type:'square', tempo:180 },
  };

  let noteIdx = 0;
  function playMusicTheme(theme) {
    if (!enabled || !ctx) return;
    stopMusic();
    noteIdx = 0;
    const t = MUSIC_THEMES[theme] || MUSIC_THEMES.menu;
    musicInterval = setInterval(() => {
      if (!enabled) return;
      const note = t.notes[noteIdx % t.notes.length];
      playTone(note, t.type, (t.tempo/1000)*0.8, 0.18, musicGain);
      // Bass harmony
      playTone(note/2, 'sine', (t.tempo/1000)*1.2, 0.1, musicGain);
      noteIdx++;
    }, t.tempo);
  }

  function stopMusic() {
    if (musicInterval) { clearInterval(musicInterval); musicInterval = null; }
  }

  function setMusicVol(v) {
    musicVol = v / 100;
    if (musicGain) musicGain.gain.value = musicVol;
  }
  function setSFXVol(v) {
    sfxVol = v / 100;
    if (sfxGain) sfxGain.gain.value = sfxVol;
  }

  return { init, resume, playMusicTheme, stopMusic, setMusicVol, setSFXVol, sfx: SFX };
})();
