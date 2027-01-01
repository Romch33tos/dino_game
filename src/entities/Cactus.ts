import { CACTUS_ASSETS } from '@config/assets.manifest';
import { CACTUS_PADDING, GROUND_Y } from '@config/constants';
import type { AssetLoader } from '@core/AssetLoader';
import { Entity } from '@entities/Entity';
import { ObstacleKind } from '@app-types/game.types';

export class Cactus extends Entity {
  readonly kind = ObstacleKind.CACTUS;
  readonly spriteKey: string;

  constructor(loader: AssetLoader, x: number, variant: number) {
    const asset = CACTUS_ASSETS[variant % CACTUS_ASSETS.length];
    const img = loader.getImage(asset.key);
    super(x, 0, img.width, img.height, CACTUS_PADDING);
    this.spriteKey = asset.key;
    this.bottom = GROUND_Y;
  }

  update(dt: number): void {
    this.x += this.vx * dt;
  }

  render(ctx: CanvasRenderingContext2D, loader: AssetLoader): void {
    const img = loader.getImage(this.spriteKey);
    const x = this.x - this.width / 2;
    const y = this.bottom - this.height;
    ctx.drawImage(img, Math.round(x), Math.round(y));
  }
}
