/**
 * Âm thanh tổng hợp bằng Web Audio (không dùng file âm thanh).
 * Chỉ tạo AudioContext sau tương tác đầu tiên của người chơi (UI-13).
 */

export type Sfx =
  | 'click' | 'build' | 'upgrade' | 'sell' | 'deny' | 'arrow' | 'launch' | 'boom' | 'forge' | 'hit'
  | 'kill' | 'shrine' | 'wave' | 'clear' | 'mo' | 'trau' | 'boss' | 'wallBreak' | 'trap' | 'win' | 'lose' | 'coin'
  | 'harvest' | 'repair' | 'militiaHit' | 'rain' | 'mud' | 'jade'
  | 'kimQuy' | 'kyLan' | 'phuongHoang' | 'rongThan' | 'sonHa';

// Ngũ cung (hò xự xang xê cống) quanh Rê
const SCALE = [293.66, 329.63, 392.0, 440.0, 493.88, 587.33, 659.25, 783.99, 880.0];

export class Audio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private sfxBus: GainNode | null = null;
  private musicBus: GainNode | null = null;
  private noiseBuf: AudioBuffer | null = null;
  private last = new Map<Sfx, number>();
  private nextNote = 0;
  private step = 0;
  muted = false;
  mood: 'menu' | 'day' | 'night' = 'menu';

  /** Gọi trong sự kiện tương tác của người dùng. */
  unlock(): void {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    const ctx = new AC();
    this.ctx = ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    this.master.connect(ctx.destination);
    this.sfxBus = ctx.createGain();
    this.sfxBus.gain.value = 0.55;
    this.sfxBus.connect(this.master);
    this.musicBus = ctx.createGain();
    this.musicBus.gain.value = 0.16;
    this.musicBus.connect(this.master);
    const len = ctx.sampleRate;
    this.noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.nextNote = ctx.currentTime + 0.2;
    window.setInterval(() => this.scheduleMusic(), 120);
  }

  setMuted(m: boolean): void {
    this.muted = m;
    if (this.master && this.ctx) {
      const g = this.master.gain;
      g.cancelScheduledValues(this.ctx.currentTime);
      g.setValueAtTime(m ? 0 : 0.8, this.ctx.currentTime);
    }
  }

  setMood(m: 'menu' | 'day' | 'night'): void {
    this.mood = m;
  }

  /** Dừng/tiếp tục mọi âm (dùng khi tạm dừng hoặc ẩn tab). */
  suspend(s: boolean): void {
    if (!this.ctx) return;
    if (s) void this.ctx.suspend();
    else void this.ctx.resume();
  }

  private ok(name: Sfx, gap: number): boolean {
    if (!this.ctx || this.muted) return false;
    const now = this.ctx.currentTime;
    const l = this.last.get(name) ?? -1;
    if (now - l < gap) return false;
    this.last.set(name, now);
    return true;
  }

  private tone(freq: number, dur: number, type: OscillatorType, vol: number, opts: { slideTo?: number; delay?: number; attack?: number; bus?: GainNode | null } = {}): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) o.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
    const a = opts.attack ?? 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(opts.bus ?? this.sfxBus!);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
  }

  private noise(dur: number, vol: number, filter: BiquadFilterType, freq: number, opts: { q?: number; slideTo?: number; delay?: number } = {}): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + (opts.delay ?? 0);
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = filter;
    f.frequency.setValueAtTime(freq, t0);
    if (opts.slideTo) f.frequency.exponentialRampToValueAtTime(opts.slideTo, t0 + dur);
    f.Q.value = opts.q ?? 1;
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.sfxBus!);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + dur + 0.05);
  }

  play(name: Sfx): void {
    switch (name) {
      case 'click':
        if (this.ok(name, 0.03)) this.tone(880, 0.06, 'triangle', 0.25);
        break;
      case 'deny':
        if (this.ok(name, 0.1)) {
          this.tone(220, 0.12, 'square', 0.12);
          this.tone(180, 0.16, 'square', 0.1, { delay: 0.08 });
        }
        break;
      case 'build':
        if (this.ok(name, 0.05)) {
          this.noise(0.12, 0.5, 'lowpass', 900);
          this.tone(170, 0.18, 'sine', 0.5, { slideTo: 110 });
          this.tone(520, 0.08, 'triangle', 0.18, { delay: 0.05 });
        }
        break;
      case 'upgrade':
        if (this.ok(name, 0.05)) [0, 2, 4].forEach((k, i) => this.tone(SCALE[k + 2], 0.25, 'triangle', 0.25, { delay: i * 0.08 }));
        break;
      case 'sell':
      case 'coin':
        if (this.ok(name, 0.05)) {
          this.tone(1320, 0.08, 'square', 0.08);
          this.tone(1760, 0.12, 'square', 0.07, { delay: 0.06 });
        }
        break;
      case 'arrow':
        if (this.ok(name, 0.06)) this.noise(0.14, 0.25, 'bandpass', 2500, { slideTo: 900, q: 2 });
        break;
      case 'launch':
        if (this.ok(name, 0.08)) {
          this.tone(130, 0.2, 'sine', 0.4, { slideTo: 70 });
          this.noise(0.15, 0.2, 'lowpass', 600);
        }
        break;
      case 'boom':
        if (this.ok(name, 0.06)) {
          this.noise(0.45, 0.7, 'lowpass', 700, { slideTo: 120 });
          this.tone(80, 0.35, 'sine', 0.5, { slideTo: 40 });
        }
        break;
      case 'forge':
        if (this.ok(name, 0.15)) this.noise(0.3, 0.22, 'bandpass', 700, { q: 0.7, slideTo: 1600 });
        break;
      case 'hit':
        if (this.ok(name, 0.05)) this.noise(0.05, 0.2, 'highpass', 2000);
        break;
      case 'kill':
        if (this.ok(name, 0.05)) this.tone(700, 0.12, 'triangle', 0.15, { slideTo: 300 });
        break;
      case 'trap':
        if (this.ok(name, 0.06)) {
          this.noise(0.1, 0.35, 'bandpass', 1200, { q: 3 });
          this.tone(300, 0.1, 'square', 0.08, { slideTo: 120 });
        }
        break;
      case 'shrine':
        if (this.ok(name, 0.12)) {
          this.tone(98, 0.9, 'sine', 0.6);
          this.tone(147, 0.7, 'sine', 0.3);
          this.tone(233, 0.5, 'triangle', 0.12);
        }
        break;
      case 'wave':
        if (this.ok(name, 0.3)) {
          for (let i = 0; i < 3; i++) {
            this.tone(90, 0.35, 'sine', 0.6, { delay: i * 0.22, slideTo: 60 });
            this.noise(0.12, 0.3, 'lowpass', 400, { delay: i * 0.22 });
          }
        }
        break;
      case 'clear':
        if (this.ok(name, 0.3)) [4, 5, 7].forEach((k, i) => this.tone(SCALE[k], 0.35, 'triangle', 0.2, { delay: i * 0.1 }));
        break;
      case 'mo':
        if (this.ok(name, 0.3)) {
          for (let i = 0; i < 3; i++) {
            this.tone(1050, 0.09, 'sine', 0.55, { delay: i * 0.16 });
            this.tone(2100, 0.04, 'triangle', 0.15, { delay: i * 0.16 });
            this.noise(0.04, 0.3, 'bandpass', 1800, { q: 4, delay: i * 0.16 });
          }
        }
        break;
      case 'trau':
        // V1-SKL-07: tiếng tù và gọi đàn + tiếng chân trâu chạy rầm rập (Web Audio thuần)
        if (this.ok(name, 0.4)) {
          this.tone(196, 0.48, 'sawtooth', 0.22, { slideTo: 247, attack: 0.07 });
          this.tone(392, 0.44, 'triangle', 0.16, { slideTo: 494, attack: 0.08 });
          for (let i = 0; i < 6; i++) {
            const d = 0.08 + i * 0.095;
            this.tone(82 - (i % 2) * 10, 0.12, 'sine', 0.42, { delay: d, slideTo: 48 });
            this.noise(0.09, 0.32, 'lowpass', 420, { delay: d });
          }
        }
        break;
      case 'boss':
        if (this.ok(name, 1)) {
          this.tone(55, 1.6, 'sawtooth', 0.25, { slideTo: 45, attack: 0.2 });
          this.tone(82, 1.4, 'sine', 0.4, { attack: 0.1 });
          this.noise(1.2, 0.25, 'lowpass', 300);
        }
        break;
      case 'wallBreak':
        if (this.ok(name, 0.1)) {
          for (let i = 0; i < 4; i++) this.noise(0.08, 0.35, 'bandpass', 1500 - i * 200, { q: 3, delay: i * 0.05 });
        }
        break;
      case 'win':
        if (this.ok(name, 1)) [0, 1, 2, 3, 5, 4, 5, 7].forEach((k, i) => this.tone(SCALE[k], 0.5, 'triangle', 0.25, { delay: i * 0.13 }));
        break;
      case 'lose':
        if (this.ok(name, 1)) [5, 4, 2, 1, 0].forEach((k, i) => this.tone(SCALE[k] / 2, 0.6, 'triangle', 0.25, { delay: i * 0.2 }));
        break;
      case 'harvest':
        if (this.ok(name, 0.25)) [3, 5, 7].forEach((k, i) => this.tone(SCALE[k], 0.16, 'triangle', 0.22, { delay: i * 0.06 }));
        break;
      case 'repair':
        if (this.ok(name, 0.3)) [2, 4, 5, 7].forEach((k, i) => this.tone(SCALE[k], 0.22, 'sine', 0.24, { delay: i * 0.07 }));
        break;
      case 'militiaHit':
        if (this.ok(name, 0.09)) {
          this.noise(0.05, 0.16, 'bandpass', 1700, { q: 3 });
          this.tone(240, 0.05, 'triangle', 0.12, { slideTo: 140 });
        }
        break;
      case 'rain':
        if (this.ok(name, 0.5)) {
          this.noise(1.1, 0.34, 'bandpass', 1900, { q: 0.8, slideTo: 1200 });
          this.noise(0.85, 0.22, 'highpass', 2800, { delay: 0.15 });
          [6, 4, 2].forEach((k, i) => this.tone(SCALE[k], 0.22, 'sine', 0.16, { delay: i * 0.09 }));
        }
        break;
      case 'mud':
        if (this.ok(name, 0.25)) {
          this.noise(0.24, 0.35, 'lowpass', 520, { slideTo: 180 });
          this.tone(135, 0.22, 'sine', 0.35, { slideTo: 65 });
        }
        break;
      case 'jade':
        this.playJadeChime(8);
        break;
      case 'kimQuy':
        // Temple bell with a warm shimmer: the shell shield rising around the palace
        if (this.ok(name, 0.5)) {
          this.tone(SCALE[0] / 2, 1.6, 'sine', 0.4, { attack: 0.01 });
          this.tone(SCALE[0], 1.3, 'triangle', 0.2, { delay: 0.02 });
          this.tone(SCALE[4], 1.1, 'sine', 0.16, { delay: 0.12 });
          [2, 4, 5, 7].forEach((k, i) => this.tone(SCALE[k], 0.5, 'sine', 0.14, { delay: 0.3 + i * 0.09 }));
          this.noise(0.9, 0.12, 'bandpass', 900, { q: 2, slideTo: 2400, delay: 0.1 });
        }
        break;
      case 'kyLan':
        // Bright rising pentatonic run with bell overtones: auspicious blessing
        if (this.ok(name, 0.5)) {
          [0, 2, 3, 5, 6, 8].forEach((k, i) => {
            this.tone(SCALE[k], 0.38, 'triangle', 0.22, { delay: i * 0.07 });
            this.tone(SCALE[k] * 2, 0.3, 'sine', 0.09, { delay: i * 0.07 });
          });
          this.tone(SCALE[8] * 1.5, 0.9, 'sine', 0.14, { delay: 0.45 });
          this.noise(0.5, 0.08, 'highpass', 5200, { delay: 0.35 });
        }
        break;
      case 'phuongHoang':
        // Rising screech, a fire whoosh and crackling embers
        if (this.ok(name, 0.5)) {
          this.tone(700, 0.55, 'sawtooth', 0.14, { slideTo: 2100, attack: 0.05 });
          this.tone(1400, 0.45, 'triangle', 0.1, { slideTo: 3000, delay: 0.1 });
          this.noise(1.3, 0.3, 'bandpass', 600, { q: 0.7, slideTo: 3200, delay: 0.05 });
          for (let i = 0; i < 9; i++) {
            this.noise(0.05, 0.22, 'highpass', 3000 + (i % 3) * 700, { delay: 0.3 + i * 0.09 });
          }
          this.tone(180, 0.9, 'sine', 0.22, { slideTo: 90, delay: 0.2 });
        }
        break;
      case 'rongThan':
        // Thunderclap: sky crack, deep roar and a rolling rumble
        if (this.ok(name, 0.6)) {
          this.noise(0.12, 0.7, 'highpass', 2500);
          this.tone(1800, 0.1, 'square', 0.18, { slideTo: 200 });
          this.tone(48, 1.8, 'sawtooth', 0.34, { slideTo: 30, attack: 0.02, delay: 0.05 });
          this.tone(96, 1.4, 'sine', 0.5, { slideTo: 40, delay: 0.05 });
          this.noise(1.6, 0.5, 'lowpass', 420, { slideTo: 90, delay: 0.08 });
          this.tone(130, 1.2, 'sawtooth', 0.2, { slideTo: 70, attack: 0.15, delay: 0.1 });
          for (let i = 0; i < 4; i++) {
            this.noise(0.09, 0.45, 'highpass', 2200 - i * 300, { delay: 0.18 + i * 0.13 });
          }
        }
        break;
      case 'sonHa':
        // Seal stamp: heavy drum strike under a gong
        if (this.ok(name, 0.5)) {
          this.tone(70, 0.7, 'sine', 0.6, { slideTo: 38 });
          this.noise(0.18, 0.45, 'lowpass', 600);
          this.tone(SCALE[1] / 2, 1.8, 'triangle', 0.26, { delay: 0.08 });
          this.tone(SCALE[1] * 0.75, 1.5, 'sine', 0.18, { delay: 0.1 });
          this.tone(SCALE[4], 1.1, 'sine', 0.12, { delay: 0.3 });
        }
        break;
    }
  }

  /** Tiếng khánh ngọc ngũ cung khi ghép mảnh Ấn Ngọc Vực; cao độ tăng dần theo mốc 1..16. */
  playJadeChime(count: number): void {
    if (!this.ok('jade', 0.15)) return;
    const n = Math.max(1, Math.min(16, Math.round(count)));
    const idx1 = Math.min(SCALE.length - 2, Math.floor(((n - 1) / 15) * (SCALE.length - 3)));
    const f1 = SCALE[idx1];
    const f2 = SCALE[Math.min(SCALE.length - 1, idx1 + 2)];
    this.tone(f1, 0.55, 'triangle', 0.24, { attack: 0.004 });
    this.tone(f1 * 2, 0.42, 'sine', 0.11, { attack: 0.004 });
    this.tone(f2, 0.72, 'sine', 0.26, { delay: 0.11, attack: 0.005 });
    this.tone(f2 * 2, 0.5, 'triangle', 0.09, { delay: 0.11 });
    if (n >= 16) {
      // Mảnh cuối: thêm chuông đình ngân vang
      this.tone(SCALE[0] / 2, 1.35, 'sine', 0.32, { delay: 0.22 });
      this.tone(SCALE[4], 1.1, 'triangle', 0.22, { delay: 0.24 });
    }
  }

  /** Nhạc nền: đàn ngũ cung nhẹ ban ngày, trống trầm + nốt thưa ban đêm. */
  private scheduleMusic(): void {
    const ctx = this.ctx;
    if (!ctx || !this.musicBus) return;
    if (ctx.currentTime > this.nextNote + 1) this.nextNote = ctx.currentTime + 0.05;
    while (this.nextNote < ctx.currentTime + 0.4) {
      const t = this.nextNote - ctx.currentTime;
      const beat = this.mood === 'night' ? 0.42 : 0.36;
      if (this.mood === 'night') {
        if (this.step % 4 === 0) this.tone(73, 0.5, 'sine', 0.55, { delay: t, bus: this.musicBus, slideTo: 55 });
        if (this.step % 4 === 2 && Math.random() < 0.5) this.tone(73, 0.3, 'sine', 0.3, { delay: t, bus: this.musicBus, slideTo: 55 });
        if (Math.random() < 0.3) this.pluck(SCALE[Math.floor(Math.random() * 5)] / 2, t, 0.35);
      } else {
        const p = this.mood === 'menu' ? 0.45 : 0.4;
        if (Math.random() < p) {
          const k = Math.floor(Math.abs(Math.sin(this.step * 1.7)) * SCALE.length);
          this.pluck(SCALE[k], t, 0.4);
        }
        if (this.step % 8 === 0) this.pluck(SCALE[0] / 2, t, 0.3);
      }
      this.step++;
      this.nextNote += beat;
    }
  }

  /** Tiếng gảy kiểu đàn tranh: sóng tam giác + bội âm, tắt nhanh, có rung nhẹ. */
  private pluck(freq: number, delay: number, vol: number): void {
    const ctx = this.ctx!;
    const t0 = ctx.currentTime + delay;
    const o = ctx.createOscillator();
    const o2 = ctx.createOscillator();
    const lfo = ctx.createOscillator();
    const lg = ctx.createGain();
    const g = ctx.createGain();
    o.type = 'triangle';
    o2.type = 'sine';
    o.frequency.value = freq;
    o2.frequency.value = freq * 2;
    lfo.frequency.value = 5.5;
    lg.gain.value = freq * 0.006;
    lfo.connect(lg);
    lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + 1.4);
    o.connect(g);
    o2.connect(g);
    g.connect(this.musicBus!);
    for (const x of [o, o2, lfo]) {
      x.start(t0);
      x.stop(t0 + 1.5);
    }
  }
}

export const audio = new Audio();
