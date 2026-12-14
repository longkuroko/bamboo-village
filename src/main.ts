import './fonts.css';
import './styles.css';
import { audio } from './core/audio';
import { HttpAccountApi } from './core/account-api';
import { AccountSession, createAccountSession } from './core/account-session';
import { guestStorage } from './core/guest-storage';
import { browserClock } from './core/progress-sync';
import { SaveStore } from './core/save';
import { SyncStateStore } from './core/sync-state';
import { DIFFICULTY_ORDER, Difficulty } from './data/difficulty';
import { FEATURES } from './data/features';
import { LEVELS, REGIONS, RegionId } from './data/levels';
import { art } from './art';
import { EffectsGovernor } from './game/effects';
import { paperTexture } from './game/terrain';
import { ICON, button, h } from './ui/dom';
import { AccountControl } from './ui/account-control';
import { showAuthDialog, showForeignProgressDialog, showLogoutDialog, showUsernameDialog } from './ui/auth-dialog';
import { AccountMenuAction, accountChip, accountControlView, logoutNotice, maskEmail } from './ui/auth-logic';
import { createDiffButton } from './ui/difficulty-ui';
import { DebugPanel } from './ui/debug-panel';
import { showDecorSheet } from './ui/decor-sheet';
import { showConfirmReset, showInfo, showPickDifficulty } from './ui/dialogs';
import { GameScreen } from './ui/game-screen';
import { showHowToPlay } from './ui/how-to-play';
import { buildLevelMapView } from './ui/level-map';
import { drawLevelThumb } from './ui/level-thumb';
import { ENDING_CONTINUE_R2, ENDING_DIALOGUE, ENDING_DIALOGUE_R2, PAINTINGS } from './data/story';
import { showDialogue, showEndingContinue, showPainting } from './ui/story-overlay';
import { MenuBackdrop } from './ui/menu-backdrop';
import { villageScene } from './ui/scene';
import { INITIAL_SCREEN, ScreenName, activateScreen } from './ui/screen-switch';
import { LossStreak } from './game/loss-streak';

class App {
  /** Kho lưu của Khách + trạng thái đồng bộ; đổi local ↔ session ở src/data/account-config.ts */
  private readonly storage = guestStorage();
  private save = new SaveStore(this.storage);
  private account!: AccountSession;
  private accountControl: AccountControl | null = null;
  private accountChipEl: HTMLElement | null = null;
  private root: HTMLElement;
  private fader: HTMLElement;
  private toastLayer: HTMLElement;
  private screens: Record<ScreenName, HTMLElement>;
  private current: ScreenName = 'menu';
  private gameScreen: GameScreen;
  private menuMuteBtn!: HTMLButtonElement;
  private menuReducedBtn!: HTMLButtonElement;
  private readonly effects = new EffectsGovernor({
    setting: () => this.save.data.reducedEffects,
    prefersReducedMotion: () => window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false,
  });
  private levelCards: HTMLElement;
  private regionBar: HTMLElement;
  private selectedRegion: RegionId | null = null;
  private levelViewToggle!: HTMLButtonElement;
  private levelViewMode: 'map' | 'cards' = FEATURES.mapSelectPainting ? 'map' : 'cards';
  private diffBar: HTMLElement;
  private readonly lossStreak = new LossStreak();
  private transitioning = false;
  private debug = new URLSearchParams(location.search).get('debug') === '1';
  private debugPanel: DebugPanel | null = null;

  constructor(root: HTMLElement) {
    this.root = root;
    document.documentElement.style.setProperty('--paper-tex', `url(${paperTexture().toDataURL()})`);
    audio.muted = this.save.data.muted;

    this.gameScreen = new GameScreen({
      goLevels: () => this.show('levels'),
      goMenu: () => this.show('menu'),
      startLevel: (id) => this.startLevel(id),
      toggleMute: () => this.toggleMute(),
      isMuted: () => this.save.data.muted,
      effects: this.effects,
      toggleReducedEffects: () => this.toggleReducedEffects(),
      toast: (m) => this.toast(m),
      showHowToPlay: () => showHowToPlay(this.root),
      recordWin: (lvl, diff, stars) => {
        this.lossStreak.reset();
        const res = this.save.recordWin(lvl, diff, stars);
        if (res.unlockedLevel) this.toast(`Đã mở khoá Màn ${res.unlockedLevel}`);
        if (res.unlockedNightmare && FEATURES.nightmareEnabled) this.toast('Đã mở độ khó Ác mộng');
      },
      recordLoss: (lvl, diff) => this.recordLoss(lvl, diff),
      playEasy: (lvl) => {
        this.save.setDifficulty('easy');
        this.startLevel(lvl);
      },
      levelStarted: (lvl, diff) => {
        this.save.recordAttempt(lvl, diff);
      },
      tutorialSeen: () => this.save.data.tutorialSeen,
      markTutorialSeen: () => this.save.setTutorialSeen(),
      enemyCardSeen: (k) => this.save.data.enemyCardsSeen[k],
      markEnemyCardSeen: (k) => this.save.setEnemyCardSeen(k),
      storySeen: (k) => this.save.data.storySeen[k],
      markStorySeen: (k) => this.save.setStorySeen(k),
      hintSeen: (k) => this.save.data.hintsSeen[k],
      markHintSeen: (k) => this.save.setHintSeen(k),
      playEndingSequence: (levelId) => void this.playEndingSequence(levelId),
    });

    this.levelCards = h('div', { class: 'level-cards' });
    this.regionBar = h('div', { class: 'region-bar', role: 'tablist', 'aria-label': 'Vùng bản đồ' });
    this.diffBar = h('div', { class: 'diff-bar', role: 'radiogroup', 'aria-label': 'Độ khó' });
    this.screens = {
      menu: this.buildMenu(),
      levels: this.buildLevels(),
      game: this.gameScreen.root,
    };
    this.fader = h('div', { class: 'fader' });
    this.toastLayer = h('div', { class: 'toast-layer', 'aria-live': 'polite' });
    const rotate = h('div', { class: 'rotate-overlay' },
      h('div', { class: 'rotate-icon', html: ICON.rotate }),
      h('div', { class: 'rotate-text' }, 'Xoay ngang màn hình để chơi'));
    root.append(this.screens.menu, this.screens.levels, this.screens.game, this.toastLayer, this.fader, rotate);
    activateScreen(this.screens, INITIAL_SCREEN);
    this.syncMute();
    this.syncReducedEffects();
    this.setupAccount();

    this.bindGlobal();
    if (this.debug) {
      this.debugPanel = this.buildDebug();
      (window as unknown as { __ttlt: unknown }).__ttlt = { app: this, screen: this.gameScreen, save: this.save };
      if (new URLSearchParams(location.search).get('shot') === 'decor') showDecorSheet(document.body);
    }
    let last = performance.now();
    const loop = (now: number): void => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (this.current === 'game') this.gameScreen.frame(dt);
      this.debugPanel?.trackFps(dt, now);
      requestAnimationFrame(loop);
    };
    requestAnimationFrame(loop);
  }

  // ───────────────────────── Màn hình ─────────────────────────

  private show(name: ScreenName, before?: () => void): void {
    if (this.transitioning) return;
    this.transitioning = true;
    audio.play('click');
    this.fader.classList.add('on');
    window.setTimeout(() => {
      if (this.current === 'game' && name !== 'game') this.gameScreen.leave();
      before?.();
      if (name === 'levels') this.renderLevelCards();
      if (name !== 'game') audio.setMood('menu');
      activateScreen(this.screens, name);
      this.current = name;
      if (name === 'game') this.gameScreen.layout();
      this.syncMute();
      this.fader.classList.remove('on');
      window.setTimeout(() => {
        this.transitioning = false;
      }, 180);
    }, 180);
  }

  /** Ghi một lần thua; true = gợi ý "Chơi ở Dễ" (thua 2 lần liền cùng màn ở Thường, mỗi màn một lần — V1-GPL-06). */
  private recordLoss(level: number, diff: Difficulty): boolean {
    this.lossStreak.recordLoss(level, diff);
    const suggest = FEATURES.easySuggest && this.lossStreak.shouldSuggestEasy(level, diff)
      && !this.save.data.easySuggested[level - 1];
    if (suggest) this.save.markEasySuggested(level);
    return suggest;
  }

  private startLevel(id: number): void {
    if (id > this.save.data.unlocked) {
      this.toast(`Hoàn thành Màn ${id - 1} để mở khoá`);
      audio.play('deny');
      return;
    }
    // V1-DIFF-03: lần đầu chưa từng chọn độ khó → hỏi trước khi vào trận
    if (this.save.data.difficulty === null) {
      this.pickDifficultyDialog(() => this.startLevel(id));
      return;
    }
    const diff = this.difficulty();
    this.show('game', () => this.gameScreen.start(id, diff));
  }

  /** V1-STORY-05: thắng Màn 4 lần đầu → thoại kết + Tranh 2 → mở Vùng 2; thắng Màn 8 → thoại kết Vùng 2 + Còn tiếp Vùng 3. */
  private async playEndingSequence(levelId: number): Promise<void> {
    if (levelId === 4) {
      this.save.setStorySeen('ending');
      await showDialogue(this.root, ENDING_DIALOGUE);
      await showPainting(this.root, art, PAINTINGS.ending);
      this.selectedRegion = 2;
      this.toast('Đã mở Vùng 2 · Núi rừng!');
      this.show('levels');
      return;
    }
    this.save.setStorySeen('ending2');
    await showDialogue(this.root, ENDING_DIALOGUE_R2);
    await showEndingContinue(this.root, ENDING_CONTINUE_R2);
    this.show('menu');
  }

  /** Từ hộp thoại Cách chơi: vào Màn 1 và chạy lại hướng dẫn từng bước dù đã xem. */
  private replayTutorial(): void {
    this.show('game', () => this.gameScreen.start(1, this.difficulty(), true));
  }

  // ───────────────────────── Độ khó (V1-DIFF) ─────────────────────────

  private nightmareOpen(): boolean {
    return FEATURES.nightmareEnabled && this.save.data.nightmareUnlocked;
  }

  /** Độ khó đang dùng: đã chọn (Ác mộng chỉ khi còn mở), mặc định Thường. */
  private difficulty(): Difficulty {
    const d = this.save.data.difficulty ?? 'normal';
    return d === 'nightmare' && !this.nightmareOpen() ? 'normal' : d;
  }

  /** Các độ khó hiển thị (cờ C3 tắt → ẩn Ác mộng). */
  private visibleDifficulties(): Difficulty[] {
    return DIFFICULTY_ORDER.filter((d) => d !== 'nightmare' || FEATURES.nightmareEnabled);
  }

  private diffButton(d: Difficulty, selected: boolean, onPick: (d: Difficulty) => void): HTMLButtonElement {
    return createDiffButton({
      difficulty: d,
      selected,
      locked: d === 'nightmare' && !this.nightmareOpen(),
      onPick,
      onLockedClick: (hint) => this.toast(hint),
    });
  }

  private renderDiffBar(): void {
    const cur = this.difficulty();
    this.diffBar.innerHTML = '';
    for (const d of this.visibleDifficulties()) {
      this.diffBar.append(this.diffButton(d, d === cur, (pick) => {
        this.save.setDifficulty(pick);
        this.renderLevelCards();
      }));
    }
  }

  private pickDifficultyDialog(then: () => void): void {
    showPickDifficulty(this.root, {
      visible: this.visibleDifficulties(),
      makeButton: (d, selected, onPick) => this.diffButton(d, selected, onPick),
      onPicked: (d) => {
        this.save.setDifficulty(d);
        then();
      },
    });
  }

  private buildMenu(): HTMLElement {
    this.menuMuteBtn = button('', 'secondary', () => this.toggleMute());
    this.menuReducedBtn = button('', 'secondary', () => this.toggleReducedEffects());
    this.accountChipEl = FEATURES.accounts ? h('div', { class: 'account-chip', role: 'status' }) : null;
    this.accountControl = FEATURES.accounts
      ? new AccountControl({ login: () => this.openLoginDialog(), menuAction: (action) => this.onAccountMenuAction(action) })
      : null;
    const title = h('div', { class: 'title-block' },
      h('div', { class: 'seal', 'aria-hidden': 'true' }, h('span', {}, 'Làng'), h('span', {}, 'Tre')),
      h('h1', { class: 'game-title' }, h('span', { class: 't1' }, 'Thủ Thành'), h('span', { class: 't2' }, 'Làng Tre')),
      h('p', { class: 'tagline' }, 'Dựng tre, giăng luỹ, giữ đình làng qua một đêm trăng tròn'),
      this.accountChipEl,
    );
    const actions = h('div', { class: 'menu-actions' },
      button(`${ICON.play}<span>Chơi</span>`, 'primary big', () => this.startLevel(this.save.data.unlocked)),
      button(`${ICON.map}<span>Chọn màn</span>`, 'secondary', () => this.show('levels')),
      h('div', { class: 'menu-tools' },
        button(`${ICON.help}<span>Cách chơi</span>`, 'tool', () => showHowToPlay(this.root, { onReplayTutorial: () => this.replayTutorial() })),
        button(`${ICON.info}<span>Thông tin</span>`, 'tool', () => showInfo(this.root)),
      ),
      this.menuMuteBtn,
      this.menuReducedBtn,
      button(`${ICON.trash}<span>Xoá tiến trình</span>`, 'quiet', () => this.confirmReset()),
    );
    const backdrop = FEATURES.menuScene ? new MenuBackdrop(art) : null;
    const screen = h('section', { class: 'screen screen-menu', 'aria-label': 'Menu chính' },
      h('div', { class: 'scene', html: villageScene() }),
      backdrop?.el,
      h('div', { class: 'scene-paper' }),
      this.accountControl ? this.accountControl.el : null,
      h('div', { class: 'menu-wrap' }, title, actions),
      h('div', { class: 'menu-foot' }, 'Bản demo · Âm thanh tổng hợp bằng Web Audio'),
    );
    backdrop?.load(screen);
    return screen;
  }

  private buildLevels(): HTMLElement {
    this.levelViewToggle = button('', 'secondary small levels-mode-btn', () => {
      this.levelViewMode = this.levelViewMode === 'map' ? 'cards' : 'map';
      audio.play('click');
      this.renderLevelCards();
    });
    return h('section', { class: 'screen screen-levels', 'aria-label': 'Chọn màn' },
      h('div', { class: 'scene dim', html: villageScene() }),
      h('div', { class: 'scene-paper' }),
      h('div', { class: 'levels-wrap' },
        h('div', { class: 'levels-head' },
          button(`${ICON.back}<span>Menu chính</span>`, 'secondary small', () => this.show('menu')),
          h('h2', { class: 'levels-title' }, 'Chọn màn'),
          FEATURES.mapSelectPainting ? this.levelViewToggle : h('span', { class: 'levels-spacer' }),
        ),
        this.diffBar,
        this.regionBar,
        this.levelCards,
      ),
    );
  }

  private currentRegion(): RegionId {
    if (this.selectedRegion) return this.selectedRegion;
    const lv = LEVELS.find((l) => l.id === this.save.data.unlocked);
    return lv?.region ?? 1;
  }

  private renderRegionBar(diffStars: number[]): void {
    const active = this.currentRegion();
    const unlocked = this.save.data.unlocked;
    this.regionBar.innerHTML = '';
    for (const r of REGIONS) {
      const regionLevels = LEVELS.filter((l) => l.region === r.id);
      const earned = regionLevels.reduce((sum, l) => sum + (diffStars[l.id - 1] ?? 0), 0);
      const maxStars = regionLevels.length * 3;
      const firstId = regionLevels[0]?.id ?? 1;
      const isLocked = unlocked < firstId;
      const selected = r.id === active;
      const tab = h('button', {
        type: 'button',
        role: 'tab',
        class: `region-tab${selected ? ' selected' : ''}${isLocked ? ' locked-hint' : ''}`,
        'aria-selected': String(selected),
      },
        h('span', { class: 'region-tab-name' },
          isLocked ? h('span', { class: 'region-lock', html: ICON.lock }) : null,
          r.name,
        ),
        h('span', { class: 'region-tab-meta' }, `${r.rangeLabel} · ${earned}/${maxStars}★`),
      );
      tab.addEventListener('click', () => {
        if (this.selectedRegion === r.id) return;
        this.selectedRegion = r.id;
        audio.play('click');
        this.renderLevelCards();
      });
      this.regionBar.append(tab);
    }
  }

  private renderLevelCards(): void {
    const d = this.save.data;
    const diffStars = d.stars[this.difficulty()];
    this.renderDiffBar();
    this.renderRegionBar(diffStars);
    const activeRegion = this.currentRegion();
    const regionLevels = LEVELS.filter((l) => l.region === activeRegion);
    const useMap = FEATURES.mapSelectPainting && activeRegion === 1 && this.levelViewMode === 'map';
    if (this.levelViewToggle) {
      this.levelViewToggle.innerHTML = `<span>${useMap ? 'Dạng thẻ' : 'Dạng bản đồ'}</span>`;
    }
    this.levelCards.innerHTML = '';
    this.levelCards.classList.toggle('is-map', useMap);
    const onLocked = (id: number, el: HTMLElement): void => {
      audio.play('deny');
      this.toast(`Hoàn thành Màn ${id - 1} để mở khoá`);
      el.classList.remove('shake');
      void el.offsetWidth;
      el.classList.add('shake');
    };
    if (useMap) {
      this.levelCards.append(buildLevelMapView({
        levels: regionLevels,
        unlocked: d.unlocked,
        stars: diffStars,
        art,
        onSelect: (id) => this.startLevel(id),
        onLocked,
        onFallback: () => {
          this.levelViewMode = 'cards';
          this.renderLevelCards();
        },
      }));
      return;
    }
    for (const L of regionLevels) {
      const locked = L.id > d.unlocked;
      const stars = h('div', { class: 'stars' });
      for (let k = 0; k < 3; k++) stars.append(h('span', { class: `star-slot${k < diffStars[L.id - 1] ? ' on' : ''}`, html: ICON.star }));
      const thumb = h('canvas', { class: 'level-thumb' });
      drawLevelThumb(thumb, L.id);
      const card = h('button', { type: 'button', class: `level-card panel${locked ? ' locked' : ''}`, 'aria-disabled': String(locked) },
        h('div', { class: 'level-no' }, `Màn ${L.id}`),
        h('div', { class: 'thumb-wrap' }, thumb, locked ? h('div', { class: 'lock', html: ICON.lock }) : null),
        h('div', { class: 'level-name' }, L.name),
        h('div', { class: 'level-sub' }, L.subtitle),
        stars,
      );
      card.addEventListener('click', () => {
        if (locked) { onLocked(L.id, card); return; }
        this.startLevel(L.id);
      });
      this.levelCards.append(card);
    }
  }

  // ───────────────────────── Âm thanh / tiến trình ─────────────────────────

  private toggleMute(): void {
    const m = !this.save.data.muted;
    this.save.setMuted(m);
    audio.setMuted(m);
    if (!m) audio.play('click');
    this.syncMute();
  }

  private syncMute(): void {
    const m = this.save.data.muted;
    this.menuMuteBtn.innerHTML = `${m ? ICON.soundOff : ICON.soundOn}<span>Âm thanh: ${m ? 'Tắt' : 'Bật'}</span>`;
    this.menuMuteBtn.setAttribute('aria-pressed', String(!m));
    this.gameScreen.syncMute();
  }

  /** V1-VIS-04: đảo "Giảm hiệu ứng" (lưu rõ bật/tắt), áp ngay không cần tải lại. */
  private toggleReducedEffects(): void {
    this.save.setReducedEffects(this.effects.userReduced ? 'off' : 'on');
    audio.play('click');
    this.syncReducedEffects();
  }

  private syncReducedEffects(): void {
    const on = this.effects.userReduced;
    this.menuReducedBtn.innerHTML = `<span>Giảm hiệu ứng: ${on ? 'Bật' : 'Tắt'}</span>`;
    this.menuReducedBtn.setAttribute('aria-pressed', String(on));
    this.gameScreen.syncReducedEffects();
  }

  private confirmReset(): void {
    showConfirmReset(this.root, () => {
      this.save.reset();
      this.syncMute();
      if (this.current === 'levels') this.renderLevelCards();
      this.toast('Đã xoá tiến trình');
    }, this.account.state.kind === 'user');
  }

  // ───────────────────────── Tài khoản + đồng bộ ─────────────────────────

  private setupAccount(): void {
    const { session } = createAccountSession({
      api: new HttpAccountApi(),
      save: this.save,
      stateStore: new SyncStateStore(this.storage),
      clock: browserClock,
      hooks: {
        changed: () => this.syncAccountUi(),
        progressReplaced: () => this.onProgressReplaced(),
        notice: (m) => this.toast(m),
        askForeignProgress: (previousOwner) => new Promise((resolve) => {
          showForeignProgressDialog(this.root, { previousOwnerLabel: maskEmail(previousOwner), choose: resolve });
        }),
      },
    });
    this.account = session;
    this.syncAccountUi();
    if (FEATURES.accounts) void session.restore();
  }

  private openLoginDialog(): void {
    showAuthDialog(this.root, {
      submit: (mode, identifier, password, username) => (mode === 'login'
        ? this.account.login(identifier, password)
        : this.account.register(identifier, password, username || undefined)),
      done: (mode, outcome) => {
        if (outcome === 'entered') this.toast(mode === 'login' ? 'Đã đăng nhập' : 'Đã tạo tài khoản và đăng nhập');
      },
    });
  }

  private onAccountMenuAction(action: AccountMenuAction): void {
    if (action === 'set-username') {
      showUsernameDialog(this.root, {
        submit: (username) => this.account.setUsername(username),
        done: () => this.toast('Đã lưu tên đăng nhập'),
      });
      return;
    }
    showLogoutDialog(this.root, {
      choose: (keepLocal) => {
        void this.account.logout(keepLocal).then((outcome) => this.toast(logoutNotice(outcome, keepLocal)));
      },
    });
  }

  /** Vẽ lại nhãn tài khoản (dưới tiêu đề) + nút tài khoản ở góc menu. */
  private syncAccountUi(): void {
    const control = this.accountControl;
    const chip = this.accountChipEl;
    if (!control || !chip) return;
    control.update(accountControlView(this.account.state));
    const view = accountChip(this.account.state, this.account.syncStatus);
    chip.textContent = view.text;
    chip.dataset.sync = view.sync;
  }

  /** Tiến trình trên máy vừa bị thay (hợp nhất với server / xoá ở máy khác): vẽ lại những gì phụ thuộc save. */
  private onProgressReplaced(): void {
    audio.setMuted(this.save.data.muted);
    this.syncMute();
    this.syncReducedEffects();
    if (this.current === 'levels') this.renderLevelCards();
  }

  toast(msg: string): void {
    const existing = [...this.toastLayer.children].find((c) => c.textContent === msg);
    existing?.remove();
    const t = h('div', { class: 'toast' }, msg);
    this.toastLayer.append(t);
    while (this.toastLayer.children.length > 3) this.toastLayer.firstElementChild?.remove();
    window.setTimeout(() => t.classList.add('out'), 1500);
    window.setTimeout(() => t.remove(), 1900);
  }

  // ───────────────────────── Sự kiện toàn cục ─────────────────────────

  private bindGlobal(): void {
    const unlock = (): void => audio.unlock();
    window.addEventListener('pointerdown', unlock, { capture: true });
    window.addEventListener('keydown', unlock, { capture: true });
    window.addEventListener('keydown', (ev) => {
      if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
      if (document.querySelector('.dialog-overlay')) return;
      if (this.current === 'game' && !this.transitioning) {
        if (this.gameScreen.key(ev)) ev.preventDefault();
      } else if (ev.key === 'Escape' && this.current === 'levels') {
        this.show('menu');
      }
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (this.current === 'game') this.gameScreen.autoPause();
        audio.suspend(true);
        void this.account.flush();
      } else {
        audio.suspend(false);
      }
    });
    window.addEventListener('online', () => void this.account.flush());
    window.addEventListener('pagehide', () => void this.account.flush());
    window.addEventListener('blur', () => {
      if (this.current === 'game') this.gameScreen.autoPause();
    });
    // Chặn zoom/cuộn/menu ngữ cảnh trên cảm ứng (UI-12)
    document.addEventListener('contextmenu', (ev) => ev.preventDefault());
    document.addEventListener('gesturestart', (ev) => ev.preventDefault());
    document.addEventListener('dblclick', (ev) => ev.preventDefault());
    document.addEventListener('touchmove', (ev) => {
      if ((ev.target as HTMLElement).closest('.scrollable')) return;
      ev.preventDefault();
    }, { passive: false });
    window.addEventListener('resize', () => this.gameScreen.layout());
  }

  // ───────────────────────── Debug (?debug=1) ─────────────────────────

  private buildDebug(): DebugPanel {
    const panel = new DebugPanel({
      currentGame: () => this.gameScreen.game,
      unlockAllLevels: () => this.save.unlockAll(),
      unlockNightmare: () => this.save.unlockNightmare(),
      setDifficulty: (d) => this.save.setDifficulty(d),
      resetSeenFlags: () => this.save.resetSeenFlags(),
      refreshLevels: () => {
        if (this.current === 'levels') this.renderLevelCards();
      },
      toast: (m) => this.toast(m),
      effects: this.effects,
    });
    this.root.append(panel.el);
    return panel;
  }
}

const rootEl = document.getElementById('app');
if (rootEl) {
  const fontLoads = document.fonts
    ? Promise.all([
      document.fonts.load('400 16px "Sarabun"', 'Tiếng Việt Ẵm Ổ Ữ Ậ'),
      document.fonts.load('600 16px "Sarabun"', 'Tiếng Việt Ẵm Ổ Ữ Ậ'),
      document.fonts.load('800 16px "Sarabun"', 'Tiếng Việt Ẵm Ổ Ữ Ậ'),
      document.fonts.load('400 16px "Alfa Slab One"', 'Thủ Thành Làng Tre Ẵm Ổ Ữ Ậ'),
    ]).catch(() => undefined)
    : Promise.resolve();
  void Promise.race([
    fontLoads,
    new Promise((r) => window.setTimeout(r, 1200)),
  ]).then(() => {
    new App(rootEl);
    document.body.classList.add('ready');
  });
}
