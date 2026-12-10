/* ===== INPUT MANAGER ===== */
const Input = (() => {
  const keys = {};
  const prevKeys = {};
  let touchLeft = false, touchRight = false, touchJump = false, touchRun = false;

  function init() {
    window.addEventListener('keydown', e => {
      keys[e.code] = true;
      // Prevent page scroll on game keys
      if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) {
        if (document.getElementById('screen-game').classList.contains('active')) {
          e.preventDefault();
        }
      }
    });
    window.addEventListener('keyup', e => { keys[e.code] = false; });

    // Mobile touch buttons
    const bindTouch = (id, setter) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', e => { e.preventDefault(); setter(true); }, {passive:false});
      el.addEventListener('touchend',   e => { e.preventDefault(); setter(false); }, {passive:false});
      el.addEventListener('touchcancel',e => { e.preventDefault(); setter(false); }, {passive:false});
      el.addEventListener('mousedown',  () => setter(true));
      el.addEventListener('mouseup',    () => setter(false));
      el.addEventListener('mouseleave', () => setter(false));
    };
    bindTouch('mc-left-btn',  v => { touchLeft = v; });
    bindTouch('mc-right-btn', v => { touchRight = v; });
    bindTouch('mc-jump-btn',  v => {
      if (v && !touchJump) { _touchJumpJP = true; }
      touchJump = v;
    });
    bindTouch('mc-run-btn',   v => { touchRun = v; });
  }

  let _touchJumpJP = false;

  function update() {
    Object.assign(prevKeys, keys);
    _touchJumpJP = false; // reset after each frame
  }

  function isDown(code) { return !!(keys[code]); }
  function justPressed(code) { return !!(keys[code] && !prevKeys[code]); }

  const axis = {
    get left()  { return isDown('ArrowLeft')  || isDown('KeyA') || touchLeft; },
    get right() { return isDown('ArrowRight') || isDown('KeyD') || touchRight; },
    get jump()  { return isDown('Space') || isDown('ArrowUp') || isDown('KeyW') || touchJump; },
    get jumpJP(){ return justPressed('Space') || justPressed('ArrowUp') || justPressed('KeyW') || _touchJumpJP; },
    get run()   { return isDown('ShiftLeft') || isDown('ShiftRight') || touchRun; },
    get down()  { return isDown('ArrowDown') || isDown('KeyS'); },
    get pause() { return justPressed('KeyP') || justPressed('Escape'); },
  };

  return { init, update, isDown, justPressed, axis };
})();
