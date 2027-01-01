import { STORAGE_KEY_HIGH_SCORE, STORAGE_KEY_SETTINGS } from '@config/constants';
import type { HighScoreData, UserSettings } from '@types/game.types';

export class StorageManager {
  loadHighScore(): number {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_HIGH_SCORE);
      if (!raw) return 0;
      const data = JSON.parse(raw) as Partial<HighScoreData>;
      const score = typeof data.score === 'number' && Number.isFinite(data.score) ? data.score : 0;
      return Math.max(0, Math.floor(score));
    } catch {
      return 0;
    }
  }

  saveHighScore(score: number): void {
    try {
      const data: HighScoreData = { score: Math.max(0, Math.floor(score)) };
      localStorage.setItem(STORAGE_KEY_HIGH_SCORE, JSON.stringify(data));
    } catch {
      // localStorage недоступен — игнорируем.
    }
  }

  loadSettings(): UserSettings {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (!raw) return { muted: false };
      const parsed = JSON.parse(raw) as Partial<UserSettings>;
      return { muted: Boolean(parsed.muted) };
    } catch {
      return { muted: false };
    }
  }

  saveSettings(settings: UserSettings): void {
    try {
      localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // игнорируем
    }
  }
}
