import type { CollisionPadding, PteroElevation } from '@app-types/game.types';

export const VIEWPORT_WIDTH = 600;
export const VIEWPORT_HEIGHT = 400;

export const GROUND_Y = 315;
export const GROUND_HEIGHT = VIEWPORT_HEIGHT - GROUND_Y;

export const DINO_BASE_X = 100;
export const DINO_BASE_BOTTOM = GROUND_Y;
export const DINO_DUCK_BOTTOM = GROUND_Y;

export const INITIAL_WORLD_SPEED = -450;
export const WORLD_SPEED_INCREMENT = 5;
export const MAX_WORLD_SPEED = -1100;
export const GRAVITY = 2520;
export const JUMP_VELOCITY = -840;

export const SCORE_RATE = 10;
export const POINT_MILESTONE = 100;

export const DINO_ANIM_FRAME_INTERVAL = 4;
export const PTERO_ANIM_FRAME_INTERVAL = 10;

export const PTERO_SPAWN_CHANCE = 0.25;
export const OBSTACLE_SPAWN_X = VIEWPORT_WIDTH + 50;
export const MIN_OBSTACLE_GAP = 420;
export const MAX_OBSTACLE_GAP = 780;
export const OBSTACLE_GAP_SPEED_FACTOR = 0.75;
export const FIRST_OBSTACLE_DELAY = 700;

export const PTERO_ELEVATIONS: readonly PteroElevation[] = [
  { y: 240, dodgeableByDuck: true },
  { y: 280, dodgeableByDuck: false },
  { y: 290, dodgeableByDuck: false },
];

export const DINO_PADDING_RUN: CollisionPadding = { horizontal: 0.1, vertical: 0.15 };
export const DINO_PADDING_DUCK: CollisionPadding = { horizontal: 0.1, vertical: 0.25 };
export const DINO_PADDING_JUMP: CollisionPadding = { horizontal: 0.1, vertical: 0.15 };
export const CACTUS_PADDING: CollisionPadding = { horizontal: 0.1, vertical: 0.05 };
export const PTERO_PADDING: CollisionPadding = { horizontal: 0.15, vertical: 0.15 };

export const CLOUD_PARALLAX = 0.5;
export const CLOUD_COUNT = 2;
export const CLOUD_SPAWN_MIN_Y = 80;
export const CLOUD_SPAWN_MAX_Y = 160;

export const GROUND_SEGMENTS = 2;
export const GROUND_SEGMENT_WIDTH = VIEWPORT_WIDTH;

export const DAY_NIGHT_CYCLE_SECONDS = 90;
export const SKY_DAY_TOP = '#87CEEB';
export const SKY_DAY_BOTTOM = '#E0F6FF';
export const SKY_NIGHT_TOP = '#0B1026';
export const SKY_NIGHT_BOTTOM = '#1B2440';
export const GROUND_COLOR_DAY = '#D9C9A3';
export const GROUND_COLOR_NIGHT = '#3A3A4A';

export const PARTICLE_POOL_SIZE = 128;
export const DUST_SPAWN_INTERVAL_SEC = 0.12;
export const DUST_LIFETIME_SEC = 0.45;
export const DUST_SIZE = 3;

export const SHAKE_DURATION_SEC = 0.35;
export const SHAKE_INTENSITY_PX = 6;

export const MAX_DELTA_TIME_SEC = 1 / 20;

export const STORAGE_KEY_HIGH_SCORE = 'dino_game_high_score';
export const STORAGE_KEY_SETTINGS = 'dino_game_settings';

export const DEBUG_HITBOX_COLOR = 'rgba(255, 0, 0, 0.35)';
