import { art } from '../art';
import { audio } from '../core/audio';
import type { EnemyCardKey } from '../core/save';
import { GAME, SKILL_MO, SKILL_TRAU } from '../data/config';
import { DIFFICULTIES, Difficulty } from '../data/difficulty';
import { ENEMIES, EnemyKind } from '../data/enemies';
import { LEVELS } from '../data/levels';
import {
  BUILD_ORDER, BuildKind, PIT, SPIKE, TOWERS, WALL, buildCost, buildName, isTowerKind,
} from '../data/towers';
import type { EffectsGovernor } from '../game/effects';
import { Game, GameEvent, PlaceCheck, Structure } from '../game/game';
import { BattleStats } from '../game/battle-stats';
import { buildResultSummary } from '../game/result-summary';
import { FEATURES } from '../data/features';
import { placeWallDeltas, sellWallDeltas } from '../game/path-delta';
import { idx } from '../game/grid';
import { Renderer, ViewState } from '../game/render';
import { ICON, button, h, setText, toggleClass } from './dom';
import { iconUrl } from './icon-url';
import { EnemyIntroCards } from './enemy-card';
import { escapeAction } from './keys';
import { PathFeedback, PathHint, buildLabels } from './path-feedback';
import { buildResultModal } from './result-overlay';
import { Tutorial, TutorialSignal } from './tutorial';
import { buildLevel1Steps } from './tutorial-steps';

export interface GameHost {
  goLevels(): void;
  goMenu(): void;
  startLevel(id: number): void;
  toggleMute(): void;
  effects: EffectsGovernor;
  toggleReducedEffects(): void;
  isMuted(): boolean;
  toast(msg: string): void;
  recordWin(level: number, difficulty: Difficulty, stars: number): void;
  /** ghi một lần thua; true = nên gợi ý "Chơi ở Dễ" lần này (V1-GPL-06) */
  recordLoss(level: number, difficulty: Difficulty): boolean;
  /** đổi độ khó đã chọn sang Dễ và chơi lại màn */
  playEasy(level: number): void;
  levelStarted(level: number, difficulty: Difficulty): void;
  /** mở hộp thoại Cách chơi (từ bảng Tạm dừng) */
  showHowToPlay(): void;
  tutorialSeen(): boolean;
  markTutorialSeen(): void;
  enemyCardSeen(kind: EnemyCardKey): boolean;
  markEnemyCardSeen(kind: EnemyCardKey): void;
}

const STEP = 1 / GAME.tickRate;

function fmt(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(n < 1 ? 2 : 1).replace(/\.?0+$/, '').replace('.', ',');
}

export class GameScreen {
  readonly root: HTMLElement;
  game: Game | null = null;
  private renderer: Renderer;
  private board: HTMLElement;
  private frameEl: HTMLElement;
  private hudTop: HTMLElement;
  private canvas: HTMLCanvasElement;

  // HUD
  private hpPill: HTMLElement;
  private hpText: HTMLElement;
  private bambooPill: HTMLElement;
  private bambooText: HTMLElement;
  private waveText: HTMLElement;
  private diffTag: HTMLElement;
  private levelName: HTMLElement;
  private waveBtn: HTMLButtonElement;
  private waveLabel: HTMLElement;
  private waveSub: HTMLElement;
  private waveIcons: HTMLElement;
  private moBtn: HTMLButtonElement;
  private moFan: HTMLElement;
  private moTime: HTMLElement;
  private trauBtn: HTMLButtonElement;
  private trauFan: HTMLElement;
  private trauTime: HTMLElement;
  private speedBtn: HTMLButtonElement;
  private pauseBtn: HTMLButtonElement;
  private buildItems = new Map<BuildKind, HTMLButtonElement>();
  private tooltip: HTMLElement;
  private info: HTMLElement;
  private bossBar: HTMLElement;
  private bossFill: HTMLElement;
  private banner: HTMLElement;
  private pauseOverlay: HTMLElement;
  private pauseMuteBtn: HTMLButtonElement;
  private pauseReducedBtn: HTMLButtonElement;
  private resultOverlay: HTMLElement;
  private floatLayer: HTMLElement;
  private enemyCards: EnemyIntroCards;

  // Trạng thái
  private build: BuildKind | null = null;
  /** đang chọn vùng cho Gọi trâu (V1-SKL-02) */
  private targeting = false;
  private hover: { x: number; y: number } | null = null;
  private check: PlaceCheck | null = null;
  private selected: Structure | null = null;
  private paused = false;
  private speed: 1 | 2 = 1;
  private acc = 0;
  private realTime = 0;
  private resultShown = false;
  private stats: BattleStats | null = null;
  private overT = 0;
  private pathCache: { key: string; paths: number[][] } | null = null;
  private readonly pathFeedback = new PathFeedback();
  private previewHintCache: { key: string; hint: PathHint } | null = null;
  private readonly debugTiming = new URLSearchParams(location.search).get('debug') === '1';
  private wallsVersion = 0;
  private waveIconsFor = -2;
  private tutorial: Tutorial | null = null;
  private tooltipTimer = 0;
  private infoKey = '';
  private pointerStart: { id: number; x: number; y: number } | null = null;
  private lastHp: number = GAME.shrineHp;

  constructor(private host: GameHost) {
    this.canvas = h('canvas', { class: 'board-canvas', 'aria-label': 'Bản đồ trận đấu' });
    this.renderer = new Renderer(this.canvas);

    // Thanh trên
    this.hpText = h('span', { class: 'pill-value' }, '20/20');
    this.hpPill = h('div', { class: 'pill pill-hp', title: 'Máu đình làng' },
      h('img', { class: 'pill-icon', src: iconUrl('shrine'), alt: '' }), this.hpText);
    this.bambooText = h('span', { class: 'pill-value' }, '0');
    this.bambooPill = h('div', { class: 'pill pill-bamboo', title: 'Tre' },
      h('img', { class: 'pill-icon', src: iconUrl('bamboo'), alt: '' }), this.bambooText);
    this.waveText = h('span', { class: 'pill-value' }, 'Đợt 0/5');
    this.diffTag = h('span', { class: 'pill-diff' });
    const wavePill = h('div', { class: 'pill pill-wave' }, this.waveText, this.diffTag);
    this.levelName = h('div', { class: 'hud-level' });

    this.moFan = h('span', { class: 'mo-fan' });
    this.moTime = h('span', { class: 'mo-time' });
    this.moBtn = button('', 'hud-btn mo-btn', () => this.useMo(), { title: `${SKILL_MO.name} (Q)`, 'aria-label': SKILL_MO.name });
    this.moBtn.append(h('img', { src: iconUrl('mo'), alt: '' }), this.moFan, this.moTime, h('span', { class: 'key-hint' }, 'Q'));

    this.trauFan = h('span', { class: 'mo-fan' });
    this.trauTime = h('span', { class: 'mo-time' });
    this.trauBtn = button('', 'hud-btn mo-btn trau-btn hidden', () => this.toggleTrau(), {
      title: `${SKILL_TRAU.name} (${SKILL_TRAU.key.toUpperCase()})`, 'aria-label': SKILL_TRAU.name,
    });
    this.trauBtn.append(h('span', { class: 'skill-svg', html: ICON.buffalo }), this.trauFan, this.trauTime,
      h('span', { class: 'key-hint' }, SKILL_TRAU.key.toUpperCase()));

    this.waveLabel = h('span', { class: 'wave-label' });
    this.waveSub = h('span', { class: 'wave-sub' });
    this.waveIcons = h('span', { class: 'wave-icons' });
    this.waveBtn = button('', 'wave-btn', () => this.pressWave());
    this.waveBtn.append(h('span', { class: 'wave-text' }, this.waveLabel, this.waveSub), this.waveIcons);

    this.speedBtn = button(`${ICON.fast}<span>x1</span>`, 'hud-btn speed-btn', () => this.toggleSpeed(), { title: 'Tua nhanh (F)', 'aria-label': 'Tua nhanh' });
    this.pauseBtn = button(ICON.pause, 'hud-btn', () => this.togglePause(), { title: 'Tạm dừng (Esc / P)', 'aria-label': 'Tạm dừng' });

    const top = this.hudTop = h('header', { class: 'hud-top' },
      h('div', { class: 'hud-group' }, this.hpPill, this.bambooPill, wavePill),
      this.levelName,
      h('div', { class: 'hud-group hud-right' }, this.moBtn, this.trauBtn, this.waveBtn, this.speedBtn, this.pauseBtn),
    );

    // Thanh xây dựng
    const bar = h('nav', { class: 'buildbar', 'aria-label': 'Thanh xây dựng' });
    BUILD_ORDER.forEach((kind, i) => {
      const b = h('button', { type: 'button', class: 'build-item', 'data-kind': kind, 'aria-label': buildName(kind) },
        h('img', { class: 'build-icon', src: iconUrl(kind), alt: '' }),
        h('span', { class: 'build-name' }, buildName(kind)),
        h('span', { class: 'build-cost' }, h('img', { src: iconUrl('bamboo', 24), alt: '' }), `${buildCost(kind)}`),
        h('span', { class: 'key-hint' }, `${i + 1}`),
      );
      b.addEventListener('click', () => this.pickBuild(kind));
      b.addEventListener('mouseenter', () => this.showTooltip(kind, b));
      b.addEventListener('mouseleave', () => this.hideTooltip());
      b.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType !== 'mouse') {
          this.showTooltip(kind, b);
          this.tooltipTimer = 2.6;
        }
      });
      this.buildItems.set(kind, b);
      bar.append(b);
    });

    // Bàn chơi
    this.bossFill = h('div', { class: 'boss-fill' });
    this.bossBar = h('div', { class: 'boss-bar hidden' },
      h('div', { class: 'boss-name' }, h('img', { src: iconUrl('boss', 40), alt: '' }), ENEMIES.boss.name),
      h('div', { class: 'boss-track' }, this.bossFill),
    );
    this.banner = h('div', { class: 'banner' });
    this.info = h('div', { class: 'info-panel panel hidden' });
    this.floatLayer = h('div', { class: 'float-layer' });
    this.enemyCards = new EnemyIntroCards({
      art,
      // loại quái mới (Rắn độc) có thể chưa có trong EnemyKind của bản commit; renderIcon tự dự phòng theo kind
      fallbackIcon: (k) => iconUrl(k as EnemyKind, 96),
      isSeen: (k) => this.host.enemyCardSeen(k),
      markSeen: (k) => this.host.markEnemyCardSeen(k),
      canShow: () => this.tutorial === null,
    });
    this.frameEl = h('div', { class: 'board-frame' }, this.canvas);
    this.board = h('main', { class: 'board' }, this.frameEl, this.bossBar, this.banner, this.info, this.floatLayer, this.enemyCards.el);
    this.tooltip = h('div', { class: 'tooltip panel hidden', role: 'tooltip' });

    // Lớp phủ tạm dừng
    this.pauseMuteBtn = button('', 'secondary', () => {
      this.host.toggleMute();
      this.syncMute();
    });
    this.pauseReducedBtn = button('', 'secondary', () => {
      this.host.toggleReducedEffects();
    });
    this.pauseOverlay = h('div', { class: 'overlay hidden' },
      h('div', { class: 'modal panel' },
        h('h2', { class: 'modal-title' }, 'Tạm dừng'),
        h('p', { class: 'modal-sub' }, 'Làng đang chờ trưởng làng ra lệnh.'),
        h('div', { class: 'modal-actions col' },
          button(`${ICON.play}<span>Tiếp tục</span>`, 'primary', () => this.setPaused(false)),
          button(`${ICON.replay}<span>Chơi lại</span>`, 'secondary', () => this.restart()),
          button(`${ICON.map}<span>Chọn màn</span>`, 'secondary', () => this.host.goLevels()),
          button('<span>Cách chơi</span>', 'secondary', () => this.host.showHowToPlay(), { 'aria-label': 'Cách chơi' }),
          this.pauseMuteBtn,
          this.pauseReducedBtn,
        ),
      ),
    );
    this.resultOverlay = h('div', { class: 'overlay hidden' });

    this.root = h('section', { class: 'screen screen-game', 'aria-label': 'Trận đấu' },
      top,
      h('div', { class: 'game-body' }, bar, this.board),
      this.tooltip,
      this.pauseOverlay,
      this.resultOverlay,
    );

    this.bindInput();
    new ResizeObserver(() => this.layout()).observe(this.board);
  }

  // ───────────────────────── Vòng đời ─────────────────────────

  start(levelId: number, difficulty: Difficulty = 'normal', replayTutorial = false): void {
    const def = LEVELS.find((l) => l.id === levelId) ?? LEVELS[0];
    this.tutorial?.destroy();
    this.tutorial = null;
    this.enemyCards.reset();
    this.enemyCards.prepare(def.waves.flat().map((x) => x.kind));
    this.game = new Game(def, difficulty);
    this.host.levelStarted(def.id, difficulty);
    this.host.effects.resetAuto();
    // V1-DIFF-04: nhãn độ khó trên HUD; không đổi được giữa trận
    this.diffTag.textContent = DIFFICULTIES[difficulty].label;
    this.diffTag.className = `pill-diff diff-${difficulty}`;
    this.game.on((e) => this.onGameEvent(e));
    this.stats = new BattleStats(this.game);
    this.build = null;
    this.targeting = false;
    this.hover = null;
    this.pathFeedback.clear();
    this.previewHintCache = null;
    this.check = null;
    this.selected = null;
    this.speed = 1;
    toggleClass(this.trauBtn, 'hidden', !this.game.hasTrau);
    this.acc = 0;
    this.resultShown = false;
    this.overT = 0;
    this.pathCache = null;
    this.wallsVersion++;
    this.waveIconsFor = -2;
    this.lastHp = GAME.shrineHp;
    this.infoKey = '';
    this.setPaused(false, true);
    this.hideInfo();
    this.hideTooltip();
    this.bossBar.classList.add('hidden');
    this.banner.className = 'banner';
    this.resultOverlay.classList.add('hidden');
    this.levelName.innerHTML = `<span class="lvl-no">Màn ${def.id}</span><span class="lvl-name">${def.name}</span>`;
    audio.setMood('day');
    this.layout();
    this.syncMute();
    if (def.id === 1 && def.tutorial && (replayTutorial || !this.host.tutorialSeen())) this.startTutorial();
    this.showBanner(def.name, 'Ban ngày — dựng tháp, đặt bẫy, giăng luỹ tre', 'day');
  }

  restart(): void {
    if (this.game) this.start(this.game.level.id, this.game.difficulty);
  }

  /** Rời màn hình trận đấu. */
  leave(): void {
    this.tutorial?.destroy();
    this.tutorial = null;
    this.enemyCards.reset();
    this.hideTooltip();
    this.paused = true;
  }

  private startTutorial(): void {
    const tt = this.game!.level.tutorial!;
    const steps = buildLevel1Steps(tt, {
      tileRect: (x, y) => () => this.renderer.tileRect(x, y),
      element: (e) => () => e.getBoundingClientRect(),
      buildItem: (kind) => this.buildItems.get(kind)!,
      waveBtn: this.waveBtn,
      moBtn: this.moBtn,
      speedBtn: this.speedBtn,
    });
    this.tutorial = new Tutorial(document.body, steps, () => {
      this.host.markTutorialSeen();
      this.tutorial = null;
    }, () => audio.play('click'), () => [this.hudTop.getBoundingClientRect()]);
  }

  private tut(s: TutorialSignal): void {
    this.tutorial?.signal(s);
  }

  // ───────────────────────── Khung hình ─────────────────────────

  frame(dt: number): void {
    const g = this.game;
    if (!g) return;
    this.realTime += dt;
    this.enemyCards.tick(dt);
    const frozen = this.paused || (this.tutorial?.freezes ?? false);
    if (!frozen && !g.isOver) this.host.effects.trackFrame(dt);
    g.fx.profile = this.host.effects.profile;
    if (!frozen) {
      this.acc += Math.min(dt, 0.1);
      let n = 0;
      while (this.acc >= STEP && n < 8) {
        for (let k = 0; k < this.speed; k++) g.step(STEP);
        this.acc -= STEP;
        n++;
      }
      if (n >= 8) this.acc = 0;
    }
    if (g.isOver && !this.resultShown) {
      this.overT += dt;
      if ((g.phase === 'lost' && this.overT >= GAME.loseDelaySec) || (g.phase === 'won' && this.overT >= 0.3)) {
        this.showResult();
      }
    }
    if (this.tooltipTimer > 0) {
      this.tooltipTimer -= dt;
      if (this.tooltipTimer <= 0) this.hideTooltip();
    }
    if (this.build && this.hover) this.check = g.checkPlace(this.build, this.hover.x, this.hover.y);
    const view: ViewState = {
      hover: this.hover,
      build: this.build,
      check: this.check,
      selected: this.selected,
      paths: this.currentPaths(),
      pathHint: this.currentPathHint(),
      effects: this.host.effects.profile,
      tutorialTile: this.tutorial?.tile ?? null,
      realTime: this.realTime,
      skillTarget: this.targeting && this.hover ? { x: this.hover.x, y: this.hover.y, r: SKILL_TRAU.radius } : null,
    };
    this.renderer.draw(g, view);
    this.updateHud();
    this.tutorial?.layout();
  }

  private currentPaths(): number[][] | null {
    const g = this.game!;
    if (g.isOver) return null;
    const show = g.phase === 'day' || this.build === 'wall';
    if (!show) return null;
    let extra = -1;
    if (this.build === 'wall' && this.hover && this.check?.ok) extra = idx(this.hover.x, this.hover.y);
    const key = `${this.wallsVersion}|${extra}`;
    if (!this.pathCache || this.pathCache.key !== key) this.pathCache = { key, paths: g.previewPaths(extra) };
    return this.pathCache.paths;
  }

  /** V1-GPL-01: đang chọn Luỹ tre và rê lên ô hợp lệ → nhãn chênh lệch; không thì phản hồi sau đặt/bán (V1-GPL-02). */
  private currentPathHint(): PathHint | null {
    const g = this.game!;
    if (g.isOver) return null;
    if (this.build === 'wall' && this.hover && this.check?.ok) {
      const { x, y } = this.hover;
      const key = `${this.wallsVersion}|${x},${y}`;
      if (this.previewHintCache?.key !== key) {
        const t0 = performance.now();
        const labels = buildLabels(g.grid.gates, placeWallDeltas(g, x, y));
        if (this.debugTiming) console.debug(`[GPL-01] tính đường dự kiến: ${(performance.now() - t0).toFixed(2)} ms`);
        this.previewHintCache = { key, hint: { labels, paths: null, alpha: 1 } };
      }
      return this.previewHintCache.hint;
    }
    return this.pathFeedback.current(this.realTime);
  }

  /** Đặt/bán luỹ: chụp chênh lệch trước thao tác rồi ghi phản hồi sau khi thành công. */
  private withWallFeedback(deltas: () => number[], op: () => boolean): void {
    const g = this.game!;
    const d = deltas();
    if (op()) this.pathFeedback.record(buildLabels(g.grid.gates, d), g.previewPaths(), this.realTime);
  }

  // ───────────────────────── HUD ─────────────────────────

  private updateHud(): void {
    const g = this.game!;
    setText(this.hpText, `${Math.max(0, g.shrineHp)}/${GAME.shrineHp}`);
    if (g.shrineHp < this.lastHp) {
      this.hpPill.classList.remove('hit');
      void this.hpPill.offsetWidth;
      this.hpPill.classList.add('hit');
    }
    this.lastHp = g.shrineHp;
    toggleClass(this.hpPill, 'low', g.shrineHp <= 6);
    setText(this.bambooText, `${g.bamboo}`);
    setText(this.waveText, `Đợt ${g.waveIndex}/${g.totalWaves}`);

    // Nút đợt
    let label = '';
    let sub = '';
    let enabled = false;
    if (g.phase === 'day') {
      label = 'Bắt đầu đợt';
      sub = `Đợt 1/${g.totalWaves}`;
      enabled = true;
    } else if (g.phase === 'night' && g.intermission !== null) {
      label = 'Gọi đợt sớm';
      sub = `Tự đến sau ${Math.ceil(g.intermission)}s · +${Math.floor(g.intermission)} tre`;
      enabled = true;
    } else if (g.phase === 'night') {
      label = `Đợt ${g.waveIndex} đang tới`;
      sub = g.nextWaveIndex === null ? 'Đợt cuối cùng!' : 'Đợt kế:';
    } else {
      label = g.phase === 'lost' ? 'Đình thất thủ' : 'Bình minh';
      sub = '';
    }
    setText(this.waveLabel, label);
    setText(this.waveSub, sub);
    this.waveBtn.setAttribute('aria-disabled', String(!enabled || this.paused));
    toggleClass(this.waveBtn, 'ready', enabled && !this.paused);
    toggleClass(this.waveBtn, 'counting', g.intermission !== null);
    const nw = g.isOver || g.phase === 'dawn' ? null : g.nextWaveIndex;
    if (nw !== this.waveIconsFor) {
      this.waveIconsFor = nw ?? -1;
      this.waveIcons.innerHTML = '';
      if (nw !== null) {
        const kinds: EnemyKind[] = [];
        for (const grp of g.level.waves[nw]) if (!kinds.includes(grp.kind)) kinds.push(grp.kind);
        for (const k of kinds) {
          const count = g.level.waves[nw].filter((x) => x.kind === k).reduce((a, b) => a + b.count, 0);
          this.waveIcons.append(h('span', { class: `wave-icon${k === 'boss' ? ' boss' : ''}`, title: ENEMIES[k].name },
            h('img', { src: iconUrl(k, 32), alt: ENEMIES[k].shortName }),
            k === 'boss' ? h('b', { class: 'boss-tag' }, 'Boss') : h('small', {}, `×${count}`)));
        }
      }
    }

    // Gõ mõ
    const night = g.phase === 'night';
    const cd = g.moCd;
    this.moFan.style.setProperty('--cd', `${(cd / SKILL_MO.cooldownSec) * 360}deg`);
    setText(this.moTime, cd > 0 ? `${Math.ceil(cd)}` : '');
    const moReady = night && cd <= 0 && !this.paused;
    this.moBtn.setAttribute('aria-disabled', String(!moReady));
    toggleClass(this.moBtn, 'ready', moReady);
    toggleClass(this.moBtn, 'active', g.moActive > 0);
    toggleClass(this.moBtn, 'cooling', cd > 0);

    // Gọi trâu (V1-SKL-01, 06)
    if (g.hasTrau) {
      const tcd = g.trauCd;
      this.trauFan.style.setProperty('--cd', `${(tcd / SKILL_TRAU.cooldownSec) * 360}deg`);
      setText(this.trauTime, tcd > 0 ? `${Math.ceil(tcd)}` : '');
      const trauReady = g.canUseTrau() && !this.paused;
      if (this.targeting && !trauReady) this.targeting = false;
      this.trauBtn.setAttribute('aria-disabled', String(!trauReady));
      this.trauBtn.setAttribute('aria-pressed', String(this.targeting));
      toggleClass(this.trauBtn, 'ready', trauReady && !this.targeting);
      toggleClass(this.trauBtn, 'active', this.targeting);
      toggleClass(this.trauBtn, 'cooling', tcd > 0);
    }

    // Tốc độ / tạm dừng
    const sp = this.speedBtn.querySelector('span')!;
    setText(sp, `x${this.speed}`);
    toggleClass(this.speedBtn, 'on', this.speed === 2);
    this.speedBtn.setAttribute('aria-pressed', String(this.speed === 2));
    this.pauseBtn.setAttribute('aria-disabled', String(g.isOver));

    // Thanh xây dựng
    for (const [kind, b] of this.buildItems) {
      const poor = g.bamboo < buildCost(kind);
      toggleClass(b, 'poor', poor);
      b.setAttribute('aria-disabled', String(poor || g.isOver));
      toggleClass(b, 'selected', this.build === kind);
    }

    // Boss
    const boss = g.boss;
    toggleClass(this.bossBar, 'hidden', !boss);
    if (boss) this.bossFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;

    if (this.selected) this.updateInfo();
  }

  private float(el: HTMLElement, text: string, cls = ''): void {
    const r = el.getBoundingClientRect();
    const br = this.board.getBoundingClientRect();
    const f = h('div', { class: `hud-float ${cls}` }, text);
    f.style.left = `${r.left - br.left + r.width / 2}px`;
    f.style.top = `${Math.max(4, r.bottom - br.top + 4)}px`;
    this.floatLayer.append(f);
    window.setTimeout(() => f.remove(), 1300);
  }

  private showBanner(title: string, sub: string, mood: 'day' | 'night' | 'boss' | 'dawn'): void {
    this.banner.innerHTML = '';
    this.banner.append(h('div', { class: 'banner-title' }, title), h('div', { class: 'banner-sub' }, sub));
    this.banner.className = `banner ${mood}`;
    void this.banner.offsetWidth;
    this.banner.classList.add('show');
  }

  private onGameEvent(e: GameEvent): void {
    const g = this.game!;
    switch (e.type) {
      case 'build': audio.play('build'); break;
      case 'upgrade': audio.play('upgrade'); break;
      case 'sell': audio.play('sell'); break;
      case 'arrow': audio.play('arrow'); break;
      case 'stoneLaunch': audio.play('launch'); break;
      case 'boom': audio.play('boom'); break;
      case 'forge': audio.play('forge'); break;
      case 'hit': audio.play('hit'); break;
      case 'kill': audio.play('kill'); break;
      case 'trap': audio.play('trap'); break;
      case 'wallBreak': audio.play('wallBreak'); break;
      case 'shrineHit': audio.play('shrine'); break;
      case 'mo': audio.play('mo'); break;
      case 'trau': audio.play('mo'); break;
      case 'wallsChanged':
        this.wallsVersion++;
        break;
      case 'waveStart': {
        audio.play('wave');
        audio.setMood('night');
        const def = g.level.waves[e.wave - 1];
        this.enemyCards.offer(def.map((x) => x.kind));
        const names = def.map((x) => ENEMIES[x.kind].shortName).filter((v, i, a) => a.indexOf(v) === i).join(' · ');
        const last = e.wave === g.totalWaves;
        this.showBanner(`Đợt ${e.wave}/${g.totalWaves}`, last ? `Đợt cuối — ${names}` : names, 'night');
        break;
      }
      case 'waveClear':
        audio.play('clear');
        this.float(this.bambooPill, `+${e.bonus} tre`, 'gold');
        break;
      case 'earlyBonus':
        audio.play('coin');
        this.float(this.bambooPill, `+${e.bonus}`, 'gold');
        break;
      case 'boss':
        audio.play('boss');
        this.showBanner(ENEMIES.boss.name, 'Boss xuất hiện! Cứ 6 giây đẻ 2 Rắn con', 'boss');
        break;
      case 'dawn':
        audio.setMood('day');
        this.showBanner('Bình minh', 'Gà gáy, quái rút về rừng sâu', 'dawn');
        this.cancelBuild();
        break;
      case 'win':
        audio.play('win');
        this.host.recordWin(g.level.id, g.difficulty, e.stars);
        break;
      case 'lose':
        audio.play('lose');
        this.cancelBuild();
        this.hideInfo();
        break;
    }
  }

  // ───────────────────────── Kết quả ─────────────────────────

  private showResult(): void {
    const g = this.game!;
    this.resultShown = true;
    this.hideInfo();
    this.cancelBuild();
    this.resultOverlay.replaceChildren(buildResultModal({
      won: g.phase === 'won',
      stars: g.stars,
      levelId: g.level.id,
      levelName: g.level.name,
      shrineHp: g.shrineHp,
      isLastLevel: g.level.id >= LEVELS.length,
      suggestEasy: g.phase === 'lost' && this.host.recordLoss(g.level.id, g.difficulty),
      summary: FEATURES.resultStats && this.stats
        ? buildResultSummary({ won: g.phase === 'won', stars: g.stars, shrineHp: g.shrineHp, hasTrau: g.hasTrau }, this.stats)
        : null,
    }, {
      restart: () => this.restart(),
      goMenu: () => this.host.goMenu(),
      nextLevel: () => this.host.startLevel(g.level.id + 1),
      goLevels: () => this.host.goLevels(),
      playEasy: () => this.host.playEasy(g.level.id),
    }));
    this.resultOverlay.classList.remove('hidden');
  }

  // ───────────────────────── Điều khiển ─────────────────────────

  private pressWave(): void {
    const g = this.game;
    if (!g || this.paused) return;
    if (g.pressWave()) {
      audio.play('click');
      this.tut('wave');
    }
  }

  private useMo(): void {
    const g = this.game;
    if (!g || this.paused) return;
    if (!g.useMo()) {
      if (g.phase === 'day') this.host.toast('Chỉ gõ mõ được khi đêm xuống');
    }
  }

  /** Bấm nút Gọi trâu / phím W: vào hoặc huỷ chế độ chọn vùng (V1-SKL-02). */
  private toggleTrau(): void {
    const g = this.game;
    if (!g || this.paused || g.isOver || !g.hasTrau) return;
    if (this.targeting) {
      this.cancelTarget();
      return;
    }
    if (!g.canUseTrau()) {
      if (g.phase === 'day') this.host.toast('Chỉ gọi trâu được khi đêm xuống');
      else audio.play('deny');
      return;
    }
    this.cancelBuild();
    this.hideInfo();
    this.targeting = true;
    audio.play('click');
  }

  cancelTarget(): void {
    this.targeting = false;
  }

  toggleSpeed(): void {
    if (!this.game || this.game.isOver) return;
    this.speed = this.speed === 1 ? 2 : 1;
    audio.play('click');
  }

  togglePause(): void {
    if (!this.game || this.game.isOver) return;
    this.setPaused(!this.paused);
  }

  setPaused(p: boolean, silent = false): void {
    if (p && this.game?.isOver) return;
    this.paused = p;
    this.acc = 0;
    if (p) {
      this.cancelBuild();
      this.cancelTarget();
      this.hideInfo();
      this.hideTooltip();
    }
    toggleClass(this.pauseOverlay, 'hidden', !p);
    if (p) {
      this.syncMute();
      this.syncReducedEffects();
    }
    if (!silent) audio.play('click');
  }

  /** Tự tạm dừng khi ẩn tab (GP-15). */
  autoPause(): void {
    const g = this.game;
    if (!g || this.paused || g.isOver) return;
    if (g.phase === 'night' || g.phase === 'dawn') this.setPaused(true, true);
  }

  syncReducedEffects(): void {
    const on = this.host.effects.userReduced;
    this.pauseReducedBtn.innerHTML = `<span>Giảm hiệu ứng: ${on ? 'Bật' : 'Tắt'}</span>`;
    this.pauseReducedBtn.setAttribute('aria-pressed', String(on));
  }

  syncMute(): void {
    const m = this.host.isMuted();
    this.pauseMuteBtn.innerHTML = `${m ? ICON.soundOff : ICON.soundOn}<span>Âm thanh: ${m ? 'Tắt' : 'Bật'}</span>`;
  }

  private pickBuild(kind: BuildKind): void {
    const g = this.game;
    if (!g || this.paused || g.isOver) return;
    if (g.bamboo < buildCost(kind)) {
      audio.play('deny');
      this.host.toast('Không đủ tre');
      return;
    }
    this.hideInfo();
    this.cancelTarget();
    if (this.build === kind) {
      this.cancelBuild();
      return;
    }
    audio.play('click');
    this.build = kind;
    this.check = null;
    if (kind === 'archer') this.tut('select:archer');
    else if (kind === 'wall') this.tut('select:wall');
  }

  cancelBuild(): void {
    if (this.build) {
      this.build = null;
      this.check = null;
      this.tut('deselect');
    }
  }

  private tryPlace(x: number, y: number, touch: boolean): void {
    const g = this.game!;
    const kind = this.build!;
    let res: PlaceCheck = { ok: false };
    const place = (): boolean => {
      res = g.place(kind, x, y);
      return res.ok;
    };
    if (kind === 'wall') this.withWallFeedback(() => placeWallDeltas(g, x, y), place);
    else place();
    if (res.ok) {
      this.build = null;
      this.check = null;
      if (touch) this.hover = null;
      if (kind === 'archer') this.tut('place:archer');
      else if (kind === 'wall') this.tut('place:wall');
    } else {
      audio.play('deny');
      if (res.reason) this.host.toast(res.reason);
      if (touch) this.hover = { x, y };
    }
  }

  private tap(x: number, y: number, touch: boolean): void {
    const g = this.game;
    if (!g || this.paused || g.isOver) return;
    if (this.targeting) {
      this.targeting = false;
      if (touch) this.hover = null;
      if (!g.useTrau(x, y)) audio.play('deny');
      return;
    }
    if (this.build) {
      // V1-GPL-03: cảm ứng, luỹ cần 2 chạm — chạm 1 xem trước, chạm lại đúng ô đó thì đặt, chạm ô khác thì đổi ô xem trước
      if (touch && this.build === 'wall' && !(this.hover?.x === x && this.hover?.y === y)) {
        this.hover = { x, y };
        return;
      }
      this.tryPlace(x, y, touch);
      return;
    }
    const s = g.structAt[idx(x, y)];
    if (s) {
      audio.play('click');
      this.selectStructure(s);
    } else {
      this.hideInfo();
    }
  }

  // ───────────────────────── Bảng thông tin ─────────────────────────

  private selectStructure(s: Structure): void {
    this.selected = s;
    this.infoKey = '';
    this.info.classList.remove('hidden');
    this.updateInfo();
  }

  hideInfo(): void {
    this.selected = null;
    this.info.classList.add('hidden');
  }

  private updateInfo(): void {
    const g = this.game!;
    const s = this.selected!;
    if (g.structAt[s.i] !== s) {
      this.hideInfo();
      return;
    }
    const up = g.upgradeCost(s);
    const sell = g.sellValue(s);
    const key = [s.level, Math.ceil(s.hp), s.durability, g.bamboo >= (up ?? 0), sell, s.drumBuff, g.moActive > 0].join('|');
    if (key !== this.infoKey) {
      this.infoKey = key;
      this.renderInfo(s, up, sell);
    }
    this.positionInfo(s);
  }

  private renderInfo(s: Structure, up: number | null, sell: number): void {
    const g = this.game!;
    const el = this.info;
    el.innerHTML = '';
    const rows: [string, string, string?][] = [];
    let title = buildName(s.kind);
    let badge = '';
    if (isTowerKind(s.kind)) {
      const def = TOWERS[s.kind];
      const a = def.levels[s.level - 1];
      const b = s.level < 2 ? def.levels[1] : null;
      badge = `Cấp ${s.level}/2`;
      const pair = (label: string, va: string, vb?: string): void => {
        rows.push([label, va, b && vb !== undefined && vb !== va ? vb : undefined]);
      };
      if (s.kind === 'drum') {
        pair('Tăng tốc đánh', `+${Math.round((a.buff ?? 0) * 100)}%`, `+${Math.round((b?.buff ?? 0) * 100)}%`);
        pair('Bán kính buff', `${fmt(a.range)} ô`, `${fmt(b?.range ?? 0)} ô`);
        rows.push(['Ghi chú', 'Không tấn công']);
      } else {
        pair(s.kind === 'forge' ? 'Dame mỗi nhịp' : 'Dame', fmt(a.damage), fmt(b?.damage ?? 0));
        pair('Tầm', `${fmt(a.range)} ô`, `${fmt(b?.range ?? 0)} ô`);
        pair(s.kind === 'forge' ? 'Nhịp' : 'Tốc đánh', `${fmt(a.rate)}/s`, `${fmt(b?.rate ?? 0)}/s`);
        if (s.kind === 'catapult') pair('Lan', `${fmt(a.splash ?? 0)} ô`, `${fmt(b?.splash ?? 0)} ô`);
        if (s.kind === 'forge') pair('Bỏng (3s)', `${fmt(a.burnDps ?? 0)}/s`, `${fmt(b?.burnDps ?? 0)}/s`);
        rows.push(['Mục tiêu', def.targets === 'all' ? 'Đất + bay' : 'Mặt đất']);
        const buffs: string[] = [];
        if (s.drumBuff > 0) buffs.push(`Trống +${Math.round(s.drumBuff * 100)}%`);
        if (g.moActive > 0) buffs.push(`Mõ +${Math.round(SKILL_MO.attackSpeedBonus * 100)}%`);
        if (buffs.length) rows.push(['Đang buff', buffs.join(' · ')]);
      }
    } else if (s.kind === 'wall') {
      title = WALL.name;
      rows.push(['Máu', `${Math.ceil(s.hp)}/${s.maxHp}`]);
      rows.push(['Ghi chú', 'Không nâng cấp, không sửa']);
    } else if (s.kind === 'spike') {
      rows.push(['Độ bền', `${s.durability}/${SPIKE.durability} lần`]);
      rows.push(['Dame', `${SPIKE.damage} mỗi lần`]);
    } else if (s.kind === 'pit') {
      rows.push(['Độ bền', 'Dùng 1 lần']);
      rows.push(['Dame', `${PIT.damage} (bỏ qua giáp)`]);
      rows.push(['Quái nhỏ', 'Chết ngay']);
    }
    const head = h('div', { class: 'info-head' },
      h('img', { class: 'info-icon', src: iconUrl(s.kind), alt: '' }),
      h('div', {}, h('div', { class: 'info-title' }, title), badge ? h('div', { class: 'info-badge' }, badge) : null),
    );
    const closeBtn = h('button', { type: 'button', class: 'info-close', 'aria-label': 'Đóng' }, '×');
    closeBtn.addEventListener('click', () => this.hideInfo());
    const table = h('div', { class: 'info-rows' });
    for (const [label, va, vb] of rows) {
      table.append(h('div', { class: 'info-row' },
        h('span', { class: 'info-label' }, label),
        h('span', { class: 'info-val' }, va, vb ? h('span', { class: 'info-next' }, ` → ${vb}`) : null)));
    }
    if (s.kind === 'wall') {
      const barEl = h('div', { class: 'mini-bar' }, h('div', { class: 'mini-fill' }));
      (barEl.firstChild as HTMLElement).style.width = `${(s.hp / s.maxHp) * 100}%`;
      table.append(barEl);
    }
    const actions = h('div', { class: 'info-actions' });
    if (isTowerKind(s.kind)) {
      if (up !== null) {
        const poor = g.bamboo < up;
        const b = button(`${ICON.up}<span>Nâng cấp</span><span class="cost${poor ? ' poor' : ''}">${up}</span>`, 'primary small', () => {
          const r = g.upgrade(s);
          if (!r.ok) {
            audio.play('deny');
            if (r.reason) this.host.toast(r.reason);
          }
          this.infoKey = '';
        }, { 'aria-disabled': poor ? 'true' : 'false', 'data-allow-disabled-click': '1' });
        actions.append(b);
      } else {
        actions.append(button('<span>Tối đa</span>', 'primary small', () => undefined, { disabled: true }));
      }
    }
    actions.append(button(`${ICON.coin}<span>Bán</span><span class="cost">+${sell}</span>`, 'danger small', () => {
      let v = 0;
      if (s.kind === 'wall') this.withWallFeedback(() => sellWallDeltas(g, s.x, s.y), () => (v = g.sell(s)) >= 0);
      else v = g.sell(s);
      if (v >= 0) this.float(this.bambooPill, `+${v}`, 'gold');
      this.hideInfo();
    }));
    el.append(closeBtn, head, table, actions);
  }

  private positionInfo(s: Structure): void {
    const br = this.board.getBoundingClientRect();
    const r = this.renderer.tileRect(s.x, s.y);
    const w = this.info.offsetWidth;
    const hgt = this.info.offsetHeight;
    let x = r.right - br.left + 10;
    if (x + w > br.width - 6) x = r.left - br.left - w - 10;
    x = Math.max(6, Math.min(br.width - w - 6, x));
    let y = r.top - br.top + r.height / 2 - hgt / 2;
    y = Math.max(6, Math.min(br.height - hgt - 6, y));
    this.info.style.transform = `translate(${Math.round(x)}px, ${Math.round(y)}px)`;
  }

  // ───────────────────────── Tooltip ─────────────────────────

  private showTooltip(kind: BuildKind, anchor: HTMLElement): void {
    const t = this.tooltip;
    t.innerHTML = '';
    const stats: string[] = [];
    let desc = '';
    let target = '';
    if (isTowerKind(kind)) {
      const d = TOWERS[kind];
      const a = d.levels[0];
      desc = d.desc;
      if (kind === 'drum') stats.push(`Tăng tốc đánh +${Math.round((a.buff ?? 0) * 100)}%`, `Bán kính ${fmt(a.range)} ô`);
      else {
        stats.push(`Dame ${a.damage}${kind === 'forge' ? '/nhịp' : ''}`, `Tầm ${fmt(a.range)} ô`, `${fmt(a.rate)} ${kind === 'forge' ? 'nhịp' : 'phát'}/s`);
        if (kind === 'catapult') stats.push(`Lan ${fmt(a.splash ?? 0)} ô`);
        if (kind === 'forge') stats.push(`Bỏng ${a.burnDps}/s trong 3s`);
      }
      target = d.targets === 'all' ? 'Mục tiêu: đất + bay' : d.targets === 'ground' ? 'Mục tiêu: mặt đất' : 'Hỗ trợ tháp xung quanh';
    } else if (kind === 'spike') {
      desc = SPIKE.desc;
      stats.push(`Dame ${SPIKE.damage}/lần`, `Độ bền ${SPIKE.durability} lần`);
      target = 'Mục tiêu: mặt đất · đặt trên Đường';
    } else if (kind === 'pit') {
      desc = PIT.desc;
      stats.push(`Dame ${PIT.damage} (bỏ qua giáp)`, 'Giết ngay quái nhỏ');
      target = 'Mục tiêu: mặt đất · đặt trên Đường';
    } else {
      desc = WALL.desc;
      stats.push(`Máu ${WALL.hp}`, 'Không chặn kín lối');
      target = 'Chặn quái mặt đất · đặt trên Đường';
    }
    const poor = (this.game?.bamboo ?? 0) < buildCost(kind);
    t.append(
      h('div', { class: 'tt-head' }, h('span', { class: 'tt-name' }, buildName(kind)),
        h('span', { class: `tt-cost${poor ? ' poor' : ''}` }, h('img', { src: iconUrl('bamboo', 24), alt: '' }), `${buildCost(kind)}`)),
      h('div', { class: 'tt-desc' }, desc),
      h('div', { class: 'tt-stats' }, ...stats.map((s) => h('span', { class: 'tt-chip' }, s))),
      h('div', { class: 'tt-target' }, target),
    );
    t.classList.remove('hidden');
    const r = anchor.getBoundingClientRect();
    const tw = t.offsetWidth;
    const th = t.offsetHeight;
    let x = r.right + 12;
    if (x + tw > window.innerWidth - 8) x = r.left - tw - 12;
    const y = Math.max(8, Math.min(window.innerHeight - th - 8, r.top + r.height / 2 - th / 2));
    t.style.left = `${Math.max(8, x)}px`;
    t.style.top = `${y}px`;
  }

  private hideTooltip(): void {
    this.tooltip.classList.add('hidden');
    this.tooltipTimer = 0;
  }

  // ───────────────────────── Nhập liệu ─────────────────────────

  private bindInput(): void {
    const c = this.canvas;
    c.addEventListener('pointermove', (ev) => {
      if (ev.pointerType !== 'mouse') return;
      this.hover = this.renderer.tileAt(ev.clientX, ev.clientY);
    });
    c.addEventListener('pointerleave', (ev) => {
      if (ev.pointerType === 'mouse') this.hover = null;
    });
    c.addEventListener('pointerdown', (ev) => {
      if (ev.button === 2) {
        this.cancelBuild();
        this.cancelTarget();
        return;
      }
      this.pointerStart = { id: ev.pointerId, x: ev.clientX, y: ev.clientY };
    });
    c.addEventListener('pointerup', (ev) => {
      const st = this.pointerStart;
      this.pointerStart = null;
      if (!st || st.id !== ev.pointerId || ev.button === 2) return;
      if (Math.hypot(ev.clientX - st.x, ev.clientY - st.y) > 24) return;
      const tile = this.renderer.tileAt(ev.clientX, ev.clientY);
      if (tile) this.tap(tile.x, tile.y, ev.pointerType !== 'mouse');
    });
    c.addEventListener('contextmenu', (ev) => {
      ev.preventDefault();
      this.cancelBuild();
      this.cancelTarget();
    });
  }

  /** Phím tắt; trả về true nếu đã xử lý. */
  key(ev: KeyboardEvent): boolean {
    const g = this.game;
    if (!g) return false;
    const k = ev.key.toLowerCase();
    if (k === 'escape') {
      const act = escapeAction({
        resultShown: this.resultShown,
        building: this.build !== null,
        targeting: this.targeting,
        infoOpen: this.selected !== null,
        repeat: ev.repeat,
      });
      if (act === 'cancelBuild') this.cancelBuild();
      else if (act === 'cancelTarget') this.cancelTarget();
      else if (act === 'closeInfo') this.hideInfo();
      else if (act === 'togglePause') this.togglePause();
      return true;
    }
    if (this.resultShown) return false;
    if (k === 'p') {
      this.togglePause();
      return true;
    }
    if (this.paused) return false;
    if (k === 'f') {
      this.toggleSpeed();
      return true;
    }
    if (k === 'q') {
      this.useMo();
      return true;
    }
    if (k === SKILL_TRAU.key) {
      if (this.game?.hasTrau) this.toggleTrau();
      return true;
    }
    const n = Number(k);
    if (Number.isInteger(n) && n >= 1 && n <= BUILD_ORDER.length) {
      this.pickBuild(BUILD_ORDER[n - 1]);
      return true;
    }
    return false;
  }

  // ───────────────────────── Bố cục ─────────────────────────

  layout(): void {
    const br = this.board.getBoundingClientRect();
    if (br.width < 10 || br.height < 10) return;
    const pad = br.height < 420 ? 6 : 18;
    const s = Math.min((br.width - pad * 2) / GAME.cols, (br.height - pad * 2) / GAME.rows);
    const w = Math.floor(s * GAME.cols);
    const hh = Math.floor(s * GAME.rows);
    this.renderer.resize(w, hh);
    this.frameEl.style.width = `${w}px`;
    this.frameEl.style.height = `${hh}px`;
    this.tutorial?.layout();
  }
}
