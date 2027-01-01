import {
  DINO_ANIM_FRAME_INTERVAL,
  DINO_BASE_X,
  DINO_BASE_Y,
  DINO_DUCK_Y,
  DINO_PADDING_DUCK,
  DINO_PADDING_JUMP,
  DINO_PADDING_RUN,
  GRAVITY,
  JUMP_VELOCITY,
  VIEWPORT_WIDTH,
} from '@config/constants';
import { DINO_ASSETS } from '@config/assets.manifest';
import type { AssetLoader } from '@core/AssetLoader';
import { Entity } from '@entities/Entity';
import { DinoState } from '@app-types/game.types';

export class Dino extends Entity {
  state: DinoState = DinoState.RUN;
  private runFrame = 0;
  private duckFrame = 0;
  private animTimer = 0;

  constructor(private readonly loader: AssetLoader) {
    const idle = loader.getImage(DINO_ASSETS.idle.key);
    super(DINO_BASE_X, DINO_BASE_Y, idle.width, idle.height, DINO_PADDING_RUN);
  }

  reset(): void {
    this.x = DINO_BASE_X;
    this.y = DINO_BASE_Y;
    this.vx = 0;
    this.vy = 0;
    this.state = DinoState.RUN;
    this.runFrame = 0;
    this.duckFrame = 0;
    this.animTimer = 0;
    this.padding = DINO_PADDING_RUN;
    const idle = this.loader.getImage(DINO_ASSETS.idle.key);
    this.width = idle.width;
    this.height = idle.height;
  }

  jump(): void {
    if (this.state === DinoState.RUN || this.state === DinoState.DUCK) {
      this.state = DinoState.JUMP;
      this.vy = JUMP_VELOCITY;
      this.padding = DINO_PADDING_JUMP;
      this.y = Math.min(this.y, DINO_BASE_Y);
      this.width = this.loader.getImage(DINO_ASSETS.idle.key).width;
      this.height = this.loader.getImage(DINO_ASSETS.idle.key).height;
    }
  }

  startDuck(): void {
    if (this.state === DinoState.RUN) {
      this.state = DinoState.DUCK;
      const duck = this.loader.getImage(DINO_ASSETS.duck[0].key);
      this.width = duck.width;
      this.height = duck.height;
      this.y = DINO_DUCK_Y;
      this.padding = DINO_PADDING_DUCK;
    }
  }

  stopDuck(): void {
    if (this.state === DinoState.DUCK) {
      this.state = DinoState.RUN;
      const idle = this.loader.getImage(DINO_ASSETS.idle.key);
      this.width = idle.width;
      this.height = idle.height;
      this.y = DINO_BASE_Y;
      this.padding = DINO_PADDING_RUN;
    }
  }

  kill(): void {
    this.state = DinoState.DEAD;
    const dead = this.loader.getImage(DINO_ASSETS.dead.key);
    this.width = dead.width;
    this.height = dead.height;
    this.y = Math.min(this.y + this.height / 2, DINO_BASE_Y);
  }

  update(dt: number): void {
    if (this.state === DinoState.DEAD) return;

    if (this.state === DinoState.JUMP) {
      this.vy += GRAVITY * dt;
      this.y += this.vy * dt;
      if (this.y >= DINO_BASE_Y) {
        this.y = DINO_BASE_Y;
        this.vy = 0;
        this.state = DinoState.RUN;
        this.padding = DINO_PADDING_RUN;
        const idle = this.loader.getImage(DINO_ASSETS.idle.key);
        this.width = idle.width;
        this.height = idle.height;
      }
    }

    if (this.state === DinoState.RUN || this.state === DinoState.DUCK) {
      this.animTimer += dt;
      const interval = DINO_ANIM_FRAME_INTERVAL / 60;
      if (this.animTimer >= interval) {
        this.animTimer -= interval;
        if (this.state === DinoState.RUN) {
          this.runFrame = (this.runFrame + 1) % DINO_ASSETS.run.length;
        } else {
          this.duckFrame = (this.duckFrame + 1) % DINO_ASSETS.duck.length;
        }
      }
    }
  }

  render(ctx: CanvasRenderingContext2D, _loader: AssetLoader): void {
    let img: HTMLImageElement;
    if (this.state === DinoState.DEAD) {
      img = this.loader.getImage(DINO_ASSETS.dead.key);
    } else if (this.state === DinoState.JUMP) {
      img = this.loader.getImage(DINO_ASSETS.idle.key);
    } else if (this.state === DinoState.DUCK) {
      img = this.loader.getImage(DINO_ASSETS.duck[this.duckFrame].key);
    } else {
      img = this.loader.getImage(DINO_ASSETS.run[this.runFrame].key);
    }
    const x = this.x - this.width / 2;
    const y = this.y - this.height / 2;
    ctx.drawImage(img, Math.round(x), Math.round(y));
  }

  getVerticalCenter(): number {
    return this.y;
  }

  getScreenX(): number {
    return VIEWPORT_WIDTH * 0.17;
  }
}
