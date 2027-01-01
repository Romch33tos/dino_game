import type { EventHandler, GameEventKey, GameEvents } from '@types/game.types';

/**
 * Типизированная шина событий.
 * Связывает ядро игры, звук, UI и системы без прямых зависимостей.
 */
export class EventBus {
  private readonly handlers = new Map<GameEventKey, Set<EventHandler<unknown>>>();

  on<K extends GameEventKey>(event: K, handler: EventHandler<GameEvents[K]>): () => void {
    let set = this.handlers.get(event);
    if (!set) {
      set = new Set();
      this.handlers.set(event, set);
    }
    set.add(handler as EventHandler<unknown>);
    return () => this.off(event, handler);
  }

  off<K extends GameEventKey>(event: K, handler: EventHandler<GameEvents[K]>): void {
    const set = this.handlers.get(event);
    if (!set) return;
    set.delete(handler as EventHandler<unknown>);
    if (set.size === 0) this.handlers.delete(event);
  }

  emit<K extends GameEventKey>(event: K, payload: GameEvents[K]): void {
    const set = this.handlers.get(event);
    if (!set) return;
    for (const handler of set) {
      (handler as EventHandler<GameEvents[K]>)(payload);
    }
  }

  clear(): void {
    this.handlers.clear();
  }
}
