/**
 * Heavyweight "Câu Cá Vạn Cân" Procedural Web Audio Engine.
 * Layered filtered noise bursts (splashes, whoosh, creak), sub-bass boss slams,
 * metallic FM bronze gongs, tension-mapped mechanical reel clicks, and subtle ambient bed.
 */
class AudioService {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private whiteNoiseBuf: AudioBuffer | null = null;
  private pinkNoiseBuf: AudioBuffer | null = null;
  private ambientTimer: number | null = null;
  private ambientStep = 0;

  private masterVol = 0.82;
  private musicVol = 0.16;
  private sfxVol = 0.92;
  private muted = false;
  private ducked = false;

  unlock() {
    if (!this.ctx) {
      const AC =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -14;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 5;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.compressor);
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.buildNoiseBuffers();
      this.applyVolumes();
      this.startAmbientLoop();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  private buildNoiseBuffers() {
    if (!this.ctx) return;
    const sr = this.ctx.sampleRate;
    const len = sr * 1.5;

    // White noise buffer
    const w = this.ctx.createBuffer(1, len, sr);
    const wd = w.getChannelData(0);
    for (let i = 0; i < len; i++) wd[i] = Math.random() * 2 - 1;
    this.whiteNoiseBuf = w;

    // Pink noise buffer (warmer water / wood / wind texture)
    const p = this.ctx.createBuffer(1, len, sr);
    const pd = p.getChannelData(0);
    let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + white * 0.0555179;
      b1 = 0.99332 * b1 + white * 0.0750759;
      b2 = 0.96900 * b2 + white * 0.1538520;
      b3 = 0.86650 * b3 + white * 0.3104856;
      b4 = 0.55000 * b4 + white * 0.5329522;
      b5 = -0.7616 * b5 - white * 0.0168980;
      pd[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.14;
      b6 = white * 0.115926;
    }
    this.pinkNoiseBuf = p;
  }

  setSettings(master: number, music: number, sfx: number, muted: boolean) {
    this.masterVol = Math.max(0, Math.min(1, master));
    this.musicVol = Math.max(0, Math.min(1, music));
    this.sfxVol = Math.max(0, Math.min(1, sfx));
    this.muted = muted;
    this.applyVolumes();
  }

  setDucked(ducked: boolean) {
    this.ducked = ducked;
    this.applyVolumes();
  }

  private applyVolumes() {
    if (!this.masterGain || !this.musicGain || !this.sfxGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    const duckFactor = this.ducked ? 0.2 : 1;
    this.masterGain.gain.setTargetAtTime(this.muted ? 0 : this.masterVol * duckFactor, now, 0.04);
    // Keep music subtle so heavyweight fishing SFX command attention
    this.musicGain.gain.setTargetAtTime(this.musicVol * 0.14, now, 0.06);
    this.sfxGain.gain.setTargetAtTime(this.sfxVol * 0.78, now, 0.015);
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType,
    vol = 0.4,
    endFreq?: number,
    target: 'sfx' | 'music' = 'sfx',
    delay = 0
  ) {
    if (!this.ctx || !this.sfxGain || !this.musicGain || this.muted) return;
    const t0 = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(24, freq), t0);
    if (endFreq !== undefined) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(24, endFreq), t0 + duration);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);
    osc.connect(g);
    g.connect(target === 'sfx' ? this.sfxGain : this.musicGain);
    osc.start(t0);
    osc.stop(t0 + duration + 0.03);
  }

  private noiseBurst(
    duration: number,
    filterType: BiquadFilterType,
    startFreq: number,
    endFreq: number,
    q = 1.4,
    vol = 0.4,
    pink = true,
    delay = 0
  ) {
    if (!this.ctx || !this.sfxGain || this.muted) return;
    const buf = pink ? this.pinkNoiseBuf : this.whiteNoiseBuf;
    if (!buf) return;
    const t0 = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = buf;

    const filter = this.ctx.createBiquadFilter();
    filter.type = filterType;
    filter.Q.setValueAtTime(q, t0);
    filter.frequency.setValueAtTime(Math.max(40, startFreq), t0);
    filter.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), t0 + duration);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + Math.min(0.02, duration * 0.2));
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + duration);

    src.connect(filter);
    filter.connect(g);
    g.connect(this.sfxGain);
    src.start(t0, Math.random() * 0.4, duration + 0.04);
  }

  /** Deep "vạn cân" sub-bass punch with harmonic body */
  private subSlam(strength = 1.0, delay = 0) {
    this.tone(110 * Math.min(1.2, 0.8 + strength * 0.2), 0.34, 'sine', 0.65 * strength, 36, 'sfx', delay);
    this.tone(72, 0.42, 'triangle', 0.42 * strength, 28, 'sfx', delay);
    this.noiseBurst(0.16, 'lowpass', 420, 95, 1.8, 0.42 * strength, true, delay);
  }

  /** Resonant martial-arts bronze gong / bell */
  private bronzeGong(baseFreq = 196, vol = 0.34, dur = 1.35, delay = 0) {
    const partials = [1, 1.52, 2.13, 2.79, 3.68];
    partials.forEach((p, idx) => {
      this.tone(
        baseFreq * p,
        dur * (1 - idx * 0.13),
        idx === 0 ? 'sine' : 'triangle',
        (vol / (idx + 1)) * 0.72,
        baseFreq * p * 0.992,
        'sfx',
        delay
      );
    });
  }

  private startAmbientLoop() {
    if (this.ambientTimer !== null) return;
    const scale = [196, 220, 261.63, 293.66, 329.63, 392, 440];
    this.ambientTimer = window.setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running' || this.muted || this.musicVol <= 0.01) return;
      const note = scale[this.ambientStep % scale.length];
      this.ambientStep += this.ambientStep % 3 === 0 ? 2 : 1;
      this.tone(note * 0.5, 2.8, 'sine', 0.2, undefined, 'music');
      if (this.ambientStep % 3 === 0) {
        this.tone(note, 1.8, 'triangle', 0.1, undefined, 'music', 0.65);
      }
    }, 2800);
  }

  /** Pier wooden footstep thud */
  playFootstep() {
    this.unlock();
    this.tone(95 + Math.random() * 25, 0.075, 'triangle', 0.16, 48);
    this.noiseBurst(0.055, 'bandpass', 320 + Math.random() * 140, 140, 2.2, 0.12, true);
  }

  /** Whipping heavyweight rod cast swoosh */
  playCast() {
    this.unlock();
    // Air whip sweep
    this.noiseBurst(0.32, 'bandpass', 260, 2400, 1.8, 0.55, false, 0);
    this.noiseBurst(0.24, 'bandpass', 1800, 420, 1.5, 0.38, true, 0.14);
    this.tone(240, 0.18, 'triangle', 0.24, 580, 'sfx', 0.02);
    this.tone(180, 0.2, 'sine', 0.2, 72, 'sfx', 0.18);
  }

  /** Heavy plop + multi-layered water splash */
  playSplash(heavy = 1.0) {
    this.tone(175, 0.18, 'sine', 0.45 * heavy, 54);
    this.noiseBurst(0.38 * Math.min(1.4, heavy), 'lowpass', 2200, 280, 0.9, 0.58 * heavy, true, 0.01);
    this.noiseBurst(0.22, 'bandpass', 950, 3200, 1.2, 0.34 * heavy, false, 0.03);
    // Bubble pops
    this.tone(420, 0.06, 'sine', 0.16, 780, 'sfx', 0.14);
    this.tone(540, 0.05, 'sine', 0.12, 920, 'sfx', 0.2);
  }

  /** Urgent heavyweight bite strike + warning gong */
  playBite() {
    this.subSlam(0.75);
    this.playSplash(0.85);
    this.tone(587.33, 0.1, 'triangle', 0.36, 440, 'sfx', 0.02);
    this.tone(880, 0.22, 'sine', 0.38, 1046, 'sfx', 0.09);
  }

  /** Visceral rod hookset slam */
  playHook() {
    this.subSlam(1.05);
    this.noiseBurst(0.25, 'bandpass', 520, 2800, 1.4, 0.48, false, 0);
    this.bronzeGong(220, 0.22, 0.65, 0.02);
    this.playSplash(1.2);
  }

  /** Mechanical reel ratchet click + taut line/wood creak above 68% tension */
  playReelTick(tensionPct: number) {
    const t = Math.max(0, Math.min(100, tensionPct));
    const f = 520 + (t / 100) * 680;
    // Sharp metallic gear tooth click
    this.noiseBurst(0.026, 'highpass', 1800 + t * 22, 3400, 2.8, 0.24, false);
    this.tone(f, 0.032, 'square', 0.09, f * 0.65);
    // Taut rod wood creak / singing line under heavy load
    if (t > 68) {
      const stress = (t - 68) / 32;
      this.tone(160 + stress * 190, 0.11, 'sawtooth', 0.08 + stress * 0.08, 130 + stress * 220);
      this.noiseBurst(0.09, 'bandpass', 640 + stress * 900, 520, 6.0, 0.09 + stress * 0.1, true);
    }
  }

  /** Fish breaching / leaping giant splash */
  playBreach(sizeScale = 1.0) {
    this.subSlam(0.65 * Math.min(1.5, sizeScale));
    this.playSplash(Math.min(1.6, 0.95 * sizeScale));
  }

  /** Dramatic martial-arts skill activation (qi slash + gong + sub-bass) */
  playSkillCast(isHeavy = false) {
    this.subSlam(isHeavy ? 1.25 : 0.8);
    // Qi / blade slash sweep
    this.noiseBurst(0.32, 'bandpass', 360, 4200, 1.4, 0.56, false, 0);
    this.tone(isHeavy ? 293.66 : 440, 0.24, 'sawtooth', 0.24, isHeavy ? 880 : 1120, 'sfx', 0.02);
    if (isHeavy) {
      this.bronzeGong(174.61, 0.42, 1.65, 0.02);
    } else {
      this.tone(659.25, 0.28, 'triangle', 0.26, 987.77, 'sfx', 0.06);
    }
  }

  /** Bone-shaking hit / critical slam */
  playHit(isCrit = false) {
    this.subSlam(isCrit ? 1.3 : 0.72);
    this.noiseBurst(isCrit ? 0.22 : 0.1, 'bandpass', 1100, 260, 1.1, isCrit ? 0.52 : 0.34, false);
    if (isCrit) {
      this.bronzeGong(293.66, 0.26, 0.75, 0.01);
      this.tone(1174.66, 0.18, 'triangle', 0.25, 587.33, 'sfx', 0.02);
    }
  }

  /** Deep ominous war-horn boss telegraph */
  playBossTelegraph() {
    this.tone(110, 0.65, 'sawtooth', 0.34, 88, 'sfx', 0);
    this.tone(164.81, 0.55, 'triangle', 0.26, 130, 'sfx', 0.04);
    this.noiseBurst(0.45, 'lowpass', 520, 140, 2.2, 0.28, true, 0.05);
    this.bronzeGong(98, 0.32, 1.1, 0.12);
  }

  playDodge() {
    this.noiseBurst(0.18, 'bandpass', 1600, 480, 1.6, 0.4, false);
    this.tone(360, 0.14, 'sine', 0.24, 980);
  }

  playDamageTaken() {
    this.subSlam(1.1);
    this.noiseBurst(0.24, 'lowpass', 900, 110, 1.3, 0.48, false);
    this.tone(135, 0.22, 'sawtooth', 0.3, 46);
  }

  /** Violent line snap twang */
  playSnap() {
    this.noiseBurst(0.16, 'highpass', 1200, 4200, 2.0, 0.65, false);
    this.tone(920, 0.22, 'sawtooth', 0.42, 72);
    this.subSlam(0.9, 0.04);
  }

  /** Triumphant heavyweight victory gong + harmonic chord */
  playVictory() {
    this.subSlam(1.15, 0);
    this.bronzeGong(196, 0.4, 2.0, 0);
    this.tone(392, 0.26, 'triangle', 0.32, undefined, 'sfx', 0.08);
    this.tone(493.88, 0.28, 'triangle', 0.32, undefined, 'sfx', 0.18);
    this.tone(587.33, 0.34, 'triangle', 0.34, undefined, 'sfx', 0.3);
    this.tone(783.99, 0.72, 'sine', 0.36, undefined, 'sfx', 0.42);
  }

  /** Distinct Undertale-style typewriter voice blips ("ư ư ư") per NPC */
  playNpcVoice(npcId: 'sage' | 'mira' | 'netter' | 'rodsmith') {
    this.unlock();
    if (!this.ctx || !this.sfxGain || this.muted) return;
    if (npcId === 'sage') {
      const base = 152 + Math.random() * 28;
      this.tone(base, 0.075, 'triangle', 0.24, base * 0.94);
      this.tone(base * 2, 0.05, 'sine', 0.08, base * 1.9);
    } else if (npcId === 'mira') {
      const base = 390 + Math.random() * 95;
      this.tone(base, 0.06, 'sine', 0.22, base * 1.12);
      this.tone(base * 1.5, 0.035, 'triangle', 0.07, base * 1.45);
    } else if (npcId === 'rodsmith') {
      // Resonant artisan blacksmith tenor with warm metallic shimmer
      const base = 215 + Math.random() * 42;
      this.tone(base, 0.072, 'triangle', 0.23, base * 1.04);
      this.tone(base * 2.4, 0.04, 'sine', 0.06, base * 2.2);
    } else {
      const base = 104 + Math.random() * 28;
      this.tone(base, 0.082, 'sawtooth', 0.14, base * 0.9);
      this.noiseBurst(0.045, 'lowpass', 420, 220, 1.5, 0.08, true);
    }
  }

  /** Dramatic rising chime + bronze gong for Gacha Summon cutscene */
  playGachaCutscene(topRarity: string) {
    this.unlock();
    const isHigh = topRarity === 'Secret' || topRarity === 'Mythical' || topRarity === 'Legendary';
    this.noiseBurst(0.55, 'bandpass', 280, 3200, 1.8, isHigh ? 0.55 : 0.35, false, 0);
    this.tone(220, 0.5, 'triangle', 0.28, isHigh ? 880 : 587, 'sfx', 0.02);
    this.subSlam(isHigh ? 1.35 : 0.85, 0.36);
    if (topRarity === 'Secret') {
      this.bronzeGong(261.63, 0.45, 2.2, 0.36);
      this.tone(523.25, 0.4, 'sine', 0.32, 1046.5, 'sfx', 0.42);
      this.tone(659.25, 0.5, 'triangle', 0.28, 1318.5, 'sfx', 0.54);
    } else if (topRarity === 'Mythical' || topRarity === 'Legendary') {
      this.bronzeGong(196, 0.38, 1.7, 0.36);
      this.tone(392, 0.35, 'triangle', 0.26, 784, 'sfx', 0.46);
    } else {
      this.tone(440, 0.28, 'sine', 0.24, 659.25, 'sfx', 0.36);
    }
  }

  /** Ultra-heavyweight anime slash + thunder gong for Secret / Ultimate skill cutscene */
  playSecretCutscene() {
    this.unlock();
    this.subSlam(1.45, 0);
    this.noiseBurst(0.42, 'bandpass', 420, 5200, 1.6, 0.65, false, 0);
    this.bronzeGong(146.83, 0.5, 2.4, 0.04);
    this.tone(196, 0.35, 'sawtooth', 0.28, 784, 'sfx', 0.05);
    this.subSlam(1.5, 0.46);
    this.noiseBurst(0.32, 'highpass', 1800, 4800, 1.2, 0.5, false, 0.48);
  }

  // GUI buttons and modals stay silent per user preference
  playClick() {}
  playModalOpen() {}
  playModalClose() {}

  playError() {
    this.tone(175, 0.16, 'sawtooth', 0.2, 118);
  }
}

export const audioService = new AudioService();
