import { art } from '../art';
import { audio } from '../core/audio';
import type { EnemyCardKey, HintKey, StoryKey, WinResult } from '../core/save';
import type { BlessingId } from '../data/blessings';
import { isJadeEligibleDifficulty } from '../data/jade-seal';
import { showJadeClaimOverlay } from './jade-seal';
import { showSecretEnding } from './secret-ending';
import { BATTLE_CALLOUTS, LEVEL_DIALOGUES, LoiLangPicker, PAINTINGS } from '../data/story';
import { ART } from '../data/art';
import { GAME, RICE, SKILL_MO, SKILL_RAIN, SKILL_TRAU } from '../data/config';
import { DIFFICULTIES, Difficulty } from '../data/difficulty';
import { BOSS_TIER_LABEL, ENEMIES, EnemyKind, bossTierOf } from '../data/enemies';
import { LEVELS } from '../data/levels';
import { GuardianId, SECRET_GATE_PRESETS, SECRET_LEVEL, SECRET_LEVEL_ID, SECRET_STATUES } from '../data/level-secret';
import {
  BuildKind, FLOOD, NET, PIT, SPIKE, TOWERS, WALL, activeBuildOrder, buildCost, buildName, isRegion2Build, isRegion3Build, isRegion4Build, isTowerKind,
} from '../data/towers';
import type { EffectsGovernor } from '../game/effects';
import { Game, GameEvent, PlaceCheck, Structure } from '../game/game';
import { BattleStats } from '../game/battle-stats';
import { buildResultSummary } from '../game/result-summary';
import { FEATURES } from '../data/features';
import { placeWallDeltas, sellWallDeltas } from '../game/path-delta';
import { idx } from '../game/grid';
import { Renderer, ViewState } from '../game/render';
import {
  isSecretBossKind, preloadSecretBossImages, SECRET_BOSS_IMAGE_PATHS,
} from '../game/secret-boss-images';
import { preloadTulinhImages, TULINH_IMAGE_PATHS } from '../game/tulinh-images';
import { SecretIntroController } from '../game/tulinh-sprites';
import { SON_HA_KEY, SON_HA_META, TULINH_DRAGON_COST, TULINH_KEYS, TULINH_META } from '../game/tulinh-system';
import { ICON, button, h, setText, toggleClass } from './dom';
import { iconUrl } from './icon-url';
import { EnemyIntroCards } from './enemy-card';
import { escapeAction } from './keys';
import { PathFeedback, PathHint, buildLabels } from './path-feedback';
import { buildResultModal } from './result-overlay';
import { BattleCallout, showDialogue, showPainting } from './story-overlay';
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
  recordWin(level: number, difficulty: Difficulty, stars: number): WinResult;
  jadeShards(): readonly number[];
  hasJadeShard(levelId: number): boolean;
  claimJadeShard(shardId: number): void;
  /** records a secret-level win; reports which ending milestones were reached for the first time */
  recordSecretClear(trueEnding: boolean): { firstClear: boolean; firstTrueEnding: boolean };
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
  storySeen(key: StoryKey): boolean;
  markStorySeen(key: StoryKey): void;
  hintSeen(key: HintKey): boolean;
  markHintSeen(key: HintKey): void;
  blessings(): readonly BlessingId[];
  playEndingSequence(levelId: number): void;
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
  private ricePill: HTMLElement;
  private riceText: HTMLElement;
  private repairBtn: HTMLButtonElement;
  private repairLabel: HTMLElement;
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
  private rainBtn: HTMLButtonElement;
  private rainFan: HTMLElement;
  private rainTime: HTMLElement;
  private pauseBtn: HTMLButtonElement;
  private buildItems = new Map<BuildKind, HTMLButtonElement>();
  private tooltip: HTMLElement;
  private info: HTMLElement;
  private bossBar: HTMLElement;
  private bossNameEl: HTMLElement;
  private bossIconEl: HTMLImageElement;
  private bossFill: HTMLElement;
  private bossBarKind: EnemyKind | null = null;
  private banner: HTMLElement;
  private pauseOverlay: HTMLElement;
  private pauseMuteBtn: HTMLButtonElement;
  private pauseReducedBtn: HTMLButtonElement;
  private pauseLoiLang: HTMLElement;
  private resultOverlay: HTMLElement;
  private floatLayer: HTMLElement;
  private enemyCards: EnemyIntroCards;
  private callout = new BattleCallout();
  private readonly loiLang = new LoiLangPicker();
  private storyActive = false;
  private storyRunId = 0;
  private secretIntro: SecretIntroController | null = null;
  private secretGatePresetIdx = 0;
  private tulinhSkillGroup: HTMLElement;
  private tulinhBtns = new Map<GuardianId, { btn: HTMLButtonElement; fan: HTMLElement; time: HTMLElement; badge: HTMLElement }>();
  private sonHaBtn: HTMLButtonElement;
  private sonHaFan: HTMLElement;
  private sonHaTime: HTMLElement;

  // Trạng thái
  private build: BuildKind | null = null;
  /** đang chọn vùng cho Gọi trâu (V1-SKL-02) */
  private targeting = false;
  private hover: { x: number; y: number } | null = null;
  private check: PlaceCheck | null = null;
  private selected: Structure | null = null;
  private paused = false;
  private acc = 0;
  private realTime = 0;
  private resultShown = false;
  private lastWinResult: WinResult | null = null;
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
    this.riceText = h('span', { class: 'pill-value' }, '0');
    this.ricePill = h('div', { class: 'pill pill-rice hidden', title: 'Lúa — dùng sửa đình làng' },
      h('img', { class: 'pill-icon', src: iconUrl('rice'), alt: '' }), this.riceText);
    this.repairLabel = h('span', { class: 'repair-label' }, `Sửa +${RICE.repairHeal}`);
    this.repairBtn = button('', 'hud-btn repair-btn hidden', () => this.useRepair(), {
      title: `Sửa đình +${RICE.repairHeal} máu (${RICE.repairCost} lúa · phím ${RICE.repairKey.toUpperCase()})`,
      'aria-label': 'Sửa đình làng',
    });
    this.repairBtn.append(
      h('img', { class: 'repair-icon', src: iconUrl('rice', 32), alt: '' }),
      this.repairLabel,
      h('span', { class: 'key-hint' }, RICE.repairKey.toUpperCase()),
    );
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

    this.rainFan = h('span', { class: 'mo-fan' });
    this.rainTime = h('span', { class: 'mo-time' });
    this.rainBtn = button('', 'hud-btn mo-btn rain-btn hidden', () => this.useRain(), {
      title: `${SKILL_RAIN.name} (${SKILL_RAIN.key.toUpperCase()})`, 'aria-label': SKILL_RAIN.name,
    });
    this.rainBtn.append(h('img', { src: iconUrl('rain'), alt: '' }), this.rainFan, this.rainTime,
      h('span', { class: 'key-hint' }, SKILL_RAIN.key.toUpperCase()));

    this.waveLabel = h('span', { class: 'wave-label' });
    this.waveSub = h('span', { class: 'wave-sub' });
    this.waveIcons = h('span', { class: 'wave-icons' });
    this.waveBtn = button('', 'wave-btn', () => this.pressWave());
    this.waveBtn.append(h('span', { class: 'wave-text' }, this.waveLabel, this.waveSub), this.waveIcons);

    this.pauseBtn = button(ICON.pause, 'hud-btn', () => this.togglePause(), { title: 'Tạm dừng (Esc / P)', 'aria-label': 'Tạm dừng' });

    this.tulinhSkillGroup = h('div', { class: 'tulinh-skills hidden', 'aria-label': 'Kỹ năng Tứ Linh' });
    for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]) {
      const keyLabel = TULINH_KEYS[id].toUpperCase();
      const fan = h('span', { class: 'mo-fan' });
      const time = h('span', { class: 'mo-time' });
      const badge = h('span', { class: 'tulinh-badge hidden' });
      const btn = button('', 'hud-btn mo-btn tulinh-skill-btn is-locked', () => this.onClickTulinhBtn(id), {
        'aria-label': `${TULINH_META[id].title} (${keyLabel})`,
        'data-allow-disabled-click': '1',
      });
      btn.append(
        h('img', { src: TULINH_IMAGE_PATHS[id], alt: TULINH_META[id].title }),
        fan,
        time,
        badge,
        h('span', { class: 'key-hint' }, keyLabel),
      );
      btn.addEventListener('mouseenter', () => this.showTulinhTooltip(id, btn));
      btn.addEventListener('mouseleave', () => this.hideTooltip());
      btn.addEventListener('pointerdown', (ev) => {
        if (ev.pointerType !== 'mouse') {
          this.showTulinhTooltip(id, btn);
          this.tooltipTimer = 2.6;
        }
      });
      this.tulinhBtns.set(id, { btn, fan, time, badge });
      this.tulinhSkillGroup.append(btn);
    }
    this.sonHaFan = h('span', { class: 'mo-fan' });
    this.sonHaTime = h('span', { class: 'mo-time' });
    this.sonHaBtn = button('', 'hud-btn mo-btn tulinh-skill-btn son-ha-btn hidden', () => this.onClickSonHaBtn(), {
      'aria-label': `${SON_HA_META.title} (${SON_HA_KEY.toUpperCase()})`,
      'data-allow-disabled-click': '1',
    });
    this.sonHaBtn.append(
      h('span', { class: 'son-ha-emblem', html: 'SƠN<br>HÀ' }),
      this.sonHaFan,
      this.sonHaTime,
      h('span', { class: 'key-hint' }, SON_HA_KEY.toUpperCase()),
    );
    this.sonHaBtn.addEventListener('mouseenter', () => this.showTulinhTooltip('sonHa', this.sonHaBtn));
    this.sonHaBtn.addEventListener('mouseleave', () => this.hideTooltip());
    this.sonHaBtn.addEventListener('pointerdown', (ev) => {
      if (ev.pointerType !== 'mouse') {
        this.showTulinhTooltip('sonHa', this.sonHaBtn);
        this.tooltipTimer = 2.6;
      }
    });
    this.tulinhSkillGroup.append(this.sonHaBtn);

    const top = this.hudTop = h('header', { class: 'hud-top' },
      h('div', { class: 'hud-group' }, this.hpPill, this.bambooPill, this.ricePill, this.repairBtn, wavePill),
      this.levelName,
      h('div', { class: 'hud-group hud-right' }, this.moBtn, this.trauBtn, this.rainBtn, this.tulinhSkillGroup, this.waveBtn, this.pauseBtn),
    );

    // Thanh xây dựng
    const bar = h('nav', { class: 'buildbar scrollable', 'aria-label': 'Thanh xây dựng' });
    activeBuildOrder().forEach((kind, i) => {
      const keyLabel = `${(i + 1) % 10}`;
      const b = h('button', { type: 'button', class: 'build-item', 'data-kind': kind, 'aria-label': buildName(kind) },
        h('img', { class: 'build-icon', src: iconUrl(kind), alt: '' }),
        h('span', { class: 'build-name' }, buildName(kind)),
        h('span', { class: 'build-cost' }, h('img', { src: iconUrl('bamboo', 24), alt: '' }), `${buildCost(kind)}`),
        h('span', { class: 'key-hint' }, keyLabel),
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
    this.bossIconEl = h('img', { src: iconUrl('boss', 40), alt: '' });
    this.bossNameEl = h('span', {}, ENEMIES.boss.name);
    this.bossBar = h('div', { class: 'boss-bar hidden' },
      h('div', { class: 'boss-name' }, this.bossIconEl, this.bossNameEl),
      h('div', { class: 'boss-track' }, this.bossFill),
    );
    this.banner = h('div', { class: 'banner' });
    this.info = h('div', { class: 'info-panel panel hidden' });
    this.floatLayer = h('div', { class: 'float-layer' });
    this.enemyCards = new EnemyIntroCards({
      art,
      // loại quái mới (Rắn độc) có thể chưa có trong EnemyKind của bản commit; renderIcon tự dự phòng theo kind
      fallbackIcon: (k) => (isSecretBossKind(k as EnemyKind)
        ? SECRET_BOSS_IMAGE_PATHS[k as keyof typeof SECRET_BOSS_IMAGE_PATHS]
        : iconUrl(k as EnemyKind, 96)),
      isSeen: (k) => this.host.enemyCardSeen(k),
      markSeen: (k) => this.host.markEnemyCardSeen(k),
      canShow: () => this.tutorial === null && !this.storyActive,
    });
    this.frameEl = h('div', { class: 'board-frame' }, this.canvas);
    this.board = h('main', { class: 'board' }, this.frameEl, this.bossBar, this.banner, this.info, this.floatLayer, this.enemyCards.el, this.callout.el);
    this.tooltip = h('div', { class: 'tooltip panel hidden', role: 'tooltip' });

    // Lớp phủ tạm dừng
    this.pauseMuteBtn = button('', 'secondary', () => {
      this.host.toggleMute();
      this.syncMute();
    });
    this.pauseReducedBtn = button('', 'secondary', () => {
      this.host.toggleReducedEffects();
    });
    this.pauseLoiLang = h('p', { class: 'pause-loilang hidden' });
    this.pauseOverlay = h('div', { class: 'overlay hidden' },
      h('div', { class: 'modal panel' },
        h('h2', { class: 'modal-title' }, 'Tạm dừng'),
        h('p', { class: 'modal-sub' }, 'Làng đang chờ trưởng làng ra lệnh.'),
        this.pauseLoiLang,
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
    window.visualViewport?.addEventListener('resize', () => this.layout());
  }

  // ───────────────────────── Vòng đời ─────────────────────────

  start(levelId: number, difficulty: Difficulty = 'normal', replayTutorial = false): void {
    const def = levelId === SECRET_LEVEL_ID
      ? SECRET_LEVEL
      : (LEVELS.find((l) => l.id === levelId) ?? LEVELS[0]);
    this.tutorial?.destroy();
    this.tutorial = null;
    this.enemyCards.reset();
    this.enemyCards.prepare(def.waves.flat().map((x) => x.kind));
    this.game = new Game(def, difficulty, this.host.blessings());
    if (def.id !== SECRET_LEVEL_ID) this.host.levelStarted(def.id, difficulty);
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
    toggleClass(this.trauBtn, 'hidden', !this.game.hasTrau);
    toggleClass(this.rainBtn, 'hidden', !this.game.hasRain);
    toggleClass(this.ricePill, 'hidden', !this.game.hasRiceRepair);
    toggleClass(this.repairBtn, 'hidden', !this.game.hasRiceRepair);
    toggleClass(this.hudTop, 'is-secret', def.id === SECRET_LEVEL_ID);
    toggleClass(this.tulinhSkillGroup, 'hidden', def.id !== SECRET_LEVEL_ID);
    for (const [kind, btn] of this.buildItems) {
      const lockedByRegion = (isRegion2Build(kind) && !this.game.hasEconomy)
        || (isRegion3Build(kind) && this.game.level.region < 3)
        || (isRegion4Build(kind) && this.game.level.region < 4);
      toggleClass(btn, 'hidden', lockedByRegion);
    }
    this.acc = 0;
    this.resultShown = false;
    this.lastWinResult = null;
    this.overT = 0;
    this.pathCache = null;
    this.wallsVersion++;
    this.waveIconsFor = -2;
    this.lastHp = this.game.maxShrineHp;
    this.infoKey = '';
    this.setPaused(false, true);
    this.hideInfo();
    this.hideTooltip();
    this.bossBar.classList.add('hidden');
    this.banner.className = 'banner';
    this.resultOverlay.classList.add('hidden');
    this.callout.hide();
    this.trauBtn.classList.remove('hint-pulse');
    this.rainBtn.classList.remove('hint-pulse');
    if (def.id === SECRET_LEVEL_ID) {
      preloadTulinhImages();
      preloadSecretBossImages();
      this.secretGatePresetIdx = 0;
      this.levelName.innerHTML = `<span class="lvl-no">Màn Ẩn</span><span class="lvl-name">${def.name}</span>`;
      audio.setMood('night');
      this.layout();
      this.syncMute();
      this.secretIntro = new SecretIntroController();
      this.secretIntro.start(this.host.effects.profile.reduced);
      audio.playJadeChime(16);
      if (this.secretIntro.active) {
        this.showBanner(def.name, 'Tứ Linh giáng hạ nhập Tứ Trụ…', 'night');
      } else {
        this.showSecretReadyBanner();
      }
      return;
    }
    this.secretIntro = null;
    this.levelName.innerHTML = `<span class="lvl-no">Màn ${def.id}</span><span class="lvl-name">${def.name}</span>`;
    audio.setMood('day');
    this.layout();
    this.syncMute();
    const shouldTutorial = def.id === 1 && !!def.tutorial && (replayTutorial || !this.host.tutorialSeen());
    void this.runPreLevelStory(def.id, shouldTutorial, def.name);
  }

  /** Phát lại hoạt ảnh 4 linh vật bay quanh sàn rồi hạ cánh vào Tứ Trụ. */
  replaySecretIntro(): void {
    if (!this.game || this.game.level.id !== SECRET_LEVEL_ID) return;
    preloadTulinhImages();
    preloadSecretBossImages();
    if (!this.secretIntro) this.secretIntro = new SecretIntroController();
    this.secretIntro.start(this.host.effects.profile.reduced);
    audio.playJadeChime(16);
    if (this.secretIntro.active) {
      this.showBanner('Đêm Hội Ngọc Vực', 'Tứ Linh giáng hạ nhập Tứ Trụ…', 'night');
    } else {
      this.showSecretReadyBanner();
    }
  }

  /** Đổi cửa báo trước ở chế độ thử bàn cờ (Ngọ Môn Bắc / Nam / Song Môn). */
  cycleSecretPreviewGates(): string | null {
    const g = this.game;
    if (!g || g.level.id !== SECRET_LEVEL_ID) return null;
    this.secretGatePresetIdx = (this.secretGatePresetIdx + 1) % SECRET_GATE_PRESETS.length;
    const preset = SECRET_GATE_PRESETS[this.secretGatePresetIdx];
    g.setPreviewGates(preset.gates);
    this.wallsVersion++;
    audio.play('wave');
    this.showBanner(`Đợt kế: ${preset.label}`, 'Sắp xếp luỹ tre để tạo đường xa nhất!', 'night');
    return preset.label;
  }

  private showSecretReadyBanner(): void {
    const label = this.game?.upcomingGateLabel();
    if (label) {
      this.showBanner(`Đợt kế: ${label}`, `Sắp xếp luỹ tre để kéo dài đường đi từ ${label}`, 'night');
    } else {
      this.showBanner('Đêm Hội Ngọc Vực', 'Tứ Linh đã nhập Tứ Trụ · Tự do thử bàn cờ', 'night');
    }
  }

  /** V1-STORY-02, 03, 12: chạy Tranh (nếu lần đầu) → Thoại màn → Hướng dẫn Màn 1 đúng thứ tự. */
  private async runPreLevelStory(levelId: number, startTutAfter: boolean, levelName: string): Promise<void> {
    const runId = ++this.storyRunId;
    const hostRoot = this.root.parentElement ?? document.body;
    const levelKey = (`level${levelId}`) as StoryKey;
    const needIntro = levelId === 1 && !this.host.storySeen('intro');
    const needPaint3 = levelId === 3 && FEATURES.painting3 && !this.host.storySeen('painting3');
    const needDlg = !this.host.storySeen(levelKey) && !!LEVEL_DIALOGUES[levelId]?.length;

    if (needIntro || needPaint3 || needDlg) {
      this.storyActive = true;
      if (needIntro) {
        await showPainting(hostRoot, art, PAINTINGS.intro);
        if (this.storyRunId !== runId) return;
        this.host.markStorySeen('intro');
      }
      if (needPaint3) {
        await showPainting(hostRoot, art, PAINTINGS.painting3);
        if (this.storyRunId !== runId) return;
        this.host.markStorySeen('painting3');
      }
      if (needDlg) {
        await showDialogue(hostRoot, LEVEL_DIALOGUES[levelId]);
        if (this.storyRunId !== runId) return;
        this.host.markStorySeen(levelKey);
      }
      this.storyActive = false;
    }
    if (this.storyRunId !== runId) return;
    if (startTutAfter) this.startTutorial();
    this.showBanner(levelName, 'Ban ngày — dựng tháp, đặt bẫy, giăng luỹ tre', 'day');
  }

  restart(): void {
    if (this.game) this.start(this.game.level.id, this.game.difficulty);
  }

  /** Rời màn hình trận đấu. */
  leave(): void {
    this.storyRunId++;
    this.storyActive = false;
    this.secretIntro = null;
    this.callout.hide();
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
    this.callout.tick(dt);
    if (this.secretIntro?.active && !this.paused) {
      for (const cue of this.secretIntro.tick(dt)) {
        if (cue.type === 'spotlight') {
          audio.play('wave');
          this.showBanner(
            `${cue.statue.name} · ${cue.statue.corner}`,
            `${cue.statue.desc} (Bấm hoặc Space để bỏ qua)`,
            'night',
          );
        } else if (cue.type === 'land') {
          if (cue.isFinal) audio.playJadeChime(16);
          else audio.play('upgrade');
        } else {
          this.showSecretReadyBanner();
        }
      }
    }
    const frozen = this.paused || this.storyActive || (this.tutorial?.freezes ?? false);
    if (!frozen && !g.isOver) this.host.effects.trackFrame(dt);
    g.fx.profile = this.host.effects.profile;
    if (!frozen) {
      this.acc += Math.min(dt, 0.1);
      let n = 0;
      while (this.acc >= STEP && n < 8) {
        g.step(STEP);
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
      secretIntro: this.secretIntro,
      activeGates: g.boardGates(),
    };
    this.renderer.draw(g, view);
    this.updateHud();
    this.tutorial?.layout();
  }

  private currentPaths(): number[][] | null {
    const g = this.game!;
    if (g.isOver) return null;
    const show = g.phase === 'day' || this.build === 'wall' || (g.intermission !== null && g.upcomingGates() !== null);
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
    setText(this.hpText, `${Math.max(0, g.shrineHp)}/${g.maxShrineHp}`);
    if (g.shrineHp < this.lastHp) {
      this.hpPill.classList.remove('hit');
      void this.hpPill.offsetWidth;
      this.hpPill.classList.add('hit');
    }
    this.lastHp = g.shrineHp;
    toggleClass(this.hpPill, 'low', g.shrineHp <= 6);
    setText(this.bambooText, `${g.bamboo}`);
    if (g.hasRiceRepair) {
      setText(this.riceText, `${g.rice}`);
      const canRepair = g.canRepairShrine() && !this.paused;
      this.repairBtn.setAttribute('aria-disabled', String(!canRepair));
      toggleClass(this.repairBtn, 'ready', canRepair);
      setText(this.repairLabel, g.repairCd > 0 ? `${Math.ceil(g.repairCd)}s` : `Sửa +${g.repairHeal}`);
    }
    // Tiến độ đợt + báo mốc Boss sắp tới + Pha Trăng (nếu là Màn Ẩn Cuối) + báo cửa
    const gateLabel = g.upcomingGateLabel();
    const moon = g.moonPhase();
    if (g.totalWaves === 0) {
      setText(this.waveText, gateLabel ? `Màn Ẩn · Báo cửa: ${gateLabel}` : 'Màn Ẩn · Thử bàn cờ');
    } else {
      const nextBossSlot = g.level.bossSlots?.find((s) => s.waveIndex >= g.waveIndex);
      const waveSuffix = nextBossSlot
        ? ` · ${BOSS_TIER_LABEL[nextBossSlot.tier]} Đ${nextBossSlot.waveIndex + 1}`
        : '';
      const moonPrefix = moon ? `${moon.label} · ` : '';
      setText(this.waveText, `${moonPrefix}Đợt ${g.waveIndex}/${g.totalWaves}${waveSuffix}`);
    }

    // Nút đợt
    let label = '';
    let sub = '';
    let enabled = false;
    if (g.totalWaves === 0) {
      label = 'Chưa thả quái';
      sub = gateLabel ? `Cửa kế: ${gateLabel}` : 'Bàn cờ thử nghiệm Tứ Linh';
    } else if (g.phase === 'day') {
      label = 'Bắt đầu đợt';
      sub = gateLabel ? `Đợt 1/${g.totalWaves} · ${gateLabel}` : `Đợt 1/${g.totalWaves}`;
      enabled = true;
    } else if (g.phase === 'night' && g.intermission !== null) {
      label = 'Gọi đợt sớm';
      sub = gateLabel
        ? `Cửa kế: ${gateLabel} · +${Math.floor(g.intermission)} tre`
        : `Tự đến sau ${Math.ceil(g.intermission)}s · +${Math.floor(g.intermission)} tre`;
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
          const tier = bossTierOf(ENEMIES[k]);
          const isBoss = tier !== null;
          const tagText = tier ? BOSS_TIER_LABEL[tier] : '';
          const iconSrc = isSecretBossKind(k) ? SECRET_BOSS_IMAGE_PATHS[k] : iconUrl(k, 32);
          this.waveIcons.append(h('span', { class: `wave-icon${isBoss ? ` boss boss-${tier}` : ''}`, title: ENEMIES[k].name },
            h('img', { src: iconSrc, alt: ENEMIES[k].shortName }),
            isBoss ? h('b', { class: `boss-tag tier-${tier}` }, tagText) : h('small', {}, `×${count}`)));
        }
      }
    }

    // Gõ mõ
    const night = g.phase === 'night';
    const cd = g.moCd;
    this.moFan.style.setProperty('--cd', `${(cd / g.moCooldownMax) * 360}deg`);
    setText(this.moTime, cd > 0 ? `${Math.ceil(cd)}` : '');
    const moReady = night && cd <= 0 && !this.paused;
    this.moBtn.setAttribute('aria-disabled', String(!moReady));
    toggleClass(this.moBtn, 'ready', moReady);
    toggleClass(this.moBtn, 'active', g.moActive > 0);
    toggleClass(this.moBtn, 'cooling', cd > 0);

    // Gọi trâu (V1-SKL-01, 06)
    if (g.hasTrau) {
      const tcd = g.trauCd;
      this.trauFan.style.setProperty('--cd', `${(tcd / g.trauCooldownMax) * 360}deg`);
      setText(this.trauTime, tcd > 0 ? `${Math.ceil(tcd)}` : '');
      const trauReady = g.canUseTrau() && !this.paused;
      if (this.targeting && !trauReady) this.targeting = false;
      this.trauBtn.setAttribute('aria-disabled', String(!trauReady));
      this.trauBtn.setAttribute('aria-pressed', String(this.targeting));
      toggleClass(this.trauBtn, 'ready', trauReady && !this.targeting);
      toggleClass(this.trauBtn, 'active', this.targeting);
      toggleClass(this.trauBtn, 'cooling', tcd > 0);
    }

    // Mưa rào (Vùng 3+)
    if (g.hasRain) {
      const rcd = g.rainCd;
      this.rainFan.style.setProperty('--cd', `${(rcd / g.rainCooldownMax) * 360}deg`);
      setText(this.rainTime, rcd > 0 ? `${Math.ceil(rcd)}` : '');
      const rainReady = g.canUseRain() && !this.paused;
      this.rainBtn.setAttribute('aria-disabled', String(!rainReady));
      toggleClass(this.rainBtn, 'ready', rainReady);
      toggleClass(this.rainBtn, 'active', g.rainActive > 0);
      toggleClass(this.rainBtn, 'cooling', rcd > 0);
    }

    // Tạm dừng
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
    if (boss) {
      if (this.bossBarKind !== boss.kind) {
        this.bossBarKind = boss.kind;
        const tier = bossTierOf(boss.def);
        const prefix = tier ? `${BOSS_TIER_LABEL[tier]} · ` : '';
        this.bossNameEl.textContent = `${prefix}${boss.def.name}`;
        this.bossIconEl.src = isSecretBossKind(boss.kind) ? SECRET_BOSS_IMAGE_PATHS[boss.kind] : iconUrl(boss.kind, 40);
      }
      this.bossFill.style.width = `${(boss.hp / boss.maxHp) * 100}%`;
    }

    if (this.selected) this.updateInfo();
    this.syncTulinhBar();
  }

  private onClickTulinhBtn(id: GuardianId): void {
    const g = this.game;
    if (!g || this.paused || g.isOver || this.secretIntro?.active) return;
    const st = g.tulinh.displayStatus(id);
    if (st === 'locked' || st === 'cooling') {
      audio.play(st === 'cooling' ? 'deny' : 'click');
      this.host.toast(`${TULINH_META[id].title}: ${g.tulinh.missionHint(id, g.structures, g.waveIndex, g.shrineHp)}`);
      return;
    }
    const res = g.summonTulinh(id);
    if (!res.ok) {
      audio.play('deny');
      if (res.reason) this.host.toast(res.reason);
    }
  }

  private onClickSonHaBtn(): void {
    const g = this.game;
    if (!g || this.paused || g.isOver || this.secretIntro?.active) return;
    const res = g.summonSonHa();
    if (!res.ok) {
      audio.play('deny');
      if (res.reason) this.host.toast(res.reason);
    }
  }

  private syncTulinhBar(): void {
    const g = this.game;
    const show = Boolean(g && g.level.id === SECRET_LEVEL_ID);
    toggleClass(this.tulinhSkillGroup, 'hidden', !show);
    if (!show || !g) return;

    const introLock = Boolean(this.secretIntro?.active);
    for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]) {
      const pair = this.tulinhBtns.get(id);
      if (!pair) continue;
      const st = g.tulinh.displayStatus(id);
      const cd = g.tulinh.cooldowns[id];
      const cdMax = g.tulinh.cooldownMax(id);
      const active = g.tulinh.isActive(id);
      const canAfford = st !== 'paidReady' || g.bamboo >= TULINH_DRAGON_COST;
      const ready = (st === 'ready' || (st === 'paidReady' && canAfford)) && !this.paused && !g.isOver && !introLock;

      pair.fan.style.setProperty('--cd', cd > 0 ? `${(cd / cdMax) * 360}deg` : '0deg');
      setText(pair.time, cd > 0 ? `${Math.ceil(cd)}` : '');
      toggleClass(pair.btn, 'is-locked', st === 'locked');
      toggleClass(pair.btn, 'is-paid', st === 'paidReady');
      toggleClass(pair.btn, 'ready', ready);
      toggleClass(pair.btn, 'active', active);
      toggleClass(pair.btn, 'cooling', st === 'cooling');
      pair.btn.setAttribute('aria-disabled', String(!ready));

      const badgeText = st === 'locked' ? '🔒' : st === 'paidReady' ? `${TULINH_DRAGON_COST}` : '';
      setText(pair.badge, badgeText);
      toggleClass(pair.badge, 'hidden', badgeText.length === 0);
    }

    const showSonHa = g.tulinh.convergenceActive && g.tulinh.sonHaState !== 'locked';
    toggleClass(this.sonHaBtn, 'hidden', !showSonHa);
    if (showSonHa) {
      const st = g.tulinh.displaySonHaStatus();
      const cd = g.tulinh.sonHaCd;
      const cdMax = g.tulinh.sonHaCooldownMax;
      const ready = st === 'ready' && !this.paused && !g.isOver && !introLock;
      this.sonHaFan.style.setProperty('--cd', cd > 0 ? `${(cd / cdMax) * 360}deg` : '0deg');
      setText(this.sonHaTime, cd > 0 ? `${Math.ceil(cd)}` : '');
      toggleClass(this.sonHaBtn, 'ready', ready);
      toggleClass(this.sonHaBtn, 'cooling', st === 'cooling');
      this.sonHaBtn.setAttribute('aria-disabled', String(!ready));
    }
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

  private showBanner(title: string, sub: string, mood: 'day' | 'night' | 'boss' | 'boss-seal' | 'dawn'): void {
    this.banner.innerHTML = '';
    if (mood === 'boss-seal') {
      // V1-ENM-07: màn giới thiệu boss kiểu ấn đỏ ≤ 1.5 s, không tạm dừng logic
      const seal = h('div', { class: 'boss-seal-stamp' },
        h('div', { class: 'boss-seal-tag' }, 'TRÙM XUẤT HIỆN'),
        h('div', { class: 'boss-seal-name' }, title),
      );
      this.banner.append(seal);
    } else {
      this.banner.append(h('div', { class: 'banner-title' }, title), h('div', { class: 'banner-sub' }, sub));
    }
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
      case 'trau':
        audio.play('trau');
        this.trauBtn.classList.remove('hint-pulse');
        break;
      case 'rain':
        audio.play('rain');
        this.rainBtn.classList.remove('hint-pulse');
        break;
      case 'mudTower':
        audio.play('mud');
        break;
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
        if (g.level.id === SECRET_LEVEL_ID) {
          const moon = g.moonPhase();
          const gateIds = g.gatesForWave(e.wave - 1);
          const gateText = g.upcomingGateLabelFor(gateIds);
          const sub = last ? `Đợt cuối — ${names}` : `${moon ? `${moon.label} · ` : ''}${names}`;
          this.showBanner(`Đợt ${e.wave}/${g.totalWaves} · ${gateText}`, sub, 'night');
          if ((e.wave === 6 || e.wave === 11) && moon) {
            this.host.toast(`${moon.label}: ${moon.desc}`);
          }
        } else {
          this.showBanner(`Đợt ${e.wave}/${g.totalWaves}`, last ? `Đợt cuối — ${names}` : names, 'night');
        }
        // V1-SKL-08: lần đầu đợt 1 Màn 3 → câu thoại giới thiệu Gọi trâu + làm nổi nút
        if (g.level.id === 3 && e.wave === 1 && g.hasTrau && !this.host.hintSeen('trau')) {
          this.host.markHintSeen('trau');
          this.trauBtn.classList.add('hint-pulse');
          this.callout.show(BATTLE_CALLOUTS.trauIntro.speaker, BATTLE_CALLOUTS.trauIntro.text, BATTLE_CALLOUTS.trauIntro.durationSec);
        }
        if (g.level.id === 9 && e.wave === 1 && g.hasRain && !this.host.hintSeen('rain')) {
          this.host.markHintSeen('rain');
          this.rainBtn.classList.add('hint-pulse');
          this.callout.show(BATTLE_CALLOUTS.rainIntro.speaker, BATTLE_CALLOUTS.rainIntro.text, BATTLE_CALLOUTS.rainIntro.durationSec);
        }
        break;
      }
      case 'waveClear': {
        audio.play('clear');
        this.float(this.bambooPill, `+${e.bonus} tre`, 'gold');
        const nextGate = g.upcomingGateLabel();
        if (nextGate && g.nextWaveIndex !== null) {
          const nextNum = g.nextWaveIndex + 1;
          const nextMoon = nextNum === 6 ? ' · 🌕 Trăng Tròn' : nextNum === 11 ? ' · 🔴 Huyết Nguyệt' : '';
          this.showBanner(
            `Đợt ${nextNum} sắp tới: ${nextGate}${nextMoon}`,
            'Sắp xếp luỹ tre kéo dài đường đi (hoặc bấm Gọi đợt sớm)',
            'day',
          );
        }
        break;
      }
      case 'earlyBonus':
        audio.play('coin');
        this.float(this.bambooPill, `+${e.bonus}`, 'gold');
        break;
      case 'harvest':
        audio.play('harvest');
        this.float(this.ricePill, `+${e.rice} lúa`, 'gold');
        break;
      case 'repair':
        audio.play('repair');
        this.float(this.hpPill, `+${e.heal}`, 'gold');
        break;
      case 'militiaHit':
        audio.play('militiaHit');
        break;
      case 'boss': {
        audio.play('boss');
        const bdef = ENEMIES[e.kind];
        const tier = bossTierOf(bdef);
        const tierLabel = tier ? BOSS_TIER_LABEL[tier] : 'Boss';
        if (FEATURES.bossPhase2 && tier === 'strong') {
          this.showBanner(bdef.name, '', 'boss-seal');
        } else {
          this.showBanner(bdef.name, `${tierLabel} xuất hiện!`, 'boss');
        }
        break;
      }
      case 'bossPhase2':
      case 'bossPhase3': {
        audio.play('boss');
        const bdef = ENEMIES[e.kind];
        let sub = 'Tăng sức mạnh và tốc độ!';
        if (e.kind === 'boss') {
          sub = 'Tốc nhanh hơn · Gọi Rắn mỗi 3 giây!';
        } else if (e.kind === 'boss-tiger') {
          sub = 'Vồ qua luỹ đơn · Gầm choáng dân quân!';
        } else if (e.kind === 'boss-catfish') {
          sub = 'Tốc nhanh hơn · Quẫy bùn tạm tắt tháp 3 giây!';
        } else if (e.kind === 'boss-dragon') {
          sub = e.type === 'bossPhase3'
            ? 'Cuộn quanh gò đình · Phá luỹ & choáng dân quân!'
            : 'Quẫy nước gây lũ dâng · Gọi Tôm binh nhanh hơn!';
        } else if (e.kind === 'boss-stone-bear') {
          sub = 'Giáp nứt đá · Phá luỹ cực mạnh!';
        } else if (e.kind === 'boss-ancient-tree') {
          sub = 'Địa chấn phá luỹ · Rễ cây trói tháp!';
        } else if (e.kind === 'boss-mask-white') {
          sub = 'Gọi Ma trơi dồn dập · Quất choáng dân quân!';
        } else if (e.kind === 'boss-mask-red') {
          sub = 'Hào quang tăng tốc · Địa chấn phá luỹ tre!';
        } else if (e.kind === 'boss-nine-tail') {
          sub = e.type === 'bossPhase3'
            ? 'Cửu Vĩ Huyết Nguyệt · Hồ Hoả & Hiệu Triệu cực nhanh!'
            : 'Mê Hồn Hương tắt tháp · Hồ Hoả phá luỹ tre!';
        } else if (bdef.broodKind) {
          sub = `Tốc nhanh hơn · Gọi ${ENEMIES[bdef.broodKind].shortName} liên tục!`;
        }
        this.showBanner(`${bdef.name}${e.type === 'bossPhase3' ? ' cuồng nộ!' : ' nổi giận!'}`, sub, 'boss');
        const callout = e.kind === 'boss-tiger'
          ? BATTLE_CALLOUTS.bossTigerPhase2
          : e.kind === 'boss-catfish'
            ? BATTLE_CALLOUTS.bossCatfishPhase2
            : e.kind === 'boss-dragon'
              ? (e.type === 'bossPhase3' ? BATTLE_CALLOUTS.bossDragonPhase3 : BATTLE_CALLOUTS.bossDragonPhase2)
              : e.kind === 'boss'
                ? BATTLE_CALLOUTS.bossPhase2
                : BATTLE_CALLOUTS.bossGenericPhase2;
        this.callout.show(callout.speaker, callout.text, callout.durationSec);
        break;
      }
      case 'bossClimax':
        this.callout.show(
          BATTLE_CALLOUTS.bossDragonClimax.speaker,
          BATTLE_CALLOUTS.bossDragonClimax.text,
          BATTLE_CALLOUTS.bossDragonClimax.durationSec,
        );
        break;
      case 'dawn':
        audio.setMood('day');
        this.showBanner('Bình minh', 'Gà gáy, quái rút về rừng sâu', 'dawn');
        this.cancelBuild();
        break;
      case 'win':
        audio.play('win');
        this.lastWinResult = g.level.id === SECRET_LEVEL_ID
          ? null
          : this.host.recordWin(g.level.id, g.difficulty, e.stars);
        break;
      case 'lose':
        audio.play('lose');
        this.cancelBuild();
        this.hideInfo();
        break;
      case 'tulinhUnlock': {
        audio.playJadeChime(16);
        const meta = TULINH_META[e.id];
        this.showBanner(
          e.paid ? `Tuyệt cảnh cầu Long: ${meta.title}!` : `Thần linh ứng lời: ${meta.title}!`,
          e.paid ? `Tốn ${TULINH_DRAGON_COST} tre để triệu hồi — ${meta.power}` : meta.power,
          e.paid ? 'boss' : 'day',
        );
        break;
      }
      case 'tulinhSummon':
        audio.play(e.id);
        this.wallsVersion++;
        break;
      case 'tulinhConvergence':
        audio.playJadeChime(16);
        this.showBanner('Tứ Linh Tụ Hội!', '+15% sát thương lên Trùm · Mở khoá Ấn Sơn Hà (phím B · hồi 90s)!', 'boss');
        break;
      case 'bossRally':
        audio.play('boss');
        this.host.toast(`${ENEMIES[e.kind].name}: Hồ Yêu Hiệu Triệu (+20% tốc · -20% sát thương nhận)!`);
        break;
    }
  }

  // ───────────────────────── Kết quả ─────────────────────────

  private showResult(): void {
    const g = this.game!;
    this.resultShown = true;
    this.hideInfo();
    this.cancelBuild();
    if (g.level.id === SECRET_LEVEL_ID && g.phase === 'won') {
      // The ending scene plays first; the usual result card follows it
      const trueEnding = g.tulinh.convergenceActive;
      const { firstTrueEnding } = this.host.recordSecretClear(trueEnding);
      showSecretEnding(this.root, {
        trueEnding,
        firstTrueEnding,
        reduced: this.host.effects.profile.reduced,
        onDone: () => this.presentResult(),
      });
      return;
    }
    this.presentResult();
  }

  private presentResult(): void {
    const g = this.game!;
    const isSecret = g.level.id === SECRET_LEVEL_ID;
    const isLast = isSecret || g.level.id >= LEVELS.length;
    const endingNext = !isSecret && g.phase === 'won' && (
      (g.level.id === 4 && !this.host.storySeen('ending'))
      || (g.level.id === 8 && !this.host.storySeen('ending2'))
      || (g.level.id === 12 && !this.host.storySeen('ending3'))
      || (g.level.id === 16 && !this.host.storySeen('ending4'))
    );
    const shardGained = this.lastWinResult?.jadeShardGained ?? null;
    const jade = !isSecret && g.phase === 'won'
      ? {
          shardGained,
          alreadyOwned: shardGained === null && this.host.hasJadeShard(g.level.id),
          eligibleDiff: isJadeEligibleDifficulty(g.difficulty),
          stars: g.stars,
          collected: this.host.jadeShards(),
          reduced: this.host.effects.profile.reduced,
        }
      : null;
    this.resultOverlay.replaceChildren(buildResultModal({
      won: g.phase === 'won',
      stars: g.stars,
      levelId: g.level.id,
      levelName: g.level.name,
      shrineHp: g.shrineHp,
      isLastLevel: isLast,
      endingNext,
      jade,
      suggestEasy: !isSecret && g.phase === 'lost' && this.host.recordLoss(g.level.id, g.difficulty),
      loiLang: g.phase === 'lost' && FEATURES.loiLang ? this.loiLang.next() : null,
      summary: FEATURES.resultStats && this.stats
        ? buildResultSummary({ won: g.phase === 'won', stars: g.stars, shrineHp: g.shrineHp, hasTrau: g.hasTrau }, this.stats)
        : null,
    }, {
      restart: () => this.restart(),
      goMenu: () => this.host.goMenu(),
      nextLevel: () => this.host.startLevel(g.level.id + 1),
      goLevels: () => this.host.goLevels(),
      playEasy: () => this.host.playEasy(g.level.id),
      playEnding: () => {
        this.resultOverlay.classList.add('hidden');
        this.host.playEndingSequence(g.level.id);
      },
      claimJade: (shardId) => {
        this.host.claimJadeShard(shardId);
        showJadeClaimOverlay(this.root, {
          shardId,
          collected: this.host.jadeShards(),
          reduced: this.host.effects.profile.reduced,
        });
      },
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

  private useRain(): void {
    const g = this.game;
    if (!g || this.paused || !g.hasRain) return;
    if (!g.useRain()) {
      if (g.phase === 'day') this.host.toast('Chỉ gọi mưa rào được khi đêm xuống');
      else audio.play('deny');
    }
  }

  private useRepair(): void {
    const g = this.game;
    if (!g || this.paused || !g.hasRiceRepair) return;
    if (g.repairShrine()) return;
    audio.play('deny');
    if (g.shrineHp >= g.maxShrineHp) this.host.toast('Máu đình đã đầy');
    else if (g.repairCd > 0) this.host.toast(`Chờ ${Math.ceil(g.repairCd)} giây để sửa tiếp`);
    else if (g.rice < g.repairCost) this.host.toast(`Cần ${g.repairCost} lúa để sửa đình`);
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
      if (FEATURES.loiLang) {
        this.pauseLoiLang.textContent = `“${this.loiLang.next()}”`;
        this.pauseLoiLang.classList.remove('hidden');
      } else {
        this.pauseLoiLang.classList.add('hidden');
      }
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
    if (this.secretIntro?.active) {
      this.secretIntro.skip();
      audio.playJadeChime(16);
      this.showSecretReadyBanner();
      return;
    }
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
      if (g.level.id === SECRET_LEVEL_ID) {
        const st = SECRET_STATUES.find((item) => item.x === x && item.y === y);
        if (st) {
          const state = g.tulinh.displayStatus(st.id);
          if (state === 'ready' || state === 'paidReady') {
            const res = g.summonTulinh(st.id);
            if (!res.ok) {
              audio.play('deny');
              if (res.reason) this.host.toast(res.reason);
            }
          } else {
            audio.play(state === 'cooling' ? 'deny' : 'click');
            this.host.toast(`${st.name}: ${g.tulinh.missionHint(st.id, g.structures, g.waveIndex, g.shrineHp)}`);
          }
        }
      }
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
    const militiaSig = s.kind === 'barracks' ? g.militiaAliveFor(s.id).join('/') : '';
    const key = [s.level, Math.ceil(s.hp), s.durability, g.bamboo >= (up ?? 0), sell, s.drumBuff, g.moActive > 0, (s.disabledT ?? 0) > 0, militiaSig].join('|');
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
      const b = s.level === 1 ? def.levels[1] : s.level === 2 ? def.levels[2] : null;
      if (s.level === 3) title = def.tier3Name;
      badge = s.level === 3 ? `Cấp 3/3 · ${def.name}` : `Cấp ${s.level}/3`;
      const pair = (label: string, va: string, vb?: string): void => {
        rows.push([label, va, b && vb !== undefined && vb !== va ? vb : undefined]);
      };
      if (s.kind === 'drum') {
        pair('Tăng tốc đánh', `+${Math.round((a.buff ?? 0) * 100)}%`, `+${Math.round((b?.buff ?? 0) * 100)}%`);
        pair('Bán kính buff', `${fmt(a.range)} ô`, `${fmt(b?.range ?? 0)} ô`);
        rows.push(['Ghi chú', 'Không tấn công']);
      } else if (s.kind === 'farm') {
        pair('Sản lượng Lúa', `+${a.ricePerWave ?? 0}/đợt`, `+${b?.ricePerWave ?? 0}/đợt`);
        rows.push(['Công dụng', `Dùng ${RICE.repairCost} lúa sửa +${RICE.repairHeal} máu đình`]);
      } else if (s.kind === 'barracks') {
        const [alive, total] = g.militiaAliveFor(s.id);
        rows.push(['Dân quân', `${alive}/${total} đang giữ đường`]);
        pair('Máu dân quân', `${a.militiaHp ?? 90}`, `${b?.militiaHp ?? 0}`);
        pair('Dame cận chiến', fmt(a.damage), fmt(b?.damage ?? 0));
        pair('Hồi sinh', `${a.militiaRespawn ?? 9}s`, `${b?.militiaRespawn ?? 0}s`);
        pair('Tầm giữ đường', `${fmt(a.range)} ô`, `${fmt(b?.range ?? 0)} ô`);
        const buffs: string[] = [];
        if (s.drumBuff > 0) buffs.push(`Trống +${Math.round(s.drumBuff * 100)}%`);
        if (g.moActive > 0) buffs.push(`Mõ +${Math.round(SKILL_MO.attackSpeedBonus * 100)}%`);
        if (buffs.length) rows.push(['Đang buff', buffs.join(' · ')]);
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
        if ((s.disabledT ?? 0) > 0) rows.push(['Trạng thái', `Bùn lấp (${Math.ceil(s.disabledT ?? 0)}s)`]);
      }
    } else if (s.kind === 'wall') {
      title = WALL.name;
      rows.push(['Máu', `${Math.ceil(s.hp)}/${s.maxHp}`]);
      rows.push(['Ghi chú', 'Không nâng cấp, không sửa']);
    } else if (s.kind === 'spike') {
      rows.push(['Độ bền', `${s.durability}/${SPIKE.durability + g.blessings.trapBonusDurability} lần`]);
      rows.push(['Dame', `${SPIKE.damage} mỗi lần`]);
    } else if (s.kind === 'pit') {
      rows.push(['Độ bền', 'Dùng 1 lần']);
      rows.push(['Dame', `${PIT.damage + g.blessings.pitBonusDamage} (bỏ qua giáp)`]);
      rows.push(['Quái nhỏ', 'Chết ngay']);
    } else if (s.kind === 'net') {
      rows.push(['Độ bền', `${s.durability}/${NET.durability + g.blessings.trapBonusDurability} lần`]);
      rows.push(['Khống chế', `Trói ${NET.rootSec}s (trùm chậm ${NET.bossSlowSec}s)`]);
      rows.push(['Dame', `${NET.damage} (${NET.shrimpDamage} lên Tôm binh)`]);
    }
    const iconImg = h('img', { class: 'info-icon', src: iconUrl(s.kind), alt: '' });
    if (isTowerKind(s.kind)) {
      const artId = `tower-${s.kind}`;
      if (artId in ART) {
        void art.request(artId).then((url) => {
          if (!url || !iconImg.isConnected) return;
          iconImg.src = url;
          iconImg.classList.add('art-portrait');
        });
      }
    }
    const head = h('div', { class: 'info-head' },
      iconImg,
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
      else if (kind === 'farm') stats.push(`+${a.ricePerWave ?? 0} lúa/đợt`, `Sửa đình ${RICE.repairCost} lúa = +${RICE.repairHeal} máu`);
      else if (kind === 'barracks') stats.push(`${a.militiaCount ?? 3} dân quân`, `Máu ${a.militiaHp ?? 90}`, `Dame ${a.damage}`, `Tầm ${fmt(a.range)} ô`);
      else {
        stats.push(`Dame ${a.damage}${kind === 'forge' ? '/nhịp' : ''}`, `Tầm ${fmt(a.range)} ô`, `${fmt(a.rate)} ${kind === 'forge' ? 'nhịp' : 'phát'}/s`);
        if (kind === 'catapult') stats.push(`Lan ${fmt(a.splash ?? 0)} ô`);
        if (kind === 'forge') stats.push(`Bỏng ${a.burnDps}/s trong 3s`);
      }
      target = kind === 'farm'
        ? 'Kinh tế · đặt trên Đất xây (từ Vùng 2)'
        : kind === 'barracks'
          ? 'Chặn quái mặt đất · đặt trên Đất xây (từ Vùng 2)'
          : d.targets === 'all' ? 'Mục tiêu: đất + bay' : d.targets === 'ground' ? 'Mục tiêu: mặt đất' : 'Hỗ trợ tháp xung quanh';
    } else if (kind === 'spike') {
      desc = SPIKE.desc;
      stats.push(`Dame ${SPIKE.damage}/lần`, `Độ bền ${SPIKE.durability} lần`);
      target = 'Mục tiêu: mặt đất · đặt trên Đường';
    } else if (kind === 'pit') {
      desc = PIT.desc;
      stats.push(`Dame ${PIT.damage} (bỏ qua giáp)`, 'Giết ngay quái nhỏ');
      target = 'Mục tiêu: mặt đất · đặt trên Đường';
    } else if (kind === 'net') {
      desc = NET.desc;
      stats.push(`Trói ${NET.rootSec}s`, `Độ bền ${NET.durability} lần`, `Tôm binh ${NET.shrimpDamage} dame`);
      target = 'Mục tiêu: mặt đất · đặt trên Đường (từ Vùng 3)';
    } else if (kind === 'flood') {
      desc = FLOOD.desc;
      stats.push(`Chậm ${Math.round((1 - FLOOD.slowMul) * 100)}%`, 'Dập hiệu ứng Bỏng', 'Vĩnh viễn');
      target = 'Mục tiêu: mặt đất · đặt trên Đường (từ Vùng 4)';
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

  private showTulinhTooltip(id: GuardianId | 'sonHa', anchor: HTMLElement): void {
    const g = this.game;
    if (!g) return;
    const t = this.tooltip;
    t.innerHTML = '';
    const isSonHa = id === 'sonHa';
    const title = isSonHa ? SON_HA_META.title : TULINH_META[id].title;
    const power = isSonHa ? SON_HA_META.power : TULINH_META[id].power;
    const keyLabel = (isSonHa ? SON_HA_KEY : TULINH_KEYS[id]).toUpperCase();
    const cdMax = Math.round(isSonHa ? g.tulinh.sonHaCooldownMax : g.tulinh.cooldownMax(id));
    const cdLeft = Math.ceil(isSonHa ? g.tulinh.sonHaCd : g.tulinh.cooldowns[id]);
    const st = isSonHa ? g.tulinh.displaySonHaStatus() : g.tulinh.displayStatus(id);
    const chips: string[] = [`Phím ${keyLabel}`, `Hồi ${cdMax}s`];
    if (cdLeft > 0) chips.push(`Còn ${cdLeft}s`);
    if (st === 'paidReady') chips.push(`${TULINH_DRAGON_COST} tre`);
    const statusLine = isSonHa ? g.tulinh.sonHaHint() : g.tulinh.missionHint(id, g.structures, g.waveIndex, g.shrineHp);
    t.append(
      h('div', { class: 'tt-head' }, h('span', { class: 'tt-name' }, title)),
      h('div', { class: 'tt-desc' }, power),
      h('div', { class: 'tt-stats' }, ...chips.map((s) => h('span', { class: 'tt-chip' }, s))),
      h('div', { class: 'tt-target' }, statusLine),
    );
    t.classList.remove('hidden');
    const r = anchor.getBoundingClientRect();
    const tw = t.offsetWidth;
    const th = t.offsetHeight;
    const x = Math.max(8, Math.min(window.innerWidth - tw - 8, r.left + r.width / 2 - tw / 2));
    const y = Math.min(window.innerHeight - th - 8, r.bottom + 10);
    t.style.left = `${x}px`;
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
      if (ev.pointerType === 'mouse') {
        this.hover = this.renderer.tileAt(ev.clientX, ev.clientY);
      } else if (this.pointerStart && (this.build || this.targeting)) {
        this.hover = this.renderer.tileAt(ev.clientX, ev.clientY);
      }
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
      if (ev.pointerType !== 'mouse' && (this.build || this.targeting)) {
        this.hover = this.renderer.tileAt(ev.clientX, ev.clientY);
      }
    });
    c.addEventListener('pointerup', (ev) => {
      const st = this.pointerStart;
      this.pointerStart = null;
      if (!st || st.id !== ev.pointerId || ev.button === 2) return;
      if (Math.hypot(ev.clientX - st.x, ev.clientY - st.y) > 28) return;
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
    if (this.secretIntro?.active && (k === 'escape' || k === ' ')) {
      this.secretIntro.skip();
      audio.playJadeChime(16);
      this.showSecretReadyBanner();
      return true;
    }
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
    if (k === 'q') {
      this.useMo();
      return true;
    }
    if (k === SKILL_TRAU.key) {
      if (this.game?.hasTrau) this.toggleTrau();
      return true;
    }
    if (k === SKILL_RAIN.key) {
      if (this.game?.hasRain) this.useRain();
      return true;
    }
    if (k === RICE.repairKey) {
      if (this.game?.hasRiceRepair) this.useRepair();
      return true;
    }
    if (g.level.id === SECRET_LEVEL_ID && !this.secretIntro?.active) {
      for (const id of ['kimQuy', 'kyLan', 'phuongHoang', 'rongThan'] as GuardianId[]) {
        if (k === TULINH_KEYS[id]) {
          this.onClickTulinhBtn(id);
          return true;
        }
      }
      if (k === SON_HA_KEY) {
        if (g.tulinh.convergenceActive) this.onClickSonHaBtn();
        return true;
      }
    }
    const order = activeBuildOrder();
    if (k === '0' && order[9]) {
      const kind = order[9];
      if ((!isRegion3Build(kind) || g.level.region >= 3) && (!isRegion4Build(kind) || g.level.region >= 4)) {
        this.pickBuild(kind);
      }
      return true;
    }
    const n = Number(k);
    if (Number.isInteger(n) && n >= 1 && n <= Math.min(9, order.length)) {
      const kind = order[n - 1];
      if (
        (!isRegion2Build(kind) || g.hasEconomy)
        && (!isRegion3Build(kind) || g.level.region >= 3)
        && (!isRegion4Build(kind) || g.level.region >= 4)
      ) {
        this.pickBuild(kind);
      }
      return true;
    }
    return false;
  }

  // ───────────────────────── Bố cục ─────────────────────────

  layout(): void {
    const br = this.board.getBoundingClientRect();
    if (br.width < 10 || br.height < 10) return;
    const pad = br.height < 480 || br.width < 600 ? 4 : 18;
    const s = Math.min((br.width - pad * 2) / GAME.cols, (br.height - pad * 2) / GAME.rows);
    const w = Math.floor(s * GAME.cols);
    const hh = Math.floor(s * GAME.rows);
    this.renderer.resize(w, hh);
    this.frameEl.style.width = `${w}px`;
    this.frameEl.style.height = `${hh}px`;
    this.tutorial?.layout();
  }
}
