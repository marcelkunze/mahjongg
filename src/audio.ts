export class SoundEffects {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
  }

  public isEnabled(): boolean {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') {
      return null;
    }
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        return null;
      }
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  public playSelect(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, 740, 980, 0.055, 0.11, 'triangle', now);
  }

  public playBlocked(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, 185, 115, 0.08, 0.13, 'sine', now);
  }

  public playMatch(combo = 1): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const pitchBoost = Math.min(combo - 1, 7) * 45;
    // Crisp porcelain click + warm pentatonic harmonic chime
    this.playTone(ctx, 523.25 + pitchBoost, 523.25 + pitchBoost, 0.14, 0.12, 'triangle', now);
    this.playTone(
      ctx,
      659.25 + pitchBoost,
      783.99 + pitchBoost,
      0.22,
      0.11,
      'sine',
      now + 0.055,
    );
  }

  public playHint(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, 587.33, 880, 0.18, 0.09, 'sine', now);
  }

  public playUndo(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    this.playTone(ctx, 520, 360, 0.1, 0.09, 'sine', now);
  }

  public playShuffle(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const notes = [392, 440, 523.25, 587.33, 659.25];
    notes.forEach((freq, i) => {
      this.playTone(ctx, freq, freq * 1.04, 0.06, 0.07, 'triangle', now + i * 0.032);
    });
  }

  public playVictory(): void {
    const ctx = this.getContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    // Ascending C-major pentatonic fanfare
    const melody = [523.25, 587.33, 659.25, 783.99, 1046.5];
    melody.forEach((freq, i) => {
      this.playTone(ctx, freq, freq, 0.34, 0.13, 'triangle', now + i * 0.095);
    });
  }

  private playTone(
    ctx: AudioContext,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    peakGain: number,
    type: OscillatorType,
    startTime: number,
  ): void {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(endFreq, startTime + durationSec);
    }
    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.01);
  }
}
