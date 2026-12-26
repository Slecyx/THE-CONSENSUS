// Procedural Web Audio API engine — zero external audio files.
// Generates: rain & room ambience, tension cello/sub-bass drone,
// clock tick-tock scaling with roomHostility, and foley SFX
// (wooden door latch, paper rustle, fountain pen scratch, heartbeat, muted chime).

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.ambienceGain = null;
    this.sfxGain = null;
    this.droneGain = null;

    this.rainNode = null;
    this.rainFilter = null;
    this.roomHumOsc = null;

    this.droneOsc1 = null;
    this.droneOsc2 = null;
    this.droneSubGain = null;
    this.droneFilter = null;

    this.clockInterval = null;
    this.clockTickToggle = false;
    this.hostility = 0;
    this.isInitialized = false;
    this.isRainDeepened = false;

    this.settings = {
      master: 0.8,
      ambience: 0.65,
      sfx: 0.8,
      drone: 0.6,
    };
  }

  init() {
    if (this.isInitialized) {
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return;
    }

    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    this.ctx = new AudioCtx();

    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = this.settings.master;
    this.masterGain.connect(this.ctx.destination);

    this.ambienceGain = this.ctx.createGain();
    this.ambienceGain.gain.value = this.settings.ambience;
    this.ambienceGain.connect(this.masterGain);

    this.sfxGain = this.ctx.createGain();
    this.sfxGain.gain.value = this.settings.sfx;
    this.sfxGain.connect(this.masterGain);

    this.droneGain = this.ctx.createGain();
    this.droneGain.gain.value = this.settings.drone;
    this.droneGain.connect(this.masterGain);

    this._startAmbience();
    this._startDrone();
    this.isInitialized = true;
  }

  updateVolumes({ master, ambience, sfx, drone }) {
    if (master !== undefined) this.settings.master = master;
    if (ambience !== undefined) this.settings.ambience = ambience;
    if (sfx !== undefined) this.settings.sfx = sfx;
    if (drone !== undefined) this.settings.drone = drone;

    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.setTargetAtTime(this.settings.master, now, 0.08);
    this.ambienceGain.gain.setTargetAtTime(this.settings.ambience, now, 0.08);
    this.sfxGain.gain.setTargetAtTime(this.settings.sfx, now, 0.08);
    this.droneGain.gain.setTargetAtTime(this.settings.drone, now, 0.08);
  }

  _startAmbience() {
    // Filtered brown/pink noise for rain outside a tall window
    const bufferSize = this.ctx.sampleRate * 4;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let lastOut = 0.0;
    for (let i = 0; i < bufferSize; i++) {
      const white = Math.random() * 2 - 1;
      data[i] = (lastOut + 0.03 * white) / 1.03;
      lastOut = data[i];
      data[i] *= 2.4;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;
    noise.loop = true;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 520;
    filter.Q.value = 0.65;

    const rainGain = this.ctx.createGain();
    rainGain.gain.value = 0.22;

    noise.connect(filter);
    filter.connect(rainGain);
    rainGain.connect(this.ambienceGain);
    noise.start();

    this.rainNode = noise;
    this.rainFilter = filter;
    this.rainLevel = rainGain;

    // Subtle low room tone (fluorescent/old building hum)
    const hum = this.ctx.createOscillator();
    hum.type = 'sine';
    hum.frequency.value = 58;
    const humGain = this.ctx.createGain();
    humGain.gain.value = 0.025;
    hum.connect(humGain);
    humGain.connect(this.ambienceGain);
    hum.start();
    this.roomHumOsc = hum;
  }

  _startDrone() {
    // Deep cello/sub-bass tension drone (D1 / A1 fifth)
    const osc1 = this.ctx.createOscillator();
    osc1.type = 'sawtooth';
    osc1.frequency.value = 55.0; // A1

    const osc2 = this.ctx.createOscillator();
    osc2.type = 'triangle';
    osc2.frequency.value = 82.41; // E2

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 140;
    filter.Q.value = 1.2;

    const subGain = this.ctx.createGain();
    subGain.gain.value = 0.0; // starts silent, controlled by scene/tension

    osc1.connect(filter);
    osc2.connect(filter);
    filter.connect(subGain);
    subGain.connect(this.droneGain);

    osc1.start();
    osc2.start();

    this.droneOsc1 = osc1;
    this.droneOsc2 = osc2;
    this.droneFilter = filter;
    this.droneSubGain = subGain;
  }

  // Diegetic hover in Main Menu: deepens rain tone slightly
  setRainDeepened(deepened) {
    this.isRainDeepened = deepened;
    if (!this.ctx || !this.rainFilter || !this.rainLevel) return;
    const now = this.ctx.currentTime;
    this.rainFilter.frequency.setTargetAtTime(deepened ? 340 : 520, now, 0.35);
    this.rainLevel.gain.setTargetAtTime(deepened ? 0.31 : 0.22, now, 0.35);
  }

  // Adjust drone level (0.0 to 1.0)
  setDroneLevel(level, duration = 1.5) {
    if (!this.ctx || !this.droneSubGain) return;
    const now = this.ctx.currentTime;
    const clamped = Math.max(0, Math.min(1, level));
    this.droneSubGain.gain.setTargetAtTime(clamped * 0.16, now, duration / 3);
    if (this.droneFilter) {
      this.droneFilter.frequency.setTargetAtTime(110 + clamped * 120, now, duration / 3);
    }
  }

  // Epigraph single deep cello/sub-bass swell
  playEpigraphSwell() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    osc.type = 'sawtooth';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(65.41, now); // C2
    osc2.frequency.setValueAtTime(32.7, now); // C1 sub

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(90, now);
    filter.frequency.linearRampToValueAtTime(210, now + 3.5);
    filter.frequency.linearRampToValueAtTime(75, now + 9.2);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 2.4);
    gain.gain.setValueAtTime(0.14, now + 6.5);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 9.4);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(this.droneGain);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 9.6);
    osc2.stop(now + 9.6);
  }

  // Hostility scales subtle wall clock tick-tock & low tension hum
  setRoomHostility(hostility) {
    this.hostility = Math.max(0, Math.min(100, hostility));
    if (!this.ctx) return;

    // Tension drone rises subtly with hostility
    this.setDroneLevel(0.18 + (this.hostility / 100) * 0.65, 1.8);

    if (this.hostility >= 15 && !this.clockInterval) {
      this.clockInterval = setInterval(() => {
        this._playClockTick();
      }, 1000);
    } else if (this.hostility < 15 && this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
  }

  stopRoomClock() {
    if (this.clockInterval) {
      clearInterval(this.clockInterval);
      this.clockInterval = null;
    }
  }

  _playClockTick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    this.clockTickToggle = !this.clockTickToggle;

    const osc = this.ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(this.clockTickToggle ? 1150 : 880, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.025);

    const gain = this.ctx.createGain();
    const vol = 0.018 + (this.hostility / 100) * 0.055;
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.03);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.035);
  }

  // Heavy wooden door latch & low thud
  playDoorLatch() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    // Metallic click of latch
    const clickOsc = this.ctx.createOscillator();
    clickOsc.type = 'square';
    clickOsc.frequency.setValueAtTime(420, now);
    clickOsc.frequency.exponentialRampToValueAtTime(95, now + 0.045);

    const clickFilter = this.ctx.createBiquadFilter();
    clickFilter.type = 'bandpass';
    clickFilter.frequency.value = 600;

    const clickGain = this.ctx.createGain();
    clickGain.gain.setValueAtTime(0.18, now);
    clickGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);

    clickOsc.connect(clickFilter);
    clickFilter.connect(clickGain);
    clickGain.connect(this.sfxGain);
    clickOsc.start(now);
    clickOsc.stop(now + 0.06);

    // Heavy wooden frame resonance
    const thud = this.ctx.createOscillator();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(92, now + 0.08);
    thud.frequency.exponentialRampToValueAtTime(34, now + 0.34);

    const thudGain = this.ctx.createGain();
    thudGain.gain.setValueAtTime(0.0001, now);
    thudGain.gain.setValueAtTime(0.28, now + 0.08);
    thudGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    thud.connect(thudGain);
    thudGain.connect(this.sfxGain);
    thud.start(now + 0.08);
    thud.stop(now + 0.4);
  }

  // Dry paper rustle (dossier / turning page)
  playPaperRustle() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * 0.24);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const env = Math.sin((i / length) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.55;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1900, now);
    filter.Q.value = 1.4;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  // Fountain pen scratch on rough paper
  playPenScratch() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;
    const length = Math.floor(this.ctx.sampleRate * 0.36);
    const buffer = this.ctx.createBuffer(1, length, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const mod = Math.sin(t * Math.PI * 6) * 0.5 + 0.5;
      data[i] = (Math.random() * 2 - 1) * mod * Math.sin(t * Math.PI);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2600;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  // Low muffled heartbeat thump (for tense moments / moral dilemmas)
  playHeartbeat() {
    this.init();
    if (!this.ctx) return;
    const now = this.ctx.currentTime;

    const beat = (offset, amp) => {
      const osc = this.ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(58, now + offset);
      osc.frequency.exponentialRampToValueAtTime(28, now + offset + 0.16);

      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(amp, now + offset + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + 0.22);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + offset);
      osc.stop(now + offset + 0.24);
    };

    beat(0, 0.28);
    beat(0.24, 0.19);
  }

  // Subtle muted tactile hover/select whisper
  playSoftTick() {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.035);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.045);
  }
}

export const audioEngine = new AudioEngine();
