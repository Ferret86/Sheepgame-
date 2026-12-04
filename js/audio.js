// Mini-Synthesizer: Partybeat und Soundeffekte, komplett per WebAudio erzeugt.
const Sound = {
  ac: null, master: null, on: true, playing: false, bpm: 120, next: 0, step: 0, muffled: false,

  init() {
    if (this.ac) { if (this.ac.state === 'suspended') this.ac.resume(); return; }
    try {
      this.ac = new (window.AudioContext || window.webkitAudioContext)();
      this.master = this.ac.createGain(); this.master.gain.value = 0.5;
      this.filter = this.ac.createBiquadFilter(); this.filter.type = 'lowpass'; this.filter.frequency.value = 18000;
      this.music = this.ac.createGain(); this.music.gain.value = 0.55;
      this.music.connect(this.filter); this.filter.connect(this.master);
      this.master.connect(this.ac.destination);
      const len = this.ac.sampleRate;
      this.noise = this.ac.createBuffer(1, len, this.ac.sampleRate);
      const d = this.noise.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    } catch (e) { this.ac = null; }
  },
  toggle() { this.on = !this.on; if (this.master) this.master.gain.value = this.on ? 0.5 : 0; return this.on; },
  startMusic(bpm) { this.bpm = bpm; this.playing = true; if (this.ac) { this.next = this.ac.currentTime + 0.1; this.step = 0; } },
  stopMusic() { this.playing = false; },
  setMuffled(m) {
    if (!this.ac || m === this.muffled) return; this.muffled = m;
    this.filter.frequency.setTargetAtTime(m ? 600 : 18000, this.ac.currentTime, 0.2);
  },

  tick() {
    if (!this.ac || !this.playing) return;
    const eighth = 60 / this.bpm / 2;
    const bass = [45, 45, 48, 45, 43, 43, 40, 43, 45, 45, 52, 45, 48, 48, 43, 40];
    while (this.next < this.ac.currentTime + 0.15) {
      const t = this.next, s = this.step % 16;
      if (s % 2 === 0) this.kick(t);
      if (s % 4 === 2) this.hat(t, 0.25);
      if (s % 2 === 1) { this.hat(t, 0.08); this.tone(t, bass[s], eighth * 0.9, 'square', 0.06, this.music); }
      if (s % 8 === 4) this.snare(t);
      this.next += eighth; this.step++;
    }
  },

  midi(n) { return 440 * Math.pow(2, (n - 69) / 12); },
  env(g, t, a, d, v) {
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
  },
  tone(t, note, dur, type, vol, dest) {
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.type = type; o.frequency.value = this.midi(note);
    this.env(g, t, 0.005, dur, vol); o.connect(g); g.connect(dest || this.master);
    o.start(t); o.stop(t + dur + 0.05);
  },
  kick(t) {
    const o = this.ac.createOscillator(), g = this.ac.createGain();
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
    this.env(g, t, 0.002, 0.18, 0.5); o.connect(g); g.connect(this.music); o.start(t); o.stop(t + 0.25);
  },
  noiseHit(t, dur, vol, freq, type, dest) {
    const s = this.ac.createBufferSource(), f = this.ac.createBiquadFilter(), g = this.ac.createGain();
    s.buffer = this.noise; f.type = type || 'highpass'; f.frequency.value = freq;
    this.env(g, t, 0.002, dur, vol); s.connect(f); f.connect(g); g.connect(dest || this.master);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  },
  hat(t, v) { this.noiseHit(t, 0.04, v * 0.4, 7000, 'highpass', this.music); },
  snare(t) { this.noiseHit(t, 0.12, 0.18, 1500, 'bandpass', this.music); },

  sfx(name) {
    if (!this.ac || !this.on) return;
    const t = this.ac.currentTime;
    switch (name) {
      case 'bite':
        this.noiseHit(t, 0.08, 0.5, 900, 'lowpass');
        this.tone(t, 40, 0.1, 'square', 0.2); break;
      case 'scream': {
        const o = this.ac.createOscillator(), g = this.ac.createGain(), lfo = this.ac.createOscillator(), lg = this.ac.createGain();
        const f = 380 + Math.random() * 160;
        o.type = 'sawtooth'; o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f * 0.8, t + 0.45);
        lfo.frequency.value = 28; lg.gain.value = 30; lfo.connect(lg); lg.connect(o.frequency);
        this.env(g, t, 0.02, 0.45, 0.12); o.connect(g); g.connect(this.master);
        o.start(t); lfo.start(t); o.stop(t + 0.5); lfo.stop(t + 0.5); break;
      }
      case 'boom':
        this.noiseHit(t, 0.9, 0.9, 500, 'lowpass');
        this.tone(t, 28, 0.5, 'sine', 0.5); break;
      case 'thud': this.noiseHit(t, 0.4, 0.6, 300, 'lowpass'); break;
      case 'bees': for (let i = 0; i < 6; i++) this.tone(t + i * 0.12, 74 + (i % 3), 0.12, 'sawtooth', 0.05); break;
      case 'pick': this.tone(t, 60, 0.06, 'square', 0.08); this.tone(t + 0.05, 64, 0.06, 'square', 0.08); break;
      case 'hide': this.noiseHit(t, 0.35, 0.25, 2500, 'bandpass'); break;
      case 'click': this.tone(t, 84, 0.03, 'square', 0.1); break;
      case 'poison': for (let i = 0; i < 4; i++) this.tone(t + i * 0.07, 70 - i * 3, 0.06, 'triangle', 0.1); break;
      case 'bark':
        for (let i = 0; i < 2; i++) {
          const o = this.ac.createOscillator(), g = this.ac.createGain(), tt = t + i * 0.18;
          o.type = 'square'; o.frequency.setValueAtTime(330, tt); o.frequency.exponentialRampToValueAtTime(160, tt + 0.1);
          this.env(g, tt, 0.005, 0.1, 0.15); o.connect(g); g.connect(this.master); o.start(tt); o.stop(tt + 0.15);
        }
        break;
      case 'escape': this.tone(t, 76, 0.1, 'triangle', 0.12); this.tone(t + 0.1, 71, 0.15, 'triangle', 0.12); break;
      case 'win': [60, 64, 67, 72].forEach((n, i) => this.tone(t + i * 0.12, n, 0.2, 'square', 0.1)); break;
      case 'lose': [67, 63, 60, 55].forEach((n, i) => this.tone(t + i * 0.18, n, 0.25, 'square', 0.1)); break;
    }
  },
};
