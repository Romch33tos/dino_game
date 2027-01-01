import { ALL_ASSETS } from '@config/assets.manifest';
import type { EventBus } from '@core/EventBus';
import type { LoadProgress, SoundAsset, SpriteAsset } from '@types/game.types';

/**
 * Загружает все спрайты (HTMLImageElement) и звуки (HTMLAudioElement).
 * Эмитит события `asset:progress`, `asset:loaded`, `asset:error`.
 */
export class AssetLoader {
  private readonly images = new Map<string, HTMLImageElement>();
  private readonly sounds = new Map<string, HTMLAudioElement>();
  private loadedCount = 0;
  private readonly total: number;

  constructor(private readonly bus: EventBus) {
    this.total = ALL_ASSETS.length;
  }

  async loadAll(): Promise<void> {
    const tasks: Promise<void>[] = [];
    for (const asset of ALL_ASSETS) {
      if ('width' in asset || this.isSprite(asset)) {
        tasks.push(this.loadImage(asset as SpriteAsset));
      } else {
        tasks.push(this.loadSound(asset as SoundAsset));
      }
    }
    await Promise.all(tasks);
    this.bus.emit('asset:loaded', undefined);
  }

  private isSprite(asset: SpriteAsset | SoundAsset): asset is SpriteAsset {
    return !asset.path.toLowerCase().endsWith('.mp3');
  }

  private loadImage(asset: SpriteAsset): Promise<void> {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        this.images.set(asset.key, img);
        this.reportProgress();
        resolve();
      };
      img.onerror = () => {
        const error = new Error(`Не удалось загрузить изображение: ${asset.path}`);
        this.bus.emit('asset:error', { key: asset.key, error });
        this.reportProgress();
        resolve();
      };
      img.src = asset.path;
    });
  }

  private loadSound(asset: SoundAsset): Promise<void> {
    return new Promise((resolve) => {
      const audio = new Audio();
      audio.preload = 'auto';
      const done = (): void => {
        this.sounds.set(asset.key, audio);
        this.reportProgress();
        resolve();
      };
      audio.addEventListener('canplaythrough', done, { once: true });
      audio.addEventListener('error', () => {
        const error = new Error(`Не удалось загрузить звук: ${asset.path}`);
        this.bus.emit('asset:error', { key: asset.key, error });
        this.reportProgress();
        resolve();
      }, { once: true });
      audio.src = asset.path;
      audio.load();
      // Страховка: если событие не придёт за 3 секунды, считаем загруженным.
      window.setTimeout(done, 3000);
    });
  }

  private reportProgress(): void {
    this.loadedCount += 1;
    const progress: LoadProgress = {
      loaded: this.loadedCount,
      total: this.total,
      ratio: this.loadedCount / this.total,
    };
    this.bus.emit('asset:progress', progress);
  }

  getImage(key: string): HTMLImageElement {
    const img = this.images.get(key);
    if (!img) throw new Error(`Изображение не загружено: ${key}`);
    return img;
  }

  hasImage(key: string): boolean {
    return this.images.has(key);
  }

  getSound(key: string): HTMLAudioElement | undefined {
    return this.sounds.get(key);
  }
}
