import {
  DUST_LIFETIME_SEC,
  DUST_SIZE,
  DUST_SPAWN_INTERVAL_SEC,
  PARTICLE_POOL_SIZE,
} from '@config/constants';

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
}

export class ParticleSystem {
  private readonly pool: Particle[] = [];
  private spawnTimer = 0;

  constructor() {
    for (let i = 0; i < PARTICLE_POOL_SIZE; i += 1) {
      this.pool.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: DUST_SIZE });
    }
  }

  reset(): void {
    for (const p of this.pool) p.active = false;
    this.spawnTimer = 0;
  }

  spawnDust(x: number, y: number, worldSpeed: number, count = 2): void {
    for (let i = 0; i < count; i += 1) {
      const p = this.pool.find((pp) => !pp.active);
      if (!p) return;
      p.active = true;
      p.x = x + (Math.random() - 0.5) * 10;
      p.y = y + (Math.random() - 0.5) * 4;
      p.vx = worldSpeed * 0.4 + (Math.random() - 0.5) * 40;
      p.vy = -20 - Math.random() * 40;
      p.life = 0;
      p.maxLife = DUST_LIFETIME_SEC;
      p.size = DUST_SIZE + (Math.random() < 0.3 ? 1 : 0);
    }
  }

  update(dt: number, dinoRunning: boolean, dinoX: number, dinoY: number, worldSpeed: number): void {
    this.spawnTimer += dt;
    if (dinoRunning && this.spawnTimer >= DUST_SPAWN_INTERVAL_SEC) {
      this.spawnTimer = 0;
      this.spawnDust(dinoX, dinoY, worldSpeed, 1);
    }
    for (const p of this.pool) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 60 * dt;
    }
  }

  render(ctx: CanvasRenderingContext2D): void {
    for (const p of this.pool) {
      if (!p.active) continue;
      const t = 1 - p.life / p.maxLife;
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.55 * t).toFixed(3)})`;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
  }
}
