import { MAX_DELTA_TIME_SEC } from '@config/constants';

export type UpdateFn = (deltaTime: number) => void;
export type RenderFn = (alpha: number) => void;

export class GameLoop {
  private rafId: number | null = null;
  private running = false;
  private lastTime = 0;
  private readonly maxDelta: number;
  private accumulator = 0;

  constructor(
    private readonly update: UpdateFn,
    private readonly render: RenderFn,
    private readonly fixedStep: number | null = null,
  ) {
    this.maxDelta = MAX_DELTA_TIME_SEC;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.lastTime = performance.now();
    this.rafId = requestAnimationFrame(this.tick);
  }

  stop(): void {
    this.running = false;
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }

  private tick = (now: number): void => {
    if (!this.running) return;
    let dt = (now - this.lastTime) / 1000;
    this.lastTime = now;
    if (dt > this.maxDelta) dt = this.maxDelta;
    if (dt < 0) dt = 0;

    if (this.fixedStep !== null) {
      this.accumulator += dt;
      while (this.accumulator >= this.fixedStep) {
        this.update(this.fixedStep);
        this.accumulator -= this.fixedStep;
      }
      const alpha = this.fixedStep > 0 ? this.accumulator / this.fixedStep : 0;
      this.render(alpha);
    } else {
      this.update(dt);
      this.render(1);
    }

    this.rafId = requestAnimationFrame(this.tick);
  };
}
