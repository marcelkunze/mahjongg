import { SoundEffects } from './audio';
import { MahjonggGame } from './game';
import { formatTime, t } from './i18n';
import { getLayoutById, LAYOUTS } from './layouts';
import { clearScores, loadScores, loadSettings, recordScore, saveSettings } from './storage';
import { renderTileSvg } from './tileArtwork';
import { BoardTile, LayoutDefinition, ThemeId, UserSettings } from './types';

type ActiveModal = 'none' | 'layouts' | 'scores' | 'help' | 'victory';

const TILE_WIDTH = 66;
const TILE_HEIGHT = 86;
const HALF_W = TILE_WIDTH / 2;
const HALF_H = TILE_HEIGHT / 2;
const LAYER_SHIFT_X = -7;
const LAYER_SHIFT_Y = -9;

const THEME_SWATCHES: ReadonlyArray<{ id: ThemeId; color: string }> = [
  { id: 'jade', color: 'linear-gradient(135deg, #10b981, #064e3b)' },
  { id: 'obsidian', color: 'linear-gradient(135deg, #38bdf8, #1e1b4b)' },
  { id: 'sakura', color: 'linear-gradient(135deg, #f472b6, #701a75)' },
  { id: 'imperial', color: 'linear-gradient(135deg, #fbbf24, #991b1b)' },
];

export class MahjonggApp {
  private readonly root: HTMLElement;
  private settings: UserSettings;
  private readonly game: MahjonggGame;
  private readonly sfx: SoundEffects;
  private activeModal: ActiveModal = 'none';
  private scoresFilterLayoutId: string;
  private timerHandle: number | null = null;

  private stageEl: HTMLElement | null = null;
  private boardEl: HTMLElement | null = null;
  private tileElements = new Map<number, HTMLButtonElement>();
  private boardLogicalWidth = 900;
  private boardLogicalHeight = 650;

  public constructor(root: HTMLElement) {
    this.root = root;
    this.settings = loadSettings();
    this.scoresFilterLayoutId = this.settings.layoutId;
    this.sfx = new SoundEffects();
    this.sfx.setEnabled(this.settings.soundEnabled);
    this.game = new MahjonggGame(this.settings.layoutId);

    this.applyDocumentAttributes();
    this.renderShell();
    this.bindGlobalEvents();
    this.startTimer();
  }

  private applyDocumentAttributes(): void {
    document.documentElement.setAttribute('data-theme', this.settings.theme);
    document.documentElement.setAttribute('lang', this.settings.language);
  }

  private updateSettings(patch: Partial<UserSettings>): void {
    this.settings = { ...this.settings, ...patch };
    saveSettings(this.settings);
    this.sfx.setEnabled(this.settings.soundEnabled);
    this.applyDocumentAttributes();
  }

  private startTimer(): void {
    if (this.timerHandle !== null) {
      window.clearInterval(this.timerHandle);
    }
    this.timerHandle = window.setInterval(() => {
      if (this.activeModal === 'none' && this.game.tickSecond()) {
        this.updateHudValues();
      }
    }, 1000);
  }

  private bindGlobalEvents(): void {
    window.addEventListener('resize', () => {
      this.fitBoardToViewport();
    });

    window.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.target instanceof HTMLSelectElement || e.target instanceof HTMLInputElement) {
        return;
      }

      if (e.key === 'Escape') {
        if (this.activeModal !== 'none') {
          this.closeModal();
        } else {
          this.handleTogglePause();
        }
        return;
      }

      if (this.activeModal !== 'none') {
        return;
      }

      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === 'z') {
        e.preventDefault();
        this.handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && key === 'z') {
        e.preventDefault();
        this.handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && key === 'y') {
        e.preventDefault();
        this.handleRedo();
      } else if ((e.ctrlKey || e.metaKey) && key === 'h') {
        e.preventDefault();
        this.handleHint();
      } else if (key === 'z' && !e.ctrlKey && !e.metaKey) {
        this.handleUndo();
      } else if (key === 'y' && !e.ctrlKey && !e.metaKey) {
        this.handleRedo();
      } else if (key === 'h' && !e.ctrlKey && !e.metaKey) {
        this.handleHint();
      } else if (key === 's' && !e.ctrlKey && !e.metaKey) {
        this.handleShuffle();
      } else if (key === 'n' && !e.ctrlKey && !e.metaKey) {
        this.handleNewGame();
      } else if (key === 'p' || e.key === ' ') {
        e.preventDefault();
        this.handleTogglePause();
      } else if (e.key === '?') {
        this.openModal('help');
      }
    });
  }

  private getLayoutName(layout: LayoutDefinition): string {
    return this.settings.language === 'de' ? layout.nameDe : layout.nameEn;
  }

  private getLayoutDescription(layout: LayoutDefinition): string {
    return this.settings.language === 'de' ? layout.descriptionDe : layout.descriptionEn;
  }

  public renderShell(): void {
    const tr = t(this.settings.language);
    const layout = this.game.getLayout();
    const status = this.game.getStatus();
    const moves = this.game.getAvailableMoves().length;
    const remaining = this.game.getRemainingCount();
    const combo = this.game.getComboCount();

    this.root.innerHTML = `
      <div class="shell">
        <header class="header-bar">
          <div class="header-left">
            <div class="brand">
              <div class="brand-tile" aria-hidden="true">中</div>
              <div class="brand-text">
                <span class="brand-title">${tr.appTitle}</span>
              </div>
            </div>

            <button class="btn btn-primary" data-action="new-game" title="${tr.newGame} (N)">
              <span>✦</span>
              <span class="btn-text-hide-mobile">${tr.newGame}</span>
            </button>

            <button class="btn" data-action="open-layouts" title="${tr.layouts}">
              <span>❖</span>
              <span class="btn-text-hide-mobile">${this.getLayoutName(layout)}</span>
              <span style="opacity:0.65;font-size:11px">▾</span>
            </button>

            <button class="btn btn-icon" data-action="restart-deal" title="${tr.restartDeal}">
              ↻
            </button>
          </div>

          <div class="header-center">
            <div class="hud-strip">
              <div class="hud-metric">
                <span class="hud-label">${tr.tilesLeft}</span>
                <span class="hud-value" id="hud-tiles">${remaining}</span>
              </div>
              <div class="hud-divider"></div>
              <div class="hud-metric">
                <span class="hud-label">${tr.movesLeft}</span>
                <span class="hud-value" id="hud-moves">${moves}</span>
              </div>
              <div class="hud-divider"></div>
              <div class="hud-metric">
                <span class="hud-label">${tr.time}</span>
                <span class="hud-value" id="hud-time">${formatTime(this.game.getTotalSeconds())}</span>
              </div>
              <div id="hud-combo-slot">
                ${combo >= 2 ? `<span class="combo-pill">×${combo}</span>` : ''}
              </div>
            </div>
          </div>

          <div class="header-right">
            <button class="btn btn-icon" id="btn-undo" data-action="undo" title="${tr.undo} (Z)" ${this.game.canUndo() ? '' : 'disabled'}>
              ↶
            </button>
            <button class="btn btn-icon" id="btn-redo" data-action="redo" title="${tr.redo} (Y)" ${this.game.canRedo() ? '' : 'disabled'}>
              ↷
            </button>
            <button class="btn" id="btn-hint" data-action="hint" title="${tr.hint} (+30s, H)" ${status !== 'playing' ? 'disabled' : ''}>
              <span>💡</span>
              <span class="btn-text-hide-mobile">${tr.hint}</span>
            </button>
            <button class="btn btn-icon" id="btn-shuffle" data-action="shuffle" title="${tr.shuffle} (+60s, S)" ${status !== 'playing' && status !== 'stuck' ? 'disabled' : ''}>
              🔀
            </button>
            <button class="btn btn-icon ${status === 'paused' ? 'btn-active' : ''}" id="btn-pause" data-action="pause" title="${status === 'paused' ? tr.resume : tr.pause} (P)">
              ${status === 'paused' ? '▶' : '⏸'}
            </button>

            <div class="hud-divider"></div>

            <button class="btn btn-icon ${this.settings.highlightFreeTiles ? 'btn-active' : ''}" data-action="toggle-free-helper" title="${tr.highlightFree}">
              👁
            </button>
            <button class="btn btn-icon" data-action="toggle-sound" title="${this.settings.soundEnabled ? tr.soundOn : tr.soundOff}">
              ${this.settings.soundEnabled ? '🔊' : '🔇'}
            </button>

            <div class="theme-bar" role="group" aria-label="Theme">
              ${THEME_SWATCHES.map(
                (sw) => `
                  <button
                    class="theme-dot ${this.settings.theme === sw.id ? 'is-active' : ''}"
                    style="background: ${sw.color}"
                    data-action="set-theme"
                    data-theme-id="${sw.id}"
                    title="${tr.themeLabel[sw.id]}"
                  ></button>
                `,
              ).join('')}
            </div>

            <button class="btn btn-icon" data-action="open-scores" title="${tr.scores}">
              🏆
            </button>
            <button class="btn" data-action="toggle-lang" title="Deutsch / English">
              ${this.settings.language.toUpperCase()}
            </button>
            <button class="btn btn-icon" data-action="open-help" title="${tr.help} (?)">
              ?
            </button>
          </div>
        </header>

        <main class="stage-viewport" id="stage-viewport">
          <div class="board-canvas ${this.settings.highlightFreeTiles ? 'highlight-free' : ''}" id="board-canvas"></div>
          <div id="stage-overlay-slot"></div>
        </main>

        <div id="modal-slot"></div>
      </div>
    `;

    this.stageEl = this.root.querySelector<HTMLElement>('#stage-viewport');
    this.boardEl = this.root.querySelector<HTMLElement>('#board-canvas');

    this.bindHeaderActions();
    this.buildBoardDom();
    this.syncBoardState();
    this.renderStageOverlays();
    this.renderModal();
  }

  private bindHeaderActions(): void {
    this.root.querySelectorAll<HTMLElement>('[data-action]').forEach((el) => {
      el.addEventListener('click', () => {
        const action = el.dataset.action;
        switch (action) {
          case 'new-game':
            this.handleNewGame();
            break;
          case 'restart-deal':
            this.game.restartCurrentDeal();
            this.activeModal = 'none';
            this.renderShell();
            break;
          case 'open-layouts':
            this.openModal('layouts');
            break;
          case 'undo':
            this.handleUndo();
            break;
          case 'redo':
            this.handleRedo();
            break;
          case 'hint':
            this.handleHint();
            break;
          case 'shuffle':
            this.handleShuffle();
            break;
          case 'pause':
            this.handleTogglePause();
            break;
          case 'toggle-free-helper':
            this.updateSettings({ highlightFreeTiles: !this.settings.highlightFreeTiles });
            this.renderShell();
            break;
          case 'toggle-sound':
            this.updateSettings({ soundEnabled: !this.settings.soundEnabled });
            this.renderShell();
            break;
          case 'set-theme': {
            const themeId = el.dataset.themeId as ThemeId | undefined;
            if (themeId) {
              this.updateSettings({ theme: themeId });
              this.renderShell();
            }
            break;
          }
          case 'toggle-lang':
            this.updateSettings({ language: this.settings.language === 'de' ? 'en' : 'de' });
            this.renderShell();
            break;
          case 'open-scores':
            this.scoresFilterLayoutId = this.game.getLayout().id;
            this.openModal('scores');
            break;
          case 'open-help':
            this.openModal('help');
            break;
        }
      });
    });
  }

  private buildBoardDom(): void {
    if (!this.boardEl) return;
    this.boardEl.innerHTML = '';
    this.tileElements.clear();

    const tiles = this.game.getTiles();
    const maxX = Math.max(...tiles.map((tile) => tile.slot.x + 2));
    const maxY = Math.max(...tiles.map((tile) => tile.slot.y + 2));
    const padX = 28;
    const padY = 36;

    this.boardLogicalWidth = maxX * HALF_W + padX * 2;
    this.boardLogicalHeight = maxY * HALF_H + padY * 2;
    this.boardEl.style.width = `${this.boardLogicalWidth}px`;
    this.boardEl.style.height = `${this.boardLogicalHeight}px`;

    for (const tile of tiles) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tile';
      btn.dataset.tileId = String(tile.id);
      btn.dataset.z = String(tile.slot.z);
      this.positionTileElement(btn, tile, padX, padY);
      this.populateTileFace(btn, tile);

      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        this.onTileClick(tile.id);
      });

      this.boardEl.appendChild(btn);
      this.tileElements.set(tile.id, btn);
    }

    this.fitBoardToViewport();
  }

  private positionTileElement(
    el: HTMLButtonElement,
    tile: BoardTile,
    padX: number,
    padY: number,
  ): void {
    const left = padX + tile.slot.x * HALF_W + tile.slot.z * LAYER_SHIFT_X;
    const top = padY + tile.slot.y * HALF_H + tile.slot.z * LAYER_SHIFT_Y;
    // Exact 3D painter's order for down-right (+x, +y) extrusion and (-x, -y) z-stack shift
    const zIndex =
      tile.slot.z * 10000 + Math.round(tile.slot.y * 10) * 100 + Math.round(tile.slot.x * 10);

    el.style.width = `${TILE_WIDTH}px`;
    el.style.height = `${TILE_HEIGHT}px`;
    el.style.left = `${left}px`;
    el.style.top = `${top}px`;
    el.style.zIndex = String(zIndex);
    el.style.setProperty('--z-level', String(tile.slot.z));
  }

  private populateTileFace(el: HTMLButtonElement, tile: BoardTile): void {
    const label = this.settings.language === 'de' ? tile.face.nameDe : tile.face.nameEn;
    el.setAttribute('aria-label', label);
    el.innerHTML = `
      <div class="tile-extrusion"></div>
      <div class="tile-face">
        ${renderTileSvg(tile.face)}
      </div>
    `;
  }

  private fitBoardToViewport(): void {
    if (!this.stageEl || !this.boardEl) return;
    const availW = Math.max(280, this.stageEl.clientWidth - 28);
    const availH = Math.max(240, this.stageEl.clientHeight - 28);
    const scale = Math.min(1.12, availW / this.boardLogicalWidth, availH / this.boardLogicalHeight);
    this.boardEl.style.transform = `scale(${scale.toFixed(4)})`;
  }

  private onTileClick(tileId: number): void {
    const outcome = this.game.selectTile(tileId);
    switch (outcome.kind) {
      case 'ignored':
        break;
      case 'blocked': {
        this.sfx.playBlocked();
        const btn = this.tileElements.get(outcome.tileId);
        if (btn) {
          btn.classList.remove('is-shaking');
          void btn.offsetWidth;
          btn.classList.add('is-shaking');
        }
        break;
      }
      case 'selected':
      case 'switched':
        this.sfx.playSelect();
        this.syncBoardState();
        break;
      case 'deselected':
        this.sfx.playSelect();
        this.syncBoardState();
        break;
      case 'matched':
        this.sfx.playMatch(outcome.combo);
        this.animateMatchRemoval(outcome.tileAId, outcome.tileBId);
        this.syncBoardState(new Set([outcome.tileAId, outcome.tileBId]));
        this.updateHudValues();
        this.renderStageOverlays();
        if (outcome.status === 'won') {
          this.onVictory();
        }
        break;
    }
  }

  private animateMatchRemoval(tileAId: number, tileBId: number): void {
    for (const id of [tileAId, tileBId]) {
      const btn = this.tileElements.get(id);
      if (!btn) continue;
      btn.classList.remove('is-selected', 'is-hinted');
      btn.classList.add('is-removing');
      this.spawnSparklesAtTile(btn);
      window.setTimeout(() => {
        if (this.game.getTiles()[id]?.removed) {
          btn.style.display = 'none';
        }
        btn.classList.remove('is-removing');
      }, 310);
    }
  }

  private spawnSparklesAtTile(btn: HTMLElement): void {
    if (!this.boardEl) return;
    const cx = btn.offsetLeft + TILE_WIDTH / 2;
    const cy = btn.offsetTop + TILE_HEIGHT / 2;
    for (let i = 0; i < 8; i += 1) {
      const p = document.createElement('span');
      p.className = 'sparkle-particle';
      const angle = (Math.PI * 2 * i) / 8 + Math.random() * 0.4;
      const dist = 26 + Math.random() * 28;
      p.style.left = `${cx}px`;
      p.style.top = `${cy}px`;
      p.style.setProperty('--dx', `${(Math.cos(angle) * dist).toFixed(1)}px`);
      p.style.setProperty('--dy', `${(Math.sin(angle) * dist).toFixed(1)}px`);
      this.boardEl.appendChild(p);
      window.setTimeout(() => p.remove(), 560);
    }
  }

  private syncBoardState(animatingRemovedIds?: Set<number>): void {
    const tiles = this.game.getTiles();
    const freeSet = this.game.getFreeTileIds();
    const selectedId = this.game.getSelectedTileId();
    const hintPair = this.game.getHintPair();

    for (const tile of tiles) {
      const btn = this.tileElements.get(tile.id);
      if (!btn) continue;

      if (tile.removed) {
        if (!animatingRemovedIds?.has(tile.id)) {
          btn.style.display = 'none';
        }
        continue;
      }

      btn.style.display = 'block';
      btn.classList.remove('is-removing');
      btn.classList.toggle('is-free', freeSet.has(tile.id));
      btn.classList.toggle('is-selected', selectedId === tile.id);
      btn.classList.toggle(
        'is-hinted',
        hintPair !== null && (hintPair[0] === tile.id || hintPair[1] === tile.id),
      );
    }

    this.updateActionButtons();
  }

  private updateHudValues(): void {
    const tilesEl = this.root.querySelector('#hud-tiles');
    const movesEl = this.root.querySelector('#hud-moves');
    const timeEl = this.root.querySelector('#hud-time');
    const comboSlot = this.root.querySelector('#hud-combo-slot');

    if (tilesEl) tilesEl.textContent = String(this.game.getRemainingCount());
    if (movesEl) movesEl.textContent = String(this.game.getAvailableMoves().length);
    if (timeEl) timeEl.textContent = formatTime(this.game.getTotalSeconds());
    if (comboSlot) {
      const combo = this.game.getComboCount();
      comboSlot.innerHTML = combo >= 2 ? `<span class="combo-pill">×${combo}</span>` : '';
    }
    this.updateActionButtons();
  }

  private updateActionButtons(): void {
    const status = this.game.getStatus();
    const undoBtn = this.root.querySelector<HTMLButtonElement>('#btn-undo');
    const redoBtn = this.root.querySelector<HTMLButtonElement>('#btn-redo');
    const hintBtn = this.root.querySelector<HTMLButtonElement>('#btn-hint');
    const shuffleBtn = this.root.querySelector<HTMLButtonElement>('#btn-shuffle');

    if (undoBtn) undoBtn.disabled = !this.game.canUndo();
    if (redoBtn) redoBtn.disabled = !this.game.canRedo();
    if (hintBtn) hintBtn.disabled = status !== 'playing';
    if (shuffleBtn) shuffleBtn.disabled = status !== 'playing' && status !== 'stuck';
  }

  private showToast(text: string): void {
    const host = this.stageEl ?? document.body;
    const toast = document.createElement('div');
    toast.className = 'penalty-toast';
    toast.textContent = text;
    host.appendChild(toast);
    window.setTimeout(() => toast.remove(), 1550);
  }

  private handleNewGame(layoutId?: string): void {
    if (layoutId) {
      this.updateSettings({ layoutId });
    }
    this.game.startNewGame(layoutId ?? this.settings.layoutId);
    this.activeModal = 'none';
    this.renderShell();
  }

  private handleUndo(): void {
    if (this.game.undo()) {
      this.sfx.playUndo();
      this.syncBoardState();
      this.updateHudValues();
      this.renderStageOverlays();
    }
  }

  private handleRedo(): void {
    if (this.game.redo()) {
      this.sfx.playSelect();
      this.syncBoardState();
      this.updateHudValues();
      this.renderStageOverlays();
    }
  }

  private handleHint(): void {
    const pair = this.game.requestHint();
    if (pair) {
      this.sfx.playHint();
      this.showToast(t(this.settings.language).penaltyHintToast);
      this.syncBoardState();
      this.updateHudValues();
    }
  }

  private handleShuffle(): void {
    if (this.game.shuffleBoard()) {
      this.sfx.playShuffle();
      this.showToast(t(this.settings.language).penaltyShuffleToast);
      for (const tile of this.game.getTiles()) {
        const btn = this.tileElements.get(tile.id);
        if (btn && !tile.removed) {
          this.populateTileFace(btn, tile);
        }
      }
      this.syncBoardState();
      this.updateHudValues();
      this.renderStageOverlays();
    }
  }

  private handleTogglePause(): void {
    const status = this.game.getStatus();
    if (status !== 'playing' && status !== 'paused') return;
    this.game.togglePause();
    this.renderShell();
  }

  private onVictory(): void {
    this.sfx.playVictory();
    recordScore({
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      layoutId: this.game.getLayout().id,
      timeSeconds: this.game.getTotalSeconds(),
      hintsUsed: this.game.getHintsUsed(),
      shufflesUsed: this.game.getShufflesUsed(),
      completedAtIso: new Date().toISOString(),
    });
    window.setTimeout(() => {
      this.openModal('victory');
    }, 360);
  }

  private renderStageOverlays(): void {
    const slot = this.root.querySelector('#stage-overlay-slot');
    if (!slot) return;
    const tr = t(this.settings.language);
    const status = this.game.getStatus();

    if (status === 'paused') {
      slot.innerHTML = `
        <div class="pause-curtain">
          <div class="modal-card compact">
            <h2 class="modal-title">⏸ ${tr.pausedTitle}</h2>
            <p class="modal-desc" style="margin-top:8px">${tr.pausedDesc}</p>
            <div class="modal-actions">
              <button class="btn btn-primary" id="overlay-resume-btn">▶ ${tr.resume}</button>
            </div>
          </div>
        </div>
      `;
      slot.querySelector('#overlay-resume-btn')?.addEventListener('click', () => {
        this.handleTogglePause();
      });
      return;
    }

    if (status === 'stuck') {
      slot.innerHTML = `
        <div class="stuck-banner">
          <div>
            <div style="font-weight:750;font-size:14px">⚠ ${tr.stuckTitle}</div>
            <div style="font-size:12px;color:var(--text-muted)">${tr.stuckDesc}</div>
          </div>
          <button class="btn btn-primary" id="banner-shuffle-btn">🔀 ${tr.shuffle}</button>
          ${this.game.canUndo() ? `<button class="btn" id="banner-undo-btn">↶ ${tr.undo}</button>` : ''}
        </div>
      `;
      slot.querySelector('#banner-shuffle-btn')?.addEventListener('click', () => {
        this.handleShuffle();
      });
      slot.querySelector('#banner-undo-btn')?.addEventListener('click', () => {
        this.handleUndo();
      });
      return;
    }

    slot.innerHTML = '';
  }

  private openModal(modal: ActiveModal): void {
    this.activeModal = modal;
    this.renderModal();
  }

  private closeModal(): void {
    this.activeModal = 'none';
    this.renderModal();
  }

  private renderLayoutMiniSvg(layout: LayoutDefinition): string {
    const maxX = Math.max(...layout.slots.map((s) => s.x + 2));
    const maxY = Math.max(...layout.slots.map((s) => s.y + 2));
    const layerColors = ['#10b981', '#34d399', '#6ee7b7', '#fcd34d', '#fb7185'];
    const rects = layout.slots
      .map((s) => {
        const fill = layerColors[Math.min(s.z, layerColors.length - 1)]!;
        const x = (s.x - s.z * 0.25 + 1).toFixed(2);
        const y = (s.y - s.z * 0.25 + 1).toFixed(2);
        return `<rect x="${x}" y="${y}" width="1.76" height="1.76" rx="0.35" fill="${fill}" stroke="#06281e" stroke-width="0.18" />`;
      })
      .join('');
    return `
      <svg viewBox="0 0 ${maxX + 2} ${maxY + 2}" width="100%" height="100%" aria-hidden="true">
        ${rects}
      </svg>
    `;
  }

  private renderModal(): void {
    const slot = this.root.querySelector('#modal-slot');
    if (!slot) return;
    if (this.activeModal === 'none') {
      slot.innerHTML = '';
      return;
    }

    const tr = t(this.settings.language);

    if (this.activeModal === 'layouts') {
      const currentId = this.game.getLayout().id;
      slot.innerHTML = `
        <div class="overlay-backdrop" data-close-backdrop="true">
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">${tr.chooseLayout}</h2>
              <button class="btn btn-icon" data-close-modal="true">✕</button>
            </div>
            <p class="modal-desc">${tr.chooseLayoutDesc}</p>
            <div class="layout-grid">
              ${LAYOUTS.map(
                (l) => `
                  <button class="layout-card ${l.id === currentId ? 'is-current' : ''}" data-pick-layout="${l.id}">
                    <div class="layout-preview">${this.renderLayoutMiniSvg(l)}</div>
                    <div class="layout-card-top">
                      <span class="layout-name">${this.getLayoutName(l)}</span>
                      <span class="difficulty-badge diff-${l.difficulty}">${tr.difficultyLabel[l.difficulty]}</span>
                    </div>
                    <div class="layout-blurb">${this.getLayoutDescription(l)}</div>
                  </button>
                `,
              ).join('')}
            </div>
          </div>
        </div>
      `;
    } else if (this.activeModal === 'scores') {
      const allScores = loadScores().filter((s) => s.layoutId === this.scoresFilterLayoutId);
      slot.innerHTML = `
        <div class="overlay-backdrop" data-close-backdrop="true">
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">🏆 ${tr.scoresTitle}</h2>
              <button class="btn btn-icon" data-close-modal="true">✕</button>
            </div>
            <div class="scores-filter">
              <label for="scores-layout-select" style="font-size:13px;color:var(--text-muted)">${tr.layouts}:</label>
              <select id="scores-layout-select" class="select-input">
                ${LAYOUTS.map(
                  (l) =>
                    `<option value="${l.id}" ${l.id === this.scoresFilterLayoutId ? 'selected' : ''}>${this.getLayoutName(l)}</option>`,
                ).join('')}
              </select>
            </div>
            ${
              allScores.length === 0
                ? `<p class="modal-desc" style="padding:18px 0">${tr.scoresEmpty}</p>`
                : `
                  <table class="scores-table">
                    <thead>
                      <tr>
                        <th>${tr.rankCol}</th>
                        <th>${tr.timeCol}</th>
                        <th>${tr.assistsCol}</th>
                        <th>${tr.dateCol}</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${allScores
                        .slice(0, 10)
                        .map((entry, idx) => {
                          const dateStr = new Date(entry.completedAtIso).toLocaleDateString(
                            this.settings.language === 'de' ? 'de-DE' : 'en-US',
                          );
                          return `
                            <tr>
                              <td><strong>${idx + 1}</strong></td>
                              <td style="font-variant-numeric:tabular-nums;font-weight:700">${formatTime(entry.timeSeconds)}</td>
                              <td>💡 ${entry.hintsUsed} · 🔀 ${entry.shufflesUsed}</td>
                              <td style="color:var(--text-muted)">${dateStr}</td>
                            </tr>
                          `;
                        })
                        .join('')}
                    </tbody>
                  </table>
                `
            }
            <div class="modal-actions" style="justify-content:space-between">
              <button class="btn" id="btn-clear-scores">${tr.clearScores}</button>
              <button class="btn btn-primary" data-close-modal="true">${tr.close}</button>
            </div>
          </div>
        </div>
      `;

      slot
        .querySelector<HTMLSelectElement>('#scores-layout-select')
        ?.addEventListener('change', (e) => {
          this.scoresFilterLayoutId = (e.target as HTMLSelectElement).value;
          this.renderModal();
        });

      slot.querySelector('#btn-clear-scores')?.addEventListener('click', () => {
        clearScores();
        this.renderModal();
      });
    } else if (this.activeModal === 'victory') {
      const layout = getLayoutById(this.game.getLayout().id);
      slot.innerHTML = `
        <div class="overlay-backdrop" data-close-backdrop="true">
          <div class="modal-card compact">
            <div style="font-size:44px;margin-bottom:6px">🎉</div>
            <h2 class="modal-title">${tr.victoryTitle}</h2>
            <p class="modal-desc" style="margin-top:6px">${this.getLayoutName(layout)} — ${tr.victoryDesc}</p>
            <div class="victory-stats">
              <div class="stat-box">
                <div class="stat-box-value">${formatTime(this.game.getTotalSeconds())}</div>
                <div class="stat-box-label">${tr.finalTime}</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-value">${this.game.getHintsUsed()}</div>
                <div class="stat-box-label">${tr.hintsUsed}</div>
              </div>
              <div class="stat-box">
                <div class="stat-box-value">${this.game.getShufflesUsed()}</div>
                <div class="stat-box-label">${tr.shufflesUsed}</div>
              </div>
            </div>
            <div class="modal-actions">
              <button class="btn" id="victory-scores-btn">🏆 ${tr.scores}</button>
              <button class="btn" id="victory-layouts-btn">❖ ${tr.layouts}</button>
              <button class="btn btn-primary" id="victory-again-btn">✦ ${tr.playAgain}</button>
            </div>
          </div>
        </div>
      `;

      slot.querySelector('#victory-again-btn')?.addEventListener('click', () => {
        this.handleNewGame();
      });
      slot.querySelector('#victory-layouts-btn')?.addEventListener('click', () => {
        this.openModal('layouts');
      });
      slot.querySelector('#victory-scores-btn')?.addEventListener('click', () => {
        this.scoresFilterLayoutId = this.game.getLayout().id;
        this.openModal('scores');
      });
    } else if (this.activeModal === 'help') {
      slot.innerHTML = `
        <div class="overlay-backdrop" data-close-backdrop="true">
          <div class="modal-card">
            <div class="modal-header">
              <h2 class="modal-title">${tr.helpTitle}</h2>
              <button class="btn btn-icon" data-close-modal="true">✕</button>
            </div>
            <p class="modal-desc">${tr.helpRules}</p>
            <div class="shortcut-grid">
              <div class="shortcut-row"><span>${tr.shortcutNew}</span><kbd>N</kbd></div>
              <div class="shortcut-row"><span>${tr.shortcutUndo}</span><kbd>Z / Ctrl+Z</kbd></div>
              <div class="shortcut-row"><span>${tr.shortcutRedo}</span><kbd>Y / Ctrl+Y</kbd></div>
              <div class="shortcut-row"><span>${tr.shortcutHint}</span><kbd>H</kbd></div>
              <div class="shortcut-row"><span>${tr.shortcutShuffle}</span><kbd>S</kbd></div>
              <div class="shortcut-row"><span>${tr.shortcutPause}</span><kbd>Space / P</kbd></div>
            </div>
            <div class="modal-actions">
              <button class="btn btn-primary" data-close-modal="true">${tr.close}</button>
            </div>
          </div>
        </div>
      `;
    }

    slot.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => this.closeModal());
    });
    slot.querySelector('[data-close-backdrop]')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) {
        this.closeModal();
      }
    });
    slot.querySelectorAll<HTMLElement>('[data-pick-layout]').forEach((card) => {
      card.addEventListener('click', () => {
        const picked = card.dataset.pickLayout;
        if (picked) {
          this.handleNewGame(picked);
        }
      });
    });
  }
}
