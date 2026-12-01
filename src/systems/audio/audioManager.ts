/**
 * Fully original, synthesised audio. No external audio files and no autoplay:
 * the AudioContext is created only after an explicit user gesture.
 */

export type AudioScene = 'menu' | 'flight' | 'landing' | 'orbit' | 'surface';

export interface AmbienceOptions {
  /** 0 = vacuum, 1 = dense atmosphere; controls the filtered noise bed. */
  atmosphere?: number;
  /** Scales the drone frequencies; small bodies sound higher/thinner. */
  pitch?: number;
}

interface AmbienceProfile {
  tone: [number, number, number];
  gain: number;
  filter: number;
  wind: number;
  windFilter: number;
}

const AMBIENCE: Record<AudioScene, AmbienceProfile> = {
  menu: { tone: [55, 82.5, 110.3], gain: 0.02, filter: 420, wind: 0, windFilter: 600 },
  flight: { tone: [48, 72, 96.5], gain: 0.032, filter: 360, wind: 0, windFilter: 600 },
  landing: { tone: [58, 87, 116], gain: 0.038, filter: 520, wind: 0.02, windFilter: 750 },
  orbit: { tone: [42, 63, 84], gain: 0.022, filter: 300, wind: 0, windFilter: 600 },
  surface: { tone: [62, 93, 124], gain: 0.034, filter: 620, wind: 0.055, windFilter: 890 },
};

const clamp01 = (value: number) => Math.max(0, Math.min(1, value));

class AudioManager {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private ambientGain: GainNode | null = null;
  private ambientFilter: BiquadFilterNode | null = null;
  private ambientOscillators: OscillatorNode[] = [];
  private windGain: GainNode | null = null;
  private windFilter: BiquadFilterNode | null = null;
  private engineGain: GainNode | null = null;
  private engineOsc: OscillatorNode | null = null;
  private engineFilter: BiquadFilterNode | null = null;
  private enabled = false;
  private volume = 0.5;
  private lastStep = 0;
  private scene: AudioScene = 'menu';
  private ambience: AmbienceOptions = {};

  unlock() {
    if (this.ctx) {
      void this.ctx.resume();
      return;
    }
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return;
    this.ctx = new Ctor();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.enabled ? this.volume : 0;
    this.master.connect(this.ctx.destination);

    // Ambient: detuned, low-passed oscillators form the scene's space drone.
    this.ambientGain = this.ctx.createGain();
    this.ambientGain.gain.value = 0;
    this.ambientFilter = this.ctx.createBiquadFilter();
    this.ambientFilter.type = 'lowpass';
    this.ambientFilter.frequency.value = 420;
    this.ambientGain.connect(this.ambientFilter).connect(this.master);
    AMBIENCE.menu.tone.forEach((frequency, index) => {
      const osc = this.ctx!.createOscillator();
      osc.type = index === 2 ? 'sine' : 'triangle';
      osc.frequency.value = frequency;
      const gain = this.ctx!.createGain();
      gain.gain.value = index === 2 ? 0.18 : 0.4;
      osc.connect(gain).connect(this.ambientGain!);
      osc.start();
      this.ambientOscillators.push(osc);
    });

    // Wind: a looped, procedurally generated noise buffer through a low-pass
    // filter. Its gain is driven by each body's atmosphere profile.
    const frames = Math.floor(this.ctx.sampleRate * 2);
    const buffer = this.ctx.createBuffer(1, frames, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < frames; i += 1) data[i] = Math.random() * 2 - 1;
    const source = this.ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    this.windFilter = this.ctx.createBiquadFilter();
    this.windFilter.type = 'lowpass';
    this.windFilter.frequency.value = 600;
    this.windGain = this.ctx.createGain();
    this.windGain.gain.value = 0;
    source.connect(this.windFilter).connect(this.windGain).connect(this.master);
    source.start();

    // Engine: filtered saw, gain driven by throttle.
    this.engineGain = this.ctx.createGain();
    this.engineGain.gain.value = 0;
    this.engineFilter = this.ctx.createBiquadFilter();
    this.engineFilter.type = 'lowpass';
    this.engineFilter.frequency.value = 260;
    this.engineOsc = this.ctx.createOscillator();
    this.engineOsc.type = 'sawtooth';
    this.engineOsc.frequency.value = 44;
    this.engineOsc.connect(this.engineFilter);
    this.engineGain.connect(this.master);
    this.engineFilter.connect(this.engineGain);
    this.engineOsc.start();
    this.applyAmbience();
  }

  private applyAmbience() {
    if (!this.ctx || !this.ambientGain || !this.ambientFilter || !this.windGain || !this.windFilter) return;
    const profile = AMBIENCE[this.scene];
    const now = this.ctx.currentTime;
    const atmosphere = clamp01(this.ambience.atmosphere ?? 0);
    const pitch = Math.max(0.6, Math.min(1.4, this.ambience.pitch ?? 1));
    this.ambientGain.gain.setTargetAtTime(profile.gain, now, 0.35);
    this.ambientFilter.frequency.setTargetAtTime(profile.filter * pitch, now, 0.35);
    this.windGain.gain.setTargetAtTime(profile.wind * atmosphere, now, 0.4);
    this.windFilter.frequency.setTargetAtTime(profile.windFilter * (0.75 + atmosphere * 0.4), now, 0.4);
    this.ambientOscillators.forEach((osc, index) => {
      osc.frequency.setTargetAtTime(profile.tone[index] * pitch, now, 0.4);
    });
  }

  /** Select the ambience profile. Safe before unlock: settings are applied on unlock. */
  setScene(scene: AudioScene, options: AmbienceOptions = {}) {
    this.scene = scene;
    this.ambience = options;
    this.applyAmbience();
  }

  setEnabled(enabled: boolean) {
    this.enabled = enabled;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(enabled ? this.volume : 0, this.ctx.currentTime, 0.08);
    }
  }

  setVolume(volume: number) {
    this.volume = volume;
    if (this.master && this.ctx && this.enabled) {
      this.master.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.08);
    }
  }

  setEngine(throttle: number, boost = false) {
    if (!this.ctx || !this.engineGain || !this.engineFilter || !this.engineOsc) return;
    const now = this.ctx.currentTime;
    this.engineGain.gain.setTargetAtTime(this.enabled ? Math.min(0.18, throttle * 0.16 + (boost ? 0.05 : 0)) : 0, now, 0.12);
    this.engineFilter.frequency.setTargetAtTime(180 + throttle * 520 + (boost ? 300 : 0), now, 0.15);
    this.engineOsc.frequency.setTargetAtTime(38 + throttle * 48 + (boost ? 18 : 0), now, 0.15);
  }

  private tone(frequency: number, duration: number, type: OscillatorType, gain: number, sweepTo?: number) {
    if (!this.ctx || !this.master || !this.enabled) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(frequency, now);
    if (sweepTo) osc.frequency.exponentialRampToValueAtTime(sweepTo, now + duration);
    env.gain.setValueAtTime(0.0001, now);
    env.gain.exponentialRampToValueAtTime(gain, now + 0.02);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(env).connect(this.master);
    osc.start(now);
    osc.stop(now + duration + 0.05);
  }

  playUi() { this.tone(620, 0.09, 'sine', 0.045); }
  playStep() {
    const now = performance.now();
    if (now - this.lastStep < 320) return;
    this.lastStep = now;
    this.tone(120 + Math.random() * 35, 0.055, 'triangle', 0.022, 70);
  }
  playSuccess() { this.tone(520, 0.16, 'sine', 0.06, 880); }
  playLaunch() {
    this.tone(70, 1.7, 'sawtooth', 0.11, 420);
    this.tone(180, 1.2, 'sine', 0.05, 760);
  }
  playLand() {
    this.tone(140, 0.55, 'triangle', 0.09, 48);
    this.tone(900, 0.12, 'sine', 0.03, 300);
  }
}

export const audio = new AudioManager();
