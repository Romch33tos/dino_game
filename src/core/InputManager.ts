import type { EventBus } from '@core/EventBus';

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('.overlay, button, .btn, .btn-mute'));
}

export class InputManager {
  private downPressed = false;
  private touchStartY = 0;
  private touchStartX = 0;
  private touchId: number | null = null;

  constructor(private readonly bus: EventBus) {}

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerUp);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchend', this.onTouchEnd);
  }

  private onKeyDown = (e: KeyboardEvent): void => {
    if (e.code === 'Space') {
      e.preventDefault();
      this.bus.emit('input:jump', undefined);
    } else if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      e.preventDefault();
      if (!this.downPressed) {
        this.downPressed = true;
        this.bus.emit('input:duck:start', undefined);
      }
    }
  };

  private onKeyUp = (e: KeyboardEvent): void => {
    if (e.code === 'ArrowDown' || e.code === 'KeyS') {
      if (this.downPressed) {
        this.downPressed = false;
        this.bus.emit('input:duck:end', undefined);
      }
    }
  };

  private onPointerDown = (e: PointerEvent): void => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (isInteractiveTarget(e.target)) return;
    this.bus.emit('input:jump', undefined);
  };

  private onPointerUp = (_e: PointerEvent): void => {};

  private onTouchStart = (e: TouchEvent): void => {
    const t = e.changedTouches[0];
    if (!t) return;
    if (isInteractiveTarget(e.target)) return;
    this.touchId = t.identifier;
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
  };

  private onTouchEnd = (e: TouchEvent): void => {
    if (this.touchId === null) return;
    const t = Array.from(e.changedTouches).find((touch) => touch.identifier === this.touchId);
    if (!t) return;
    this.touchId = null;
    const dx = t.clientX - this.touchStartX;
    const dy = t.clientY - this.touchStartY;
    if (dy > 40 && Math.abs(dy) > Math.abs(dx)) {
      this.bus.emit('input:duck:start', undefined);
      window.setTimeout(() => this.bus.emit('input:duck:end', undefined), 450);
    } else if (Math.abs(dx) < 20 && Math.abs(dy) < 20) {
      this.bus.emit('input:jump', undefined);
    }
  };
}
