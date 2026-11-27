import { WeaponId } from '../types/game';

class ZoneAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private ambienceGain: GainNode | null = null;
  private radioGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private rainSource: AudioBufferSourceNode | null = null;
  private rainFilter: BiquadFilterNode | null = null;

  private activeTrackId: string | null = null;
  private radioTimer: number | null = null;
  private radioStep = 0;
  private radioVolume = 0.35;
  private muted = false;

  public ensureInit() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.72;
    this.masterGain.connect(this.ctx.destination);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = 0.14;
    this.ambienceGain.connect(this.masterGain);

    this.radioGain = this.ctx.createGain();
    this.radioGain.gain.value = this.radioVolume;
    this.radioGain.connect(this.masterGain);

    // Pre-bake 2s white noise buffer
    const sampleRate = this.ctx.sampleRate;
    const len = sampleRate * 2;
    this.noiseBuffer = this.ctx.createBuffer(1, len, sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    this.startAmbienceLoop();
  }

  private startAmbienceLoop() {
    if (!this.ctx || !this.noiseBuffer || !this.ambienceGain) return;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    src.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 480;
    filter.Q.value = 0.7;

    src.connect(filter);
    filter.connect(this.ambienceGain);
    src.start();
    this.rainSource = src;
    this.rainFilter = filter;
  }

  public setWeatherIntensity(intensity: number, isIndoors: boolean) {
    if (!this.ctx || !this.ambienceGain || !this.rainFilter) return;
    const targetGain = isIndoors ? 0.04 : 0.06 + intensity * 0.18;
    const targetFreq = isIndoors ? 260 : 420 + intensity * 750;
    this.ambienceGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.4);
    this.rainFilter.frequency.setTargetAtTime(targetFreq, this.ctx.currentTime, 0.4);
  }

  public playShot(weaponId: WeaponId, suppressed: boolean) {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const isShotgun =
      weaponId === 'obrez' ||
      weaponId === 'toz34' ||
      weaponId === 'saiga12' ||
      weaponId === 'spas12' ||
      weaponId === 'mossberg500';
    const isSniper =
      weaponId === 'svu' || weaponId === 'mosin' || weaponId === 'vss';
    const isSMG =
      weaponId === 'vityaz' ||
      weaponId === 'mp5' ||
      weaponId === 'uzi' ||
      weaponId === 'ppsh41' ||
      weaponId === 'pm';
    const isSuppressed =
      suppressed || weaponId === 'vss' || weaponId === 'asval';

    // Noise burst
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = isSuppressed ? 'bandpass' : 'lowpass';
    filter.frequency.setValueAtTime(
      isSuppressed
        ? 1050
        : isShotgun
          ? 3600
          : isSniper
            ? 4200
            : isSMG
              ? 2600
              : 3200,
      now
    );
    filter.frequency.exponentialRampToValueAtTime(
      isSuppressed ? 300 : isShotgun ? 180 : 280,
      now + (isSuppressed ? 0.1 : isShotgun ? 0.28 : 0.19)
    );

    const gain = this.ctx.createGain();
    const vol = isSuppressed
      ? 0.22
      : isShotgun
        ? 0.7
        : isSniper
          ? 0.62
          : isSMG
            ? 0.42
            : 0.52;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      now + (isSuppressed ? 0.12 : isShotgun ? 0.34 : 0.22)
    );

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.38);

    // Mechanical punch oscillator
    const osc = this.ctx.createOscillator();
    osc.type = isSuppressed ? 'triangle' : 'sawtooth';
    osc.frequency.setValueAtTime(
      isSuppressed ? 155 : isShotgun ? 140 : isSniper ? 235 : 195,
      now
    );
    osc.frequency.exponentialRampToValueAtTime(
      isShotgun ? 32 : 44,
      now + (isShotgun ? 0.14 : 0.095)
    );

    const oscGain = this.ctx.createGain();
    oscGain.gain.setValueAtTime(
      isSuppressed ? 0.15 : isShotgun ? 0.48 : 0.34,
      now
    );
    oscGain.gain.exponentialRampToValueAtTime(
      0.001,
      now + (isShotgun ? 0.15 : 0.1)
    );

    osc.connect(oscGain);
    oscGain.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playEnemyShot(distance: number, isHeavy = false) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const atten = Math.max(0.06, 1 - distance / 55);
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(Math.max(550, (isHeavy ? 2600 : 2100) * atten), now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.16);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.32 * atten, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 0.2);
  }

  public playGrenadeLaunch() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(145, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.18);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.48, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.24);
  }

  public playExplosion() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const noise = this.ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(90, now + 1.05);

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.95, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.15);

    noise.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    noise.start(now);
    noise.stop(now + 1.2);
  }

  public playReloadStage(stage: 'mag_out' | 'mag_in' | 'bolt') {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'square';
    const baseFreq = stage === 'mag_out' ? 520 : stage === 'mag_in' ? 380 : 690;
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 0.45, now + 0.055);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.14, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playMeleeSwing() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(750, now);
    filter.frequency.exponentialRampToValueAtTime(220, now + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.24, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 0.19);
  }

  public playGeigerClick() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(2600 + Math.random() * 800, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.08, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.015);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.02);
  }

  public playDetectorBeep(closeness: number) {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1150 + closeness * 700, now);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playDogBark(isPuppy: boolean) {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const count = isPuppy ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const t = now + i * 0.17;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      const f0 = isPuppy ? 620 : 340;
      osc.frequency.setValueAtTime(f0, t);
      osc.frequency.exponentialRampToValueAtTime(f0 * 0.55, t + 0.11);
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = isPuppy ? 1900 : 1200;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.22, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(filter);
      filter.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.13);
    }
  }

  public playMutantGrowl() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(95 + Math.random() * 25, now);
    osc.frequency.linearRampToValueAtTime(58, now + 0.32);
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 340;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.36);
    osc.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  public playFootstep(
    surface: 'wood' | 'concrete' | 'grass',
    sprinting = false,
    crouching = false
  ) {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const volScale = crouching ? 0.58 : sprinting ? 1.32 : 1.0;
    const pitchJitter = 0.9 + Math.random() * 0.2;

    if (surface === 'wood') {
      // Hollow wooden plank resonance + light creak/knock
      const thud = this.ctx.createOscillator();
      thud.type = 'triangle';
      thud.frequency.setValueAtTime(148 * pitchJitter, now);
      thud.frequency.exponentialRampToValueAtTime(58 * pitchJitter, now + 0.085);

      const thudGain = this.ctx.createGain();
      thudGain.gain.setValueAtTime(0.11 * volScale, now);
      thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
      thud.connect(thudGain);
      thudGain.connect(this.masterGain);
      thud.start(now);
      thud.stop(now + 0.1);

      const knock = this.ctx.createBufferSource();
      knock.buffer = this.noiseBuffer;
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(510 * pitchJitter, now);
      band.Q.value = 3.2;

      const knockGain = this.ctx.createGain();
      knockGain.gain.setValueAtTime(0.12 * volScale, now);
      knockGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      knock.connect(band);
      band.connect(knockGain);
      knockGain.connect(this.masterGain);
      knock.start(now);
      knock.stop(now + 0.085);
    } else if (surface === 'concrete') {
      // Crisp hard boot heel tap + short grit transient
      const tap = this.ctx.createOscillator();
      tap.type = 'sine';
      tap.frequency.setValueAtTime(220 * pitchJitter, now);
      tap.frequency.exponentialRampToValueAtTime(82 * pitchJitter, now + 0.042);

      const tapGain = this.ctx.createGain();
      tapGain.gain.setValueAtTime(0.095 * volScale, now);
      tapGain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);
      tap.connect(tapGain);
      tapGain.connect(this.masterGain);
      tap.start(now);
      tap.stop(now + 0.055);

      const grit = this.ctx.createBufferSource();
      grit.buffer = this.noiseBuffer;
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(1280 * pitchJitter, now);
      band.Q.value = 1.6;

      const gritGain = this.ctx.createGain();
      gritGain.gain.setValueAtTime(0.1 * volScale, now);
      gritGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      grit.connect(band);
      band.connect(gritGain);
      gritGain.connect(this.masterGain);
      grit.start(now);
      grit.stop(now + 0.07);
    } else {
      // Soft grass/soil rustle + muffled earth thump
      const rustle = this.ctx.createBufferSource();
      rustle.buffer = this.noiseBuffer;
      const band = this.ctx.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.setValueAtTime(1650 * pitchJitter, now);
      band.frequency.exponentialRampToValueAtTime(620 * pitchJitter, now + 0.12);
      band.Q.value = 0.9;

      const rustleGain = this.ctx.createGain();
      rustleGain.gain.setValueAtTime(0.095 * volScale, now);
      rustleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
      rustle.connect(band);
      band.connect(rustleGain);
      rustleGain.connect(this.masterGain);
      rustle.start(now);
      rustle.stop(now + 0.14);

      const earth = this.ctx.createOscillator();
      earth.type = 'sine';
      earth.frequency.setValueAtTime(102 * pitchJitter, now);
      earth.frequency.exponentialRampToValueAtTime(46, now + 0.07);
      const earthGain = this.ctx.createGain();
      earthGain.gain.setValueAtTime(0.055 * volScale, now);
      earthGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      earth.connect(earthGain);
      earthGain.connect(this.masterGain);
      earth.start(now);
      earth.stop(now + 0.085);
    }
  }

  public playThunder() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(220, now);
    filter.frequency.exponentialRampToValueAtTime(65, now + 1.8);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.42, now + 0.15);
    g.gain.exponentialRampToValueAtTime(0.001, now + 1.9);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 2.0);
  }

  public playEmissionRumble() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(160, now);
    filter.frequency.linearRampToValueAtTime(55, now + 2.6);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.01, now);
    g.gain.linearRampToValueAtTime(0.55, now + 0.35);
    g.gain.exponentialRampToValueAtTime(0.001, now + 2.7);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now);
    src.stop(now + 2.8);

    const sub = this.ctx.createOscillator();
    sub.type = 'sawtooth';
    sub.frequency.setValueAtTime(52, now);
    sub.frequency.exponentialRampToValueAtTime(29, now + 2.2);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.18, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 2.3);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 2.4);
  }

  public playStashPing() {
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [980, 1420].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.08;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.11, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.11);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.12);
    });
  }

  public playCashRegister() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [1318, 1760].forEach((freq, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + idx * 0.06;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.14, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.14);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.15);
    });
  }

  // Radio music synthesis for Anastymoza - Khryzantemy, SadSvit - Kaseta, and Campfire Guitar
  public setRadioTrack(trackId: string | null) {
    this.ensureInit();
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    this.activeTrackId = trackId;
    this.radioStep = 0;

    if (!trackId) return;

    const intervalMs =
      trackId === 'anastymoza' ? 268 : trackId === 'sadsvit' ? 242 : 385;

    this.radioTimer = window.setInterval(() => {
      if (!this.ctx || !this.radioGain || this.muted || this.ctx.state !== 'running') {
        return;
      }
      this.triggerRadioStep(trackId, this.radioStep++);
    }, intervalMs);
  }

  public getActiveTrack(): string | null {
    return this.activeTrackId;
  }

  public setRadioVolume(vol: number) {
    this.radioVolume = Math.max(0, Math.min(1, vol));
    if (this.ctx && this.radioGain) {
      this.radioGain.gain.setTargetAtTime(this.radioVolume, this.ctx.currentTime, 0.1);
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType,
    gainPeak: number,
    cutoff = 1800
  ) {
    if (!this.ctx || !this.radioGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = cutoff;

    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(g);
    g.connect(this.radioGain);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  private triggerRadioStep(trackId: string, step: number) {
    if (trackId === 'anastymoza') {
      // Melancholic post-punk minor progression (Am -> F -> Dm -> E)
      const chords = [
        [220.0, 261.63, 329.63, 440.0], // Am
        [174.61, 220.0, 261.63, 349.23], // F
        [146.83, 220.0, 293.66, 349.23], // Dm
        [164.81, 207.65, 246.94, 329.63], // E
      ];
      const bar = Math.floor(step / 8) % 4;
      const idx = step % 4;
      const bassNote = chords[bar][0] * 0.5;
      if (step % 2 === 0) {
        this.playTone(bassNote, 0.24, 'triangle', 0.26, 480);
      }
      // Chorus-style clean post-punk guitar pluck
      const arp = [0, 2, 1, 3, 2, 1, 3, 2][step % 8];
      this.playTone(chords[bar][arp], 0.34, 'sawtooth', 0.14, 1550);
      if (idx === 0) {
        this.playTone(chords[bar][3] * 1.5, 0.45, 'sine', 0.09, 2200);
      }
    } else if (trackId === 'sadsvit') {
      // Coldwave / Synthwave arpeggio (Em -> C -> G -> D)
      const roots = [164.81, 130.81, 196.0, 146.83];
      const leads = [
        [329.63, 392.0, 493.88, 392.0],
        [261.63, 329.63, 392.0, 329.63],
        [293.66, 392.0, 493.88, 392.0],
        [293.66, 369.99, 440.0, 369.99],
      ];
      const bar = Math.floor(step / 8) % 4;
      this.playTone(roots[bar] * 0.5, 0.22, 'sawtooth', 0.22, 420);
      const lead = leads[bar][step % 4];
      this.playTone(lead, 0.26, 'square', 0.11, 1300);
      if (step % 8 === 0) {
        this.playTone(roots[bar], 1.4, 'sine', 0.12, 900);
      }
    } else {
      // Acoustic campfire guitar (Am -> C -> G -> Em)
      const arpSeq = [
        [110.0, 220.0, 261.63, 329.63],
        [130.81, 261.63, 329.63, 392.0],
        [98.0, 196.0, 246.94, 392.0],
        [82.41, 164.81, 246.94, 329.63],
      ];
      const bar = Math.floor(step / 6) % 4;
      const note = arpSeq[bar][step % 4];
      this.playTone(note, 0.65, 'triangle', 0.2, 1600);
    }
  }

  public playHeavyBreathing(severity = 1) {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0.35, Math.min(1.25, severity));

    // Inhale phase (filtered breathy air intake)
    const inhaleSrc = this.ctx.createBufferSource();
    inhaleSrc.buffer = this.noiseBuffer;
    const inhaleFilter = this.ctx.createBiquadFilter();
    inhaleFilter.type = 'bandpass';
    inhaleFilter.Q.value = 1.6;
    inhaleFilter.frequency.setValueAtTime(320, now);
    inhaleFilter.frequency.exponentialRampToValueAtTime(720, now + 0.28);

    const inhaleGain = this.ctx.createGain();
    inhaleGain.gain.setValueAtTime(0.001, now);
    inhaleGain.gain.linearRampToValueAtTime(0.085 * clamped, now + 0.14);
    inhaleGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    inhaleSrc.connect(inhaleFilter);
    inhaleFilter.connect(inhaleGain);
    inhaleGain.connect(this.masterGain);
    inhaleSrc.start(now, Math.random() * 0.4, 0.38);
    inhaleSrc.stop(now + 0.4);

    // Exhale phase (deeper tired sigh)
    const exStart = now + 0.42;
    const exhaleSrc = this.ctx.createBufferSource();
    exhaleSrc.buffer = this.noiseBuffer;
    const exhaleFilter = this.ctx.createBiquadFilter();
    exhaleFilter.type = 'lowpass';
    exhaleFilter.Q.value = 1.2;
    exhaleFilter.frequency.setValueAtTime(640, exStart);
    exhaleFilter.frequency.exponentialRampToValueAtTime(210, exStart + 0.48);

    const exhaleGain = this.ctx.createGain();
    exhaleGain.gain.setValueAtTime(0.001, exStart);
    exhaleGain.gain.linearRampToValueAtTime(0.11 * clamped, exStart + 0.1);
    exhaleGain.gain.exponentialRampToValueAtTime(0.001, exStart + 0.52);

    exhaleSrc.connect(exhaleFilter);
    exhaleFilter.connect(exhaleGain);
    exhaleGain.connect(this.masterGain);
    exhaleSrc.start(exStart, Math.random() * 0.5, 0.55);
    exhaleSrc.stop(exStart + 0.56);
  }

  public playBloodHit() {
    if (!this.ctx || !this.masterGain || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(920, now);
    filter.frequency.exponentialRampToValueAtTime(280, now + 0.085);
    filter.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.18, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.masterGain);
    src.start(now, Math.random() * 0.3, 0.1);
    src.stop(now + 0.1);
  }

  public playGrenadePinThrow() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    // Metallic ring pull + whoosh
    const pin = this.ctx.createOscillator();
    pin.type = 'triangle';
    pin.frequency.setValueAtTime(1950, now);
    pin.frequency.exponentialRampToValueAtTime(1180, now + 0.055);
    const pg = this.ctx.createGain();
    pg.gain.setValueAtTime(0.13, now);
    pg.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    pin.connect(pg);
    pg.connect(this.masterGain);
    pin.start(now);
    pin.stop(now + 0.065);

    if (this.noiseBuffer) {
      const whoosh = this.ctx.createBufferSource();
      whoosh.buffer = this.noiseBuffer;
      const wf = this.ctx.createBiquadFilter();
      wf.type = 'bandpass';
      wf.frequency.setValueAtTime(480, now + 0.05);
      wf.frequency.exponentialRampToValueAtTime(210, now + 0.22);
      const wg = this.ctx.createGain();
      wg.gain.setValueAtTime(0.19, now + 0.05);
      wg.gain.exponentialRampToValueAtTime(0.001, now + 0.23);
      whoosh.connect(wf);
      wf.connect(wg);
      wg.connect(this.masterGain);
      whoosh.start(now + 0.05, 0, 0.2);
      whoosh.stop(now + 0.24);
    }
  }

  public playSleepTransition() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [220, 277.18, 329.63].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + i * 0.14;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.55);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playDrinkThermos() {
    this.ensureInit();
    if (!this.ctx || !this.masterGain || this.muted) return;
    const now = this.ctx.currentTime;
    [320, 410, 520].forEach((freq, i) => {
      if (!this.ctx || !this.masterGain) return;
      const t = now + i * 0.09;
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.25, t + 0.07);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.08, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.085);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(t);
      osc.stop(t + 0.09);
    });
  }

  public dispose() {
    if (this.radioTimer !== null) {
      window.clearInterval(this.radioTimer);
      this.radioTimer = null;
    }
    try {
      this.rainSource?.stop();
    } catch {
      // ignore
    }
    this.ctx?.close().catch(() => {});
    this.ctx = null;
  }
}

export const audioEngine = new ZoneAudioEngine();
