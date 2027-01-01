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
import type { StorageManager } from '@core/StorageManager';
import { Cactus } from '@entities/Cactus';
import { Dino } from '@entities/Dino';
import { Pterodactyl } from '@entities/Pterodactyl';
import { CollisionSystem } from '@systems/CollisionSystem';
import { EnvironmentSystem } from '@systems/EnvironmentSystem';
import { ParticleSystem } from '@systems/ParticleSystem';
import { SpawnerSystem } from '@systems/SpawnerSystem';
import { DinoState, GameState } from '@app-types/game.types';

type Obstacle = Cactus | Pterodactyl;

export class GameEngine {
  private readonly ctx: CanvasRenderingContext2D;
  private readonly dino: Dino;
  private readonly env: EnvironmentSystem;
  private readonly particles: ParticleSystem;
 
