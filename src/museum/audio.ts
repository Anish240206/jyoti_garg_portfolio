/**
 * Subtle generative Web Audio ambient museum soundscape (warm harmonic drone).
 * Requires zero external MP3 assets and starts only on user click.
 */
export class GalleryAudio {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private oscs: OscillatorNode[] = [];
  public isPlaying = false;

  public toggle(): boolean {
    if (this.isPlaying) {
      this.stop();
      return false;
    }
    this.start();
    return true;
  }

  public start() {
    if (this.isPlaying) return;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    const master = this.ctx.createGain();
    master.gain.setValueAtTime(0.0001, this.ctx.currentTime);
    master.gain.exponentialRampToValueAtTime(0.045, this.ctx.currentTime + 2.2);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;

    filter.connect(master);
    master.connect(this.ctx.destination);

    // Warm Dmaj9 meditation chord frequencies (Hz)
    const freqs = [146.83, 220.0, 277.18, 329.63];
    this.oscs = freqs.map((f, i) => {
      const osc = this.ctx!.createOscillator();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = f;
      osc.detune.value = (i - 1.5) * 4;

      const oscGain = this.ctx!.createGain();
      oscGain.gain.value = i === 0 ? 0.35 : 0.18;

      osc.connect(oscGain);
      oscGain.connect(filter);
      osc.start();
      return osc;
    });

    this.masterGain = master;
    this.isPlaying = true;
  }

  public stop() {
    if (!this.isPlaying || !this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);

    const oldOscs = this.oscs;
    this.oscs = [];
    setTimeout(() => {
      oldOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
    }, 550);

    this.isPlaying = false;
  }
}
