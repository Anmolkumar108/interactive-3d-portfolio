/**
 * Browser-native Web Audio API Coding & Motivational Music Engine for FUTUREVERSE.
 * Zero external audio URLs or CORS dependencies — works reliably offline and on GitHub Pages.
 */

export const STUDIO_TRACKS = [
  {
    id: 'cyber-focus',
    title: 'Cyber Focus',
    subtitle: 'Lo-Fi Coding Flow',
    bpm: 84,
  },
  {
    id: 'late-night-grind',
    title: 'Midnight Grind',
    subtitle: 'Motivational Synth',
    bpm: 104,
  },
  {
    id: 'deep-work',
    title: 'Deep Work',
    subtitle: 'Spatial Ambient',
    bpm: 72,
  },
];

// MIDI helper -> Frequency in Hz
function midiToFreq(midi) {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

class StudioAudioEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.musicBus = null;
    this.delayNode = null;
    this.timerId = null;
    this.isPlaying = false;
    this.trackIndex = 0;
    this.step = 0;
    this.volume = 0.42;
    this.noiseBuffer = null;
  }

  ensureContext() {
    if (this.ctx) return this.ctx;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;

    this.ctx = new AudioCtx();
    this.masterGain = this.ctx.createGain();
    this.masterGain.gain.value = 0.0001;

    // Gentle stereo-feel echo & warm studio tone filter
    const warmFilter = this.ctx.createBiquadFilter();
    warmFilter.type = 'lowpass';
    warmFilter.frequency.value = 5200;
    warmFilter.Q.value = 0.5;

    this.musicBus = this.ctx.createGain();
    this.musicBus.gain.value = 1;

    this.delayNode = this.ctx.createDelay(1.0);
    this.delayNode.delayTime.value = 0.34;
    const delayFeedback = this.ctx.createGain();
    delayFeedback.gain.value = 0.28;
    const delayFilter = this.ctx.createBiquadFilter();
    delayFilter.type = 'lowpass';
    delayFilter.frequency.value = 2200;

    this.musicBus.connect(warmFilter);
    this.musicBus.connect(this.delayNode);
    this.delayNode.connect(delayFilter);
    delayFilter.connect(delayFeedback);
    delayFeedback.connect(this.delayNode);
    delayFilter.connect(warmFilter);

    warmFilter.connect(this.masterGain);
    this.masterGain.connect(this.ctx.destination);

    // Pre-build short noise buffer for soft hi-hats & snares
    const len = Math.floor(this.ctx.sampleRate * 0.2);
    this.noiseBuffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = this.noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    return this.ctx;
  }

  playTone({ freq, duration, type = 'triangle', gain = 0.08, attack = 0.02, cutoff = 2400, delaySend = 0.35 }) {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;

    const osc = this.ctx.createOscillator();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(cutoff, now);

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(gain, now + attack);
    env.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);

    // Optional echo level control via direct gain into delay is already mixed on bus;
    // keep crisp dry/wet balance via envelope tail
    void delaySend;

    osc.start(now);
    osc.stop(now + duration + 0.04);
  }

  playKick(punch = 0.26) {
    if (!this.ctx || !this.musicBus) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const env = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(128, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);

    env.gain.setValueAtTime(0.0001, now);
    env.gain.linearRampToValueAtTime(punch, now + 0.008);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);

    osc.connect(env);
    env.connect(this.musicBus);
    osc.start(now);
    osc.stop(now + 0.28);
  }

  playSnare(level = 0.065) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.9;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(level, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.13);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);
    src.start(now);
    src.stop(now + 0.15);
  }

  playHat(level = 0.03) {
    if (!this.ctx || !this.musicBus || !this.noiseBuffer) return;
    const now = this.ctx.currentTime;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6800;

    const env = this.ctx.createGain();
    env.gain.setValueAtTime(level, now);
    env.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);

    src.connect(filter);
    filter.connect(env);
    env.connect(this.musicBus);
    src.start(now);
    src.stop(now + 0.055);
  }

  scheduleStep() {
    if (!this.isPlaying || !this.ctx) return;
    const track = STUDIO_TRACKS[this.trackIndex];
    const step16 = this.step % 64;
    const bar = Math.floor(step16 / 16);
    const beatStep = step16 % 16;

    if (track.id === 'cyber-focus') {
      // Chill Cm9 -> Abmaj7 -> Fm9 -> G7sus4 coding flow
      const chords = [
        [48, 55, 60, 62, 63, 67], // Cm9
        [44, 51, 56, 60, 63, 67], // Abmaj7
        [41, 48, 53, 55, 56, 60], // Fm9
        [43, 50, 55, 58, 60, 65], // G7sus4
      ];
      const leadNotes = [72, 74, 75, 79, 75, 74, 72, 70];

      if (beatStep === 0) {
        const chord = chords[bar];
        this.playTone({ freq: midiToFreq(chord[0] - 12), duration: 1.9, type: 'sine', gain: 0.16, attack: 0.04, cutoff: 320 });
        chord.slice(1).forEach((note, idx) => {
          this.playTone({
            freq: midiToFreq(note),
            duration: 1.95,
            type: 'triangle',
            gain: 0.045,
            attack: 0.08 + idx * 0.025,
            cutoff: 1650,
          });
        });
      }

      if (beatStep % 4 === 2) {
        const note = leadNotes[(bar * 2 + Math.floor(beatStep / 4)) % leadNotes.length];
        this.playTone({ freq: midiToFreq(note), duration: 0.55, type: 'sine', gain: 0.042, attack: 0.02, cutoff: 2600 });
      }

      if (beatStep === 0 || beatStep === 10) this.playKick(0.24);
      if (beatStep === 4 || beatStep === 12) this.playSnare(0.055);
      if (beatStep % 2 === 0) this.playHat(beatStep % 4 === 0 ? 0.022 : 0.015);
    } else if (track.id === 'late-night-grind') {
      // Uplifting Am -> F -> C -> G motivational coding synth
      const roots = [45, 41, 48, 43];
      const arps = [
        [57, 60, 64, 67, 69, 64, 60, 67],
        [53, 57, 60, 64, 65, 60, 57, 64],
        [60, 64, 67, 71, 72, 67, 64, 71],
        [55, 59, 62, 67, 71, 67, 62, 59],
      ];

      if (beatStep === 0) {
        [0, 7, 12, 16].forEach((offset) => {
          this.playTone({
            freq: midiToFreq(roots[bar] + offset + 12),
            duration: 1.5,
            type: 'sawtooth',
            gain: 0.024,
            attack: 0.12,
            cutoff: 1100,
          });
        });
      }

      // Driving off-beat / steady synth bass
      if (beatStep % 2 === 0) {
        this.playTone({
          freq: midiToFreq(roots[bar] - 12),
          duration: 0.24,
          type: 'sawtooth',
          gain: 0.075,
          attack: 0.01,
          cutoff: beatStep % 4 === 0 ? 520 : 780,
        });
      }

      // Crisp motivating arpeggio melody
      const arpNote = arps[bar][beatStep % 8];
      if (beatStep % 2 === 1) {
        this.playTone({
          freq: midiToFreq(arpNote),
          duration: 0.34,
          type: 'triangle',
          gain: 0.048,
          attack: 0.01,
          cutoff: 2900,
        });
      }

      if (beatStep % 4 === 0) this.playKick(0.28);
      if (beatStep === 4 || beatStep === 12) this.playSnare(0.07);
      if (beatStep % 2 === 1) this.playHat(0.026);
    } else {
      // Deep Work Ambient (Dm9 -> Bbmaj7 -> Gm9 -> Asus4)
      const pads = [
        [50, 57, 62, 64, 65],
        [46, 53, 58, 62, 65],
        [43, 50, 55, 58, 62],
        [45, 52, 57, 62, 64],
      ];
      if (beatStep === 0) {
        pads[bar].forEach((n, idx) => {
          this.playTone({
            freq: midiToFreq(n),
            duration: 2.8,
            type: idx === 0 ? 'sine' : 'triangle',
            gain: idx === 0 ? 0.11 : 0.036,
            attack: 0.25,
            cutoff: 1350,
          });
        });
      }
      if (beatStep === 6 || beatStep === 14) {
        this.playTone({
          freq: midiToFreq(pads[bar][(bar + beatStep) % pads[bar].length] + 12),
          duration: 1.1,
          type: 'sine',
          gain: 0.032,
          attack: 0.05,
          cutoff: 3200,
        });
      }
      if (beatStep === 0 || beatStep === 8) this.playKick(0.14);
    }

    this.step += 1;
  }

  startScheduler() {
    this.stopScheduler();
    const track = STUDIO_TRACKS[this.trackIndex];
    const stepMs = Math.round((60 / track.bpm / 4) * 1000);
    this.scheduleStep();
    this.timerId = window.setInterval(() => this.scheduleStep(), stepMs);
  }

  stopScheduler() {
    if (this.timerId !== null) {
      clearInterval(this.timerId);
      this.timerId = null;
    }
  }

  async play() {
    const ctx = this.ensureContext();
    if (!ctx) return false;
    if (ctx.state === 'suspended') {
      try {
        await ctx.resume();
      } catch {
        return false;
      }
    }
    this.isPlaying = true;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
    this.masterGain.gain.linearRampToValueAtTime(this.volume, now + 0.65);
    this.startScheduler();
    return true;
  }

  pause() {
    this.isPlaying = false;
    this.stopScheduler();
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setValueAtTime(Math.max(this.masterGain.gain.value, 0.0001), now);
      this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.25);
    }
  }

  async nextTrack() {
    this.trackIndex = (this.trackIndex + 1) % STUDIO_TRACKS.length;
    this.step = 0;
    if (this.isPlaying) {
      this.startScheduler();
    } else {
      await this.play();
    }
    return STUDIO_TRACKS[this.trackIndex];
  }

  getCurrentTrack() {
    return STUDIO_TRACKS[this.trackIndex];
  }
}

export const studioAudio = new StudioAudioEngine();
