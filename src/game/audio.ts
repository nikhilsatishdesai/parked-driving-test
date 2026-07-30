class GameAudio {
  private context: AudioContext | null = null;
  private master: GainNode | null = null;
  private engineOscillator: OscillatorNode | null = null;
  private engineGain: GainNode | null = null;
  private muted = false;
  private lastReverseBeep = 0;

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.master && this.context) {
      this.master.gain.setTargetAtTime(muted ? 0 : 0.42, this.context.currentTime, 0.03);
    }
  }

  resume() {
    const context = this.ensureContext();
    if (context?.state === "suspended") void context.resume();
  }

  private ensureContext() {
    if (this.context) return this.context;
    try {
      const AudioContextClass = window.AudioContext;
      this.context = new AudioContextClass();
      this.master = this.context.createGain();
      this.master.gain.value = this.muted ? 0 : 0.42;
      this.master.connect(this.context.destination);

      this.engineOscillator = this.context.createOscillator();
      this.engineOscillator.type = "sawtooth";
      this.engineGain = this.context.createGain();
      this.engineGain.gain.value = 0;
      const filter = this.context.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 320;
      this.engineOscillator.connect(filter);
      filter.connect(this.engineGain);
      this.engineGain.connect(this.master);
      this.engineOscillator.start();
      return this.context;
    } catch {
      return null;
    }
  }

  setEngine(speed: number, reverse: boolean) {
    const context = this.ensureContext();
    if (!context || !this.engineGain || !this.engineOscillator) return;
    const magnitude = Math.min(1, Math.abs(speed) / 9);
    this.engineOscillator.frequency.setTargetAtTime(
      48 + magnitude * 70,
      context.currentTime,
      0.08,
    );
    this.engineGain.gain.setTargetAtTime(
      this.muted ? 0 : 0.014 + magnitude * 0.035,
      context.currentTime,
      0.08,
    );
    const now = performance.now();
    if (reverse && Math.abs(speed) > 0.25 && now - this.lastReverseBeep > 760) {
      this.lastReverseBeep = now;
      this.tone(620, 0.08, 0.05, "sine");
    }
  }

  stopEngine() {
    if (this.engineGain && this.context) {
      this.engineGain.gain.setTargetAtTime(0, this.context.currentTime, 0.06);
    }
  }

  click() {
    this.tone(360, 0.045, 0.035, "sine");
  }

  checkpoint() {
    this.tone(560, 0.1, 0.07, "sine", 720);
  }

  parking() {
    this.tone(440, 0.08, 0.045, "sine");
  }

  collision(heavy: boolean) {
    const context = this.ensureContext();
    if (!context || !this.master) return;
    const length = heavy ? 0.18 : 0.11;
    const buffer = context.createBuffer(1, context.sampleRate * length, context.sampleRate);
    const channel = buffer.getChannelData(0);
    for (let i = 0; i < channel.length; i += 1) {
      channel[i] = (Math.random() * 2 - 1) * (1 - i / channel.length);
    }
    const source = context.createBufferSource();
    const gain = context.createGain();
    const filter = context.createBiquadFilter();
    filter.type = "lowpass";
    filter.frequency.value = heavy ? 190 : 420;
    gain.gain.value = heavy ? 0.22 : 0.12;
    source.buffer = buffer;
    source.connect(filter);
    filter.connect(gain);
    gain.connect(this.master);
    source.start();
  }

  success() {
    this.tone(440, 0.13, 0.08, "sine", 554);
    window.setTimeout(() => this.tone(660, 0.2, 0.1, "sine", 880), 130);
  }

  failure() {
    this.tone(300, 0.18, 0.07, "triangle", 210);
  }

  private tone(
    startFrequency: number,
    duration: number,
    volume: number,
    type: OscillatorType,
    endFrequency = startFrequency,
  ) {
    const context = this.ensureContext();
    if (!context || !this.master) return;
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(startFrequency, context.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(
      Math.max(40, endFrequency),
      context.currentTime + duration,
    );
    gain.gain.setValueAtTime(volume, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + duration);
    oscillator.connect(gain);
    gain.connect(this.master);
    oscillator.start();
    oscillator.stop(context.currentTime + duration);
  }
}

export const gameAudio = new GameAudio();
