import { SOUND_ASSETS } from '@config/assets.manifest';
import type { AssetLoader } from '@core/AssetLoader';
import type { EventBus } from '@core/EventBus';
import type { StorageManager } from '@core/StorageManager';

type SoundKey = 'sfx_jump' | 'sfx_point' | 'sfx_game_over';

export class AudioManager {
  private muted = false;
  private ctx: AudioContext | null = null;

  constructor(
    private readonly loader: AssetLoader,
    private readonly storage: StorageManager,
    private readonly bus: EventBus,
  ) {
    const settings = this.storage.loadSettings();
    this.muted = settings.muted;
  }

  unlock(): void {
    if (this.ctx) return;
    try {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (Ctor) this.ctx = new Ctor();
    } catch {
      this.ctx = null;
    }
  }

  setMuted(muted: boolean): void {
    this.muted = muted;
    this.storage.saveSettings({ muted });
    this.bus.emit('audio:muted', { muted });
  }

  toggleMute(): boolean {
    this.setMuted(!this.muted);
    return this.muted;
  }

  isMuted(): boolean {
    return this.muted;
  }

  play(key: SoundKey): void {
    if (this.muted) return;
    const sound = this.loader.getSound(key);
    if (sound) {
      try {
        const node = sound.cloneNode(true) as HTMLAudioElement;
        node.volume = 0.6;
        void node.play().catch(() => this.fallback(key));
        return;
      } catch {
      }
    }
    this.fallback(key);
  }

  private fallback(key: SoundKey): void {
    if (this.muted) return;
    if (!this.ctx) this.unlock();
    if (!this.ctx) return;
    try {
      if (this.ctx.state === 'suspended') void this.ctx.resume();
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      const cfg = this.fallbackConfig(key);
      osc.type = cfg.type;
      osc.frequency.setValueAtTime(cfg.from, now);
      osc.frequency.exponentialRampToValueAtTime(cfg.to, now + cfg.duration);
      gain.gain.setValueAtTime(0.15, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + cfg.duration);
      osc.start(now);
      osc.stop(now + cfg.duration);
    } catch {
      // звук недоступен
    }
  }

  private fallbackConfig(key: SoundKey): { from: number; to: number; duration: number; type: OscillatorType } {
    switch (key) {
      case 'sfx_jump':
        return { from: 520, to: 880, duration: 0.18, type: 'square' };
      case 'sfx_point':
        return { from: 880, to: 1320, duration: 0.14, type: 'triangle' };
      case 'sfx_game_over':
        return { from: 440, to: 110, duration: 0.5, type: 'sawtooth' };
    }
  }

  static getAvailableKeys(): readonly string[] {
    return SOUND_ASSETS.map((a) => a.key);
  }
}
