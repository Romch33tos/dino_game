import { CACTUS_ASSETS, PTERO_ASSETS } from '@config/assets.manifest';
import {
  MAX_OBSTACLE_GAP,
  MIN_OBSTACLE_GAP,
  OBSTACLE_GAP_SPEED_FACTOR,
  OBSTACLE_SPAWN_X,
  PTERO_ELEVATIONS,
  PTERO_SPAWN_CHANCE,
  VIEWPORT_WIDTH,
} from '@config/constants';
import type { AssetLoader } from '@core/AssetLoader';
import { Cactus } from '@entities/Cactus';
import { Pterodactyl } from '@entities/Pterodactyl';

type Obstacle = Cactus | Pterodactyl;

export class SpawnerSystem {
  private nextSpawnX = 0;

  constructor(private readonly loader: AssetLoader) {}

  reset(): void {
    this.nextSpawnX = 0;
  }

  spawn(obstacles: Obstacle[], worldSpeed: number): void {
    const speedAbs = Math.abs(worldSpeed);
    if (obstacles.length === 0) {
      this.createOne(obstacles, OBSTACLE_SPAWN_X);
      this.scheduleNext(speedAbs, OBSTACLE_SPAWN_X);
      return;
    }
    const last = obstacles.reduce((acc, o) => (o.x > acc.x ? o : acc), obstacles[0]);
    if (last.x <= this.nextSpawnX) {
      this.createOne(obstacles, OBSTACLE_SPAWN_X);
      this.scheduleNext(speedAbs, OBSTACLE_SPAWN_X);
    }
  }

  private scheduleNext(speedAbs: number, fromX: number): void {
    const minGap = Math.max(MIN_OBSTACLE_GAP, speedAbs * OBSTACLE_GAP_SPEED_FACTOR);
    const maxGap = Math.max(MAX_OBSTACLE_GAP, minGap * 1.4);
    const gap = minGap + Math.random() * (maxGap - minGap);
    this.nextSpawnX = fromX - gap;
  }

  private createOne(obstacles: Obstacle[], x: number): void {
    if (Math.random() < PTERO_SPAWN_CHANCE) {
      const elev = PTERO_ELEVATIONS[Math.floor(Math.random() * PTERO_ELEVATIONS.length)];
      const ptero = new Pterodactyl(this.loader, x, elev.y, elev.dodgeableByDuck);
      obstacles.push(ptero);
    } else {
      const variant = Math.floor(Math.random() * CACTUS_ASSETS.length);
      const cactus = new Cactus(this.loader, x, variant);
      obstacles.push(cactus);
    }
  }

  static filterOffscreen<T extends { x: number; width: number }>(obstacles: T[]): T[] {
    return obstacles.filter((o) => o.x + o.width / 2 > -100);
  }

  static isScreenRight(x: number): boolean {
    return x > VIEWPORT_WIDTH + 200;
  }
}
