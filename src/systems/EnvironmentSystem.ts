import {
  CLOUD_COUNT,
  CLOUD_PARALLAX,
  CLOUD_SPAWN_MAX_Y,
  CLOUD_SPAWN_MIN_Y,
  DAY_NIGHT_CYCLE_SECONDS,
  GROUND_COLOR_DAY,
  GROUND_COLOR_NIGHT,
  GROUND_SEGMENTS,
  GROUND_SEGMENT_WIDTH,
  GROUND_Y,
  SKY_DAY_BOTTOM,
  SKY_DAY_TOP,
  SKY_NIGHT_BOTTOM,
  SKY_NIGHT_TOP,
  VIEWPORT_HEIGHT,
  VIEWPORT_WIDTH,
} from '@config/constants';
import type { AssetLoader } from '@core/AssetLoader';
import { Cloud } from '@entities/Cloud';

interface GroundSpeck {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface Star {
  x: number;
  y: number;
  size: number;
  phase: number;
}

export class EnvironmentSystem {
  private clouds: Cloud[] = [];
  private timeOfDay = 0;
  private groundOffset = 0;
  private specks: GroundSpeck[] = [];
  private stars: Star[] = [];

  constructor(private readonly loader: AssetLoader) {
    this.initSpecks();
    this.initStars();
  }

  reset(): void {
    this.clouds = [];
    this.timeOfDay = 0;
    this.groundOffset = 0;
    for (let i = 0; i < CLOUD_COUNT; i += 1) {
      const x = VIEWPORT_WIDTH + i * 300;
      const y = CLOUD_SPAWN_MIN_Y + Math.random() * (CLOUD_SPAWN_MAX_Y - CLOUD_SPAWN_MIN_Y);
      this.clouds.push(new Cloud(this.loader, x, y, i));
    }
  }

  private initSpecks(): void {
    const count = 24;
    this.specks = [];
    for (let i = 0; i < count; i += 1) {
      this.specks.push({
        x: Math.random() * VIEWPORT_WIDTH,
        y: GROUND_Y + 4 + Math.random() * 20,
        w: 2 + Math.floor(Math.random() * 4),
        h: 1 + Math.floor(Math.random() * 2),
      });
    }
  }

  private initStars(): void {
    const count = 60;
    this.stars = [];
    for (let i = 0; i < count; i += 1) {
      this.stars.push({
        x: Math.random() * VIEWPORT_WIDTH,
        y: Math.random() * (GROUND_Y - 40),
        size: Math.random() < 0.8 ? 1 : 2,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  update(dt: number, worldSpeed: number): void {
    this.timeOfDay = (this.timeOfDay + dt / DAY_NIGHT_CYCLE_SECONDS) % 1;
    this.groundOffset = (this.groundOffset + worldSpeed * dt) % VIEWPORT_WIDTH;
    if (this.groundOffset > 0) this.groundOffset -= VIEWPORT_WIDTH;

    for (const c of this.clouds) {
      c.vx = worldSpeed * CLOUD_PARALLAX;
      c.update(dt);
      if (c.x + c.width / 2 < -20) {
        c.x = VIEWPORT_WIDTH + 40 + Math.random() * 120;
        c.y = CLOUD_SPAWN_MIN_Y + Math.random() * (CLOUD_SPAWN_MAX_Y - CLOUD_SPAWN_MIN_Y);
      }
    }
  }

  private getNightFactor(): number {
    const t = this.timeOfDay;
    const cycle = Math.cos(t * Math.PI * 2) * 0.5 + 0.5;
    return 1 - cycle;
  }

  private lerpColor(a: string, b: string, t: number): string {
    const pa = this.hexToRgb(a);
    const pb = this.hexToRgb(b);
    const r = Math.round(pa.r + (pb.r - pa.r) * t);
    const g = Math.round(pa.g + (pb.g - pa.g) * t);
    const bl = Math.round(pa.b + (pb.b - pa.b) * t);
    return `rgb(${r}, ${g}, ${bl})`;
  }

  private hexToRgb(hex: string): { r: number; g: number; b: number } {
    const clean = hex.replace('#', '');
    const num = parseInt(clean, 16);
    return {
      r: (num >> 16) & 255,
      g: (num >> 8) & 255,
      b: num & 255,
    };
  }

  render(ctx: CanvasRenderingContext2D): void {
    const night = this.getNightFactor();

    const top = this.lerpColor(SKY_DAY_TOP, SKY_NIGHT_TOP, night);
    const bottom = this.lerpColor(SKY_DAY_BOTTOM, SKY_NIGHT_BOTTOM, night);
    const grad = ctx.createLinearGradient(0, 0, 0, GROUND_Y);
    grad.addColorStop(0, top);
    grad.addColorStop(1, bottom);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEWPORT_WIDTH, GROUND_Y);

    if (night > 0.35) {
      const starAlpha = Math.min(1, (night - 0.35) / 0.5);
      ctx.fillStyle = `rgba(255, 255, 255, ${starAlpha})`;
      for (const s of this.stars) {
        ctx.fillRect(Math.round(s.x), Math.round(s.y), s.size, s.size);
      }
      ctx.fillStyle = `rgba(255, 255, 220, ${starAlpha})`;
      ctx.beginPath();
      ctx.arc(VIEWPORT_WIDTH - 80, 70, 22, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = this.lerpColor(GROUND_COLOR_DAY, GROUND_COLOR_NIGHT, night);
    ctx.fillRect(0, GROUND_Y, VIEWPORT_WIDTH, VIEWPORT_HEIGHT - GROUND_Y);

    ctx.fillStyle = this.lerpColor('#B8A77D', '#2A2A3A', night);
    for (const sp of this.specks) {
      let x = (sp.x + this.groundOffset) % VIEWPORT_WIDTH;
      if (x < 0) x += VIEWPORT_WIDTH;
      ctx.fillRect(Math.round(x), Math.round(sp.y), sp.w, sp.h);
    }

    ctx.strokeStyle = this.lerpColor('#8C7A52', '#1F1F2F', night);
    ctx.beginPath();
    ctx.moveTo(0, GROUND_Y);
    ctx.lineTo(VIEWPORT_WIDTH, GROUND_Y);
    ctx.stroke();

    for (const c of this.clouds) {
      c.render(ctx, this.loader);
    }
  }

  getNightFactorPublic(): number {
    return this.getNightFactor();
  }

  static getSegmentCount(): number {
    return GROUND_SEGMENTS;
  }

  static getSegmentWidth(): number {
    return GROUND_SEGMENT_WIDTH;
  }
}
