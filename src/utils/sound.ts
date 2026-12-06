class SoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;

  public setEnabled(val: boolean) {
    this.enabled = val;
  }

  public isEnabled() {
    return this.enabled;
  }

  private getContext(): AudioContext | null {
    if (!this.enabled || typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.12,
    delay = 0
  ) {
    const ctx = this.getContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playClick() {
    this.tone(520, 0.06, 'triangle', 0.08);
  }

  public playCookStart() {
    this.tone(330, 0.08, 'triangle', 0.09);
    this.tone(440, 0.09, 'sine', 0.06, 0.04);
  }

  public playFoodReady() {
    this.tone(784, 0.12, 'sine', 0.11);
    this.tone(1046.5, 0.18, 'sine', 0.12, 0.08);
  }

  public playBurnWarning() {
    this.tone(620, 0.09, 'square', 0.06);
  }

  public playBurnt() {
    this.tone(180, 0.18, 'sawtooth', 0.1);
    this.tone(120, 0.24, 'sawtooth', 0.08, 0.08);
  }

  public playPlateAdd() {
    this.tone(587.33, 0.07, 'triangle', 0.1);
  }

  public playServeCoin() {
    this.tone(987.77, 0.09, 'sine', 0.12);
    this.tone(1318.51, 0.18, 'sine', 0.14, 0.07);
  }

  public playCombo() {
    this.tone(880, 0.08, 'triangle', 0.11);
    this.tone(1174.66, 0.09, 'triangle', 0.12, 0.07);
    this.tone(1567.98, 0.18, 'sine', 0.14, 0.14);
  }

  public playTrash() {
    this.tone(240, 0.08, 'triangle', 0.09);
    this.tone(160, 0.1, 'sine', 0.07, 0.04);
  }

  public playLevelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => this.tone(n, 0.2, 'triangle', 0.13, i * 0.1));
  }

  public playLevelLose() {
    const notes = [392.0, 349.23, 311.13, 261.63];
    notes.forEach((n, i) => this.tone(n, 0.22, 'sawtooth', 0.07, i * 0.12));
  }
}

export const soundFX = new SoundEngine();
