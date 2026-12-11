import './fonts.css';
import './styles.css';
import { audio } from './core/audio';
import { SaveStore } from './core/save';
import { DIFFICULTIES, DIFFICULTY_ORDER, Difficulty, NIGHTMARE_LOCK_HINT } from './data/difficulty';
import { ART } from './data/art';
import { CREDITS } from './data/credits';
import { FEATURES } from './data/features';
import { LEVELS } from './data/levels';
import { art } from './art';
import { paperTexture } from './game/terrain';
import { parseMap } from './game/grid';
import { drawTerrain } from './game/terrain';
import { ICON, button, h } from './ui/dom';
import { GameScreen, iconUrl } from './ui/game-screen';
import { MenuBackdrop } from './ui/menu-backdrop';
import { villageScene } from './ui/scene';

type ScreenName = 'menu' | 'levels' | 'game';

class App {
  private save = new SaveStore();
  private root: HTMLElement;
  private fader: HTMLElement;
  private toastLayer: HTMLElement;
  private screens: Record<ScreenName, HTMLElement>;
  private current: ScreenName = 'menu';
  private gameScreen: GameScreen;
  private menuMuteBtn!: HTMLButtonElement;
  private levelCards: HTMLElement;
  private diffBar: HTMLElement;
  private transitioning = false;
  private debug = new URLSearchParams(location.search).get('debug') === '1';
  private fpsEl: HTMLElement | null = null;
  private fpsSamples: number[] = [];
  private fpsLong: { t: number; f: number }[] = [];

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
      toast: (m) => this.toast(m),
      recordWin: (lvl, diff, stars) => {
        const res = this.save.recordWin(lvl, diff, stars);
        if (res.unlockedLevel) this.toast(`Đã mở khoá Màn ${res.unlockedLevel}`);
        if (res.unlockedNightmare && FEATURES.nightmareEnabled) this.toast('Đã mở độ khó Ác mộng');
      },
      levelStarted: (lvl, diff) => {
        this.save.recordAttempt(lvl, diff);
      },
      tutorialSeen: () => this.save.data.tutorialSeen,
      markTutorialSeen: () => this.save.setTutorialSeen(),
      enemyCardSeen: (k) => this.save.data.enemyCardsSeen[k],
      markEnemyCardSeen: (k) => this.save.setEnemyCardSeen(k),
    });

    this.levelCards = h('div', { class: 'level-cards' });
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
    for (const k of Object.keys(this.screens) as ScreenName[]) this.screens[k].classList.toggle('active', k === 'menu');
    this.syncMute();

    this.bindGlobal();
    if (this.debug) {
      this.buildDebug();
      (window as unknown as { __ttlt: unknown }).__ttlt = { app: this, screen: this.gameScreen, save: this.save };
    }
    let last = performance.now();
    const loop = (now: number): void => {
      const dt = Math.min(0.25, (now - last) / 1000);
      last = now;
      if (this.current === 'game') this.gameScreen.frame(dt);
      if (this.fpsEl) this.trackFps(dt, now);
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
      for (const k of Object.keys(this.screens) as ScreenName[]) this.screens[k].classList.toggle('active', k === name);
      this.current = name;
      if (name === 'game') this.gameScreen.layout();
      this.syncMute();
      this.fader.classList.remove('on');
      window.setTimeout(() => {
        this.transitioning = false;
      }, 180);
    }, 180);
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
    const def = DIFFICULTIES[d];
    const locked = d === 'nightmare' && !this.nightmareOpen();
    const b = h('button', {
      type: 'button',
      class: `diff-btn diff-${d}${selected ? ' selected' : ''}${locked ? ' locked' : ''}`,
      role: 'radio',
      'aria-checked': String(selected),
      'aria-disabled': String(locked),
    },
    h('span', { class: 'diff-name' }, locked ? h('span', { class: 'diff-lock', html: ICON.lock }) : null, def.label),
    h('span', { class: 'diff-desc' }, locked ? NIGHTMARE_LOCK_HINT : def.desc));
    b.addEventListener('click', () => {
      if (locked) {
        audio.play('deny');
        this.toast(NIGHTMARE_LOCK_HINT);
        return;
      }
      audio.play('click');
      onPick(d);
    });
    return b;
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
    audio.play('click');
    const overlay = h('div', { class: 'overlay dialog-overlay', tabindex: '-1' });
    const close = (): void => {
      overlay.classList.add('closing');
      window.setTimeout(() => overlay.remove(), 160);
    };
    const list = h('div', { class: 'diff-bar col' });
    let focusEl: HTMLButtonElement | null = null;
    for (const d of this.visibleDifficulties()) {
      const b = this.diffButton(d, d === 'normal', (pick) => {
        this.save.setDifficulty(pick);
        close();
        then();
      });
      if (d === 'normal') focusEl = b;
      list.append(b);
    }
    const cancel = button('<span>Huỷ</span>', 'secondary', () => {
      audio.play('click');
      close();
    });
    overlay.append(h('div', { class: 'modal panel', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Chọn độ khó' },
      h('h2', { class: 'modal-title' }, 'Chọn độ khó'),
      h('p', { class: 'modal-sub' }, 'Đổi lại được bất cứ lúc nào ở màn Chọn màn.'),
      list,
      h('div', { class: 'modal-actions' }, cancel),
    ));
    overlay.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') close();
    });
    this.root.append(overlay);
    (focusEl ?? cancel).focus();
  }

  private buildMenu(): HTMLElement {
    this.menuMuteBtn = button('', 'secondary', () => this.toggleMute());
    const title = h('div', { class: 'title-block' },
      h('div', { class: 'seal', 'aria-hidden': 'true' }, h('span', {}, 'Làng'), h('span', {}, 'Tre')),
      h('h1', { class: 'game-title' }, h('span', { class: 't1' }, 'Thủ Thành'), h('span', { class: 't2' }, 'Làng Tre')),
      h('p', { class: 'tagline' }, 'Dựng tre, giăng luỹ, giữ đình làng qua một đêm trăng tròn'),
    );
    const actions = h('div', { class: 'menu-actions' },
      button(`${ICON.play}<span>Chơi</span>`, 'primary big', () => this.startLevel(this.save.data.unlocked)),
      button(`${ICON.map}<span>Chọn màn</span>`, 'secondary', () => this.show('levels')),
      this.menuMuteBtn,
      h('div', { class: 'menu-row' },
        button('<span>Thông tin</span>', 'ghost', () => this.openInfo()),
        button(`${ICON.trash}<span>Xoá tiến trình</span>`, 'ghost', () => this.confirmReset()),
      ),
    );
    const backdrop = FEATURES.menuScene ? new MenuBackdrop(art) : null;
    const screen = h('section', { class: 'screen screen-menu', 'aria-label': 'Menu chính' },
      h('div', { class: 'scene', html: villageScene() }),
      backdrop?.el,
      h('div', { class: 'scene-paper' }),
      h('div', { class: 'menu-wrap' }, title, actions),
      h('div', { class: 'menu-foot' }, 'Bản demo · Âm thanh tổng hợp bằng Web Audio'),
    );
    backdrop?.load(screen);
    return screen;
  }

  private buildLevels(): HTMLElement {
    return h('section', { class: 'screen screen-levels', 'aria-label': 'Chọn màn' },
      h('div', { class: 'scene dim', html: villageScene() }),
      h('div', { class: 'scene-paper' }),
      h('div', { class: 'levels-wrap' },
        h('div', { class: 'levels-head' },
          button(`${ICON.back}<span>Menu chính</span>`, 'secondary small', () => this.show('menu')),
          h('h2', { class: 'levels-title' }, 'Chọn màn'),
          h('span', { class: 'levels-spacer' }),
        ),
        this.diffBar,
        this.levelCards,
      ),
    );
  }

  private renderLevelCards(): void {
    const d = this.save.data;
    const diffStars = d.stars[this.difficulty()];
    this.renderDiffBar();
    this.levelCards.innerHTML = '';
    for (const L of LEVELS) {
      const locked = L.id > d.unlocked;
      const stars = h('div', { class: 'stars' });
      for (let k = 0; k < 3; k++) stars.append(h('span', { class: `star-slot${k < diffStars[L.id - 1] ? ' on' : ''}`, html: ICON.star }));
      const thumb = h('canvas', { class: 'level-thumb' });
      drawThumb(thumb, L.id);
      const card = h('button', { type: 'button', class: `level-card panel${locked ? ' locked' : ''}`, 'aria-disabled': String(locked) },
        h('div', { class: 'level-no' }, `Màn ${L.id}`),
        h('div', { class: 'thumb-wrap' }, thumb, locked ? h('div', { class: 'lock', html: ICON.lock }) : null),
        h('div', { class: 'level-name' }, L.name),
        h('div', { class: 'level-sub' }, L.subtitle),
        stars,
      );
      card.addEventListener('click', () => {
        if (locked) {
          audio.play('deny');
          this.toast(`Hoàn thành Màn ${L.id - 1} để mở khoá`);
          card.classList.remove('shake');
          void card.offsetWidth;
          card.classList.add('shake');
          return;
        }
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

  private confirmReset(): void {
    audio.play('click');
    const overlay = h('div', { class: 'overlay dialog-overlay' });
    const close = (): void => {
      overlay.classList.add('closing');
      window.setTimeout(() => overlay.remove(), 160);
    };
    const yes = button(`${ICON.trash}<span>Xoá</span>`, 'danger', () => {
      this.save.reset();
      this.syncMute();
      if (this.current === 'levels') this.renderLevelCards();
      close();
      this.toast('Đã xoá tiến trình');
    });
    const no = button('<span>Huỷ</span>', 'secondary', () => {
      audio.play('click');
      close();
    });
    overlay.append(h('div', { class: 'modal panel', role: 'dialog', 'aria-modal': 'true' },
      h('h2', { class: 'modal-title' }, 'Xoá tiến trình?'),
      h('p', { class: 'modal-sub' }, 'Mọi màn đã mở, số sao ở mọi độ khó và độ khó đã chọn sẽ mất; hướng dẫn, truyện sẽ hiện lại từ đầu. Không thể hoàn tác.'),
      h('div', { class: 'modal-actions' }, no, yes),
    ));
    overlay.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') close();
    });
    this.root.append(overlay);
    no.focus();
  }

  /** Màn "Thông tin" (V1-REL-07): phiên bản, credits, quyền riêng tư, liên hệ. */
  private openInfo(): void {
    audio.play('click');
    const overlay = h('div', { class: 'overlay dialog-overlay', tabindex: '-1' });
    const close = (): void => {
      overlay.classList.add('closing');
      window.setTimeout(() => overlay.remove(), 160);
    };
    const link = (href: string, text: string): HTMLAnchorElement =>
      h('a', { href, target: '_blank', rel: 'noopener', class: 'info-link' }, text);
    const email = CREDITS.contactEmail.trim();
    const rows = h('dl', { class: 'about-list' },
      h('dt', {}, 'Phiên bản'), h('dd', {}, __APP_VERSION__),
      h('dt', {}, 'Font chữ'), h('dd', {}, ...CREDITS.fonts.flatMap((f, i) => [
        i ? h('br') : null, `${f.name} — `, link(f.file, f.license)])),
      ...(Object.keys(ART).length ? [h('dt', {}, 'Tranh minh hoạ'), h('dd', {}, CREDITS.artCredit)] : []),
      h('dt', {}, 'Người chơi thử'), h('dd', {}, CREDITS.playtesters.length ? CREDITS.playtesters.join(', ') : 'Đang cập nhật'),
      h('dt', {}, 'Quyền riêng tư'), h('dd', {}, link(CREDITS.privacyPath, 'Chính sách quyền riêng tư')),
      h('dt', {}, 'Liên hệ'), h('dd', {}, email ? h('a', { href: `mailto:${email}`, class: 'info-link' }, email) : 'Đang cập nhật'),
    );
    const ok = button('<span>Đóng</span>', 'primary', () => {
      audio.play('click');
      close();
    });
    overlay.append(h('div', { class: 'modal panel about scrollable', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Thông tin' },
      h('h2', { class: 'modal-title' }, 'Thông tin'),
      h('p', { class: 'modal-sub' }, `Thủ Thành Làng Tre. ${CREDITS.madeWith}`),
      rows,
      h('div', { class: 'modal-actions' }, ok),
    ));
    overlay.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape') close();
    });
    this.root.append(overlay);
    ok.focus();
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
      } else {
        audio.suspend(false);
      }
    });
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

  private buildDebug(): void {
    this.fpsEl = h('div', { class: 'debug-fps' }, 'FPS —');
    const g = () => this.gameScreen.game;
    const btn = (label: string, fn: () => void): HTMLButtonElement => button(`<span>${label}</span>`, 'debug-btn', fn);
    const title = h('button', { type: 'button', class: 'debug-title', title: 'Thu gọn / mở rộng' }, 'Debug −');
    const panel = h('div', { class: 'debug-panel' },
      title,
      this.fpsEl,
      btn('Mở khoá mọi màn', () => {
        this.save.unlockAll();
        if (this.current === 'levels') this.renderLevelCards();
        this.toast('Đã mở khoá mọi màn');
      }),
      btn('Mở Ác mộng', () => {
        this.save.unlockNightmare();
        if (this.current === 'levels') this.renderLevelCards();
        this.toast('Đã mở Ác mộng');
      }),
      h('div', { class: 'debug-row' }, ...DIFFICULTY_ORDER.map((d) => btn(DIFFICULTIES[d].label, () => {
        if (d === 'nightmare') this.save.unlockNightmare();
        this.save.setDifficulty(d);
        if (this.current === 'levels') this.renderLevelCards();
        this.toast(`Độ khó: ${DIFFICULTIES[d].label} (áp từ trận sau)`);
      }))),
      btn('+500 tre', () => g()?.debugAddBamboo(500)),
      btn('Hồi chiêu kỹ năng ngay', () => g()?.debugResetCooldowns()),
      btn('Đặt lại cờ đã xem', () => {
        this.save.resetSeenFlags();
        this.toast('Đã đặt lại hướng dẫn / truyện / gợi ý');
      }),
      btn('Gây 1 lỗi JS thử', () => {
        window.setTimeout(() => {
          throw new Error('Lỗi thử từ bảng debug');
        }, 0);
      }),
      btn('Sinh 50 Chuột đồng', () => g()?.debugSpawnRats(50)),
      btn('Hạ toàn bộ quái', () => g()?.debugKillAll()),
    );
    title.addEventListener('click', () => {
      const c = panel.classList.toggle('collapsed');
      title.textContent = c ? 'Debug +' : 'Debug −';
    });
    this.root.append(panel);
  }

  private trackFps(dt: number, now: number): void {
    if (dt <= 0) return;
    this.fpsSamples.push(dt);
    if (this.fpsSamples.length >= 30) {
      const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
      this.fpsSamples.length = 0;
      this.fpsLong.push({ t: now, f: 1 / avg });
      while (this.fpsLong.length && now - this.fpsLong[0].t > 30000) this.fpsLong.shift();
      const longAvg = this.fpsLong.reduce((a, b) => a + b.f, 0) / this.fpsLong.length;
      const game = this.gameScreen.game;
      const info = game ? ` · quái ${game.aliveCount()} · công trình ${game.structures.length}` : '';
      this.fpsEl!.textContent = `FPS ${Math.round(1 / avg)} · TB 30s ${longAvg.toFixed(1)}${info}`;
    }
  }
}

function drawThumb(c: HTMLCanvasElement, id: number): void {
  const L = LEVELS.find((l) => l.id === id)!;
  const W = 240;
  const H = 144;
  c.width = W * 2;
  c.height = H * 2;
  const ctx = c.getContext('2d')!;
  ctx.scale((W * 2) / 1280, (H * 2) / 768);
  drawTerrain(ctx, parseMap(L.map), L.terrainSeed);
  const g = parseMap(L.map);
  const img = new Image();
  img.onload = () => ctx.drawImage(img, g.shrine.x * 64, g.shrine.y * 64, 128, 128);
  img.src = iconUrl('shrine', 128);
}

const rootEl = document.getElementById('app');
if (rootEl) {
  const fontLoads = document.fonts
    ? Promise.all([
      document.fonts.load('400 16px "Be Vietnam Pro"', 'Tiếng Việt'),
      document.fonts.load('600 16px "Be Vietnam Pro"', 'Tiếng Việt'),
      document.fonts.load('800 16px "Be Vietnam Pro"', 'Tiếng Việt'),
      document.fonts.load('800 16px "Playfair Display"', 'Thủ Thành Làng Tre'),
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
