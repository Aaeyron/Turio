import type { VideoTransition } from "@/lib/core/types";

/**
 * Pure Web Audio API sound design engine for Turio's Full Demo Topic Presentation.
 * Zero external MP3 files required — synthesizes crisp animation transition SFX
 * (whoosh, zoom chime, slide pop, sparkle) and a gentle classroom marimba background
 * music loop so audio plays reliably in any browser.
 */
class VideoAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private bgmGain: GainNode | null = null;
  private bgmStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  /**
   * Plays a crisp transition sound effect synchronized to the visual animation
   * (zoom_in, zoom_out, slide_left, slide_up, fade, or celebrate).
   */
  playTransitionSfx(transition: VideoTransition, isCelebrate = false) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (isCelebrate) {
      // Joyful ascending 3-note chime arpeggio
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        this.playTone(ctx, freq, now + i * 0.08, 0.28, "triangle", 0.08);
      });
      return;
    }

    switch (transition) {
      case "zoom_in": {
        // Smooth rising whoosh + bright chime pop
        this.playWhoosh(ctx, now, 340, 940, 0.24, 0.04);
        this.playTone(ctx, 587.33, now + 0.1, 0.22, "sine", 0.06);
        this.playTone(ctx, 880, now + 0.16, 0.24, "triangle", 0.045);
        break;
      }
      case "zoom_out": {
        // Gentle descending air settle + warm marimba note
        this.playWhoosh(ctx, now, 840, 300, 0.26, 0.04);
        this.playTone(ctx, 523.25, now + 0.12, 0.24, "sine", 0.055);
        break;
      }
      case "slide_left": {
        // Crisp horizontal paper/slide swoosh + subtle wooden pop
        this.playWhoosh(ctx, now, 420, 1080, 0.2, 0.042);
        this.playTone(ctx, 659.25, now + 0.09, 0.16, "triangle", 0.05);
        break;
      }
      case "slide_up": {
        // Bouncy upward pop
        this.playTone(ctx, 440, now, 0.12, "sine", 0.05);
        this.playTone(ctx, 659.25, now + 0.07, 0.2, "triangle", 0.055);
        break;
      }
      case "fade":
      default: {
        // Silky pentatonic shimmer
        this.playTone(ctx, 523.25, now, 0.34, "sine", 0.042);
        this.playTone(ctx, 783.99, now + 0.06, 0.34, "sine", 0.038);
        break;
      }
    }
  }

  /**
   * Soft, friendly bubble-pop chime synced to each animated example icon card appearing.
   */
  playItemPopSfx(index = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pentatonic = [523.25, 587.33, 659.25, 783.99];
    const freq = pentatonic[index % pentatonic.length];
    this.playTone(ctx, freq, now, 0.14, "sine", 0.036);
  }

  /**
   * Starts a gentle, non-distracting classroom marimba background melody loop.
   */
  startBgm(mood: "playful" | "calm" | "upbeat" = "playful") {
    const ctx = this.ensureContext();
    if (!ctx) return;
    this.stopBgm();

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.032, ctx.currentTime);
    master.connect(ctx.destination);
    this.bgmGain = master;

    // Gentle C-major pentatonic classroom motifs
    const patterns: Record<"playful" | "calm" | "upbeat", number[]> = {
      playful: [261.63, 329.63, 392.0, 523.25, 392.0, 329.63, 293.66, 392.0],
      calm: [261.63, 392.0, 329.63, 440.0, 392.0, 329.63, 293.66, 329.63],
      upbeat: [329.63, 392.0, 523.25, 587.33, 523.25, 392.0, 440.0, 523.25],
    };
    const tempoMs = mood === "upbeat" ? 420 : mood === "playful" ? 520 : 680;
    const notes = patterns[mood];
    this.bgmStep = 0;

    const tick = () => {
      if (!this.ctx || !this.bgmGain) return;
      const freq = notes[this.bgmStep % notes.length];
      const now = this.ctx.currentTime;

      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);

      noteGain.gain.setValueAtTime(0.0001, now);
      noteGain.gain.exponentialRampToValueAtTime(0.9, now + 0.03);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

      osc.connect(noteGain);
      noteGain.connect(this.bgmGain);
      osc.start(now);
      osc.stop(now + 0.45);

      this.bgmStep += 1;
    };

    tick();
    this.bgmTimer = window.setInterval(tick, tempoMs);
  }

  stopBgm() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
    if (this.bgmGain && this.ctx) {
      try {
        this.bgmGain.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.08);
      } catch {
        // ignore audio context teardown errors
      }
      this.bgmGain = null;
    }
  }

  private playTone(
    ctx: AudioContext,
    freq: number,
    startTime: number,
    duration: number,
    type: OscillatorType,
    peakGain: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, startTime);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playWhoosh(
    ctx: AudioContext,
    startTime: number,
    startFreq: number,
    endFreq: number,
    duration: number,
    peakGain: number
  ) {
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * 0.45;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(2.2, startTime);
    filter.frequency.setValueAtTime(startFreq, startTime);
    filter.frequency.exponentialRampToValueAtTime(endFreq, startTime + duration);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + duration * 0.35);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    noise.start(startTime);
    noise.stop(startTime + duration + 0.02);
  }
}

export const videoAudioEngine = new VideoAudioEngine();
