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
  private lastSpawned: Obstacle | null = null;

  constructor(private readonly loader: AssetLoader) {}

  reset(): void {
    this.pendingSpawnX = null;
    this.lastSpawned = null;
  }

  spawn(obstacles: Obstacle[], worldSpeed: number): void {
    const speedAbs = Math.abs(worldSpeed);

    if (obstacles.length === 0 || !this.lastSpawned || !obstacles.includes(this.lastSpawned)) {
      this.lastSpawned = null;
      this.pendingSpawnX = null;
      const startX = VIEWPORT_WIDTH + FIRST_OBSTACLE_DELAY;
      const created = this.createOne(obstacles, startX);
      this.lastSpawned = created;
      this.scheduleAfter(startX, speedAbs);
      return;
    }

    if (this.pendingSpawnX === null) {
      this.scheduleAfter(this.lastSpawned.x, speedAbs);
      return;
    }

    const hasJustSpawned = obstacles.some((o) => o.x > VIEWPORT_WIDTH - 40);
    if (hasJustSpawned) return;

    if (this.lastSpawned.x <= this.pendingSpawnX) {
      const startX = VIEWPORT_WIDTH + 80;
      const created = this.createOne(obstacles, startX);
      this.lastSpawned = created;
      this.scheduleAfter(startX, speedAbs);
    }
  }

  private scheduleAfter(fromX: number, speedAbs: number): void {
    const minGap = Math.max(MIN_OBSTACLE_GAP, speedAbs * OBSTACLE_GAP_SPEED_FACTOR);
    const maxGap = Math.max(MAX_OBSTACLE_GAP, minGap * 1.6);
    const gap = minGap + Math.random() * (maxGap - minGap);
    this.pendingSpawnX = fromX - gap;
  }

  private createOne(obstacles: Obstacle[], x: number): Obstacle {
    let created: Obstacle;
    if (Math.random() < PTERO_SPAWN_CHANCE) {
      const elev = PTERO_ELEVATIONS[Math.floor(Math.random() * PTERO_ELEVATIONS.length)];
      created = new Pterodactyl(this.loader, x, elev.y, elev.dodgeableByDuck);
    } else {
      const variant = Math.floor(Math.random() * CACTUS_ASSETS.length);
      created = new Cactus(this.loader, x, variant);
    }
    obstacles.push(created);
    return created;
  }
}
