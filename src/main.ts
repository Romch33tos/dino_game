import './style.css';
import { VIEWPORT_HEIGHT, VIEWPORT_WIDTH } from '@config/constants';
import { AssetLoader } from '@core/AssetLoader';
import { AudioManager } from '@core/AudioManager';
import { EventBus } from '@core/EventBus';
import { GameLoop } from '@core/GameLoop';
import { InputManager } from '@core/InputManager';
import { StorageManager } from '@core/StorageManager';
import { GameEngine } from '@game/GameEngine';
import { UIManager } from '@ui/UIManager';
import { GameState } from '@app-types/game.types';

function getCanvas(): HTMLCanvasElement {
  const canvas = document.getElementById('game-canvas');
  if (!(canvas instanceof HTMLCanvasElement)) throw new Error('Canvas #game-canvas не найден');
  canvas.width = VIEWPORT_WIDTH;
  canvas.height = VIEWPORT_HEIGHT;
  return canvas;
}

function setupFullscreenButton(): void {
  const btn = document.getElementById('btn-fullscreen');
  if (!(btn instanceof HTMLButtonElement)) return;

  const isMobile = window.matchMedia('(max-width: 900px)').matches;

  const updateLabel = (): void => {
    const active = Boolean(document.fullscreenElement);
    btn.textContent = active ? '⤢' : '⛶';
    btn.setAttribute('aria-pressed', String(active));
  };

  const toggleFullscreen = async (): Promise<void> => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // Fullscreen API недоступен
    }
  };

  btn.addEventListener('click', () => {
    void toggleFullscreen();
  });

  document.addEventListener('fullscreenchange', updateLabel);

  if (isMobile) {
    btn.style.display = 'flex';
  }

  updateLabel();

  void navigator;
}

async function bootstrap(): Promise<void> {
  const bus = new EventBus();
  const storage = new StorageManager();
  const loader = new AssetLoader(bus);
  const audio = new AudioManager(loader, storage, bus);
  const input = new InputManager(bus);

  const canvas = getCanvas();
  const ui = new UIManager(bus, audio);
  ui.showLoading();

  input.attach();
  setupFullscreenButton();

  const unlockAudio = (): void => {
    audio.unlock();
    window.removeEventListener('pointerdown', unlockAudio);
    window.removeEventListener('keydown', unlockAudio);
  };
  window.addEventListener('pointerdown', unlockAudio, { once: true });
  window.addEventListener('keydown', unlockAudio, { once: true });

  await loader.loadAll();

  const engine = new GameEngine(canvas, loader, audio, storage, bus);

  const loop = new GameLoop(
    (dt) => engine.update(dt),
    () => engine.render(),
  );

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) loop.stop();
    else loop.start();
  });

  bus.on('state:changed', ({ to }) => {
    if (to === GameState.PLAYING) {
      audio.unlock();
    }
  });

  loop.start();
  engine.showMenu();
}

window.addEventListener('DOMContentLoaded', () => {
  void bootstrap().catch((err) => {
    console.error('Ошибка запуска игры:', err);
    const loading = document.getElementById('screen-loading');
    if (loading) {
      loading.innerHTML = `<p class="loading-text">Ошибка загрузки: ${String(err)}</p>`;
    }
  });
});
