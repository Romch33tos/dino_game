import type { EventBus } from '@core/EventBus';

function isInteractiveTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  return Boolean(target.closest('.overlay, button, .btn, .btn-mute'));
}

const SWIPE_THRESHOLD_PX = 24;

export class InputManager {
  private downPressed = false;
  private touchStartX = 0;
  private touchStartY = 0;
  private touchId: number | null = null;
  private touchActive = false;
  private duckTriggered = false;

  constructor(private readonly bus: EventBus) {}

  attach(): void {
    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);
    window.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('touchstart', this.onTouchStart, { passive: true });
    window.addEventListener('touchmove', this.onTouchMove, { passive: true });
    window.addEventListener('touchend', this.onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', this.onTouchCancel, { passive: true });
  }

  detach(): void {
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    window.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('touchstart', this.onTouchStart);
    window.removeEventListener('touchmove', this.onTouchMove);
    window.removeEventListener('touchend', this.onTouchEnd);
    window.removeEventListener('touchcancel', this.onTouchCancel);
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
    if (e.pointerType === 'touch') return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (isInteractiveTarget(e.target)) return;
    this.bus.emit('input:jump', undefined);
  };

  private onTouchStart = (e: TouchEvent): void => {
    const t = e.changedTouches[0];
    if (!t) return;
    if (isInteractiveTarget(e.target)) return;
    this.touchId = t.identifier;
    this.touchStartX = t.clientX;
    this.touchStartY = t.clientY;
    this.touchActive = true;
    this.duckTriggered = false;
  };

  private onTouchMove = (e: TouchEvent): void => {
    if (!this.touchActive || this.touchId === null) return;
    const t = Array.from(e.changedTouches).find((touch) => touch.identifier === this.touchId);
    if (!t) return;
    const dy = t.clientY - this.touchStartY;
    const dx = t.clientX - this.touchStartX;
    if (!this.duckTriggered && dy > SWIPE_THRESHOLD_PX && Math.abs(dy) > Math.abs(dx)) {
      this.duckTriggered = true;
      this.bus.emit('input:duck:start', undefined);
    }
  };

  private onTouchEnd = (e: TouchEvent): void => {
    if (this.touchId === null) return;
    const t = Array.from(e.changedTouches).find((touch) => touch.identifier === this.touchId);
    if (!t) return;
    const dx = t.clientX - this.touchStartX;
    const dy = t.clientY - this.touchStartY;
    this.touchId = null;
    if (!this.touchActive) return;
    this.touchActive = false;

    const wasSwipeDown = dy > SWIPE_THRESHOLD_PX && Math.abs(dy) > Math.abs(dx);

    if (wasSwipeDown || this.duckTriggered) {
      if (!this.duckTriggered) {
        this.bus.emit('input:duck:start', undefined);
      }
      this.bus.emit('input:duck:end', undefined);
      this.duckTriggered = false;
      return;
    }

    if (Math.abs(dx) < SWIPE_THRESHOLD_PX && Math.abs(dy) < SWIPE_THRESHOLD_PX) {
      this.bus.emit('input:jump', undefined);
    }
    this.duckTriggered = false;
  };

  private onTouchCancel = (): void => {
    if (this.touchId !== null || this.touchActive) {
      this.touchId = null;
      this.touchActive = false;
      if (this.duckTriggered) {
        this.duckTriggered = false;
        this.bus.emit('input:duck:end', undefined);
      }
    }
  };
}
