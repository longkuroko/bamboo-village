import { EffectsProfile, NORMAL_EFFECTS } from './effects';

/** Hiệu ứng thị giác (hạt, vòng sóng, chữ nổi). Chạy theo thời gian mô phỏng nên dừng khi tạm dừng. */

export type ParticleKind = 'dust' | 'spark' | 'ember' | 'leaf' | 'smoke' | 'debris' | 'ink' | 'wispspark' | 'note';

export interface Particle {
  kind: ParticleKind;
  x: number;
  y: number;
  /** độ cao giả 3D (ô) */
  z: number;
  vx: number;
  vy: number;
  vz: number;
  g: number;
  life: number;
  max: number;
  size: number;
  color: string;
  rot: number;
  vr: number;
}

export interface Ring {
  x: number;
  y: number;
  r0: number;
  r1: number;
  life: number;
  max: number;
  color: string;
  width: number;
  fill?: string;
}

export interface FloatText {
  x: number;
  y: number;
  text: string;
  color: string;
  size: number;
  life: number;
  max: number;
  vy: number;
}

export interface Decal {
  kind: 'pit' | 'collapse' | 'scorch' | 'spikebreak';
  x: number;
  y: number;
  life: number;
  max: number;
  seed: number;
}

export interface Flame {
  x: number;
  y: number;
  angle: number;
  reach: number;
  life: number;
  max: number;
  level: number;
}

/** Đàn trâu chạy qua vùng Gọi trâu (V1-SKL-07, ≤ 1 s). */
export interface Stampede {
  x: number;
  y: number;
  radius: number;
  angle: number;
  life: number;
  max: number;
}

const MAX_TEXTS = 70;

const rnd = (a: number, b: number): number => a + Math.random() * (b - a);

export class Fx {
  particles: Particle[] = [];
  rings: Ring[] = [];
  texts: FloatText[] = [];
  decals: Decal[] = [];
  flames: Flame[] = [];
  stampedes: Stampede[] = [];
  /** mức hiệu ứng hiện hành (đặt từ bên ngoài mỗi khung; mặc định bình thường) */
  profile: EffectsProfile = NORMAL_EFFECTS;

  /** Số hạt thực phát theo hệ số của profile (bình thường = đúng n, không đổi chuỗi ngẫu nhiên). */
  private count(n: number): number {
    const k = this.profile.particleScale;
    return k === 1 ? n : Math.ceil(n * k);
  }

  clear(): void {
    this.particles.length = 0;
    this.rings.length = 0;
    this.texts.length = 0;
    this.decals.length = 0;
    this.flames.length = 0;
    this.stampedes.length = 0;
  }

  update(dt: number): void {
    const ps = this.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life += dt;
      if (p.life >= p.max) {
        ps[i] = ps[ps.length - 1];
        ps.pop();
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vz -= p.g * dt;
      p.z += p.vz * dt;
      if (p.z < 0) {
        p.z = 0;
        p.vz *= -0.3;
        p.vx *= 0.6;
        p.vy *= 0.6;
      }
      if (p.kind === 'smoke' || p.kind === 'dust') {
        p.vx *= 1 - 1.5 * dt;
        p.vy *= 1 - 1.5 * dt;
      }
      p.rot += p.vr * dt;
    }
    tick(this.rings, dt);
    tick(this.decals, dt);
    tick(this.flames, dt);
    tick(this.stampedes, dt);
    const ts = this.texts;
    for (let i = ts.length - 1; i >= 0; i--) {
      const t = ts[i];
      t.life += dt;
      t.y += t.vy * dt;
      t.vy *= 1 - 2.2 * dt;
      if (t.life >= t.max) ts.splice(i, 1);
    }
  }

  private add(p: Partial<Particle> & { kind: ParticleKind; x: number; y: number }): void {
    if (this.particles.length >= this.profile.maxParticles) return;
    this.particles.push({
      z: 0, vx: 0, vy: 0, vz: 0, g: 0, life: 0, max: 0.6, size: 4, color: '#fff', rot: 0, vr: 0,
      ...p,
    });
  }

  dust(x: number, y: number, n: number, color = '#C9A877', spread = 0.5): void {
    const total = this.count(n);
    for (let i = 0; i < total; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rnd(0.4, 1.6) * spread * 2;
      this.add({
        kind: 'dust', x: x + Math.cos(a) * 0.1, y: y + Math.sin(a) * 0.1, z: rnd(0, 0.1),
        vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: rnd(0.2, 0.8), g: 0.6,
        max: rnd(0.5, 0.9), size: rnd(5, 11), color,
      });
    }
  }

  explosion(x: number, y: number, radius: number): void {
    this.dust(x, y, 14, '#C2A070', radius * 0.9);
    for (let i = 0; i < 9; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rnd(1.5, 3.2) * radius;
      this.add({
        kind: 'debris', x, y, z: 0.05, vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7,
        vz: rnd(1.5, 3), g: 9, max: rnd(0.5, 0.8), size: rnd(3, 6), color: i % 2 ? '#8F8A7E' : '#6B5A44',
        rot: Math.random() * 6, vr: rnd(-10, 10),
      });
    }
    this.rings.push({ x, y, r0: 0.2, r1: radius, life: 0, max: 0.35, color: '#2A1F17', width: 3, fill: 'rgba(255,214,140,0.35)' });
    this.decals.push({ kind: 'scorch', x, y, life: 0, max: 3, seed: Math.random() });
  }

  sparks(x: number, y: number, n: number, color = '#FFD36B'): void {
    const total = this.count(n);
    for (let i = 0; i < total; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rnd(1, 2.6);
      this.add({
        kind: 'spark', x, y, z: rnd(0.1, 0.4), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7,
        vz: rnd(0.5, 1.5), g: 4, max: rnd(0.2, 0.4), size: rnd(2, 3.5), color,
      });
    }
  }

  embers(x: number, y: number, n: number): void {
    const total = this.count(n);
    for (let i = 0; i < total; i++) {
      this.add({
        kind: 'ember', x: x + rnd(-0.2, 0.2), y: y + rnd(-0.15, 0.15), z: rnd(0.1, 0.4),
        vx: rnd(-0.3, 0.3), vy: rnd(-0.2, 0.1), vz: rnd(0.6, 1.4), g: -0.2,
        max: rnd(0.4, 0.8), size: rnd(2, 4), color: Math.random() < 0.5 ? '#FFD36B' : '#F08A24',
      });
    }
  }

  smoke(x: number, y: number, z: number): void {
    this.add({
      kind: 'smoke', x: x + rnd(-0.05, 0.05), y, z, vx: rnd(-0.1, 0.15), vy: rnd(-0.05, 0.02), vz: rnd(0.35, 0.6),
      g: 0, max: rnd(1.0, 1.6), size: rnd(5, 8), color: 'rgba(90,80,72,0.5)',
    });
  }

  leaves(x: number, y: number, n: number): void {
    const total = this.count(n);
    for (let i = 0; i < total; i++) {
      const a = Math.random() * Math.PI * 2;
      this.add({
        kind: 'leaf', x, y, z: rnd(0.3, 0.8), vx: Math.cos(a) * rnd(0.4, 1.4), vy: Math.sin(a) * rnd(0.3, 1),
        vz: rnd(0.3, 1.2), g: 1.6, max: rnd(0.7, 1.2), size: rnd(4, 7), color: Math.random() < 0.5 ? '#8DA24A' : '#6E8B3D',
        rot: Math.random() * 6, vr: rnd(-6, 6),
      });
    }
  }

  ink(x: number, y: number, n: number, color = '#2A1F17'): void {
    const total = this.count(n);
    for (let i = 0; i < total; i++) {
      const a = Math.random() * Math.PI * 2;
      const s = rnd(0.6, 1.8);
      this.add({
        kind: 'ink', x, y, z: rnd(0.05, 0.3), vx: Math.cos(a) * s, vy: Math.sin(a) * s * 0.7, vz: rnd(0.5, 1.5), g: 5,
        max: rnd(0.3, 0.5), size: rnd(3, 6), color,
      });
    }
  }

  wispSpark(x: number, y: number): void {
    this.add({
      kind: 'wispspark', x: x + rnd(-0.12, 0.12), y: y + rnd(-0.05, 0.1), z: rnd(0.3, 0.5), vx: rnd(-0.1, 0.1),
      vy: rnd(-0.05, 0.05), vz: rnd(0.2, 0.5), g: 0, max: rnd(0.4, 0.7), size: rnd(2, 3.5), color: '#9FF6EA',
    });
  }

  note(x: number, y: number): void {
    this.add({
      kind: 'note', x: x + rnd(-0.25, 0.25), y, z: 0.9, vx: rnd(-0.15, 0.15), vy: 0, vz: 0.7, g: 0,
      max: 0.9, size: 6, color: '#E3A72F', rot: rnd(-0.3, 0.3),
    });
  }

  ring(x: number, y: number, r0: number, r1: number, max: number, color: string, width = 3, fill?: string): void {
    this.rings.push({ x, y, r0, r1, life: 0, max, color, width, fill });
  }

  text(x: number, y: number, text: string, color: string, size = 18, max = 1.0, important = false): void {
    if (!important && this.texts.length >= MAX_TEXTS) return;
    this.texts.push({ x: x + rnd(-0.08, 0.08), y, text, color, size, life: 0, max, vy: -1.1 });
  }

  decal(kind: Decal['kind'], x: number, y: number, max: number): void {
    this.decals.push({ kind, x, y, life: 0, max, seed: Math.random() });
  }

  flame(x: number, y: number, angle: number, reach: number, level: number): void {
    this.flames.push({ x, y, angle, reach, life: 0, max: 0.32, level });
  }

  stampede(x: number, y: number, radius: number, angle: number): void {
    this.stampedes.push({ x, y, radius, angle, life: 0, max: 0.85 });
  }
}

function tick<T extends { life: number; max: number }>(arr: T[], dt: number): void {
  for (let i = arr.length - 1; i >= 0; i--) {
    arr[i].life += dt;
    if (arr[i].life >= arr[i].max) arr.splice(i, 1);
  }
}
