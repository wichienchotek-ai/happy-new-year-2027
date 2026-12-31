/* ==========================================================================
   Web Audio Romantic Soundtrack + Interactive SFX Engine
   Works 100% offline with zero external audio asset dependencies,
   plus optional custom MP3 URL playback.
   ========================================================================== */

class LoveAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.enabled = true;
    this.musicMode = "song";
    this.fireworkSound = "classic";
    this.customUrl = "";
    this.customAudio = null;
    this.bgmEl = null;
    this.melodyTimer = null;
    this.stepIndex = 0;
    this.isPlayingMusic = false;
    this.lastWipeTime = 0;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.enabled ? 0.62 : 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setConfig(musicMode, customUrl, fireworkSound) {
    const nextMode = musicMode || "song";
    const nextUrl = (customUrl || "").trim();
    const changed = this.musicMode !== nextMode || this.customUrl !== nextUrl;
    this.musicMode = nextMode;
    this.fireworkSound = fireworkSound || "classic";
    this.customUrl = nextUrl;
    if (changed && this.isPlayingMusic) {
      this.stopMusic();
      if (this.enabled) this.startMusic();
    }
  }

  getBgmElement() {
    if (!this.bgmEl) {
      this.bgmEl = document.getElementById("bgmPlayer");
    }
    return this.bgmEl;
  }

  setEnabled(flag) {
    this.enabled = Boolean(flag);
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(this.enabled ? 0.62 : 0, this.ctx.currentTime, 0.08);
    }
    const bgm = this.getBgmElement();
    if (bgm) {
      if (this.enabled && this.musicMode === "song") {
        bgm.volume = 0.72;
        bgm.play().catch(() => {});
        this.isPlayingMusic = true;
      } else {
        bgm.pause();
      }
    }
    if (this.customAudio) {
      if (this.enabled && this.musicMode === "custom") {
        this.customAudio.play().catch(() => {});
      } else {
        this.customAudio.pause();
      }
    }
    if (this.enabled && !this.isPlayingMusic) {
      this.startMusic();
    } else if (!this.enabled) {
      this.stopMusic();
    }
  }

  unlockAndStart() {
    this.ensureContext();
    if (this.enabled) {
      if (this.musicMode === "song") {
        const bgm = this.getBgmElement();
        if (bgm && bgm.paused) {
          this.startMusic();
        }
      } else if (!this.isPlayingMusic) {
        this.startMusic();
      }
    }
  }

  startMusic() {
    if (!this.enabled || this.musicMode === "none") return;
    this.stopMusic();

    if (this.musicMode === "song") {
      const bgm = this.getBgmElement();
      if (bgm) {
        bgm.volume = 0.72;
        bgm.loop = true;
        const p = bgm.play();
        if (p && typeof p.then === "function") {
          p.then(() => {
            this.isPlayingMusic = true;
          }).catch(() => {
            this.isPlayingMusic = false;
          });
        } else {
          this.isPlayingMusic = true;
        }
        return;
      }
    }

    if (this.musicMode === "custom" && this.customUrl) {
      try {
        this.customAudio = new Audio(this.customUrl);
        this.customAudio.loop = true;
        this.customAudio.volume = 0.65;
        this.customAudio.play().catch(() => {});
        this.isPlayingMusic = true;
        return;
      } catch (_) {
        // Fallback to built-in musicbox
      }
    }

    const ctx = this.ensureContext();
    if (!ctx) return;

    this.isPlayingMusic = true;
    // Gentle romantic progression in C / Am / F / G (music-box / warm piano)
    const sequence = [
      { n: 523.25, b: 130.81 }, // C5 + C3
      { n: 659.25 },            // E5
      { n: 783.99 },            // G5
      { n: 987.77 },            // B5
      { n: 880.00, b: 220.00 }, // A5 + A3
      { n: 783.99 },            // G5
      { n: 659.25 },            // E5
      { n: 523.25 },            // C5
      { n: 698.46, b: 174.61 }, // F5 + F3
      { n: 880.00 },            // A5
      { n: 783.99 },            // G5
      { n: 659.25 },            // E5
      { n: 587.33, b: 196.00 }, // D5 + G3
      { n: 659.25 },            // E5
      { n: 783.99 },            // G5
      { n: 587.33 }             // D5
    ];

    const playNext = () => {
      if (!this.isPlayingMusic || !this.enabled) return;
      const item = sequence[this.stepIndex % sequence.length];
      this.stepIndex++;

      if (this.musicMode === "piano") {
        this.playPianoNote(item.n, 0.14, 1.8);
        if (item.b) this.playPianoNote(item.b, 0.1, 2.4);
      } else {
        this.playMusicBoxNote(item.n, 0.11, 1.6);
        if (item.b) this.playMusicBoxNote(item.b * 2, 0.06, 2.0);
      }
    };

    playNext();
    this.melodyTimer = window.setInterval(playNext, this.musicMode === "piano" ? 720 : 580);
  }

  stopMusic() {
    this.isPlayingMusic = false;
    if (this.melodyTimer) {
      clearInterval(this.melodyTimer);
      this.melodyTimer = null;
    }
    const bgm = this.getBgmElement();
    if (bgm && !bgm.paused) {
      bgm.pause();
    }
    if (this.customAudio) {
      this.customAudio.pause();
      this.customAudio = null;
    }
  }

  playMusicBoxNote(freq, volume, duration) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    overtone.type = "triangle";
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overGain = this.ctx.createGain();
    overGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    overtone.connect(overGain);
    overGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  playPianoNote(freq, volume, duration) {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = "triangle";
    osc.frequency.setValueAtTime(freq, now);
    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);
    filter.frequency.exponentialRampToValueAtTime(420, now + duration);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  /* ==================== INTERACTIVE SFX ==================== */

  playPaperTear() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const length = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.sin((i / length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(3200, now + 0.26);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.45, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.28);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  playFireworkLaunch() {
    if (!this.enabled || this.fireworkSound === "mute") return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const mode = this.fireworkSound || "classic";

    if (mode === "whistle") {
      // Classic bright whistling skyrocket ("วี้ดดดด~")
      const dur = 0.52;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(950 + Math.random() * 200, now);
      osc.frequency.exponentialRampToValueAtTime(2650 + Math.random() * 450, now + dur * 0.72);
      osc.frequency.exponentialRampToValueAtTime(1900, now + dur);
      g.gain.setValueAtTime(0.001, now);
      g.gain.linearRampToValueAtTime(0.11, now + 0.06);
      g.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + dur + 0.02);
      return;
    }

    if (mode === "sparkle") {
      // Delicate rising fairy chime sweep
      const notes = [1046.5, 1318.5, 1567.98];
      notes.forEach((f, idx) => {
        setTimeout(() => this.playMusicBoxNote(f, 0.05, 0.35), idx * 55);
      });
      return;
    }

    // Soft rising whoosh for classic / grand / pop
    const dur = mode === "grand" ? 0.5 : 0.4;
    const len = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      const t = i / len;
      d[i] = (Math.random() * 2 - 1) * Math.sin(t * Math.PI) * 0.4;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = mode === "grand" ? 3.2 : 4.2;
    bp.frequency.setValueAtTime(520 + Math.random() * 180, now);
    bp.frequency.exponentialRampToValueAtTime(1650 + Math.random() * 450, now + dur);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(mode === "grand" ? 0.14 : 0.1, now + 0.08);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(bp);
    bp.connect(g);
    g.connect(this.masterGain);
    src.start(now);
  }

  playFireworkBurst(intensity = 1) {
    if (!this.enabled || this.fireworkSound === "mute") return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const vol = Math.min(1, Math.max(0.35, intensity));
    const mode = this.fireworkSound || "classic";

    // Helper for staggered crackle snaps
    const spawnCrackles = (count, spreadSec, gainScale, minFreq, maxFreq) => {
      for (let c = 0; c < count; c++) {
        const cStart = now + 0.06 + Math.random() * spreadSec;
        const cLen = Math.floor(ctx.sampleRate * (0.022 + Math.random() * 0.036));
        const cBuf = ctx.createBuffer(1, cLen, ctx.sampleRate);
        const cd = cBuf.getChannelData(0);
        for (let i = 0; i < cLen; i++) {
          cd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / cLen, 3.2);
        }
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = cBuf;
        const cFilter = ctx.createBiquadFilter();
        cFilter.type = "bandpass";
        cFilter.frequency.value = minFreq + Math.random() * (maxFreq - minFreq);
        cFilter.Q.value = 1.8;
        const cg = ctx.createGain();
        cg.gain.setValueAtTime((0.12 + Math.random() * 0.14) * vol * gainScale, cStart);
        cg.gain.exponentialRampToValueAtTime(0.001, cStart + 0.05);
        cSrc.connect(cFilter);
        cFilter.connect(cg);
        cg.connect(this.masterGain);
        cSrc.start(cStart);
      }
    };

    // Style 1: Sparkle (Cute glittering chimes + soft pop — matches Pink Kitty!)
    if (mode === "sparkle") {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(240, now);
      osc.frequency.exponentialRampToValueAtTime(75, now + 0.16);
      og.gain.setValueAtTime(0.24 * vol, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(og);
      og.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.2);

      const bells = [1046.5, 1318.5, 1567.98, 2093.0, 2637.0];
      for (let i = 0; i < 6; i++) {
        const f = bells[Math.floor(Math.random() * bells.length)];
        setTimeout(() => this.playMusicBoxNote(f, 0.09 * vol, 0.65), i * 65 + Math.random() * 40);
      }
      spawnCrackles(8, 0.55, 0.55, 3400, 6200);
      return;
    }

    // Style 2: Pop (Rapid cheerful firecracker snaps & bubbly pops!)
    if (mode === "pop") {
      const osc = ctx.createOscillator();
      const og = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(280, now);
      osc.frequency.exponentialRampToValueAtTime(65, now + 0.12);
      og.gain.setValueAtTime(0.32 * vol, now);
      og.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
      osc.connect(og);
      og.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 0.16);

      spawnCrackles(22, 0.65, 1.25, 1800, 4800);
      return;
    }

    // Style 3: Grand / Classic / Whistle — resonant sky boom + lowpass rumble + crackle
    const isGrand = mode === "grand";
    const boomDur = isGrand ? 0.92 : 0.58;

    // 1. Deep resonant sub thump
    const osc = ctx.createOscillator();
    const og = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(isGrand ? 95 : 118 + Math.random() * 28, now);
    osc.frequency.exponentialRampToValueAtTime(isGrand ? 24 : 32, now + (isGrand ? 0.55 : 0.34));
    og.gain.setValueAtTime((isGrand ? 0.62 : 0.42) * vol, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + (isGrand ? 0.68 : 0.42));
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + (isGrand ? 0.72 : 0.45));

    // 2. Warm muffled explosion body
    const boomLen = Math.floor(ctx.sampleRate * boomDur);
    const boomBuf = ctx.createBuffer(1, boomLen, ctx.sampleRate);
    const bd = boomBuf.getChannelData(0);
    for (let i = 0; i < boomLen; i++) {
      const env = Math.pow(1 - i / boomLen, isGrand ? 1.9 : 2.6);
      bd[i] = (Math.random() * 2 - 1) * env;
    }
    const boomSrc = ctx.createBufferSource();
    boomSrc.buffer = boomBuf;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(isGrand ? 760 : 980, now);
    lp.frequency.exponentialRampToValueAtTime(isGrand ? 110 : 180, now + boomDur * 0.9);
    const bg = ctx.createGain();
    bg.gain.setValueAtTime((isGrand ? 0.62 : 0.46) * vol, now);
    bg.gain.exponentialRampToValueAtTime(0.001, now + boomDur);
    boomSrc.connect(lp);
    lp.connect(bg);
    bg.connect(this.masterGain);
    boomSrc.start(now);

    // 3. Sparkling crackle tail
    spawnCrackles(isGrand ? 18 : 14, isGrand ? 0.95 : 0.72, isGrand ? 1.1 : 1.0, 2400, 5800);
  }

  playWipeSparkle() {
    if (!this.enabled) return;
    const nowMs = performance.now();
    if (nowMs - this.lastWipeTime < 95) return;
    this.lastWipeTime = nowMs;

    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    const notes = [880, 1046.5, 1174.66, 1318.5, 1567.98];
    const freq = notes[Math.floor(Math.random() * notes.length)];
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.032, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  playPopperBang() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy pop
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(55, now + 0.14);
    g.gain.setValueAtTime(0.42, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);

    // Burst air snap
    const len = Math.floor(ctx.sampleRate * 0.22);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.35, now);
    src.connect(ng);
    ng.connect(this.masterGain);
    src.start(now);

    // Sparkly celebration triad
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      setTimeout(() => this.playMusicBoxNote(freq, 0.12, 0.9), i * 55);
    });
  }

  playTypeTick() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(640 + Math.random() * 140, now);
    g.gain.setValueAtTime(0.018, now);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.032);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.036);
  }

  playChime() {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    [659.25, 880, 1318.5].forEach((f, i) => {
      setTimeout(() => this.playMusicBoxNote(f, 0.1, 1.1), i * 90);
    });
  }
}

window.LoveAudio = new LoveAudioEngine();
