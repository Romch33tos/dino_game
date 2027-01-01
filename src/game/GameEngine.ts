import {
  DINO_BASE_X,
  DINO_BASE_Y,
  INITIAL_WORLD_SPEED,
  MAX_WORLD_SPEED,
  POINT_MILESTONE,
  SCORE_RATE,
  SHAKE_DURATION_SEC,
  SHAKE_INTENSITY_PX,
  VIEWPORT_HEIGHT,
  VIEWPORT_WIDTH,
  WORLD_SPEED_INCREMENT,
} from '@config/constants';
import type { AssetLoader } from '@core/AssetLoader';
import type { AudioManager } from '@core/AudioManager';
import type { EventBus } from '@core/EventBus';
import type { InputManager } from '@core/InputManager';
import type { StorageManager } from '@core/StorageManager';
import { Cactus } from '@entities/Cactus';
import { Dino } from '@entities/Dino';
import { Pterodactyl } from '@entities/Pterodactyl';
import { CollisionSystem } from '@systems/CollisionSystem';
import { EnvironmentSystem } from '@systems/EnvironmentSystem';
import { ParticleSystem } from '@systems/ParticleSystem';
import { SpawnerSystem } from '@systems/SpawnerSystem';
import { DinoState, GameState } from '@types/game.types';

type Obstacle = Cactus | Pterodactyl;

export class GameEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly dino: Dino;
  private readonly env: EnvironmentSystem;
  private readonly particles: ParticleSystem;
  private readonly spawner: SpawnerSystem;

  private obstacles: Obstacle[] = [];
  private state: GameState = GameState.MENU;
  private worldSpeed = INITIAL_WORLD_SPEED;
  private score = 0;
  private highScore = 0;
  private shakeTimer = 0;
  private shakeOffsetX = 0;
  private shakeOffsetY = 0;
  private duckHeld = false;
  private lastJumpAt = 0;

  constructor(
    canvas: HTMLCanvasElement,
    private readonly loader: AssetLoader,
    private readonly audio: AudioManager,
    private readonly storage: StorageManager,
    private readonly bus: EventBus,
    private readonly input: InputManager,
  ) {
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D context недоступен');
    this.ctx = ctx;
    this.ctx.imageSmoothingEnabled = false;

    this.dino = new Dino(loader);
    this.env = new EnvironmentSystem(loader);
    this.particles = new ParticleSystem();
    this.spawner = new SpawnerSystem(loader);
    this.highScore = this.storage.loadHighScore();

    this.subscribeInput();
    this.setState(GameState.MENU);
  }

  private subscribeInput(): void {
    this.bus.on('input:jump', () => this.onJumpInput());
    this.bus.on('input:duck:start', () => this.onDuckStart());
    this.bus.on('input:duck:end', () => this.onDuckEnd());
    this.bus.on('game:restart', () => this.startNewGame());
  }

  private onJumpInput(): void {
    if (this.state === GameState.MENU || this.state === GameState.HELP || this.state === GameState.ABOUT) {
      this.startNewGame();
      return;
    }
    if (this.state === GameState.GAME_OVER) {
      this.startNewGame();
      return;
    }
    if (this.state === GameState.PLAYING) {
      const now = performance.now();
      if (now - this.lastJumpAt < 60) return;
      this.lastJumpAt = now;
      if (this.dino.state === DinoState.RUN || this.dino.state === DinoState.DUCK) {
        this.dino.stopDuck();
        this.dino.jump();
        this.audio.play('sfx_jump');
      }
    }
  }

  private onDuckStart(): void {
    this.duckHeld = true;
    if (this.state === GameState.PLAYING) this.dino.startDuck();
  }

  private onDuckEnd(): void {
    this.duckHeld = false;
    if (this.state === GameState.PLAYING) this.dino.stopDuck();
  }

  setState(next: GameState): void {
    if (this.state === next) return;
    const from = this.state;
    this.state = next;
    this.bus.emit('state:changed', { from, to: next });
  }

  getState(): GameState {
    return this.state;
  }

  startNewGame(): void {
    this.worldSpeed = INITIAL_WORLD_SPEED;
    this.score = 0;
    this.obstacles = [];
    this.shakeTimer = 0;
    this.shakeOffsetX = 0;
    this.shakeOffsetY = 0;
    this.duckHeld = false;
    this.dino.reset();
    this.env.reset();
    this.particles.reset();
    this.spawner.reset();
    this.bus.emit('score:changed', { score: 0, highScore: this.highScore });
    this.setState(GameState.PLAYING);
  }

  showMenu(): void {
    this.setState(GameState.MENU);
  }

  showHelp(): void {
    this.setState(GameState.HELP);
  }

  showAbout(): void {
    this.setState(GameState.ABOUT);
  }

  update(dt: number): void {
    if (this.state !== GameState.PLAYING) {
      this.env.update(dt, INITIAL_WORLD_SPEED * 0.4);
      return;
    }

    this.score += dt * SCORE_RATE;
    const prevMilestone = Math.floor((this.score - dt * SCORE_RATE) / POINT_MILESTONE);
    const curMilestone = Math.floor(this.score / POINT_MILESTONE);
    if (curMilestone > prevMilestone) {
      this.audio.play('sfx_point');
      this.bus.emit('score:milestone', { score: Math.floor(this.score) });
    }
    this.bus.emit('score:changed', { score: Math.floor(this.score), highScore: this.highScore });

    if (this.duckHeld && this.dino.state === DinoState.RUN) this.dino.startDuck();
    this.dino.update(dt);

    for (const o of this.obstacles) {
      o.vx = this.worldSpeed;
      o.update(dt);
    }

    const before = this.obstacles.length;
    this.obstacles = this.obstacles.filter((o) => o.x + o.width / 2 > -100);
    if (this.obstacles.length < before) {
      this.worldSpeed = Math.max(MAX_WORLD_SPEED, this.worldSpeed - WORLD_SPEED_INCREMENT);
    }

    this.spawner.spawn(this.obstacles, this.worldSpeed);

    const hit = CollisionSystem.check(this.dino, this.obstacles);
    if (hit) {
      this.handleGameOver();
    }

    this.particles.update(
      dt,
      this.dino.state === DinoState.RUN,
      DINO_BASE_X,
      DINO_BASE_Y + 18,
      this.worldSpeed,
    );

    this.env.update(dt, this.worldSpeed);

    if (this.shakeTimer > 0) {
      this.shakeTimer -= dt;
      const intensity = SHAKE_INTENSITY_PX * Math.max(0, this.shakeTimer / SHAKE_DURATION_SEC);
      this.shakeOffsetX = (Math.random() - 0.5) * intensity;
      this.shakeOffsetY = (Math.random() - 0.5) * intensity;
      if (this.shakeTimer <= 0) {
        this.shakeOffsetX = 0;
        this.shakeOffsetY = 0;
      }
    }
  }

  private handleGameOver(): void {
    this.dino.kill();
    this.audio.play('sfx_game_over');
    const finalScore = Math.floor(this.score);
    const isNewRecord = finalScore > this.highScore;
    if (isNewRecord) {
      this.highScore = finalScore;
      this.storage.saveHighScore(finalScore);
      this.bus.emit('highscore:updated', { highScore: finalScore });
    }
    this.bus.emit('game:over', { score: finalScore, highScore: this.highScore, isNewRecord });
    this.shakeTimer = SHAKE_DURATION_SEC;
    this.setState(GameState.GAME_OVER);
  }

  render(): void {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(this.shakeOffsetX, this.shakeOffsetY);

    ctx.clearRect(-this.shakeOffsetX, -this.shakeOffsetY, VIEWPORT_WIDTH, VIEWPORT_HEIGHT);
    this.env.render(ctx);

    for (const o of this.obstacles) {
      if (o instanceof Cactus) o.render(ctx, this.loader);
      else o.render(ctx, this.loader);
    }

    this.particles.render(ctx);
    this.dino.render(ctx);

    ctx.restore();
  }
}
