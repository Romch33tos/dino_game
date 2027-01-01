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
  private distanceSinceSpawn = 0;
  private nextGap: number | null = null;
  private waitingFirst = true;

  constructor(private readonly loader: AssetLoader) {}

  reset(): void {
    this.distanceSinceSpawn = 0;
    this.nextGap = null;
    this.waitingFirst = true;
  }

  spawn(obstacles: Obstacle[], worldSpeed: number, dt: number): void {
    const speedAbs = Math.abs(worldSpeed);
    this.distanceSinceSpawn += speedAbs * dt;

    const hasFresh = obstacles.some((o) => o.x > VIEWPORT_WIDTH - 40);
    if (hasFresh) return;

    if (this.waitingFirst) {
      if (this.distanceSinceSpawn >= FIRST_OBSTACLE_DELAY) {
        this.createOne(obstacles, VIEWPORT_WIDTH + 80);
        this.distanceSinceSpawn = 0;
        this.waitingFirst = false;
        this.nextGap = null;
      }
      return;
    }

    if (this.nextGap === null) {
      this.nextGap = this.computeGap(speedAbs);
    }

    if (this.distanceSinceSpawn >= this.nextGap) {
      this.createOne(obstacles, VIEWPORT_WIDTH + 80);
      this.distanceSinceSpawn = 0;
      this.nextGap = null;
    }
  }

  private computeGap(speedAbs: number): number {
    const minGap = Math.max(MIN_OBSTACLE_GAP, speedAbs * OBSTACLE_GAP_SPEED_FACTOR);
    const maxGap = Math.max(MAX_OBSTACLE_GAP, minGap * 1.6);
    return minGap + Math.random() * (maxGap - minGap);
  }

  private createOne(obstacles: Obstacle[], x: number): void {
    if (Math.random() < PTERO_SPAWN_CHANCE) {
      const elev = PTERO_ELEVATIONS[Math.floor(Math.random() * PTERO_ELEVATIONS.length)];
      obstacles.push(new Pterodactyl(this.loader, x, elev.y, elev.dodgeableByDuck));
    } else {
      const variant = Math.floor(Math.random() * CACTUS_ASSETS.length);
      obstacles.push(new Cactus(this.loader, x, variant));
    }
  }
}
