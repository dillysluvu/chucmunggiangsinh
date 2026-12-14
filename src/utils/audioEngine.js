const NOTES = {
  C4: 261.63,
  D4: 293.66,
  E4: 329.63,
  F4: 349.23,
  G4: 392.0,
  A4: 440.0,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880.0,
};

const MELODY = [
  ['E5', 0.42, 'C4'],
  ['E5', 0.42, 'G4'],
  ['E5', 0.84, 'C4'],
  ['E5', 0.42, 'G4'],
  ['E5', 0.42, 'C4'],
  ['E5', 0.84, 'G4'],
  ['E5', 0.42, 'C4'],
  ['G5', 0.42, 'E4'],
  ['C5', 0.62, 'G4'],
  ['D5', 0.22, null],
  ['E5', 1.4, 'C4'],
  ['F5', 0.42, 'F4'],
  ['F5', 0.42, 'A4'],
  ['F5', 0.62, 'F4'],
  ['F5', 0.22, null],
  ['F5', 0.42, 'C4'],
  ['E5', 0.42, 'G4'],
  ['E5', 0.42, 'C4'],
  ['E5', 0.21, null],
  ['E5', 0.21, null],
  ['E5', 0.42, 'G4'],
  ['D5', 0.42, 'B4'],
  ['D5', 0.42, 'G4'],
  ['E5', 0.42, 'B4'],
  ['D5', 0.84, 'G4'],
  ['G5', 0.84, 'B4'],

  ['E5', 0.42, 'C4'],
  ['E5', 0.42, 'G4'],
  ['E5', 0.84, 'C4'],
  ['E5', 0.42, 'G4'],
  ['E5', 0.42, 'C4'],
  ['E5', 0.84, 'G4'],
  ['E5', 0.42, 'C4'],
  ['G5', 0.42, 'E4'],
  ['C5', 0.62, 'G4'],
  ['D5', 0.22, null],
  ['E5', 1.4, 'C4'],
  ['F5', 0.42, 'F4'],
  ['F5', 0.42, 'A4'],
  ['F5', 0.62, 'F4'],
  ['F5', 0.22, null],
  ['F5', 0.42, 'C4'],
  ['E5', 0.42, 'G4'],
  ['E5', 0.42, 'C4'],
  ['E5', 0.21, null],
  ['E5', 0.21, null],
  ['G5', 0.42, 'G4'],
  ['G5', 0.42, 'B4'],
  ['F5', 0.42, 'D4'],
  ['D5', 0.42, 'G4'],
  ['C5', 1.6, 'C4'],
];

class ChristmasAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.audioEl = null;
    this.isPlaying = false;
    this.stepIndex = 0;
    this.timerId = null;
    this.usingExternal = false;
  }

  ensureContext() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0.26;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
  }

  playMusicBoxNote(freq, duration, volume = 0.22, type = 'sine') {
    if (!this.ctx || !this.masterGain) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 2, now);

    const overtoneGain = this.ctx.createGain();
    overtoneGain.gain.setValueAtTime(0.18, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.25, duration * 1.45));

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(this.masterGain);

    osc.start(now);
    overtone.start(now);
    osc.stop(now + Math.max(0.3, duration * 1.5));
    overtone.stop(now + Math.max(0.3, duration * 1.5));
  }

  scheduleNextNote() {
    if (!this.isPlaying || this.usingExternal) return;
    const [melodyNote, duration, bassNote] = MELODY[this.stepIndex % MELODY.length];
    if (melodyNote && NOTES[melodyNote]) {
      this.playMusicBoxNote(NOTES[melodyNote], duration, 0.22, 'sine');
    }
    if (bassNote && NOTES[bassNote]) {
      this.playMusicBoxNote(NOTES[bassNote], duration * 1.5, 0.09, 'triangle');
    }
    this.stepIndex = (this.stepIndex + 1) % MELODY.length;
    this.timerId = window.setTimeout(() => this.scheduleNextNote(), duration * 1000);
  }

  async start(musicUrl) {
    this.ensureContext();
    if (this.isPlaying) return true;

    if (musicUrl) {
      try {
        if (!this.audioEl) {
          this.audioEl = new Audio(musicUrl);
          this.audioEl.loop = true;
          this.audioEl.volume = 0.5;
        }
        await this.audioEl.play();
        this.usingExternal = true;
        this.isPlaying = true;
        return true;
      } catch {
        this.usingExternal = false;
      }
    }

    this.usingExternal = false;
    this.isPlaying = true;
    this.scheduleNextNote();
    return true;
  }

  stop() {
    this.isPlaying = false;
    if (this.timerId) {
      clearTimeout(this.timerId);
      this.timerId = null;
    }
    if (this.audioEl) {
      this.audioEl.pause();
    }
  }

  toggle(musicUrl) {
    if (this.isPlaying) {
      this.stop();
      return Promise.resolve(false);
    }
    return this.start(musicUrl).then(() => true);
  }

  playSparkleChime(pitchShift = 1) {
    try {
      this.ensureContext();
      const base = [523.25, 659.25, 783.99, 1046.5];
      base.forEach((freq, i) => {
        window.setTimeout(() => {
          this.playMusicBoxNote(freq * pitchShift, 0.24, 0.14, 'sine');
        }, i * 55);
      });
    } catch {
      // Audio context unavailable
    }
  }
}

export const audioEngine = new ChristmasAudioEngine();
