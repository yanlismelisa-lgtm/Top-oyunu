export type MusicTrack = 'menu' | 'meadow' | 'cave' | 'sky' | 'water' | 'lava' | 'boss';

const TRACK_SCALES: Record<MusicTrack, { tempoMs: number; melody: number[]; bass: number[] }> = {
  menu: {
    tempoMs: 260,
    melody: [523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46],
    bass: [130.81, 130.81, 146.83, 146.83, 164.81, 164.81, 146.83, 130.81],
  },
  meadow: {
    tempoMs: 220,
    melody: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33, 523.25, 659.25],
    bass: [130.81, 196.0, 146.83, 196.0, 164.81, 196.0, 130.81, 196.0],
  },
  cave: {
    tempoMs: 270,
    melody: [329.63, 392.0, 440.0, 392.0, 311.13, 392.0, 466.16, 392.0],
    bass: [110.0, 110.0, 98.0, 98.0, 87.31, 87.31, 98.0, 110.0],
  },
  sky: {
    tempoMs: 210,
    melody: [659.25, 783.99, 987.77, 880.0, 783.99, 659.25, 783.99, 1046.5],
    bass: [164.81, 246.94, 196.0, 293.66, 174.61, 261.63, 196.0, 261.63],
  },
  water: {
    tempoMs: 280,
    melody: [440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 392.0, 493.88],
    bass: [130.81, 164.81, 196.0, 164.81, 110.0, 146.83, 174.61, 146.83],
  },
  lava: {
    tempoMs: 185,
    melody: [293.66, 349.23, 440.0, 415.3, 349.23, 329.63, 293.66, 440.0],
    bass: [73.42, 73.42, 87.31, 82.41, 73.42, 73.42, 65.41, 82.41],
  },
  boss: {
    tempoMs: 155,
    melody: [329.63, 349.23, 392.0, 440.0, 392.0, 349.23, 329.63, 493.88],
    bass: [82.41, 82.41, 98.0, 98.0, 110.0, 110.0, 98.0, 82.41],
  },
};

class SoundEngine {
  private ctx: AudioContext | null = null;
  public muted = false;
  public musicMuted = false;
  public sfxVolume = 0.8;
  public musicVolume = 0.65;
  private musicTimer: number | null = null;
  private currentTrack: MusicTrack | null = null;
  private stepIdx = 0;

  private ensureCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setMusicTrack(track: MusicTrack | null) {
    if (track === this.currentTrack && this.musicTimer !== null) return;
    this.stopMusic();
    this.currentTrack = track;
    if (!track || this.musicMuted) return;

    const spec = TRACK_SCALES[track];
    this.stepIdx = 0;
    this.musicTimer = window.setInterval(() => {
      if (this.musicMuted || this.musicVolume <= 0 || !this.currentTrack) return;
      const ctx = this.ensureCtx();
      if (!ctx || ctx.state !== 'running') return;

      const idx = this.stepIdx % spec.melody.length;
      this.stepIdx += 1;
      const now = ctx.currentTime;
      const mVol = this.musicVolume;

      // Soft melody note
      const melOsc = ctx.createOscillator();
      const melGain = ctx.createGain();
      melOsc.type = track === 'lava' || track === 'boss' ? 'sawtooth' : 'triangle';
      melOsc.frequency.setValueAtTime(spec.melody[idx], now);
      melGain.gain.setValueAtTime(Math.max(0.002, 0.038 * mVol), now);
      melGain.gain.exponentialRampToValueAtTime(0.001, now + spec.tempoMs / 1000);
      melOsc.connect(melGain);
      melGain.connect(ctx.destination);
      melOsc.start(now);
      melOsc.stop(now + spec.tempoMs / 1000 + 0.02);

      // Soft bass pulse every 2 steps
      if (idx % 2 === 0) {
        const bassOsc = ctx.createOscillator();
        const bassGain = ctx.createGain();
        bassOsc.type = 'sine';
        bassOsc.frequency.setValueAtTime(spec.bass[idx], now);
        bassGain.gain.setValueAtTime(Math.max(0.002, 0.055 * mVol), now);
        bassGain.gain.exponentialRampToValueAtTime(0.001, now + (spec.tempoMs * 1.7) / 1000);
        bassOsc.connect(bassGain);
        bassGain.connect(ctx.destination);
        bassOsc.start(now);
        bassOsc.stop(now + (spec.tempoMs * 1.7) / 1000 + 0.02);
      }
    }, spec.tempoMs);
  }

  public stopMusic() {
    if (this.musicTimer !== null) {
      clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  public syncMusicMute(muted: boolean) {
    this.musicMuted = muted;
    if (muted) {
      this.stopMusic();
    } else if (this.currentTrack) {
      const t = this.currentTrack;
      this.currentTrack = null;
      this.setMusicTrack(t);
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = Math.max(0, Math.min(1, vol));
  }

  public setMusicVolume(vol: number) {
    this.musicVolume = Math.max(0, Math.min(1, vol));
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainVal = 0.14,
    delay = 0
  ) {
    if (this.muted || this.sfxVolume <= 0) return;
    const ctx = this.ensureCtx();
    if (!ctx) return;

    const scaledGain = Math.max(0.002, gainVal * this.sfxVolume);
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), now + duration);

    gain.gain.setValueAtTime(scaledGain, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  jump(isDouble = false) {
    if (isDouble) {
      this.playTone(360, 760, 0.14, 'triangle', 0.14);
    } else {
      this.playTone(220, 520, 0.13, 'sine', 0.15);
    }
  }

  swim() {
    this.playTone(240, 380, 0.1, 'sine', 0.09);
  }

  splash() {
    this.playTone(180, 90, 0.15, 'triangle', 0.11);
  }

  spring() {
    this.playTone(240, 880, 0.24, 'triangle', 0.18);
    this.playTone(320, 980, 0.2, 'sine', 0.1, 0.04);
  }

  dash() {
    this.playTone(460, 140, 0.16, 'sawtooth', 0.1);
    this.playTone(620, 220, 0.14, 'triangle', 0.12);
  }

  slamImpact() {
    this.playTone(130, 38, 0.22, 'sawtooth', 0.22);
    this.playTone(90, 30, 0.25, 'sine', 0.25);
  }

  breakBlock() {
    this.playTone(210, 55, 0.14, 'square', 0.16);
    this.playTone(160, 45, 0.18, 'sawtooth', 0.14, 0.03);
  }

  coin() {
    this.playTone(880, 1320, 0.09, 'sine', 0.11);
    this.playTone(1320, 1760, 0.12, 'sine', 0.09, 0.05);
  }

  star() {
    this.playTone(523.25, 523.25, 0.1, 'triangle', 0.15, 0);
    this.playTone(659.25, 659.25, 0.1, 'triangle', 0.15, 0.07);
    this.playTone(783.99, 783.99, 0.1, 'triangle', 0.15, 0.14);
    this.playTone(1046.5, 1046.5, 0.24, 'sine', 0.16, 0.21);
  }

  chestOpen() {
    this.playTone(440, 554.37, 0.12, 'triangle', 0.15, 0);
    this.playTone(554.37, 659.25, 0.12, 'triangle', 0.15, 0.08);
    this.playTone(659.25, 880, 0.14, 'triangle', 0.16, 0.16);
    this.playTone(880, 1174.66, 0.26, 'sine', 0.18, 0.24);
  }

  keyPickup() {
    this.playTone(783.99, 1046.5, 0.12, 'triangle', 0.16, 0);
    this.playTone(1046.5, 1567.98, 0.22, 'sine', 0.16, 0.08);
  }

  wheelTick() {
    this.playTone(620, 420, 0.04, 'triangle', 0.08);
  }

  wheelWin() {
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.02, 0.2, 'triangle', 0.15, i * 0.07);
    });
  }

  buy() {
    this.playTone(659.25, 987.77, 0.12, 'triangle', 0.15, 0);
    this.playTone(987.77, 1318.51, 0.18, 'sine', 0.14, 0.07);
  }

  powerUp() {
    this.playTone(440, 660, 0.1, 'triangle', 0.14, 0);
    this.playTone(660, 880, 0.1, 'triangle', 0.14, 0.07);
    this.playTone(880, 1320, 0.18, 'sine', 0.15, 0.14);
  }

  shieldBlock() {
    this.playTone(520, 220, 0.18, 'triangle', 0.18);
    this.playTone(320, 620, 0.12, 'sine', 0.12, 0.04);
  }

  stomp() {
    this.playTone(280, 110, 0.12, 'square', 0.14);
    this.playTone(420, 620, 0.1, 'sine', 0.12, 0.04);
  }

  hurt() {
    this.playTone(190, 65, 0.22, 'sawtooth', 0.18);
    this.playTone(140, 50, 0.24, 'square', 0.12, 0.04);
  }

  checkpoint() {
    this.playTone(440, 440, 0.09, 'sine', 0.13, 0);
    this.playTone(554.37, 554.37, 0.09, 'sine', 0.13, 0.07);
    this.playTone(659.25, 659.25, 0.18, 'sine', 0.15, 0.14);
  }

  switchToggle() {
    this.playTone(340, 510, 0.08, 'square', 0.09);
  }

  formShift(heavy: boolean) {
    if (heavy) {
      this.playTone(320, 110, 0.15, 'triangle', 0.16);
    } else {
      this.playTone(160, 480, 0.14, 'sine', 0.14);
    }
  }

  bossHit() {
    this.playTone(180, 52, 0.26, 'sawtooth', 0.22);
    this.playTone(340, 180, 0.18, 'square', 0.15, 0.05);
  }

  enemyShoot() {
    this.playTone(540, 210, 0.11, 'triangle', 0.09);
  }

  teleport() {
    this.playTone(300, 920, 0.14, 'sine', 0.11);
    this.playTone(920, 440, 0.12, 'triangle', 0.08, 0.06);
  }

  frostHit() {
    this.playTone(980, 420, 0.2, 'sine', 0.13);
    this.playTone(680, 310, 0.16, 'triangle', 0.09, 0.05);
  }

  enemySplit() {
    this.playTone(320, 580, 0.12, 'triangle', 0.13);
    this.playTone(460, 740, 0.12, 'sine', 0.11, 0.05);
  }

  armorClang() {
    this.playTone(980, 620, 0.09, 'square', 0.11);
    this.playTone(1320, 880, 0.11, 'triangle', 0.1, 0.03);
  }

  armorBreak() {
    this.playTone(420, 110, 0.16, 'sawtooth', 0.16);
    this.playTone(760, 220, 0.14, 'square', 0.13, 0.03);
  }

  pounce() {
    this.playTone(260, 640, 0.14, 'triangle', 0.11);
  }

  weaknessHit() {
    this.playTone(540, 1080, 0.12, 'triangle', 0.15);
    this.playTone(880, 1420, 0.16, 'sine', 0.12, 0.04);
  }

  win() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      this.playTone(n, n * 1.01, 0.22, 'triangle', 0.15, i * 0.09);
    });
  }
}

export const sound = new SoundEngine();
