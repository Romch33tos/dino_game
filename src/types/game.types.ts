export enum GameState {
  LOADING = 'LOADING',
  MENU = 'MENU',
  HELP = 'HELP',
  ABOUT = 'ABOUT',
  PLAYING = 'PLAYING',
  GAME_OVER = 'GAME_OVER',
}

export enum DinoState {
  RUN = 'RUN',
  JUMP = 'JUMP',
  DUCK = 'DUCK',
  DEAD = 'DEAD',
}

export enum ObstacleKind {
  CACTUS = 'CACTUS',
  PTERODACTYL = 'PTERODACTYL',
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CollisionPadding {
  horizontal: number;
  vertical: number;
}

export interface Vector2 {
  x: number;
  y: number;
}

export interface SpriteAsset {
  readonly key: string;
  readonly path: string;
}

export interface SoundAsset {
  readonly key: string;
  readonly path: string;
}

export interface LoadProgress {
  loaded: number;
  total: number;
  ratio: number;
}

export interface GameEvents {
  'state:changed': { from: GameState; to: GameState };
  'score:changed': { score: number; highScore: number };
  'score:milestone': { score: number };
  'highscore:updated': { highScore: number };
  'game:over': { score: number; highScore: number; isNewRecord: boolean };
  'game:restart': undefined;
  'asset:progress': LoadProgress;
  'asset:loaded': undefined;
  'asset:error': { key: string; error: Error };
  'audio:muted': { muted: boolean };
  'input:jump': undefined;
  'input:duck:start': undefined;
  'input:duck:end': undefined;
}

export type EventHandler<T> = (payload: T) => void;

export type GameEventKey = keyof GameEvents;

export interface PteroElevation {
  y: number;
  dodgeableByDuck: boolean;
}

export interface UserSettings {
  muted: boolean;
}

export interface HighScoreData {
  score: number;
}
