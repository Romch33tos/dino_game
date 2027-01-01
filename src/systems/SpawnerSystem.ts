import { CACTUS_ASSETS } from '@config/assets.manifest';
import {
  FIRST_OBSTACLE_DELAY,
  MAX_OBSTACLE_GAP,
  MIN_OBSTACLE_GAP,
  OBSTACLE_GAP_SPEED_FACTOR,
  PTERO_ELEVATIONS,
  PTERO_SPAWN_CHANCE,
  VIEWPORT_WIDTH,
} from '@config/constants';
import type { AssetLoader } from '@core/AssetLoader';
import { Cactus } from '@entities/Cactus';
import { Pterodactyl } from '@entities/Pterodactyl';

type Obstacle = Cactus | Pterodactyl;

export class SpawnerSystem {
  private pendingSpawnX: number | null = null;

  constructor(private readonly loader: AssetLoader) {}

  reset(): void {
    this.pendingSpawnX = null;
  }

  spawn(obstacles: Obstacle[], worldSpeed: number): void {
    const speedAbs = Math.abs(worldSpeed);

    if (obstacles.length === 0) {
      this.pendingSpawnX = null;
      const startX = VIEWPORT_WIDTH + FIRST_OBSTACLE_DELAY;
      this.createOne(obstacles, startX);
      const created = obstacles[obstacles.length - 1];
      if (created) this.scheduleAfter(created, speedAbs);
      return;
    }

    const rightmost = obstacles.reduce((acc, o) => (o.x > acc.x ? o : acc), obstacles[0]);

    if (this.pendingSpawnX === null) {
      this.scheduleAfter(rightmost, speedAbs);
    }

    if (this.pendingSpawnX !== null && rightmost.x <= this.pendingSpawnX) {
      const startX = VIEWPORT_WIDTH + 80;
      this.createOne(obstacles, startX);
      const created = obstacles[obstacles.length - 1];
      if (created) this.scheduleAfter(created, speedAbs);
    }
  }

  private scheduleAfter(last: Obstacle, speedAbs: number): void {
    const minGap = Math.max(MIN_OBSTACLE_GAP, speedAbs * OBSTACLE_GAP_SPEED_FACTOR);
    const maxGap = Math.max(MAX_OBSTACLE_GAP, minGap * 1.6);
    const gap = minGap + Math.random() * (maxGap - minGap);
    this.pendingSpawnX = last.x - gap;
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
}
