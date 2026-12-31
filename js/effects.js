/* ==========================================================================
   Visual Effects Engine (Dual Canvas)
   - Background Canvas: Twinkling Stars, Golden Bokeh, Fireworks, Floating Lanterns
   - Foreground Canvas: 3D Confetti Explosion & Interactive Touch Sparkles
   ========================================================================== */

class VisualEffectsEngine {
  constructor() {
    this.bgCanvas = document.getElementById("bgCanvas");
    this.fxCanvas = document.getElementById("fxCanvas");
    this.bgCtx = this.bgCanvas.getContext("2d");
    this.fxCtx = this.fxCanvas.getContext("2d");

    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    this.stars = [];
    this.bokeh = [];
    this.rockets = [];
    this.fireworks = [];
    this.lanterns = [];
    this.confetti = [];
    this.sparkles = [];

    this.autoFireworks = false;
    this.showLanterns = false;
    this.fireworkCooldown = 0;
    this.lastFwSoundTime = 0;
    this.lastTime = performance.now();

    this.resize();
    this.seedAmbient();
    window.addEventListener("resize", () => this.resize());
    this.loop = this.loop.bind(this);
    requestAnimationFrame(this.loop);
  }

  resize() {
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);

    [this.bgCanvas, this.fxCanvas].forEach((c) => {
      c.width = Math.floor(this.width * this.dpr);
      c.height = Math.floor(this.height * this.dpr);
      c.style.width = this.width + "px";
      c.style.height = this.height + "px";
    });
    this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.fxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  seedAmbient() {
    this.stars = [];
    const starCount = Math.min(115, Math.floor((this.width * this.height) / 9500));
    for (let i = 0; i < starCount; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 0.6 + Math.random() * 1.6,
        phase: Math.random() * Math.PI * 2,
        speed: 0.8 + Math.random() * 2.2
      });
    }

    this.bokeh = [];
    for (let i = 0; i < 16; i++) {
      this.bokeh.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 18 + Math.random() * 52,
        vx: (Math.random() - 0.5) * 10,
        vy: -5 - Math.random() * 10,
        alpha: 0.06 + Math.random() * 0.1,
        isPink: Math.random() > 0.3
      });
    }
  }

  isKittyMode() {
    return document.body.getAttribute("data-palette") !== "cosmic";
  }

  setSceneMode(sceneNum) {
    this.autoFireworks = sceneNum === 2 || sceneNum === 6;
    this.showLanterns = sceneNum === 6;
    this.fireworkCooldown = 0.25;

    if (this.showLanterns && this.lanterns.length < 18) {
      this.lanterns = [];
      for (let i = 0; i < 20; i++) {
        this.lanterns.push(this.createLantern(true));
      }
    }
  }

  createLantern(randomY) {
    const scale = 0.42 + Math.random() * 0.85;
    return {
      x: Math.random() * this.width,
      y: randomY ? Math.random() * (this.height + 120) : this.height + 40 + Math.random() * 90,
      scale,
      vy: (18 + Math.random() * 26) * scale,
      swayAmp: 12 + Math.random() * 18,
      swaySpeed: 0.6 + Math.random() * 0.9,
      phase: Math.random() * Math.PI * 2,
      flicker: Math.random() * Math.PI * 2
    };
  }

  launchFirework(targetX, targetY, playSound = true) {
    const tx = targetX ?? this.width * (0.12 + Math.random() * 0.76);
    const ty = targetY ?? this.height * (0.12 + Math.random() * 0.42);
    const startX = tx + (Math.random() - 0.5) * 90;
    const startY = this.height + 10;
    const duration = 0.48 + Math.random() * 0.24;

    this.rockets.push({
      x: startX,
      y: startY,
      prevX: startX,
      prevY: startY,
      startX,
      startY,
      tx,
      ty,
      elapsed: 0,
      duration,
      playSound,
      color: this.isKittyMode() ? "#ff4d94" : "#fde047"
    });

    if (playSound && window.LoveAudio && performance.now() - this.lastFwSoundTime > 260) {
      window.LoveAudio.playFireworkLaunch();
    }
  }

  spawnFirework(x, y, playSound = true) {
    const cx = x ?? this.width * (0.12 + Math.random() * 0.76);
    const cy = y ?? this.height * (0.12 + Math.random() * 0.42);
    const palettes = this.isKittyMode()
      ? [
          ["#ff2e82", "#ff7ab8", "#ffffff"],
          ["#ec4899", "#ff5ca8", "#ffe4f2"],
          ["#ff4d94", "#fbbf24", "#ffffff"],
          ["#db2777", "#fb7185", "#ffd6eb"],
          ["#f43f8e", "#c084fc", "#ffffff"]
        ]
      : [
          ["#fde047", "#f59e0b", "#fffbeb"],
          ["#ff85c0", "#f472b6", "#ffd6e7"],
          ["#67e8f9", "#a5f3fc", "#ffffff"],
          ["#fcd34d", "#fb7185", "#c084fc"]
        ];
    const palette = palettes[Math.floor(Math.random() * palettes.length)];
    const isHeart = Math.random() < 0.28;
    const particles = [];

    if (isHeart) {
      // Cute Heart-Shaped Firework Burst!
      const count = 56;
      const scale = 6.2 + Math.random() * 2.8;
      for (let i = 0; i < count; i++) {
        const a = (Math.PI * 2 * i) / count;
        const hx = 16 * Math.pow(Math.sin(a), 3);
        const hy = -(13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a));
        particles.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: hx * scale,
          vy: hy * scale,
          life: 1,
          decay: 0.52 + Math.random() * 0.24,
          size: 2.2 + Math.random() * 1.6,
          twinkle: Math.random() * Math.PI * 2,
          color: palette[i % palette.length]
        });
      }
    } else {
      // Large Double-Ring Chrysanthemum Burst with Glitter Tails
      const outerCount = 58 + Math.floor(Math.random() * 26);
      for (let i = 0; i < outerCount; i++) {
        const angle = (Math.PI * 2 * i) / outerCount + (Math.random() - 0.5) * 0.14;
        const speed = 95 + Math.random() * 185;
        particles.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.48 + Math.random() * 0.34,
          size: 2.0 + Math.random() * 2.2,
          twinkle: Math.random() * Math.PI * 2,
          color: palette[i % palette.length]
        });
      }
      // Inner bright core ring
      const innerCount = 24;
      for (let i = 0; i < innerCount; i++) {
        const angle = (Math.PI * 2 * i) / innerCount;
        const speed = 42 + Math.random() * 55;
        particles.push({
          x: cx,
          y: cy,
          prevX: cx,
          prevY: cy,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          decay: 0.68 + Math.random() * 0.25,
          size: 1.8 + Math.random() * 1.4,
          twinkle: Math.random() * Math.PI * 2,
          color: palette[(i + 1) % palette.length]
        });
      }
    }

    this.fireworks.push({ particles, flash: 1, cx, cy, color: palette[0] });
    if (playSound && window.LoveAudio) {
      const nowMs = performance.now();
      if (nowMs - this.lastFwSoundTime > 220) {
        this.lastFwSoundTime = nowMs;
        window.LoveAudio.playFireworkBurst(0.85);
      }
    }
  }

  burstFireworksCluster(count = 6) {
    for (let i = 0; i < count; i++) {
      setTimeout(() => {
        if (i % 2 === 0) {
          this.launchFirework(undefined, undefined, i < 4);
        } else {
          this.spawnFirework(undefined, undefined, i < 4);
        }
      }, i * 210);
    }
  }

  spawnConfettiBurst(originX, originY, count = 135) {
    const cx = originX ?? this.width * 0.5;
    const cy = originY ?? this.height * 0.42;
    const colors = this.isKittyMode()
      ? [
          "#ff4d94",
          "#ff85c0",
          "#ffd1e8",
          "#ffffff",
          "#fda4af",
          "#fde68a",
          "#f472b6",
          "#fbcfe8"
        ]
      : [
          "#fde047",
          "#f472b6",
          "#38bdf8",
          "#fb7185",
          "#a78bfa",
          "#34d399",
          "#fb923c",
          "#ffffff"
        ];

    for (let i = 0; i < count; i++) {
      const spread = -Math.PI / 2 + (Math.random() - 0.5) * 2.2;
      const speed = 220 + Math.random() * 520;
      const rShape = Math.random();
      this.confetti.push({
        x: cx + (Math.random() - 0.5) * 28,
        y: cy + (Math.random() - 0.5) * 20,
        vx: Math.cos(spread) * speed,
        vy: Math.sin(spread) * speed - 80,
        w: 6 + Math.random() * 8,
        h: 4 + Math.random() * 6,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 11,
        tilt: Math.random() * Math.PI * 2,
        tiltSpeed: 4 + Math.random() * 7,
        color: colors[i % colors.length],
        shape: rShape > 0.72 ? "heart" : rShape > 0.52 ? "circle" : "rect",
        life: 1,
        decay: 0.14 + Math.random() * 0.12
      });
    }
  }

  spawnTouchSparkle(x, y, count = 3) {
    for (let i = 0; i < count; i++) {
      this.sparkles.push({
        x: x + (Math.random() - 0.5) * 16,
        y: y + (Math.random() - 0.5) * 16,
        vx: (Math.random() - 0.5) * 42,
        vy: -15 - Math.random() * 40,
        size: 1.8 + Math.random() * 2.8,
        life: 1,
        color: Math.random() > 0.4 ? "#fde68a" : "#fbcfe8"
      });
    }
  }

  drawLantern(ctx, l, t) {
    const x = l.x + Math.sin(t * l.swaySpeed + l.phase) * l.swayAmp;
    const y = l.y;
    const s = l.scale;
    const w = 26 * s;
    const h = 34 * s;
    const glowPulse = 0.88 + Math.sin(t * 5 + l.flicker) * 0.12;
    const kitty = this.isKittyMode();

    ctx.save();
    ctx.translate(x, y);

    // Outer warm halo
    const halo = ctx.createRadialGradient(0, 0, 2, 0, 0, 38 * s);
    if (kitty) {
      halo.addColorStop(0, `rgba(255, 255, 255, ${0.85 * glowPulse})`);
      halo.addColorStop(0.5, `rgba(255, 133, 192, ${0.32 * glowPulse})`);
      halo.addColorStop(1, "rgba(255, 133, 192, 0)");
    } else {
      halo.addColorStop(0, `rgba(255, 196, 86, ${0.42 * glowPulse})`);
      halo.addColorStop(0.5, `rgba(249, 115, 22, ${0.16 * glowPulse})`);
      halo.addColorStop(1, "rgba(249, 115, 22, 0)");
    }
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(0, 0, 38 * s, 0, Math.PI * 2);
    ctx.fill();

    // Lantern paper body
    const bodyGrad = ctx.createLinearGradient(0, -h * 0.5, 0, h * 0.5);
    if (kitty) {
      bodyGrad.addColorStop(0, "#ff5ca8");
      bodyGrad.addColorStop(0.55, "#ff99cc");
      bodyGrad.addColorStop(1, "#ffffff");
    } else {
      bodyGrad.addColorStop(0, "#ea580c");
      bodyGrad.addColorStop(0.55, "#f59e0b");
      bodyGrad.addColorStop(1, "#fef08a");
    }

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.moveTo(-w * 0.45, -h * 0.48);
    ctx.quadraticCurveTo(0, -h * 0.58, w * 0.45, -h * 0.48);
    ctx.quadraticCurveTo(w * 0.56, 0, w * 0.34, h * 0.46);
    ctx.lineTo(-w * 0.34, h * 0.46);
    ctx.quadraticCurveTo(-w * 0.56, 0, -w * 0.45, -h * 0.48);
    ctx.closePath();
    ctx.fill();

    // Bright flame core at bottom
    ctx.fillStyle = `rgba(255, 255, 235, ${0.9 * glowPulse})`;
    ctx.beginPath();
    ctx.ellipse(0, h * 0.32, w * 0.18, h * 0.14, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  loop(now) {
    const dt = Math.min((now - this.lastTime) / 1000, 0.05);
    this.lastTime = now;
    const t = now * 0.001;

    const bg = this.bgCtx;
    const fx = this.fxCtx;
    bg.clearRect(0, 0, this.width, this.height);
    fx.clearRect(0, 0, this.width, this.height);

    // 1. Stars (sparkling pink & white glints in Kitty mode; white stars in Cosmic)
    const kittyNow = this.isKittyMode();
    for (let i = 0; i < this.stars.length; i++) {
      const s = this.stars[i];
      const alpha = 0.28 + 0.68 * (0.5 + 0.5 * Math.sin(t * s.speed + s.phase));
      if (kittyNow) {
        bg.fillStyle = i % 3 === 0
          ? `rgba(255, 255, 255, ${Math.min(1, alpha + 0.2).toFixed(3)})`
          : `rgba(255, 92, 168, ${(alpha * 0.55).toFixed(3)})`;
      } else {
        bg.fillStyle = `rgba(255, 252, 240, ${alpha.toFixed(3)})`;
      }
      bg.beginPath();
      bg.arc(s.x, s.y, kittyNow ? s.r * 1.2 : s.r, 0, Math.PI * 2);
      bg.fill();
    }

    // 2. Bokeh orbs
    for (const b of this.bokeh) {
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      if (b.y < -b.r * 2) {
        b.y = this.height + b.r * 2;
        b.x = Math.random() * this.width;
      }
      const rgb = kittyNow
        ? b.isPink
          ? "255, 255, 255"
          : "255, 160, 208"
        : b.isPink
          ? "244, 114, 182"
          : "255, 206, 118";
      const alphaBoost = kittyNow ? b.alpha * 2.8 : b.alpha;
      const grad = bg.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
      grad.addColorStop(0, `rgba(${rgb}, ${Math.min(0.45, alphaBoost)})`);
      grad.addColorStop(1, `rgba(${rgb}, 0)`);
      bg.fillStyle = grad;
      bg.beginPath();
      bg.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      bg.fill();
    }

    // 3. Auto fireworks (frequent festive launches!)
    if (this.autoFireworks) {
      this.fireworkCooldown -= dt;
      if (this.fireworkCooldown <= 0) {
        this.launchFirework(undefined, undefined, true);
        if (Math.random() < 0.42) {
          setTimeout(() => this.launchFirework(undefined, undefined, false), 180);
        }
        this.fireworkCooldown = 0.48 + Math.random() * 0.52;
      }
    }

    // 3b. Rising firework rockets with glowing comet trails
    for (let i = this.rockets.length - 1; i >= 0; i--) {
      const r = this.rockets[i];
      r.prevX = r.x;
      r.prevY = r.y;
      r.elapsed += dt;
      const p = Math.min(1, r.elapsed / r.duration);
      const ease = 1 - Math.pow(1 - p, 2.2);
      r.x = r.startX + (r.tx - r.startX) * ease;
      r.y = r.startY + (r.ty - r.startY) * ease;

      bg.save();
      bg.strokeStyle = r.color;
      bg.lineWidth = 2.6;
      bg.lineCap = "round";
      bg.shadowColor = r.color;
      bg.shadowBlur = 10;
      bg.beginPath();
      bg.moveTo(r.prevX, r.prevY);
      bg.lineTo(r.x, r.y);
      bg.stroke();
      bg.restore();

      if (p >= 1) {
        this.spawnFirework(r.tx, r.ty, r.playSound);
        this.rockets.splice(i, 1);
      }
    }

    // 4. Update & draw fireworks (with bright comet trails + twinkle glitter)
    for (let i = this.fireworks.length - 1; i >= 0; i--) {
      const fw = this.fireworks[i];
      let alive = false;

      if (fw.flash > 0) {
        fw.flash -= dt * 4.5;
        if (fw.flash > 0) {
          bg.save();
          const fg = bg.createRadialGradient(fw.cx, fw.cy, 0, fw.cx, fw.cy, 68 * fw.flash);
          fg.addColorStop(0, `rgba(255, 255, 255, ${0.75 * fw.flash})`);
          fg.addColorStop(1, "rgba(255, 255, 255, 0)");
          bg.fillStyle = fg;
          bg.beginPath();
          bg.arc(fw.cx, fw.cy, 68 * fw.flash, 0, Math.PI * 2);
          bg.fill();
          bg.restore();
        }
      }

      for (const p of fw.particles) {
        if (p.life <= 0) continue;
        alive = true;
        p.prevX = p.x;
        p.prevY = p.y;
        p.vx *= 0.968;
        p.vy = p.vy * 0.968 + 66 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life -= p.decay * dt;

        if (p.life > 0) {
          const twinkle = 0.65 + 0.35 * Math.sin(t * 24 + (p.twinkle || 0));
          const alpha = Math.max(0, p.life * twinkle);
          bg.save();
          bg.globalAlpha = alpha;
          bg.strokeStyle = p.color;
          bg.fillStyle = p.color;
          bg.shadowColor = p.color;
          bg.shadowBlur = 10;
          bg.lineWidth = Math.max(1.2, p.size * p.life);
          bg.lineCap = "round";
          bg.beginPath();
          bg.moveTo(p.prevX, p.prevY);
          bg.lineTo(p.x, p.y);
          bg.stroke();

          bg.beginPath();
          bg.arc(p.x, p.y, Math.max(0.8, p.size * 0.65 * p.life), 0, Math.PI * 2);
          bg.fill();
          bg.restore();
        }
      }
      if (!alive) this.fireworks.splice(i, 1);
    }

    // 5. Floating Sky Lanterns (Scene 6)
    if (this.showLanterns) {
      for (let i = 0; i < this.lanterns.length; i++) {
        const l = this.lanterns[i];
        l.y -= l.vy * dt;
        if (l.y < -80) {
          this.lanterns[i] = this.createLantern(false);
        }
        this.drawLantern(bg, l, t);
      }
    }

    // 6. Confetti (Foreground Canvas)
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.vx *= 0.988;
      c.vy += 320 * dt;
      c.vy = Math.min(c.vy, 280);
      c.x += c.vx * dt + Math.sin(t * 4 + c.tilt) * 28 * dt;
      c.y += c.vy * dt;
      c.rot += c.rotSpeed * dt;
      c.tilt += c.tiltSpeed * dt;
      c.life -= c.decay * dt;

      if (c.life <= 0 || c.y > this.height + 50) {
        this.confetti.splice(i, 1);
        continue;
      }

      fx.save();
      fx.globalAlpha = Math.min(1, c.life * 1.4);
      fx.translate(c.x, c.y);
      fx.rotate(c.rot);
      fx.scale(1, Math.cos(c.tilt));
      fx.fillStyle = c.color;
      if (c.shape === "heart") {
        const hs = c.w * 0.55;
        fx.beginPath();
        fx.moveTo(0, hs * 0.7);
        fx.bezierCurveTo(-hs * 1.2, -hs * 0.2, -hs * 0.6, -hs * 1.2, 0, -hs * 0.4);
        fx.bezierCurveTo(hs * 0.6, -hs * 1.2, hs * 1.2, -hs * 0.2, 0, hs * 0.7);
        fx.fill();
      } else if (c.shape === "circle") {
        fx.beginPath();
        fx.arc(0, 0, c.w * 0.45, 0, Math.PI * 2);
        fx.fill();
      } else {
        fx.fillRect(-c.w / 2, -c.h / 2, c.w, c.h);
      }
      fx.restore();
    }

    // 7. Touch Sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const sp = this.sparkles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.life -= 1.6 * dt;
      if (sp.life <= 0) {
        this.sparkles.splice(i, 1);
        continue;
      }
      fx.save();
      fx.globalAlpha = sp.life;
      fx.fillStyle = sp.color;
      fx.shadowColor = sp.color;
      fx.shadowBlur = 10;
      fx.beginPath();
      fx.arc(sp.x, sp.y, sp.size * sp.life, 0, Math.PI * 2);
      fx.fill();
      fx.restore();
    }

    requestAnimationFrame(this.loop);
  }
}

window.LoveFX = new VisualEffectsEngine();
