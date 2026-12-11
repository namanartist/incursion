class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private nextBeat = 0;
  private beat = 0;
  private intensity = 0.55;
  private noiseBuffer: AudioBuffer | null = null;
  private initialized = false;
  private muted = false;
  private volume = 0.65;
  private ambientRunning = false;
  private music: HTMLAudioElement | null = null;
  private musicFailed = false;
  private resumePending = false;
  private musicPending = false;
  private phaseLevel = 0.85;
  private musicTimeout: number | undefined;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      try { this.ctx = new AudioCtx(); } catch { return null; }
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : this.volume;
      const limiter = this.ctx.createDynamicsCompressor();
      limiter.threshold.value = -15;
      limiter.knee.value = 22;
      limiter.ratio.value = 6;
      this.masterGain.connect(limiter);
      limiter.connect(this.ctx.destination);
      this.initialized = true;
    }
    return this.ctx;
  }

  private emitState() {
    if (typeof window !== 'undefined') window.dispatchEvent(new Event('incursion-audio-state'));
  }
  private getMusic() {
    if (this.music || this.musicFailed || typeof Audio === 'undefined') return this.music;
    const music = new Audio();
    music.loop = true;
    music.preload = 'none';
    music.volume = Math.min(1, this.volume * this.phaseLevel);
    music.src = import.meta.env.BASE_URL + 'audio/sovereign-doomsday-v1.wav';
    music.addEventListener('playing', () => {
      window.clearTimeout(this.musicTimeout);
      if (this.muted || this.musicFailed) music.pause();
      this.emitState();
    });
    music.addEventListener('pause', () => this.emitState());
    music.addEventListener('error', () => {
      this.useSynthFallback();
    });
    this.music = music;
    return music;
  }
  private useSynthFallback() {
    window.clearTimeout(this.musicTimeout);
    this.musicFailed = true;
    this.musicPending = false;
    this.music?.pause();
    if (!this.muted) this.startAmbient();
    this.emitState();
  }
  public toggle(): boolean {
    const state = this.getState();
    const next = !this.muted && (state.running || state.pending);
    this.setMuted(next);
    return next;
  }
  public unlock(): boolean {
    if (this.muted) return false;
    const music = this.getMusic();
    // Call play synchronously within the gesture, especially for mobile Safari.
    if (music && !this.musicFailed && music.paused && !this.musicPending) {
      this.musicPending = true;
      this.emitState();
      window.clearTimeout(this.musicTimeout);
      this.musicTimeout = window.setTimeout(() => {
        if (!this.muted && (music.paused || music.readyState < 2) && this.ctx?.state === 'running') this.useSynthFallback();
      }, 1800);
      void music.play().catch((error: DOMException) => {
        if (!this.muted && (error.name === 'NotSupportedError' || this.ctx?.state === 'running')) this.useSynthFallback();
      }).finally(() => {
        this.musicPending = false;
        this.emitState();
      });
    }
    const ctx = this.ensureContext();
    if (ctx && ctx.state !== 'running' && !this.resumePending) {
      this.resumePending = true;
      void ctx.resume().then(() => {
        if (!this.muted && this.musicFailed) this.startAmbient();
      }).catch(() => {}).finally(() => { this.resumePending = false; this.emitState(); });
    } else if (ctx && this.musicFailed) this.startAmbient();
    return this.getState().running;
  }

  public setMuted(muted: boolean) {
    this.muted = muted;
    if (muted) { window.clearTimeout(this.musicTimeout); this.musicPending = false; }
    if (this.music) { this.music.muted = muted; if (muted) this.music.pause(); }
    this.emitState();
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(
        muted ? 0 : this.volume,
        this.ctx.currentTime,
        0.08
      );
    }
    if (!muted) {
      this.unlock();
    }
  }

  public setVolume(vol: number) {
    this.volume = Math.max(0, Math.min(1, vol));
    if (this.music) this.music.volume = Math.min(1, this.volume * this.phaseLevel);
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(this.volume, this.ctx.currentTime, 0.05);
    }
  }

  public getState() {
    return {
      initialized: this.initialized,
      muted: this.muted,
      volume: this.volume,
      pending: !this.muted && this.musicPending,
      running: !this.muted && Boolean((this.music && !this.musicFailed && !this.music.paused && this.music.readyState >= 2) || (this.ambientRunning && this.ctx?.state === 'running')),
    };
  }

  // Original "Sovereign Protocol" score; synthesized locally, no licensed recording.
  public setPhase(phase: string) {
    this.phaseLevel = phase === 'transition' ? 1 : phase === 'game' ? 0.95 : 0.86;
    if (this.music) this.music.volume = Math.min(1, this.volume * this.phaseLevel);
    this.intensity = phase === 'game' ? 0.78 : phase === 'transition' ? 1 : phase === 'experience' ? 0.52 : 0.38;
    if (this.ctx && this.ambientGain) {
      this.ambientGain.gain.setTargetAtTime(0.55 + this.intensity * 0.35, this.ctx.currentTime, 0.7);
    }
  }

  private voice(midi: number, time: number, duration: number, level: number, type: OscillatorType, cutoff: number, attack = 0.04) {
    const ctx = this.ctx;
    if (!ctx || !this.ambientGain) return;
    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;
    filter.Q.value = 0.6;
    const envelope = ctx.createGain();
    envelope.gain.setValueAtTime(0.0001, time);
    envelope.gain.exponentialRampToValueAtTime(Math.max(0.0002, level), time + attack);
    envelope.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    oscillator.connect(filter);
    filter.connect(envelope);
    envelope.connect(this.ambientGain);
    oscillator.start(time);
    oscillator.stop(time + duration + 0.02);
    oscillator.onended = () => { oscillator.disconnect(); filter.disconnect(); envelope.disconnect(); };
  }

  private impact(time: number, strength: number) {
    const ctx = this.ctx;
    if (!ctx || !this.ambientGain) return;
    const kick = ctx.createOscillator();
    const gain = ctx.createGain();
    kick.frequency.setValueAtTime(95, time);
    kick.frequency.exponentialRampToValueAtTime(35, time + 0.36);
    gain.gain.setValueAtTime(0.0001, time);
    gain.gain.linearRampToValueAtTime(strength, time + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.55);
    kick.connect(gain);
    gain.connect(this.ambientGain);
    kick.start(time);
    kick.stop(time + 0.57);
    kick.onended = () => { kick.disconnect(); gain.disconnect(); };
    if (!this.noiseBuffer) {
      this.noiseBuffer = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.8), ctx.sampleRate);
      const samples = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
    }
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 340;
    filter.Q.value = 0.7;
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(0.0001, time);
    ng.gain.linearRampToValueAtTime(strength * 0.38, time + 0.012);
    ng.gain.exponentialRampToValueAtTime(0.0001, time + 0.62);
    noise.connect(filter);
    filter.connect(ng);
    ng.connect(this.ambientGain);
    noise.start(time);
    noise.stop(time + 0.65);
    noise.onended = () => { noise.disconnect(); filter.disconnect(); ng.disconnect(); };
  }

  private scheduleScore() {
    const ctx = this.ctx;
    if (!ctx || ctx.state !== 'running') return;
    if (this.nextBeat < ctx.currentTime) this.nextBeat = ctx.currentTime + 0.035;
    const step = 60 / 76 / 2;
    const chords = [[38, 45, 53, 57], [34, 41, 50, 53], [31, 38, 46, 50], [33, 40, 49, 55],
                    [38, 45, 53, 57], [36, 43, 51, 55], [34, 41, 50, 53], [33, 40, 49, 55]];
    while (this.nextBeat < ctx.currentTime + 0.8) {
      const t = this.nextBeat;
      const position = this.beat % 8;
      const bar = Math.floor(this.beat / 8) % chords.length;
      const chord = chords[bar];
      const power = this.intensity;
      if (!this.muted) {
        if (position === 0) {
          this.voice(chord[0] - 12, t, step * 8.6, 0.12, 'sine', 130, 0.45);
          chord.forEach((note, i) => {
            this.voice(note, t, step * 8.5, 0.035 + power * 0.02, 'triangle', 420 + i * 140, 0.58);
            if (i > 0) this.voice(note + 12, t, step * 8.2, 0.013, 'sawtooth', 550, 0.85);
          });
          this.impact(t, 0.1 + power * 0.1);
        }
        if (position === 4 || (power > 0.7 && position === 7)) this.impact(t, 0.07 + power * 0.07);
        if (position % 2 === 0 || power > 0.7) {
          const note = chord[position === 6 ? 1 : 0] + 12;
          this.voice(note, t, 0.32, 0.035 + power * 0.035, 'triangle', 800, 0.018);
        }
        if ((bar === 2 || bar === 6) && position === 2) {
          this.voice(chord[2] + 12, t, step * 5.7, 0.034, 'triangle', 1100, 0.28);
          this.voice(chord[3] + 12, t, step * 5.7, 0.018, 'sine', 1500, 0.48);
        }
      }
      this.beat = (this.beat + 1) % 64;
      this.nextBeat += step;
    }
  }

  public startAmbient() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.ambientRunning || ctx.state !== 'running' || this.muted || !this.musicFailed) return;
    this.ambientGain = ctx.createGain();
    this.ambientGain.gain.setValueAtTime(0.001, ctx.currentTime);
    this.ambientGain.gain.linearRampToValueAtTime(0.55 + this.intensity * 0.35, ctx.currentTime + 1.8);
    this.ambientGain.connect(this.masterGain);
    this.nextBeat = ctx.currentTime + 0.06;
    this.ambientRunning = true;
    this.emitState();
    this.scheduleScore();
    window.setInterval(() => this.scheduleScore(), 60);
  }

  public playInitPulse(stepIndex = 0) {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const baseFreq = 180 + stepIndex * 55;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playMechanicalLatch() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.22);

    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  public playJump() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 900;

    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.16);
  }

  public playCollision() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    // Sub impact
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.65);

    gain.gain.setValueAtTime(0.35, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.7);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.75);
  }

  public playPortalSweep() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;

    const bufferSize = ctx.sampleRate * 1.4;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.sin((i / bufferSize) * Math.PI);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 3.5;
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.exponentialRampToValueAtTime(1400, now + 0.65);
    filter.frequency.exponentialRampToValueAtTime(220, now + 1.35);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 1.4);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
  }

  public playNavTick() {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterGain || this.muted || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.045);

    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

export const soundEngine = new SoundEngine();
