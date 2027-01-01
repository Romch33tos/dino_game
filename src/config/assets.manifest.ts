import type { SoundAsset, SpriteAsset } from '@app-types/game.types';

const BASE = import.meta.env.BASE_URL;

const assetUrl = (file: string): string => `${BASE}game_files/${file}`;

export const DINO_ASSETS = {
  idle: { key: 'dino_idle', path: assetUrl('dino.png') },
  run: [
    { key: 'dino_run_1', path: assetUrl('dino.png') },
    { key: 'dino_run_2', path: assetUrl('dino_2.png') },
    { key: 'dino_run_3', path: assetUrl('dino_3.png') },
  ],
  dead: { key: 'dino_dead', path: assetUrl('dino_4.png') },
  duck: [
    { key: 'dino_duck_1', path: assetUrl('dino_duck.png') },
    { key: 'dino_duck_2', path: assetUrl('dino_duck2.png') },
  ],
} as const satisfies {
  idle: SpriteAsset;
  run: readonly SpriteAsset[];
  dead: SpriteAsset;
  duck: readonly SpriteAsset[];
};

export const CACTUS_ASSETS: readonly SpriteAsset[] = [
  { key: 'cactus_1', path: assetUrl('cacti.png') },
  { key: 'cactus_2', path: assetUrl('cacti_2.png') },
  { key: 'cactus_3', path: assetUrl('cacti_3.png') },
];

export const PTERO_ASSETS: readonly SpriteAsset[] = [
  { key: 'ptero_1', path: assetUrl('ptero.png') },
  { key: 'ptero_2', path: assetUrl('ptero_2.png') },
];

export const CLOUD_ASSETS: readonly SpriteAsset[] = [
  { key: 'cloud_1', path: assetUrl('cloud.png') },
  { key: 'cloud_2', path: assetUrl('cloud_2.png') },
];

export const SOUND_ASSETS: readonly SoundAsset[] = [
  { key: 'sfx_jump', path: assetUrl('jump.mp3') },
  { key: 'sfx_point', path: assetUrl('point.mp3') },
  { key: 'sfx_game_over', path: assetUrl('game_over.mp3') },
];

export const ALL_SPRITE_ASSETS: readonly SpriteAsset[] = [
  DINO_ASSETS.idle,
  ...DINO_ASSETS.run,
  DINO_ASSETS.dead,
  ...DINO_ASSETS.duck,
  ...CACTUS_ASSETS,
  ...PTERO_ASSETS,
  ...CLOUD_ASSETS,
];

export const ALL_ASSETS: readonly (SpriteAsset | SoundAsset)[] = [
  ...ALL_SPRITE_ASSETS,
  ...SOUND_ASSETS,
];

export type SpriteKey =
  | typeof DINO_ASSETS.idle.key
  | (typeof DINO_ASSETS.run)[number]['key']
  | typeof DINO_ASSETS.dead.key
  | (typeof DINO_ASSETS.duck)[number]['key']
  | (typeof CACTUS_ASSETS)[number]['key']
  | (typeof PTERO_ASSETS)[number]['key']
  | (typeof CLOUD_ASSETS)[number]['key'];

export type SoundKey = (typeof SOUND_ASSETS)[number]['key'];
