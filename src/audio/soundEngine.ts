// 100% Original Procedural Web Audio API Engine, Spatial SFX, Ambience & 5-Station Cyberpunk Vehicle Radio
// All music and audio effects are synthesized live via Web Audio API (original generative compositions, zero copyrighted audio).

export type VehicleAudioCategory = 'sport' | 'car' | 'auto' | 'moto' | 'rig' | 'truck';

export interface RadioStationDef {
  id: string;
  name: string;
  freq: string;
  genre: string;
  bpm: number;
  bassNotes: number[];
  leadNotes: number[];
  padChords: number[][];
  bassWave: OscillatorType;
  leadWave: OscillatorType;
  ambientOnly?: boolean;
}

export const RADIO_STATIONS: RadioStationDef[] = [
  {
    id: 'nightdrive',
    name: 'NightDrive FM',
    freq: '104.7',
    genre: 'Synthwave',
    bpm: 112,
    bassNotes: [55, 55, 65.41, 65.41, 73.42, 73.42, 61.74, 65.41], // A1 C2 D2 B1
    leadNotes: [220, 0, 261.63, 329.63, 293.66, 0, 246.94, 261.63, 329.63, 392, 329.63, 293.66, 261.63, 0, 220, 196],
    padChords: [
      [220, 261.63, 329.63],
      [174.61, 220, 261.63],
      [146.83, 220, 293.66],
      [164.81, 246.94, 329.63],
    ],
    bassWave: 'sawtooth',
    leadWave: 'triangle',
  },
  {
    id: 'darknet',
    name: 'Rona Darknet',
    freq: '98.3',
    genre: 'Dark Electronic',
    bpm: 126,
    bassNotes: [41.2, 41.2, 41.2, 49.0, 41.2, 41.2, 55.0, 49.0], // E1 G1 A1
    leadNotes: [164.81, 196, 164.81, 0, 246.94, 220, 196, 0, 164.81, 164.81, 293.66, 246.94, 220, 0, 196, 164.81],
    padChords: [
      [164.81, 196, 246.94],
      [146.83, 174.61, 220],
      [130.81, 164.81, 196],
      [123.47, 164.81, 246.94],
    ],
    bassWave: 'sawtooth',
    leadWave: 'sawtooth',
  },
  {
    id: 'monsoon',
    name: 'Monsoon Drift',
    freq: '91.5',
    genre: 'Futuristic Ambient',
    bpm: 76,
    bassNotes: [65.41, 0, 0, 0, 58.27, 0, 0, 0],
    leadNotes: [523.25, 0, 0, 392, 0, 0, 466.16, 0, 0, 349.23, 0, 0, 392, 0, 0, 0],
    padChords: [
      [130.81, 196, 246.94, 293.66],
      [116.54, 174.61, 220, 261.63],
      [110, 164.81, 196, 246.94],
      [98, 146.83, 196, 220],
    ],
    bassWave: 'sine',
    leadWave: 'sine',
    ambientOnly: true,
  },
  {
    id: 'neonarcade',
    name: 'Neon Arcade',
    freq: '107.1',
    genre: 'Retrowave',
    bpm: 120,
    bassNotes: [65.41, 130.81, 65.41, 130.81, 73.42, 146.83, 82.41, 164.81],
    leadNotes: [329.63, 392, 523.25, 392, 440, 392, 329.63, 293.66, 329.63, 392, 493.88, 392, 440, 0, 392, 329.63],
    padChords: [
      [261.63, 329.63, 392],
      [293.66, 349.23, 440],
      [246.94, 293.66, 392],
      [220, 261.63, 329.63],
    ],
    bassWave: 'square',
    leadWave: 'square',
  },
  {
    id: 'silkgrid',
    name: 'Silk Grid Bass',
    freq: '88.9',
    genre: 'Cyberpunk Downtempo',
    bpm: 92,
    bassNotes: [49, 0, 49, 55, 61.74, 0, 55, 49],
    leadNotes: [293.66, 0, 246.94, 220, 0, 196, 220, 0, 293.66, 329.63, 293.66, 0, 246.94, 0, 220, 196],
    padChords: [
      [196, 246.94, 293.66, 369.99],
      [164.81, 220, 246.94, 329.63],
      [146.83, 220, 261.63, 329.63],
      [164.81, 196, 246.94, 293.66],
    ],
    bassWave: 'triangle',
    leadWave: 'sine',
  },
  {
    id: 'bengalurulofi',
    name: 'Bengaluru Lo-Fi',
    freq: '94.3',
    genre: 'Rainy City Lo-Fi',
    bpm: 84,
    bassNotes: [65.41, 0, 65.41, 73.42, 82.41, 0, 73.42, 65.41],
    leadNotes: [261.63, 0, 329.63, 392, 0, 329.63, 293.66, 0, 261.63, 0, 220, 246.94, 293.66, 0, 261.63, 0],
    padChords: [
      [261.63, 329.63, 392, 493.88],
      [220, 261.63, 329.63, 392],
      [174.61, 220, 261.63, 329.63],
      [196, 246.94, 293.66, 392],
    ],
    bassWave: 'sine',
    leadWave: 'triangle',
  },
  {
    id: 'investigation',
    name: 'Noir Investigation',
    freq: '101.9',
    genre: 'Detective Ambient',
    bpm: 72,
    bassNotes: [55, 0, 0, 55, 51.91, 0, 0, 49],
    leadNotes: [329.63, 0, 0, 311.13, 0, 0, 293.66, 0, 261.63, 0, 0, 246.94, 0, 0, 220, 0],
    padChords: [
      [110, 164.81, 196, 261.63],
      [103.83, 155.56, 196, 246.94],
      [98, 146.83, 174.61, 220],
      [110, 130.81, 164.81, 246.94],
    ],
    bassWave: 'sine',
    leadWave: 'sine',
    ambientOnly: true,
  },
];

export interface RadioState {
  enabled: boolean;
  paused: boolean;
  stationIdx: number;
  volume: number;
  inVehicle: boolean;
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;

  // Multi-layer Engine Synthesizer (Sub + Main + High-RPM Overdrive + Turbo/Chain Whine + Saturation)
  private engineOscMain: OscillatorNode | null = null;
  private engineOscSub: OscillatorNode | null = null;
  private engineOscHarm: OscillatorNode | null = null;
  private engineOscTurbo: OscillatorNode | null = null;
  private engineHarmGain: GainNode | null = null;
  private engineTurboGain: GainNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private lastGear = 1;
  private lastThrottle = 0;
  private lastStallSputterMs = 0;
  private lastClothMs = 0;

  // Tire Screech
  private screechGain: GainNode | null = null;
  private screechFilter: BiquadFilterNode | null = null;

  // Weather & City Ambience
  private rainGain: GainNode | null = null;
  private cityHumGain: GainNode | null = null;

  // Spatial Police Siren
  private sirenOsc: OscillatorNode | null = null;
  private sirenLfo: OscillatorNode | null = null;
  private sirenGain: GainNode | null = null;
  private sirenPanner: StereoPannerNode | null = null;

  // Vehicle Radio Bus
  private radioGain: GainNode | null = null;
  private radioStepTimer: number | null = null;
  private radioStep = 0;
  private radioState: RadioState = {
    enabled: true,
    paused: false,
    stationIdx: 0,
    volume: 0.65,
    inVehicle: false,
  };

  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private masterVolume = 0.85;
  private initialized = false;
  private lastCollisionMs = 0;
  private lastFootstepMs = 0;

  init() {
    if (this.initialized) {
      if (this.ctx?.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;

      this.ctx = new AudioCtx();

      // Master Bus with DynamicsCompressor to completely prevent audio clipping!
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -12;
      this.compressor.knee.value = 18;
      this.compressor.ratio.value = 6;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.14;

      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = this.muted ? 0 : 0.55;
      this.compressor.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      // Shared white noise buffer (2s)
      const bufferSize = this.ctx.sampleRate * 2;
      this.noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
      const data = this.noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }

      // 1. Multi-layer Wave-Shaped Engine Synthesizer (deep punchy exhaust + RPM harmonics + turbo/chain whine)
      this.engineOscMain = this.ctx.createOscillator();
      this.engineOscMain.type = 'sawtooth';
      this.engineOscMain.frequency.value = 55;

      this.engineOscSub = this.ctx.createOscillator();
      this.engineOscSub.type = 'triangle';
      this.engineOscSub.frequency.value = 27.5;

      this.engineOscHarm = this.ctx.createOscillator();
      this.engineOscHarm.type = 'sawtooth';
      this.engineOscHarm.frequency.value = 110;

      this.engineOscTurbo = this.ctx.createOscillator();
      this.engineOscTurbo.type = 'sine';
      this.engineOscTurbo.frequency.value = 950;

      const subGain = this.ctx.createGain();
      subGain.gain.value = 0.85;

      this.engineHarmGain = this.ctx.createGain();
      this.engineHarmGain.gain.value = 0.25;

      this.engineTurboGain = this.ctx.createGain();
      this.engineTurboGain.gain.value = 0;

      // Warm soft-clipping WaveShaper for throaty exhaust growl
      const shaper = this.ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i * 2) / 256 - 1;
        curve[i] = ((3 + 14) * x * 20 * (Math.PI / 180)) / (Math.PI + 14 * Math.abs(x));
      }
      shaper.curve = curve;
      shaper.oversample = '2x';

      this.engineFilter = this.ctx.createBiquadFilter();
      this.engineFilter.type = 'lowpass';
      this.engineFilter.frequency.value = 260;
      this.engineFilter.Q.value = 2.6;

      this.engineGain = this.ctx.createGain();
      this.engineGain.gain.value = 0;

      this.engineOscMain.connect(shaper);
      this.engineOscSub.connect(subGain);
      subGain.connect(shaper);
      this.engineOscHarm.connect(this.engineHarmGain);
      this.engineHarmGain.connect(shaper);
      shaper.connect(this.engineFilter);
      this.engineFilter.connect(this.engineGain);
      this.engineGain.connect(this.compressor);

      // Turbo/mechanical whine bypasses lowpass so it shimmers cleanly at high RPM
      this.engineOscTurbo.connect(this.engineTurboGain);
      this.engineTurboGain.connect(this.compressor);

      this.engineOscMain.start();
      this.engineOscSub.start();
      this.engineOscHarm.start();
      this.engineOscTurbo.start();

      // 1B. Speed-reactive Wind Rush & Tire Road Noise
      const windSrc = this.ctx.createBufferSource();
      windSrc.buffer = this.noiseBuffer;
      windSrc.loop = true;
      this.windFilter = this.ctx.createBiquadFilter();
      this.windFilter.type = 'bandpass';
      this.windFilter.frequency.value = 340;
      this.windFilter.Q.value = 0.85;
      this.windGain = this.ctx.createGain();
      this.windGain.gain.value = 0;
      windSrc.connect(this.windFilter);
      this.windFilter.connect(this.windGain);
      this.windGain.connect(this.compressor);
      windSrc.start();

      // 2. Tire Screech (bandpass filtered noise)
      const screechSrc = this.ctx.createBufferSource();
      screechSrc.buffer = this.noiseBuffer;
      screechSrc.loop = true;
      this.screechFilter = this.ctx.createBiquadFilter();
      this.screechFilter.type = 'bandpass';
      this.screechFilter.frequency.value = 1450;
      this.screechFilter.Q.value = 9.5;
      this.screechGain = this.ctx.createGain();
      this.screechGain.gain.value = 0;
      screechSrc.connect(this.screechFilter);
      this.screechFilter.connect(this.screechGain);
      this.screechGain.connect(this.compressor);
      screechSrc.start();

      // 3. Rain Ambience
      const rainSrc = this.ctx.createBufferSource();
      rainSrc.buffer = this.noiseBuffer;
      rainSrc.loop = true;
      const rainFilter = this.ctx.createBiquadFilter();
      rainFilter.type = 'bandpass';
      rainFilter.frequency.value = 1250;
      rainFilter.Q.value = 0.65;
      this.rainGain = this.ctx.createGain();
      this.rainGain.gain.value = 0;
      rainSrc.connect(rainFilter);
      rainFilter.connect(this.rainGain);
      this.rainGain.connect(this.compressor);
      rainSrc.start();

      // 4. Distant City Traffic & Night Wind Ambience
      const citySrc = this.ctx.createBufferSource();
      citySrc.buffer = this.noiseBuffer;
      citySrc.loop = true;
      const cityFilter = this.ctx.createBiquadFilter();
      cityFilter.type = 'lowpass';
      cityFilter.frequency.value = 190;
      this.cityHumGain = this.ctx.createGain();
      this.cityHumGain.gain.value = 0.04;
      citySrc.connect(cityFilter);
      cityFilter.connect(this.cityHumGain);
      this.cityHumGain.connect(this.compressor);
      citySrc.start();

      // 5. Spatial Distance-Attenuated Police Siren
      this.sirenOsc = this.ctx.createOscillator();
      this.sirenOsc.type = 'triangle';
      this.sirenOsc.frequency.value = 780;
      this.sirenLfo = this.ctx.createOscillator();
      this.sirenLfo.type = 'sine';
      this.sirenLfo.frequency.value = 1.45;
      const lfoGain = this.ctx.createGain();
      lfoGain.gain.value = 240;
      this.sirenLfo.connect(lfoGain);
      lfoGain.connect(this.sirenOsc.frequency);

      const sirenFilter = this.ctx.createBiquadFilter();
      sirenFilter.type = 'bandpass';
      sirenFilter.frequency.value = 1100;
      sirenFilter.Q.value = 1.2;

      this.sirenGain = this.ctx.createGain();
      this.sirenGain.gain.value = 0;

      this.sirenOsc.connect(sirenFilter);
      sirenFilter.connect(this.sirenGain);
      if (this.ctx.createStereoPanner) {
        this.sirenPanner = this.ctx.createStereoPanner();
        this.sirenGain.connect(this.sirenPanner);
        this.sirenPanner.connect(this.compressor);
      } else {
        this.sirenGain.connect(this.compressor);
      }
      this.sirenOsc.start();
      this.sirenLfo.start();

      // 6. Vehicle Radio Bus
      this.radioGain = this.ctx.createGain();
      this.radioGain.gain.value = 0;
      this.radioGain.connect(this.compressor);

      this.initialized = true;
      this.syncRadioGain();
      this.restartRadioSequencer();
    } catch {
      // Ignore Web Audio errors in headless environments
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.55 * this.masterVolume, this.ctx.currentTime, 0.05);
    }
    if (muted) this.stopSpeech();
  }

  setMasterVolume(vol: number) {
    this.masterVolume = Math.max(0, Math.min(1, vol));
    if (this.masterGain && this.ctx && !this.muted) {
      this.masterGain.gain.setTargetAtTime(0.55 * this.masterVolume, this.ctx.currentTime, 0.05);
    }
  }

  setDaytimeAmbience(dayBlend: number) {
    if (!this.initialized || !this.ctx || !this.cityHumGain) return;
    const now = this.ctx.currentTime;
    // Slightly livelier daytime city traffic hum vs quieter midnight drone
    const target = 0.042 + dayBlend * 0.025;
    this.cityHumGain.gain.setTargetAtTime(target, now, 0.25);
  }

  isMuted() {
    return this.muted;
  }

  /* ==========================================================================
   * REALISTIC MULTI-CATEGORY VEHICLE ENGINE, TURBO, GEAR SHIFT & TIRE SCREECH
   * ======================================================================== */

  updateVehicleAudio(
    speedKmh: number,
    inVehicle: boolean,
    category: VehicleAudioCategory = 'car',
    throttle = 0,
    driftIntensity = 0,
    opts?: { stalled?: boolean; floodDepth?: number; braking?: boolean; damageRatio?: number }
  ): number {
    if (this.radioState.inVehicle !== inVehicle) {
      this.radioState.inVehicle = inVehicle;
      this.syncRadioGain();
    }

    if (
      !this.initialized ||
      !this.ctx ||
      !this.engineOscMain ||
      !this.engineOscSub ||
      !this.engineFilter ||
      !this.engineGain
    ) {
      return 1;
    }

    const now = this.ctx.currentTime;
    if (!inVehicle) {
      this.engineGain.gain.setTargetAtTime(0, now, 0.12);
      if (this.screechGain) this.screechGain.gain.setTargetAtTime(0, now, 0.08);
      if (this.engineTurboGain) this.engineTurboGain.gain.setTargetAtTime(0, now, 0.08);
      if (this.windGain) this.windGain.gain.setTargetAtTime(0, now, 0.12);
      this.lastGear = 1;
      return 1;
    }

    const absSpd = Math.abs(speedKmh);
    const stalled = Boolean(opts?.stalled);
    const floodDepth = opts?.floodDepth ?? 0;

    // Simulated 6-speed gearbox with distinct ratios for sport, motorcycle, and utility rigs
    const gearThresholds =
      category === 'sport'
        ? [0, 34, 68, 102, 136, 168]
        : category === 'moto'
          ? [0, 26, 54, 86, 120, 154]
          : category === 'rig' || category === 'truck'
            ? [0, 18, 38, 60, 84, 110]
            : [0, 22, 46, 72, 98, 128];

    let gear = 1;
    for (let g = gearThresholds.length - 1; g >= 0; g--) {
      if (absSpd >= gearThresholds[g]) {
        gear = g + 1;
        break;
      }
    }

    const gearMin = gearThresholds[gear - 1];
    const gearMax = gearThresholds[gear] || gearMin + 38;
    const gearProgress = Math.max(0, Math.min(1, (absSpd - gearMin) / Math.max(12, gearMax - gearMin)));

    if (stalled) {
      this.engineGain.gain.setTargetAtTime(0.015, now, 0.09);
      if (this.engineTurboGain) this.engineTurboGain.gain.setTargetAtTime(0, now, 0.06);
      if (throttle > 0.25 && performance.now() - this.lastStallSputterMs > 460) {
        this.lastStallSputterMs = performance.now();
        this.playEngineStall();
      }
      return gear;
    }

    // Crisp upshift / throttle-lift turbo blow-off & exhaust crackle
    const upshifted = gear > this.lastGear;
    const downshifted = gear < this.lastGear && absSpd > 34;
    const throttleLift = this.lastThrottle > 0.55 && throttle <= 0.05 && absSpd > 48;
    if (category === 'sport' && (upshifted || throttleLift)) {
      this.playTurboBlowOff();
      if (throttleLift || downshifted) this.playExhaustPop(0.8);
    } else if (category === 'moto' && (upshifted || throttleLift || downshifted)) {
      this.playExhaustPop(0.95);
    }
    this.lastGear = gear;
    this.lastThrottle = throttle;

    // Distinct acoustic profiles per vehicle category
    const baseFreq =
      category === 'sport'
        ? 58
        : category === 'moto'
          ? 94
          : category === 'rig' || category === 'truck'
            ? 34
            : category === 'auto'
              ? 72
              : 46;

    const rpmSpan =
      category === 'sport'
        ? 152
        : category === 'moto'
          ? 245
          : category === 'rig' || category === 'truck'
            ? 64
            : 98;

    const revBoost = throttle > 0 ? (category === 'moto' ? 28 : 20) : 0;
    const waterMuffle = floodDepth > 0.25 ? Math.min(0.45, floodDepth * 0.35) : 0;
    const targetMain = baseFreq + gearProgress * rpmSpan + gear * 6.5 + revBoost;

    this.engineOscMain.type = category === 'moto' ? 'sawtooth' : category === 'rig' ? 'square' : 'sawtooth';
    this.engineOscMain.frequency.setTargetAtTime(targetMain, now, 0.04);
    this.engineOscSub.frequency.setTargetAtTime(targetMain * 0.5, now, 0.04);

    // High-RPM harmonic layer (gives sports & motorcycles real snarling presence)
    if (this.engineOscHarm && this.engineHarmGain) {
      const harmRatio = category === 'moto' ? 1.5 : category === 'sport' ? 2.0 : 1.5;
      this.engineOscHarm.frequency.setTargetAtTime(targetMain * harmRatio, now, 0.04);
      const harmLvl =
        (category === 'moto' ? 0.42 : category === 'sport' ? 0.34 : 0.16) *
        (0.35 + gearProgress * 0.65);
      this.engineHarmGain.gain.setTargetAtTime(harmLvl, now, 0.05);
    }

    // Turbo / chain whine layer
    if (this.engineOscTurbo && this.engineTurboGain) {
      const whinePitch =
        category === 'moto'
          ? 640 + absSpd * 14 + gearProgress * 420
          : 1100 + gearProgress * 1650 + (throttle > 0 ? 320 : 0);
      this.engineOscTurbo.frequency.setTargetAtTime(whinePitch, now, 0.06);
      const whineVol =
        category === 'sport'
          ? Math.max(0, (gearProgress - 0.28) * 0.022 * (throttle > 0 ? 1.3 : 0.4))
          : category === 'moto'
            ? Math.min(0.018, (absSpd / 140) * 0.018)
            : 0;
      this.engineTurboGain.gain.setTargetAtTime(whineVol, now, 0.07);
    }

    const baseCutoff =
      category === 'sport' ? 420 : category === 'moto' ? 760 : category === 'rig' ? 210 : 300;
    const filterCutoff =
      (baseCutoff + gearProgress * 720 + (throttle > 0 ? 280 : 0)) * (1 - waterMuffle);
    this.engineFilter.frequency.setTargetAtTime(Math.max(120, filterCutoff), now, 0.045);

    const damageJitter = opts?.damageRatio && opts.damageRatio > 0.55 ? Math.sin(now * 34) * 0.012 : 0;
    const vol =
      (category === 'sport' ? 0.135 : category === 'moto' ? 0.125 : category === 'rig' ? 0.11 : 0.09) +
      gearProgress * 0.065 +
      (throttle > 0 ? 0.032 : 0) +
      damageJitter;
    this.engineGain.gain.setTargetAtTime(Math.max(0.02, vol), now, 0.05);

    // Speed-reactive wind rush & road-surface roar (stronger on open motorcycle)
    if (this.windGain && this.windFilter) {
      const windNorm = Math.max(0, Math.min(1, (absSpd - 18) / 115));
      const windVol = windNorm * windNorm * (category === 'moto' ? 0.105 : 0.055);
      this.windGain.gain.setTargetAtTime(windVol, now, 0.08);
      this.windFilter.frequency.setTargetAtTime(260 + windNorm * (category === 'moto' ? 1150 : 640), now, 0.08);
    }

    // Tire Screech on hard drift / corner slip / hard braking
    if (this.screechGain && this.screechFilter) {
      const brakeSlip = opts?.braking && absSpd > 38 ? 0.42 : 0;
      const slip = Math.max(driftIntensity, brakeSlip);
      const screechLevel = Math.max(0, Math.min(0.125, slip * 0.125));
      this.screechGain.gain.setTargetAtTime(screechLevel, now, 0.045);
      this.screechFilter.frequency.setTargetAtTime(1240 + Math.min(680, absSpd * 5.2), now, 0.05);
    }

    return gear;
  }

  // Backward-compatible wrapper
  updateEngine(speedKmh: number, inVehicle: boolean) {
    this.updateVehicleAudio(speedKmh, inVehicle, 'car', speedKmh > 2 ? 1 : 0, 0);
  }

  playEngineIgnition(category: VehicleAudioCategory = 'car') {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;

    // 1. Starter motor crank pulses
    const crankCount = category === 'moto' ? 2 : 3;
    for (let i = 0; i < crankCount; i++) {
      const t = now + i * 0.085;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(category === 'moto' ? 155 : 92, t);
      osc.frequency.linearRampToValueAtTime(category === 'moto' ? 190 : 112, t + 0.065);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 420;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.08, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.075);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.compressor);
      osc.start(t);
      osc.stop(t + 0.08);
    }

    // 2. Engine catch flare roar
    const catchT = now + crankCount * 0.085;
    const flare = this.ctx.createOscillator();
    flare.type = 'sawtooth';
    const peakHz = category === 'moto' ? 210 : category === 'sport' ? 155 : category === 'rig' ? 78 : 112;
    const idleHz = category === 'moto' ? 96 : category === 'sport' ? 62 : category === 'rig' ? 38 : 50;
    flare.frequency.setValueAtTime(idleHz * 0.8, catchT);
    flare.frequency.exponentialRampToValueAtTime(peakHz, catchT + 0.14);
    flare.frequency.exponentialRampToValueAtTime(idleHz, catchT + 0.44);
    const lp2 = this.ctx.createBiquadFilter();
    lp2.type = 'lowpass';
    lp2.frequency.setValueAtTime(900, catchT);
    lp2.frequency.exponentialRampToValueAtTime(320, catchT + 0.45);
    const g2 = this.ctx.createGain();
    g2.gain.setValueAtTime(0.001, catchT);
    g2.gain.linearRampToValueAtTime(0.16, catchT + 0.06);
    g2.gain.exponentialRampToValueAtTime(0.001, catchT + 0.46);
    flare.connect(lp2);
    lp2.connect(g2);
    g2.connect(this.compressor);
    flare.start(catchT);
    flare.stop(catchT + 0.48);
  }

  playEngineStall() {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;
    for (let i = 0; i < 3; i++) {
      const t = now + i * 0.095;
      const osc = this.ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(68 - i * 11, t);
      osc.frequency.exponentialRampToValueAtTime(28, t + 0.08);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.12, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.09);
      osc.connect(g);
      g.connect(this.compressor);
      osc.start(t);
      osc.stop(t + 0.095);
    }
  }

  playVehicleEntry(isMoto = false) {
    this.init();
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    if (isMoto) {
      // Crisp metallic kickstand snap
      this.playTone(320, 0.05, 'triangle', 0.09);
      window.setTimeout(() => this.playTone(540, 0.04, 'sine', 0.06), 55);
      return;
    }
    // Heavy dampened car door latch thud
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.11);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(g);
    g.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  private playExhaustPop(intensity = 0.7) {
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(380 + Math.random() * 240, now);
    bp.Q.value = 1.8;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.11 * intensity, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.085);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.compressor);
    src.start(now);
    src.stop(now + 0.095);
  }

  private playTurboBlowOff() {
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3600, now);
    bp.frequency.exponentialRampToValueAtTime(1350, now + 0.19);
    bp.Q.value = 4.6;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.072, now + 0.024);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.compressor);
    src.start(now);
    src.stop(now + 0.24);
  }

  /* ==========================================================================
   * SPATIAL POLICE SIREN, RAIN, CITY AMBIENCE & COLLISION / COMBAT / FOOTSTEPS
   * ======================================================================== */

  updateSpatialSiren(active: boolean, closestDistance: number, stereoPan = 0) {
    if (!this.initialized || !this.ctx || !this.sirenGain || !this.sirenLfo) return;
    const now = this.ctx.currentTime;
    if (!active || closestDistance > 140) {
      this.sirenGain.gain.setTargetAtTime(0, now, 0.18);
      return;
    }
    // Distance attenuation: loud & tense up close (< 20m), distant echo at 100m
    const norm = Math.max(0, 1 - closestDistance / 135);
    const gain = Math.min(0.14, norm * norm * 0.15 + 0.012);
    this.sirenGain.gain.setTargetAtTime(gain, now, 0.1);
    // Switch from wail to urgent faster yelp when cruiser is within 28m
    this.sirenLfo.frequency.setTargetAtTime(closestDistance < 28 ? 3.2 : 1.4, now, 0.15);
    if (this.sirenPanner) {
      this.sirenPanner.pan.setTargetAtTime(Math.max(-1, Math.min(1, stereoPan)), now, 0.08);
    }
  }

  setRain(rainActive: boolean, indoor = false) {
    if (!this.initialized || !this.ctx || !this.rainGain || !this.cityHumGain) return;
    const now = this.ctx.currentTime;
    this.rainGain.gain.setTargetAtTime(rainActive ? (indoor ? 0.035 : 0.11) : 0, now, 0.28);
    this.cityHumGain.gain.setTargetAtTime(indoor ? 0.015 : 0.055, now, 0.28);
  }

  playCollision(intensity: number, metallic = true) {
    const nowMs = performance.now();
    if (nowMs - this.lastCollisionMs < 110) return;
    this.lastCollisionMs = nowMs;
    this.init();
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const power = Math.max(0.15, Math.min(1, intensity));

    // Low-end impact thud
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115 * (0.8 + power * 0.4), now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.18);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(0.24 * power, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
    osc.connect(og);
    og.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.22);

    // Metallic crunch burst
    if (metallic) {
      const src = this.ctx.createBufferSource();
      src.buffer = this.noiseBuffer;
      const bp = this.ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 650 + power * 780;
      bp.Q.value = 1.6;
      const ng = this.ctx.createGain();
      ng.gain.setValueAtTime(0.2 * power, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.19);
      src.connect(bp);
      bp.connect(ng);
      ng.connect(this.compressor);
      src.start(now);
      src.stop(now + 0.21);

      // High-frequency glass/debris shatter shimmer on strong crashes
      if (power > 0.52) {
        const glassSrc = this.ctx.createBufferSource();
        glassSrc.buffer = this.noiseBuffer;
        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 3800;
        const gg = this.ctx.createGain();
        gg.gain.setValueAtTime(0.09 * power, now + 0.02);
        gg.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        glassSrc.connect(hp);
        hp.connect(gg);
        gg.connect(this.compressor);
        glassSrc.start(now + 0.02);
        glassSrc.stop(now + 0.28);
      }
    }
  }

  playFootstep(
    surfaceOrIndoor: boolean | 'asphalt' | 'concrete' | 'metal' | 'water' | 'wood' | 'rooftop' = false,
    sprinting = false
  ) {
    const nowMs = performance.now();
    const minGap = sprinting ? 215 : 350;
    if (nowMs - this.lastFootstepMs < minGap) return;
    this.lastFootstepMs = nowMs;
    if (!this.initialized || !this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const surface =
      typeof surfaceOrIndoor === 'boolean' ? (surfaceOrIndoor ? 'wood' : 'asphalt') : surfaceOrIndoor;

    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';

    let freq = 920;
    let q = 1.4;
    let dur = 0.055;
    let gain = sprinting ? 0.062 : 0.036;

    if (surface === 'water') {
      freq = 1650 + Math.random() * 520;
      q = 0.85;
      dur = 0.11;
      gain = sprinting ? 0.09 : 0.055;
    } else if (surface === 'wood') {
      freq = 390 + Math.random() * 90;
      q = 2.4;
      dur = 0.062;
    } else if (surface === 'metal') {
      freq = 1480 + Math.random() * 260;
      q = 4.2;
      dur = 0.07;
    } else if (surface === 'concrete' || surface === 'rooftop') {
      freq = 760 + Math.random() * 190;
      q = 1.8;
    } else {
      // Wet asphalt
      freq = 980 + Math.random() * 240;
      q = 1.3;
    }

    filter.frequency.value = freq;
    filter.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);
    src.connect(filter);
    filter.connect(g);
    g.connect(this.compressor);
    src.start(now);
    src.stop(now + dur + 0.015);
  }

  playJumpTakeoff() {
    this.init();
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(340, now);
    bp.frequency.exponentialRampToValueAtTime(680, now + 0.09);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.065, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.compressor);
    src.start(now);
    src.stop(now + 0.11);
  }

  playLanding(heavy = false, inWater = false) {
    this.init();
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(heavy ? 105 : 88, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.12);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(heavy ? 0.19 : 0.11, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(og);
    og.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.15);

    if (inWater) {
      this.playFootstep('water', true);
    }
  }

  playClothRustle() {
    const nowMs = performance.now();
    if (nowMs - this.lastClothMs < 480) return;
    this.lastClothMs = nowMs;
    if (!this.initialized || !this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1950;
    bp.Q.value = 0.9;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.028, now + 0.04);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.compressor);
    src.start(now);
    src.stop(now + 0.15);
  }

  playDoorInteraction() {
    this.playTone(220, 0.06, 'triangle', 0.08);
    window.setTimeout(() => this.playTone(330, 0.05, 'sine', 0.05), 65);
  }

  playUiClick() {
    this.playTone(940, 0.032, 'sine', 0.038);
  }

  playPunchSwing() {
    this.init();
    if (!this.ctx || !this.compressor || !this.noiseBuffer || this.muted) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(520, now);
    bp.frequency.exponentialRampToValueAtTime(220, now + 0.11);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    src.connect(bp);
    bp.connect(g);
    g.connect(this.compressor);
    src.start(now);
    src.stop(now + 0.13);
  }

  playPunchHit(heavy = false) {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(heavy ? 140 : 175, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.13);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(heavy ? 0.28 : 0.2, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playBlockHit() {
    this.playTone(110, 0.09, 'square', 0.13);
  }

  playDodge() {
    this.playPunchSwing();
  }

  playArrestSting() {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;
    [146.83, 138.59, 110].forEach((freq, i) => {
      if (!this.ctx || !this.compressor) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.22);
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 480;
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.001, now + i * 0.22);
      g.gain.linearRampToValueAtTime(0.14, now + i * 0.22 + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.22 + 0.7);
      osc.connect(lp);
      lp.connect(g);
      g.connect(this.compressor);
      osc.start(now + i * 0.22);
      osc.stop(now + i * 0.22 + 0.72);
    });
  }

  playHorn(vehicleType: VehicleAudioCategory = 'car') {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;
    const freqs =
      vehicleType === 'auto'
        ? [440, 554]
        : vehicleType === 'moto'
          ? [680]
          : vehicleType === 'truck' || vehicleType === 'rig'
            ? [185, 233]
            : [350, 440];
    freqs.forEach((f) => {
      if (!this.ctx || !this.compressor) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(f, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
      osc.connect(gain);
      gain.connect(this.compressor);
      osc.start(now);
      osc.stop(now + 0.3);
    });
  }

  playTone(freq: number, duration = 0.14, type: OscillatorType = 'sine', volume = 0.14) {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(this.compressor);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playPhoneRing() {
    this.playTone(440, 0.16, 'triangle', 0.1);
    window.setTimeout(() => this.playTone(480, 0.16, 'triangle', 0.1), 190);
  }

  playCashChime() {
    this.playTone(587.33, 0.1, 'sine', 0.14);
    window.setTimeout(() => this.playTone(880, 0.18, 'sine', 0.14), 85);
  }

  playMissionChime() {
    this.playTone(523.25, 0.12, 'triangle', 0.12);
    window.setTimeout(() => this.playTone(659.25, 0.16, 'triangle', 0.12), 100);
  }

  playStampThud() {
    this.playTone(130, 0.12, 'square', 0.18);
  }

  playAlarm() {
    this.playTone(620, 0.14, 'sawtooth', 0.12);
    window.setTimeout(() => this.playTone(460, 0.2, 'sawtooth', 0.12), 150);
  }

  playNotificationChime() {
    this.playTone(784, 0.09, 'sine', 0.1);
    window.setTimeout(() => this.playTone(1046.5, 0.14, 'sine', 0.11), 75);
  }

  playStealthTakedown() {
    this.init();
    if (!this.ctx || !this.compressor || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.16);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.22, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(g);
    g.connect(this.compressor);
    osc.start(now);
    osc.stop(now + 0.2);
  }

  /* ==========================================================================
   * 5-STATION ORIGINAL CYBERPUNK VEHICLE RADIO (ONLY AUDIBLE INSIDE VEHICLES!)
   * ======================================================================== */

  getRadioState(): RadioState {
    return { ...this.radioState };
  }

  private syncRadioGain() {
    if (!this.ctx || !this.radioGain) return;
    const audible = this.radioState.inVehicle && this.radioState.enabled && !this.radioState.paused && !this.muted;
    this.radioGain.gain.setTargetAtTime(audible ? this.radioState.volume * 0.42 : 0, this.ctx.currentTime, 0.18);
  }

  setRadioInVehicle(inVehicle: boolean) {
    this.radioState.inVehicle = inVehicle;
    this.syncRadioGain();
    if (inVehicle && this.radioState.enabled && this.initialized && this.radioStepTimer === null) {
      this.restartRadioSequencer();
    }
  }

  setRadioEnabled(enabled: boolean): RadioState {
    this.init();
    this.radioState.enabled = enabled;
    if (enabled) this.radioState.paused = false;
    this.syncRadioGain();
    this.restartRadioSequencer();
    return this.getRadioState();
  }

  setRadioPaused(paused: boolean): RadioState {
    this.init();
    this.radioState.paused = paused;
    this.syncRadioGain();
    return this.getRadioState();
  }

  setRadioVolume(volume: number): RadioState {
    this.radioState.volume = Math.max(0, Math.min(1, volume));
    this.syncRadioGain();
    return this.getRadioState();
  }

  setRadioStation(idx: number): RadioState {
    this.init();
    const n = RADIO_STATIONS.length;
    this.radioState.stationIdx = ((idx % n) + n) % n;
    this.radioState.enabled = true;
    this.radioState.paused = false;
    this.radioStep = 0;
    this.playTone(980, 0.04, 'sine', 0.05); // subtle tuner click
    this.syncRadioGain();
    this.restartRadioSequencer();
    return this.getRadioState();
  }

  nextRadioStation(): RadioState {
    return this.setRadioStation(this.radioState.stationIdx + 1);
  }

  prevRadioStation(): RadioState {
    return this.setRadioStation(this.radioState.stationIdx - 1);
  }

  toggleRadio(): boolean {
    this.setRadioEnabled(!this.radioState.enabled);
    return this.radioState.enabled;
  }

  private restartRadioSequencer() {
    if (this.radioStepTimer !== null) {
      window.clearInterval(this.radioStepTimer);
      this.radioStepTimer = null;
    }
    if (!this.radioState.enabled || !this.initialized) return;

    const station = RADIO_STATIONS[this.radioState.stationIdx];
    const stepMs = Math.round((60 / station.bpm / 4) * 1000); // 16th-note pulse

    this.radioStepTimer = window.setInterval(() => {
      if (
        !this.ctx ||
        !this.radioGain ||
        this.muted ||
        !this.radioState.inVehicle ||
        !this.radioState.enabled ||
        this.radioState.paused
      ) {
        return;
      }

      const st = RADIO_STATIONS[this.radioState.stationIdx];
      const step = this.radioStep % 16;
      const bar = Math.floor(this.radioStep / 16) % 4;
      const now = this.ctx.currentTime;

      // 1. Atmospheric Chord Pad on beat 1 of each bar
      if (step === 0) {
        const chord = st.padChords[bar % st.padChords.length];
        chord.forEach((f) => {
          if (!this.ctx || !this.radioGain) return;
          const osc = this.ctx.createOscillator();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(f, now);
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.value = st.ambientOnly ? 900 : 1200;
          const g = this.ctx.createGain();
          const dur = (stepMs * 16) / 1000;
          g.gain.setValueAtTime(0.001, now);
          g.gain.linearRampToValueAtTime(st.ambientOnly ? 0.09 : 0.045, now + 0.25);
          g.gain.exponentialRampToValueAtTime(0.001, now + dur);
          osc.connect(lp);
          lp.connect(g);
          g.connect(this.radioGain);
          osc.start(now);
          osc.stop(now + dur + 0.04);
        });
      }

      // 2. Synth Bassline (8th notes)
      if (step % 2 === 0) {
        const bFreq = st.bassNotes[(step / 2) % st.bassNotes.length];
        if (bFreq > 0) {
          const osc = this.ctx.createOscillator();
          osc.type = st.bassWave;
          osc.frequency.setValueAtTime(bFreq, now);
          const lp = this.ctx.createBiquadFilter();
          lp.type = 'lowpass';
          lp.frequency.setValueAtTime(460, now);
          lp.frequency.exponentialRampToValueAtTime(160, now + 0.16);
          const g = this.ctx.createGain();
          g.gain.setValueAtTime(0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
          osc.connect(lp);
          lp.connect(g);
          g.connect(this.radioGain);
          osc.start(now);
          osc.stop(now + 0.24);
        }
      }

      // 3. Lead / Arpeggio Motif
      const leadFreq = st.leadNotes[step % st.leadNotes.length];
      if (leadFreq > 0) {
        const osc = this.ctx.createOscillator();
        osc.type = st.leadWave;
        osc.frequency.setValueAtTime(leadFreq, now);
        const lp = this.ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 2100;
        const g = this.ctx.createGain();
        const dur = st.ambientOnly ? 0.65 : 0.16;
        g.gain.setValueAtTime(0.001, now);
        g.gain.linearRampToValueAtTime(st.ambientOnly ? 0.07 : 0.055, now + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, now + dur);
        osc.connect(lp);
        lp.connect(g);
        g.connect(this.radioGain);
        osc.start(now);
        osc.stop(now + dur + 0.03);
      }

      // 4. Drum Machine (Kick on 0, 4, 8, 12; Snare on 4, 12; Hi-hat on offbeats)
      if (!st.ambientOnly) {
        if (step % 4 === 0) {
          const kick = this.ctx.createOscillator();
          kick.type = 'sine';
          kick.frequency.setValueAtTime(125, now);
          kick.frequency.exponentialRampToValueAtTime(38, now + 0.1);
          const kg = this.ctx.createGain();
          kg.gain.setValueAtTime(0.24, now);
          kg.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
          kick.connect(kg);
          kg.connect(this.radioGain);
          kick.start(now);
          kick.stop(now + 0.14);
        }
        if ((step === 4 || step === 12) && this.noiseBuffer) {
          const snare = this.ctx.createBufferSource();
          snare.buffer = this.noiseBuffer;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'bandpass';
          hp.frequency.value = 1850;
          const sg = this.ctx.createGain();
          sg.gain.setValueAtTime(0.11, now);
          sg.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
          snare.connect(hp);
          hp.connect(sg);
          sg.connect(this.radioGain);
          snare.start(now);
          snare.stop(now + 0.11);
        } else if (step % 2 === 1 && this.noiseBuffer) {
          const hat = this.ctx.createBufferSource();
          hat.buffer = this.noiseBuffer;
          const hp = this.ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.value = 6500;
          const hg = this.ctx.createGain();
          hg.gain.setValueAtTime(0.035, now);
          hg.gain.exponentialRampToValueAtTime(0.001, now + 0.035);
          hat.connect(hp);
          hp.connect(hg);
          hg.connect(this.radioGain);
          hat.start(now);
          hat.stop(now + 0.045);
        }
      }

      this.radioStep++;
    }, stepMs);
  }

  playGunshot(freqHz = 360, pellets = 1) {
    if (this.muted) return;
    this.init();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Punchy low-end barrel thump
    const osc = this.ctx.createOscillator();
    osc.type = pellets > 1 ? 'sawtooth' : 'triangle';
    osc.frequency.setValueAtTime(Math.max(90, freqHz * 0.62), now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.095);
    const og = this.ctx.createGain();
    og.gain.setValueAtTime(pellets > 1 ? 0.34 : 0.24, now);
    og.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(og);
    og.connect(this.masterGain);
    osc.start(now);
    osc.stop(now + 0.12);

    // Filtered white-noise muzzle crack
    const crack = this.ctx.createBufferSource();
    crack.buffer = this.noiseBuffer;
    const bp = this.ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(Math.max(450, freqHz * 3.4), now);
    bp.Q.value = pellets > 1 ? 0.65 : 1.1;
    const cg = this.ctx.createGain();
    cg.gain.setValueAtTime(pellets > 1 ? 0.36 : 0.26, now);
    cg.gain.exponentialRampToValueAtTime(0.001, now + (pellets > 1 ? 0.17 : 0.11));
    crack.connect(bp);
    bp.connect(cg);
    cg.connect(this.masterGain);
    crack.start(now);
    crack.stop(now + 0.19);
  }

  playReload() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const clicks = [0, 0.14, 0.32];
    const freqs = [920, 620, 1280];
    clicks.forEach((offset, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freqs[idx], now + offset);
      osc.frequency.exponentialRampToValueAtTime(freqs[idx] * 0.55, now + offset + 0.035);
      const g = this.ctx.createGain();
      g.gain.setValueAtTime(0.09, now + offset);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.045);
      osc.connect(g);
      g.connect(this.masterGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.05);
    });
  }

  playExplosion() {
    if (this.muted) return;
    this.init();
    if (!this.ctx || !this.masterGain || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;

    // Deep sub-bass detonation boom
    const sub = this.ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(110, now);
    sub.frequency.exponentialRampToValueAtTime(24, now + 0.65);
    const sg = this.ctx.createGain();
    sg.gain.setValueAtTime(0.55, now);
    sg.gain.exponentialRampToValueAtTime(0.001, now + 0.72);
    sub.connect(sg);
    sg.connect(this.masterGain);
    sub.start(now);
    sub.stop(now + 0.75);

    // Debris roar noise
    const roar = this.ctx.createBufferSource();
    roar.buffer = this.noiseBuffer;
    const lp = this.ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(980, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.85);
    const rg = this.ctx.createGain();
    rg.gain.setValueAtTime(0.45, now);
    rg.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
    roar.connect(lp);
    lp.connect(rg);
    rg.connect(this.masterGain);
    roar.start(now);
    roar.stop(now + 0.92);
  }

  speak(text: string, pitch = 1.0, rate = 1.0) {
    if (this.muted || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.pitch = pitch;
      utter.rate = rate;
      utter.volume = 0.85;
      const voices = window.speechSynthesis.getVoices();
      const preferred =
        voices.find((v) => /en-IN/i.test(v.lang)) ||
        voices.find((v) => /en-GB|en-US/i.test(v.lang));
      if (preferred) utter.voice = preferred;
      window.speechSynthesis.speak(utter);
    } catch {
      // Optional
    }
  }

  stopSpeech() {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
  }
}

export const soundEngine = new SoundEngine();
