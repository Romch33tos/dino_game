import type { EventBus } from '@core/EventBus';
import type { AudioManager } from '@core/AudioManager';
import { GameState } from '@app-types/game.types';

export class UIManager {
  private readonly menu: HTMLElement;
  private readonly help: HTMLElement;
  private readonly about: HTMLElement;
  private readonly gameOver: HTMLElement;
  private readonly hud: HTMLElement;
  private readonly scoreEl: HTMLElement;
  private readonly highScoreEl: HTMLElement;
  private readonly gameOverScoreEl: HTMLElement;
  private readonly gameOverRecordEl: HTMLElement;
  private readonly loading: HTMLElement;
  private readonly muteBtn: HTMLButtonElement;

  constructor(
    private readonly bus: EventBus,
    private readonly audio: AudioManager,
  ) {
    this.menu = this.require('screen-menu');
    this.help = this.require('screen-help');
    this.about = this.require('screen-about');
    this.gameOver = this.require('screen-gameover');
    this.hud = this.require('hud');
    this.scoreEl = this.require('hud-score');
    this.highScoreEl = this.require('hud-highscore');
    this.gameOverScoreEl = this.require('gameover-score');
    this.gameOverRecordEl = this.require('gameover-record');
    this.loading = this.require('screen-loading');
    this.muteBtn = this.require('btn-mute') as HTMLButtonElement;

    this.bindButtons();
    this.subscribeBus();
    this.onState(GameState.MENU);
    this.updateMuteButton();
  }

  private require(id: string): HTMLElement {
    const el = document.getElementById(id);
    if (!el) throw new Error(`UI-элемент не найден: #${id}`);
    return el;
  }

  private bindButtons(): void {
    this.require('btn-start').addEventListener('click', () => this.bus.emit('input:jump', undefined));
    this.require('btn-help').addEventListener('click', () => this.bus.emit('state:changed', { from: GameState.MENU, to: GameState.HELP }));
    this.require('btn-about').addEventListener('click', () => this.bus.emit('state:changed', { from: GameState.MENU, to: GameState.ABOUT }));
    this.require('btn-help-back').addEventListener('click', () => this.bus.emit('state:changed', { from: GameState.HELP, to: GameState.MENU }));
    this.require('btn-about-back').addEventListener('click', () => this.bus.emit('state:changed', { from: GameState.ABOUT, to: GameState.MENU }));
    this.require('btn-restart').addEventListener('click', () => this.bus.emit('game:restart', undefined));
    this.require('btn-gameover-menu').addEventListener('click', () => this.bus.emit('state:changed', { from: GameState.GAME_OVER, to: GameState.MENU }));
    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });
  }

  private subscribeBus(): void {
    this.bus.on('state:changed', ({ to }) => this.onState(to));
    this.bus.on('score:changed', ({ score, highScore }) => {
      this.scoreEl.textContent = String(score);
      this.highScoreEl.textContent = String(highScore);
    });
    this.bus.on('highscore:updated', ({ highScore }) => {
      this.highScoreEl.textContent = String(highScore);
    });
    this.bus.on('game:over', ({ score, highScore, isNewRecord }) => {
      this.gameOverScoreEl.textContent = String(score);
      this.gameOverRecordEl.textContent = isNewRecord
        ? `Новый рекорд: ${highScore}`
        : `Рекорд: ${highScore}`;
    });
    this.bus.on('asset:progress', ({ ratio }) => {
      const bar = document.getElementById('loading-bar');
      if (bar) bar.style.width = `${Math.round(ratio * 100)}%`;
    });
    this.bus.on('asset:loaded', () => {
      this.loading.classList.add('hidden');
    });
    this.bus.on('audio:muted', () => this.updateMuteButton());
  }

  private onState(state: GameState): void {
    this.menu.classList.toggle('hidden', state !== GameState.MENU);
    this.help.classList.toggle('hidden', state !== GameState.HELP);
    this.about.classList.toggle('hidden', state !== GameState.ABOUT);
    this.gameOver.classList.toggle('hidden', state !== GameState.GAME_OVER);
    this.hud.classList.toggle('hidden', state === GameState.MENU || state === GameState.HELP || state === GameState.ABOUT);
  }

  private updateMuteButton(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-pressed', String(this.audio.isMuted()));
  }

  showLoading(): void {
    this.loading.classList.remove('hidden');
    this.onState(GameState.MENU);
  }
}
