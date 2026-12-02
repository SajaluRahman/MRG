"use client";

/**
 * Ambient Web Audio soundscape engine.
 * - Off (muted) by default; AudioContext is only created after an explicit guest gesture.
 * - Produces ONLY soft ambient sound (Wayanad hill wind, gentle water shimmer, quiet brass chime).
 * - Contains NO music.
 */
class AmbientAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private windGain: GainNode | null = null;
  private waterGain: GainNode | null = null;
  private enabled = false;
  private currentMood: "dawn" | "daylight" | "dusk" | "night" = "dawn";
  private lastChimeMs = 0;

  public isEnabled(): boolean {
    return this.enabled;
  }

  public setEnabled(next: boolean): boolean {
    this.enabled = next;
    if (next) {
      this.ensureStarted();
      if (this.ctx && this.ctx.state === "suspended") {
        void this.ctx.resume();
      }
      if (this.masterGain && this.ctx) {
        this.masterGain.gain.setTargetAtTime(0.45, this.ctx.currentTime, 0.35);
      }
      this.updateMoodMix(this.currentMood);
    } else if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(0.0, this.ctx.currentTime, 0.2);
    }
    return this.enabled;
  }

  public toggle(): boolean {
    return this.setEnabled(!this.enabled);
  }

  public updateMoodMix(mood: "dawn" | "daylight" | "dusk" | "night"): void {
    this.currentMood = mood;
    if (!this.ctx || !this.windGain || !this.waterGain || !this.enabled) return;

    const now = this.ctx.currentTime;
    if (mood === "dawn") {
      this.windGain.gain.setTargetAtTime(0.24, now, 0.8);
      this.waterGain.gain.setTargetAtTime(0.04, now, 0.8);
    } else if (mood === "daylight") {
      this.windGain.gain.setTargetAtTime(0.12, now, 0.8);
      this.waterGain.gain.setTargetAtTime(0.09, now, 0.8);
    } else if (mood === "dusk") {
      this.windGain.gain.setTargetAtTime(0.14, now, 0.8);
      this.waterGain.gain.setTargetAtTime(0.12, now, 0.8);
    } else {
      this.windGain.gain.setTargetAtTime(0.08, now, 0.8);
      this.waterGain.gain.setTargetAtTime(0.18, now, 0.8);
    }
  }

  /**
   * Plays a quiet harmonic brass chime ONLY when audio is explicitly enabled.
   */
  public playQuietChime(pitchMultiplier = 1): void {
    if (!this.enabled || !this.ctx || !this.masterGain) return;
    if (this.ctx.state !== "running") return;

    const nowMs = performance.now();
    if (nowMs - this.lastChimeMs < 110) return;
    this.lastChimeMs = nowMs;

    const now = this.ctx.currentTime;
    const baseFreq = 528 * pitchMultiplier;
    const partials = [1, 2.01, 2.98];

    partials.forEach((ratio, idx) => {
      if (!this.ctx || !this.masterGain) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? "sine" : "triangle";
      osc.frequency.setValueAtTime(baseFreq * ratio, now);

      const peak = idx === 0 ? 0.085 : 0.025 / (idx + 1);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(peak, now + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.8 - idx * 0.35);

      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + 1.9);
    });
  }

  private ensureStarted(): void {
    if (this.ctx || typeof window === "undefined") return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    this.ctx = ctx;

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);
    this.masterGain = master;

    // Generate 3-second soft pink-ish noise buffer for wind & water synthesis
    const sampleRate = ctx.sampleRate;
    const length = sampleRate * 3;
    const buffer = ctx.createBuffer(1, length, sampleRate);
    const data = buffer.getChannelData(0);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      b0 = 0.99765 * b0 + white * 0.099046;
      b1 = 0.963 * b1 + white * 0.2965164;
      b2 = 0.57 * b2 + white * 1.0526913;
      data[i] = (b0 + b1 + b2 + white * 0.1848) * 0.05;
    }

    // Wind layer: gentle lowpass noise modulated slowly
    const windSrc = ctx.createBufferSource();
    windSrc.buffer = buffer;
    windSrc.loop = true;

    const windFilter = ctx.createBiquadFilter();
    windFilter.type = "lowpass";
    windFilter.frequency.value = 340;
    windFilter.Q.value = 0.9;

    const windLfo = ctx.createOscillator();
    windLfo.frequency.value = 0.09;
    const windLfoGain = ctx.createGain();
    windLfoGain.gain.value = 140;
    windLfo.connect(windLfoGain);
    windLfoGain.connect(windFilter.frequency);

    const windGain = ctx.createGain();
    windGain.gain.value = 0.2;

    windSrc.connect(windFilter);
    windFilter.connect(windGain);
    windGain.connect(master);

    // Water shimmer layer: soft bandpass noise
    const waterSrc = ctx.createBufferSource();
    waterSrc.buffer = buffer;
    waterSrc.loop = true;

    const waterFilter = ctx.createBiquadFilter();
    waterFilter.type = "bandpass";
    waterFilter.frequency.value = 920;
    waterFilter.Q.value = 1.6;

    const waterLfo = ctx.createOscillator();
    waterLfo.frequency.value = 0.22;
    const waterLfoGain = ctx.createGain();
    waterLfoGain.gain.value = 210;
    waterLfo.connect(waterLfoGain);
    waterLfoGain.connect(waterFilter.frequency);

    const waterGain = ctx.createGain();
    waterGain.gain.value = 0.04;

    waterSrc.connect(waterFilter);
    waterFilter.connect(waterGain);
    waterGain.connect(master);

    windSrc.start();
    windLfo.start();
    waterSrc.start();
    waterLfo.start();

    this.windGain = windGain;
    this.waterGain = waterGain;
  }
}

export const ambientAudio = new AmbientAudioEngine();
