import { CLOUD_ASSETS } from '@config/assets.manifest';
import type { AssetLoader } from '@core/AssetLoader';
import { Entity } from '@entities/Entity';

export class Cloud extends Entity {
  readonly spriteKey: string;

  constructor(loader: AssetLoader, x: number, y: number, variant: number) {
    const asset = CLOUD_ASSETS[variant % CLOUD_ASSETS.length];
    const img = loader.getImage(asset.key);
    super(x, y, img.width, img.height, { horizontal: 0, vertical: 0 });
    this.spriteKey = asset.key;
  }

  update(dt: number): void {
    this.x += this.vx * dt;
  }

  render(ctx: CanvasRenderingContext2D, loader: AssetLoader): void {
    const img = loader.getImage(this.spriteKey);
    const x = this.x - this.width / 2;
    const y = this.y - this.height / 2;
    ctx.drawImage(img, Math.round(x), Math.round(y));
  }
}
