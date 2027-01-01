import type { AssetLoader } from '@core/AssetLoader';
import type { CollisionPadding, Rect } from '@app-types/game.types';

export abstract class Entity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  width: number;
  height: number;
  padding: CollisionPadding;

  protected constructor(
    x: number,
    y: number,
    width: number,
    height: number,
    padding: CollisionPadding,
  ) {
    this.x = x;
    this.y = y;
    this.vx = 0;
    this.vy = 0;
    this.width = width;
    this.height = height;
    this.padding = padding;
  }

  abstract update(dt: number): void;
  abstract render(ctx: CanvasRenderingContext2D, loader: AssetLoader): void;

  get bottom(): number {
    return this.y + this.height / 2;
  }

  set bottom(value: number) {
    this.y = value - this.height / 2;
  }

  get top(): number {
    return this.y - this.height / 2;
  }

  set top(value: number) {
    this.y = value + this.height / 2;
  }

  get left(): number {
    return this.x - this.width / 2;
  }

  get right(): number {
    return this.x + this.width / 2;
  }

  getHitbox(): Rect {
    const padX = this.width * this.padding.horizontal;
    const padY = this.height * this.padding.vertical;
    return {
      x: this.x - this.width / 2 + padX,
      y: this.y - this.height / 2 + padY,
      width: this.width - padX * 2,
      height: this.height - padY * 2,
    };
  }

  isOffscreen(margin = 100): boolean {
    return this.x + this.width / 2 < -margin;
  }
}
