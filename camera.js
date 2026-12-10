/* ===== CAMERA SYSTEM ===== */
class Camera {
  constructor(viewW, viewH, levelW, levelH) {
    this.x = 0; this.y = 0;
    this.viewW = viewW; this.viewH = viewH;
    this.levelW = levelW; this.levelH = levelH;
    this.targetX = 0; this.targetY = 0;
    this.smoothing = 6;
    // Screen shake
    this.shakeAmt = 0; this.shakeTimer = 0;
  }

  follow(player, dt) {
    // Target: keep player slightly left of center on the x axis
    const deadZoneX = this.viewW * 0.1;
    const deadZoneY = this.viewH * 0.15;

    this.targetX = player.x + player.w / 2 - this.viewW * 0.45;
    this.targetY = player.y + player.h / 2 - this.viewH * 0.5;

    // Smooth follow
    this.x = Utils.lerp(this.x, this.targetX, Math.min(1, this.smoothing * dt));
    this.y = Utils.lerp(this.y, this.targetY, Math.min(1, this.smoothing * dt));

    // Clamp to level bounds
    this.x = Utils.clamp(this.x, 0, Math.max(0, this.levelW - this.viewW));
    this.y = Utils.clamp(this.y, 0, Math.max(0, this.levelH - this.viewH));

    // Screen shake
    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const s = this.shakeAmt * (this.shakeTimer / 0.3);
      this.x += Utils.randFloat(-s, s);
      this.y += Utils.randFloat(-s, s);
    }
  }

  shake(amt = 6, duration = 0.3) {
    this.shakeAmt = amt;
    this.shakeTimer = duration;
  }

  resize(viewW, viewH) {
    this.viewW = viewW; this.viewH = viewH;
  }
}
