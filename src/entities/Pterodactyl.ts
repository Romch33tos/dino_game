import { PTERO_ASSETS } from '@config/assets.manifest';
import { PTERO_ANIM_FRAME_INTERVAL, PTERO_PADDING } from '@config/constants';
import type { AssetLoader } from '@core/AssetLoader';
import { Entity } from '@entities/Entity';
import { ObstacleKind } from '@app-types/game.types';

export class Pterodactyl extends Entity {
  readonly kind = ObstacleKind.PTERODACTYL;
  readonly dodgeableByDuck: boolean;
  private frame = 0;
  private animTimer = 0;

  constructor(loader: AssetLoader, x: number, y: number, dodgeableByDuck: boolean) {
    const img = loader.getImage(PTERO_ASSETS[0].key);
    super(x, y, img.width, img.height, PTERO_PADDING);
    this.dodgeableByDuck = dodgeableByDuck;
  }

  update(dt: number): void {
    this.x += this.vx * dt;
    this.animTimer += dt;
    const interval = PTERO_ANIM_FRAME_INTERVAL / 60;
    if (this.animTimer >= interval) {
      this.animTimer -= interval;
      this.frame = (this.frame + 1) % PTERO_ASSETS.length;
    }
  }

  render(ctx: CanvasRenderingContext2D, loader: AssetLoader): void {
    const img = loader.getImage(PTERO_ASSETS[this.frame].key);
    const x = this.x - this.width / 2;
    const y = this.y - this.height / 2;
    ctx.drawImage(img, Math.round(x), Math.round(y));
  }
}
