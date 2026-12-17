import { GAME } from '../data/config';
import { PAL } from '../data/palette';
import { BuildKind, NET, SPIKE, TOWERS, isTowerKind } from '../data/towers';
import { Enemy, Game, PlaceCheck, Structure } from './game';
import { tx, ty } from './grid';
import {
  ClumpLayer, drawArcher, drawBambooClump, drawCatapult, drawDrum, drawForge, drawGate,
  drawPit, drawPitHole, drawShrine, drawSpike, groundShadow, makeGlow,
} from './sprites';
import { drawBoar, drawLizard, drawRat, drawTiger, drawWisp } from './enemy-sprites';
import { drawBear, drawBossTiger, drawWasp } from './mountain-sprites';
import {
  drawBossAlphaBear,
  drawBossGreatWisp,
  drawBossIronTiger,
  drawBossPython,
  drawBossRatKing,
  drawBossRockLizard,
  drawBossSilverBoar,
  drawBossStoneBear,
  drawBossWaspQueen,
  drawBossWaspScout,
  drawBossWaterSnake,
} from './boss-sprites';
import { drawBarracks, drawFarm, drawMilitiaUnit, drawRiceIcon } from './village-sprites';
import {
  drawBossCatfish, drawIncenseIcon, drawMudDisabledBadge, drawNetTrap, drawRainIcon, drawRainOverlay, drawShrimp,
} from './river-sprites';
import { drawBossDragon, drawCrab, drawFloodTile } from './ancient-sprites';
import { isSecretBossKind } from './secret-boss-images';
import {
  drawBossAncientTree, drawBossMaskRed, drawBossMaskWhite, drawBossNineTail,
} from './secret-boss-sprites';
import { drawBoss, drawSnake } from './serpent-sprites';
import { EffectsProfile, NORMAL_EFFECTS } from './effects';
import { borderAlpha, shakeOffset } from './screen-feedback';
import { tulinhShakeOffset } from './tulinh-fx';
import { towerRecoilOffset } from './tower-recoil';
import { NO_MOTION, enemyMotion } from './enemy-motion';
import { drawWaterRipple } from './water-ripple';
import { drawPathLabels } from './path-label-draw';
import { FEATURES } from '../data/features';
import { MoonPhaseId, SECRET_LEVEL_ID, SECRET_STATUES } from '../data/level-secret';
import { sceneFor } from '../data/scenes';
import {
  SecretIntroController, drawFlyingGuardian, drawGateTelegraph, drawGlowingLotusCorners,
  drawJadeShrineAura, drawSkyLanterns, drawTulinhPedestal, drawTulinhSummonFx,
} from './tulinh-sprites';
import { AmbientField, buildAmbientField } from './scenery/ambient-model';
import { drawAmbientLayer } from './scenery/ambient-draw';
import { sceneMetrics } from './scenery/scene-metrics';
import { shrinePainter } from './scenery/shrine-painter';
import { drawBuffaloCharging } from './scenery/mong-buffalo';
import { drawTerrain } from './terrain';
import type { PathHint } from '../ui/path-feedback';
import { VENOM_BODY_POINTS, drawVenom } from './venom-sprite';
import { NIGHT_DARK_LAYER, NIGHT_HALO_CSS_PX, NIGHT_MOON_TINT, NIGHT_RIM_CSS_PX } from './night-contrast';
import { NightOutline } from './night-outline';

type Ctx = CanvasRenderingContext2D;
const T = GAME.tile;
const W = GAME.cols * T;
const H = GAME.rows * T;
const TAU = Math.PI * 2;

/** V1-FIX-01: ban đêm quái vẽ to thêm 15% và có viền ánh trăng (chỉ phần vẽ; vùng trúng đạn giữ nguyên). */
const NIGHT_ENEMY_SCALE = 0.15;
/** Vệt mũi tên (V1-VIS-01): ≥ 0.3 ô = 19.2 px. */
const ARROW_TRAIL_PX = 22;
const ARROW_TRAIL_STEPS = 4;

export interface ViewState {
  hover: { x: number; y: number } | null;
  build: BuildKind | null;
  check: PlaceCheck | null;
  selected: Structure | null;
  paths: number[][] | null;
  tutorialTile: { x: number; y: number } | null;
  realTime: number;
  /** vòng chọn vùng Gọi trâu theo con trỏ (ô, bán kính ô) */
  skillTarget?: { x: number; y: number; r: number } | null;
  /** nhãn chênh lệch đường (xem trước luỹ / sau khi đặt, bán) và đường mới nếu cần (V1-GPL) */
  pathHint?: PathHint | null;
  /** mức hiệu ứng (Bảng E); thiếu → bình thường */
  effects?: EffectsProfile;
  /** trạng thái hoạt ảnh Tứ Linh mở màn trên Màn Ẩn Cuối */
  secretIntro?: SecretIntroController | null;
  /** các cửa sắp mở của đợt kế (lọc nét đường dự kiến & vẽ biển báo cửa) */
  activeGates?: readonly number[] | null;
}

export class Renderer {
  readonly canvas: HTMLCanvasElement;
  private ctx: Ctx;
  private bg: HTMLCanvasElement;
  private light: HTMLCanvasElement;
  private lctx: Ctx;
  private scale = 1;
  private bgFor: Game | null = null;
  /** vật động cảnh quan của màn hiện tại (V1-SCN-09); null khi cờ sceneAmbient tắt */
  private ambient: AmbientField | null = null;
  private glowWhite = makeGlow('rgba(255,255,255,1)');
  private glowWarm = makeGlow('rgba(255,170,70,0.9)');
  private glowCyan = makeGlow('rgba(120,240,225,0.9)');
  private glowWisp = makeGlow('rgba(140,255,235,0.8)', 64);
  /** lớp viền ánh trăng (kích thước như canvas chính), vẽ đè sau lớp ánh sáng */
  private rim: HTMLCanvasElement;
  private rctx: Ctx;
  /** canvas phụ dùng lại cho từng quái: sprite; viền dựng bởi NightOutline */
  private spr: HTMLCanvasElement;
  private sctx: Ctx;
  private outline = new NightOutline();
  private rimOn = false;
  private rimAlpha = 0;
  private dpr = 1;
  cssW = 0;
  cssH = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d')!;
    this.bg = document.createElement('canvas');
    this.light = document.createElement('canvas');
    this.light.width = W / 4;
    this.light.height = H / 4;
    this.lctx = this.light.getContext('2d')!;
    this.rim = document.createElement('canvas');
    this.rctx = this.rim.getContext('2d')!;
    this.spr = document.createElement('canvas');
    this.sctx = this.spr.getContext('2d')!;
  }

  /** Kích thước CSS của canvas; xử lý devicePixelRatio để nét trên Retina. */
  resize(cssW: number, cssH: number): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    this.cssW = cssW;
    this.cssH = cssH;
    this.canvas.style.width = `${cssW}px`;
    this.canvas.style.height = `${cssH}px`;
    const bw = Math.max(1, Math.round(cssW * dpr));
    const bh = Math.max(1, Math.round(cssH * dpr));
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
      this.bgFor = null;
    }
    this.scale = bw / W;
    this.dpr = cssW > 0 ? bw / cssW : 1;
    if (this.rim.width !== bw || this.rim.height !== bh) {
      this.rim.width = bw;
      this.rim.height = bh;
    }
  }

  /** Toạ độ client → ô lưới. */
  tileAt(clientX: number, clientY: number): { x: number; y: number } | null {
    const r = this.canvas.getBoundingClientRect();
    const x = Math.floor(((clientX - r.left) / r.width) * GAME.cols);
    const y = Math.floor(((clientY - r.top) / r.height) * GAME.rows);
    if (x < 0 || y < 0 || x >= GAME.cols || y >= GAME.rows) return null;
    return { x, y };
  }

  /** Hình chữ nhật client của một ô. */
  tileRect(x: number, y: number, w = 1, h = 1): DOMRect {
    const r = this.canvas.getBoundingClientRect();
    const sx = r.width / GAME.cols;
    const sy = r.height / GAME.rows;
    return new DOMRect(r.left + x * sx, r.top + y * sy, w * sx, h * sy);
  }

  private ensureBg(game: Game): void {
    if (this.bgFor === game && this.bg.width === this.canvas.width) return;
    this.bg.width = this.canvas.width;
    this.bg.height = this.canvas.height;
    const b = this.bg.getContext('2d')!;
    b.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    const scene = sceneFor(game.level.id);
    this.ambient = FEATURES.sceneAmbient && scene ? buildAmbientField(scene, game.grid) : null;
    drawTerrain(b, game.grid, game.level.terrainSeed, scene);
    sceneMetrics.noteBackgroundRedraw(scene?.decor.length ?? 0, new Set(scene?.decor.map((d) => d.kind)).size);
    this.bgFor = game;
  }

  private applyWorldTransform(ctx: Ctx, cam: { cx: number; cy: number; zoom: number }): void {
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    if (cam.zoom > 1.0001) {
      ctx.translate(W / 2, H / 2);
      ctx.scale(cam.zoom, cam.zoom);
      ctx.translate(-cam.cx * T, -cam.cy * T);
    }
  }

  draw(game: Game, view: ViewState): void {
    const ctx = this.ctx;
    this.ensureBg(game);
    const isSecret = game.level.id === SECRET_LEVEL_ID;
    const cam = isSecret && view.secretIntro?.active
      ? view.secretIntro.cameraState()
      : { cx: GAME.cols / 2, cy: GAME.rows / 2, zoom: 1 };
    if (cam.zoom > 1.0001) {
      this.applyWorldTransform(ctx, cam);
      ctx.drawImage(this.bg, 0, 0, W, H);
    } else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.bg, 0, 0);
      ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    }
    const t = game.time;
    const rt = view.realTime;
    const fx = view.effects ?? NORMAL_EFFECTS;
    const effectiveNight = isSecret ? Math.max(0.72, game.night) : game.night;
    this.rimAlpha = Math.min(1, game.night);
    this.rimOn = this.rimAlpha > 0.01;
    if (this.rimOn) this.rctx.clearRect(0, 0, this.rim.width, this.rim.height);

    // Lớp động cảnh quan: mặt đất dưới decal/bẫy/công trình, trên cao sau đạn + hạt (V1-SCN-07e, 09)
    const ambient = this.ambient?.sample(rt, effectiveNight, fx.reduced) ?? [];
    sceneMetrics.ambientActive = ambient.length;
    drawAmbientLayer(ctx, ambient, 'ground');
    if (isSecret) {
      drawGlowingLotusCorners(ctx, game.grid, rt);
      const sc = game.grid.shrineCenter;
      drawJadeShrineAura(
        ctx,
        sc.x * T,
        sc.y * T,
        rt,
        view.secretIntro?.elapsed ?? 0,
        Boolean(view.secretIntro?.active),
      );
    }

    this.drawDecals(game);
    this.drawAuras(game, rt);

    // Bẫy (phẳng, dưới mọi thứ) + Ô lũ dâng (Boss Thuồng luồng)
    for (const [cell] of game.floodTimers) {
      drawFloodTile(ctx, tx(cell) * T + T / 2, ty(cell) * T + T / 2, rt, true);
    }
    for (const s of game.structures) {
      const cx = s.x * T + T / 2;
      const cy = s.y * T + T / 2;
      if (s.kind === 'spike') drawSpike(ctx, cx, cy, s.durability, SPIKE.durability, s.hitT);
      else if (s.kind === 'pit') drawPit(ctx, cx, cy, s.id);
      else if (s.kind === 'net') drawNetTrap(ctx, cx, cy, s.durability, NET.durability, s.hitT);
      else if (s.kind === 'flood') drawFloodTile(ctx, cx, cy, rt, false);
    }

    // Cửa rừng
    for (const gte of game.grid.gates) {
      const dirX = gte.x === 0 ? 1 : gte.x === GAME.cols - 1 ? -1 : 0;
      const dirY = gte.y === 0 ? 1 : gte.y === GAME.rows - 1 ? -1 : 0;
      drawGate(ctx, gte.x * T + T / 2, gte.y * T + T / 2, dirX, dirY, rt, effectiveNight);
    }

    // Vật thể có chiều cao, xếp theo y
    type D = { y: number; fn: () => void };
    const list: D[] = [];
    const inWall = venomsInWalls(game);
    for (const s of game.structures) {
      if (s.kind === 'spike' || s.kind === 'pit' || s.kind === 'net' || s.kind === 'flood') continue;
      const hidden = inWall.get(s);
      list.push({
        y: s.y * T + T * 0.8,
        fn: hidden
          ? () => {
            // V1-ENM-05: Rắn độc luồn giữa hai lớp thân tre (nền → rắn → thân tre gần)
            this.drawStructure(s, t, 'back', fx);
            for (const e of hidden) this.drawEnemy(e, t);
            this.drawStructure(s, t, 'front', fx);
          }
          : () => this.drawStructure(s, t, 'all', fx),
      });
    }
    for (const e of game.enemies) {
      if (e.def.flying || isInsideWall(game, e)) continue;
      list.push({ y: (e.y + e.oy) * T, fn: () => this.drawEnemy(e, t) });
    }
    const barracksLevel = new Map<number, number>();
    for (const s of game.structures) if (s.kind === 'barracks') barracksLevel.set(s.id, s.level);
    for (const u of game.militia) {
      if (u.dead) continue;
      const lvl = barracksLevel.get(u.barracksId) ?? 1;
      list.push({
        y: u.y * T,
        fn: () => drawMilitiaUnit(ctx, u.x * T, u.y * T, u.facing, u.swingT, u.flashT > 0 ? 1 : 0, lvl),
      });
    }
    if (isSecret) {
      for (const st of SECRET_STATUES) {
        const docked = view.secretIntro ? view.secretIntro.isGuardianDocked(st.id) : true;
        const landingGlow = view.secretIntro ? view.secretIntro.landingFlash(st.id) : 0;
        const status = view.secretIntro?.active ? undefined : game.tulinh.displayStatus(st.id);
        list.push({ y: (st.y + 1) * T, fn: () => drawTulinhPedestal(ctx, st, rt, docked, landingGlow, status) });
      }
    }
    const sh = game.grid.shrine;
    const paintShrine = shrinePainter(sceneFor(game.level.id)?.shrineStyle);
    list.push({ y: (sh.y + 2) * T - 18, fn: () => paintShrine(ctx, sh.x * T, sh.y * T, rt, game.shrineHitT) });
    list.sort((a, b) => a.y - b.y);
    for (const d of list) d.fn();

    // Ma trơi (bay trên cao)
    for (const e of game.enemies) if (e.def.flying) this.drawEnemy(e, t);

    this.drawProjectiles(game);
    this.drawParticles(game);
    if (game.rainActive > 0) drawRainOverlay(ctx, W, H, rt, game.rainActive, fx.reduced);
    drawAmbientLayer(ctx, ambient, 'high');
    this.drawLighting(game, rt, effectiveNight, view.secretIntro ?? null);
    if (this.rimOn) {
      // viền vẽ sau lớp ánh sáng để không bị làm tối
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = this.rimAlpha;
      ctx.drawImage(this.rim, 0, 0);
      ctx.globalAlpha = 1;
      this.applyWorldTransform(ctx, cam);
    }
    if (isSecret) {
      drawSkyLanterns(ctx, W, H, rt, fx.reduced);
      drawTulinhSummonFx(ctx, game.tulinh.activeFx, game.grid, rt, game.tulinh.shrineShieldT, fx);
      if (view.secretIntro?.active) {
        for (const st of SECRET_STATUES) {
          const sample = view.secretIntro.guardianFlightSample(st);
          if (sample) drawFlyingGuardian(ctx, st, sample, rt);
        }
      }
    }

    // Lớp giao diện trên canvas (luôn rõ cả ban đêm)
    const showGateTelegraph = Boolean(game.level.gateNames?.length && view.activeGates && !(isSecret && view.secretIntro?.active));
    if (showGateTelegraph) {
      drawGateTelegraph(ctx, game.grid, game.level.gateNames!, view.activeGates!, rt);
    }
    const filterPaths = (paths: number[][]): number[][] => (
      view.activeGates && view.activeGates.length > 0
        ? paths.filter((_, i) => view.activeGates!.includes(i))
        : paths
    );
    if (view.paths) this.drawPaths(filterPaths(view.paths), rt, effectiveNight);
    const hint = view.pathHint;
    if (hint) {
      if (hint.paths && !view.paths) {
        ctx.globalAlpha = hint.alpha;
        this.drawPaths(filterPaths(hint.paths), rt, effectiveNight);
        ctx.globalAlpha = 1;
      }
      drawPathLabels(ctx, hint.labels, hint.alpha, this.cssW / W);
    }
    this.drawBars(game);
    this.drawPlacement(game, view, rt);
    if (view.skillTarget) this.drawSkillTarget(view.skillTarget, rt);
    if (view.selected) this.drawSelection(game, view.selected, rt);
    if (view.tutorialTile) this.drawTutorialTile(view.tutorialTile, rt);
    this.drawTexts(game);
    ctx.setTransform(this.scale, 0, 0, this.scale, 0, 0);
    this.drawShrineAlarm(game, view.effects ?? NORMAL_EFFECTS);
  }

  /** V1-VIS-03: rung khung trận (CSS transform — HUD HTML không rung) + viền đỏ son khi đình mất máu. */
  private drawShrineAlarm(game: Game, fx: EffectsProfile): void {
    const [hx, hy] = shakeOffset(game.shrineHitT, fx);
    const [tx, ty] = tulinhShakeOffset(game.tulinh.activeFx, fx);
    const dx = hx + tx;
    const dy = hy + ty;
    this.canvas.style.transform = dx || dy ? `translate(${dx.toFixed(1)}px, ${dy.toFixed(1)}px)` : '';
    const a = borderAlpha(game.shrineHitT, fx);
    if (a <= 0.01) return;
    const ctx = this.ctx;
    const w = 10;
    ctx.save();
    ctx.globalAlpha = a;
    ctx.lineWidth = w;
    ctx.strokeStyle = PAL.red;
    ctx.strokeRect(w / 2, w / 2, W - w, H - w);
    ctx.restore();
  }

  // ───────────────────────── Công trình & quái ─────────────────────────

  private drawStructure(s: Structure, t: number, layer: ClumpLayer = 'all', fx: EffectsProfile = NORMAL_EFFECTS): void {
    const ctx = this.ctx;
    const [rx, ry] = fx.towerRecoil && isTowerKind(s.kind) ? towerRecoilOffset(s.fireT, s.angle) : [0, 0];
    const cx = s.x * T + T / 2 + rx;
    const cy = s.y * T + T / 2 + ry;
    const base = s.kind === 'wall' ? 1 : 1.14;
    const pop = (s.bornT < 0.25 ? 0.75 + 0.25 * easeOutBack(s.bornT / 0.25) : 1) * base;
    ctx.save();
    if (pop !== 1) {
      ctx.translate(cx, cy + 20);
      ctx.scale(pop, pop);
      ctx.translate(-cx, -(cy + 20));
    }
    switch (s.kind) {
      case 'archer': drawArcher(ctx, cx, cy, s.level, s.angle, s.fireT, t); break;
      case 'catapult': drawCatapult(ctx, cx, cy, s.level, s.angle, s.fireT); break;
      case 'drum': drawDrum(ctx, cx, cy, s.level, s.beatT, t); break;
      case 'forge': drawForge(ctx, cx, cy, s.level, s.angle, s.fireT, t); break;
      case 'farm': drawFarm(ctx, cx, cy, s.level, t); break;
      case 'barracks': drawBarracks(ctx, cx, cy, s.level, t); break;
      case 'wall': drawBambooClump(ctx, cx, cy, t, s.id, { hpRatio: s.hp / s.maxHp, hitT: s.hitT, layer }); break;
      default: break;
    }
    if (isTowerKind(s.kind) && s.level === 3) this.drawTier3Crest(ctx, cx, cy - 28);
    if (isTowerKind(s.kind) && (s.disabledT ?? 0) > 0) drawMudDisabledBadge(ctx, cx, cy, t);
    ctx.restore();
  }

  /** Huy hiệu ấn đỏ viền vàng cho tháp cấp 3 (gộp Đá vào Tre). */
  private drawTier3Crest(ctx: Ctx, x: number, y: number): void {
    ctx.save();
    ctx.translate(x, y);
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(7, -1);
    ctx.lineTo(0, 6);
    ctx.lineTo(-7, -1);
    ctx.closePath();
    ctx.fillStyle = PAL.red;
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, -1, 2.3, 0, TAU);
    ctx.fillStyle = PAL.goldLight;
    ctx.fill();
    ctx.restore();
  }

  private drawEnemy(e: Enemy, t: number): void {
    const ctx = this.ctx;
    let x = (e.x + e.ox) * T;
    let y = (e.y + e.oy) * T;
    let alpha = 1;
    let sc = e.kind === 'rat' || e.kind === 'tiger' || e.kind === 'lizard' || e.kind === 'boar' || e.kind === 'bear' ? 1.15 : 1;
    sc *= 1 + NIGHT_ENEMY_SCALE * this.rimAlpha;
    if (e.spawnT < 0.35) alpha = e.spawnT / 0.35;
    if (e.dead) {
      const k = Math.min(1, e.deathT / 0.45);
      alpha = 1 - k;
      sc *= 1 - k * 0.5;
      if (alpha <= 0.01) return;
    }
    if (e.state === 'break' && !e.dead) {
      const lunge = Math.max(0, Math.sin(e.attackT * 9)) * 5;
      x += Math.cos(e.angle) * lunge;
      y += Math.sin(e.angle) * lunge;
    }
    const mo = e.dead ? NO_MOTION : enemyMotion(e.kind, t + e.id * 0.37, e.angle, e.state === 'move' && e.stunT <= 0);
    x += mo.dx;
    y += mo.dy;
    alpha *= mo.alpha;
    sc *= mo.scale;
    const flash = e.flashT > 0 ? 1 : 0;
    if (flash) {
      x += (Math.random() - 0.5) * 2;
      y += (Math.random() - 0.5) * 2;
    }
    const paint = (c: Ctx, glow: boolean): void => {
      c.save();
      c.globalAlpha = alpha;
      if (sc !== 1 || mo.rot) {
        c.translate(x, y);
        c.rotate(mo.rot);
        c.scale(sc, sc);
        c.translate(-x, -y);
      }
      if (e.kind === 'boss' || e.kind === 'boss-water-snake' || e.kind === 'boss-catfish' || e.kind === 'boss-dragon' || e.kind === 'shrimp' || e.kind === 'crab') {
        drawWaterRipple(c, x, y, t);
      }
      const bob = Math.abs(Math.sin(e.walk * 2)) * 1.5;
      switch (e.kind) {
        case 'rat': drawRat(c, x, y - bob, e.angle, e.walk, flash); break;
        case 'tiger': drawTiger(c, x, y - bob, e.angle, e.walk, flash); break;
        case 'lizard': drawLizard(c, x, y - bob * 0.5, e.angle, e.walk, flash); break;
        case 'boar': drawBoar(c, x, y - bob * 0.6, e.angle, e.walk, flash, e.charging, e.stumbleT > 0); break;
        case 'bear': drawBear(c, x, y - bob * 0.5, e.angle, e.walk, flash); break;
        case 'wasp': drawWasp(c, x, y, e.angle, t + e.id, flash); break;
        case 'shrimp': drawShrimp(c, x, y - bob * 0.5, e.angle, e.walk, flash); break;
        case 'crab': drawCrab(c, x, y - bob * 0.4, e.angle, e.walk, flash); break;
        case 'boss-tiger': drawBossTiger(c, x, y - bob * 0.7, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-catfish': drawBossCatfish(c, x, y - bob * 0.4, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-dragon': drawBossDragon(c, e.trail, T, t, flash, e.bossPhase); break;
        case 'boss-rat-king': drawBossRatKing(c, x, y - bob, e.angle, e.walk, flash); break;
        case 'boss-water-snake': drawBossWaterSnake(c, e.trail, T, t + e.id, flash); break;
        case 'boss-rock-lizard': drawBossRockLizard(c, x, y - bob * 0.5, e.angle, e.walk, flash); break;
        case 'boss-wasp-scout': drawBossWaspScout(c, x, y, e.angle, t + e.id, flash); break;
        case 'boss-silver-boar': drawBossSilverBoar(c, x, y - bob * 0.6, e.angle, e.walk, flash, e.charging, e.stumbleT > 0); break;
        case 'boss-great-wisp': drawBossGreatWisp(c, x, y, t + e.id, flash, glow ? this.glowWisp : null, e.bossPhase >= 2); break;
        case 'boss-wasp-queen': drawBossWaspQueen(c, x, y, e.angle, t + e.id, flash, e.bossPhase >= 2); break;
        case 'boss-stone-bear': drawBossStoneBear(c, x, y - bob * 0.5, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-iron-tiger': drawBossIronTiger(c, x, y - bob * 0.7, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-python': drawBossPython(c, e.trail, T, t + e.id, flash, e.bossPhase >= 2); break;
        case 'boss-alpha-bear': drawBossAlphaBear(c, x, y - bob * 0.5, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-ancient-tree': drawBossAncientTree(c, x, y - bob * 0.4, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-mask-white': drawBossMaskWhite(c, x, y - bob * 0.5, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-mask-red': drawBossMaskRed(c, x, y - bob * 0.5, e.angle, e.walk, flash, e.bossPhase >= 2); break;
        case 'boss-nine-tail': drawBossNineTail(c, x, y - bob * 0.5, e.angle, e.walk, flash, e.bossPhase); break;
        case 'wisp': drawWisp(c, x, y, t + e.id, flash, glow ? this.glowWisp : null); break;
        case 'venom': drawVenom(c, e.trail, T, t + e.id, flash, e.ox, e.oy); break;
        case 'snake': drawSnake(c, e.trail, T, t + e.id, flash, e.ox, e.oy); break;
        case 'boss': drawBoss(c, e.trail, T, t, flash, e.bossPhase >= 2); break;
      }
      if (e.rallyT > 0 && !e.dead) {
        c.strokeStyle = 'rgba(243, 203, 107, 0.85)';
        c.lineWidth = 2.2;
        c.beginPath();
        c.arc(x, y + 6, 20, 0, TAU);
        c.stroke();
      }
      if (e.burnT > 0 && !e.def.burnImmune && !e.dead) this.drawBurn(c, x, y, t + e.id);
      c.restore();
    };
    if (!this.rimOn || e.dead) {
      paint(ctx, true);
      return;
    }
    // Ban đêm: vẽ quái vào canvas phụ → dán lên cảnh → dựng viền ánh trăng từ hình bóng của nó
    const [bx0, by0, bx1, by1] = this.enemyBox(e, x, y, sc);
    const rimPx = Math.max(2, Math.ceil(NIGHT_RIM_CSS_PX * this.dpr));
    const haloPx = Math.max(1, Math.ceil(NIGHT_HALO_CSS_PX * this.dpr));
    const pad = rimPx + haloPx + 1;
    const k = this.scale;
    const dx0 = Math.floor(bx0 * k) - pad;
    const dy0 = Math.floor(by0 * k) - pad;
    const w = Math.ceil((bx1 - bx0) * k) + pad * 2;
    const hgt = Math.ceil((by1 - by0) * k) + pad * 2;
    if (this.spr.width < w) this.spr.width = w;
    if (this.spr.height < hgt) this.spr.height = hgt;
    const sx = this.sctx;
    sx.setTransform(1, 0, 0, 1, 0, 0);
    sx.clearRect(0, 0, w, hgt);
    sx.setTransform(k, 0, 0, k, -dx0, -dy0);
    paint(sx, false);
    if (e.kind === 'wisp' || e.kind === 'boss-great-wisp') paint(ctx, true);
    else {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(this.spr, 0, 0, w, hgt, dx0, dy0, w, hgt);
      ctx.setTransform(k, 0, 0, k, 0, 0);
    }
    // Enemies are painted back to front: erase rims already laid down by enemies behind this one wherever this
    // body covers them, otherwise a crowd turns into a tangle of rim lines drawn across neighbouring bodies.
    const rc = this.rctx;
    rc.globalCompositeOperation = 'destination-out';
    rc.drawImage(this.spr, 0, 0, w, hgt, dx0, dy0, w, hgt);
    rc.globalCompositeOperation = 'source-over';
    rc.drawImage(this.outline.render(this.spr, w, hgt, rimPx, haloPx), 0, 0, w, hgt, dx0, dy0, w, hgt);
  }

  /** Khung bao (toạ độ thế giới, px) của hình quái — để cắt canvas phụ khi dựng viền. */
  private enemyBox(e: Enemy, x: number, y: number, sc: number): [number, number, number, number] {
    let x0 = x;
    let y0 = y;
    let x1 = x;
    let y1 = y;
    let margin = e.kind === 'tiger' || e.def.isBoss ? 52 : e.kind === 'wisp' ? 30 : 40;
    const isLong = e.kind === 'snake' || e.kind === 'venom' || e.kind === 'boss' || e.kind === 'boss-water-snake' || e.kind === 'boss-python';
    if (isLong) {
      const n = Math.min(
        e.trail.length / 2,
        e.kind === 'boss' ? 26 : e.kind === 'boss-python' ? 22 : e.kind === 'boss-water-snake' ? 16 : e.kind === 'venom' ? VENOM_BODY_POINTS : 12,
      );
      const ox = e.def.isBoss ? 0 : e.ox;
      const oy = e.def.isBoss ? 0 : e.oy;
      for (let i = 0; i < n; i++) {
        const px = (e.trail[i * 2] + ox) * T;
        const py = (e.trail[i * 2 + 1] + oy) * T;
        if (px < x0) x0 = px;
        if (px > x1) x1 = px;
        if (py < y0) y0 = py;
        if (py > y1) y1 = py;
      }
      margin = e.def.isBoss ? 44 : e.kind === 'venom' ? 22 : 18;
    } else if (e.kind === 'wisp' || e.kind === 'boss-great-wisp') {
      y0 -= 26;
    } else if (isSecretBossKind(e.kind)) {
      margin = 64;
      y0 -= 16;
    }
    // co giãn quanh (x, y) như lúc vẽ
    return [
      x + (x0 - margin - x) * sc, y + (y0 - margin - y) * sc,
      x + (x1 + margin - x) * sc, y + (y1 + margin - y) * sc,
    ];
  }

  private drawBurn(ctx: Ctx, x: number, y: number, t: number): void {
    for (let k = 0; k < 2; k++) {
      const fx = x + (k ? 6 : -5);
      const fy = y - 6 - k * 3;
      const h = 9 + Math.sin(t * 20 + k * 2) * 3;
      ctx.beginPath();
      ctx.moveTo(fx - 4, fy);
      ctx.quadraticCurveTo(fx - 4, fy - h * 0.6, fx, fy - h);
      ctx.quadraticCurveTo(fx + 4, fy - h * 0.6, fx + 4, fy);
      ctx.closePath();
      ctx.fillStyle = k ? PAL.fireLight : PAL.fire;
      ctx.fill();
      ctx.lineWidth = 1.4;
      ctx.strokeStyle = PAL.ink;
      ctx.stroke();
    }
  }

  // ───────────────────────── Hiệu ứng ─────────────────────────

  private drawDecals(game: Game): void {
    const ctx = this.ctx;
    for (const d of game.fx.decals) {
      const k = d.life / d.max;
      const x = d.x * T;
      const y = d.y * T;
      if (d.kind === 'scorch') {
        ctx.globalAlpha = 0.35 * (1 - k);
        groundShadow(ctx, x, y, 22, 14, 0.6);
        ctx.globalAlpha = 1;
      } else if (d.kind === 'pit') {
        drawPitHole(ctx, x, y, Math.max(0, (k - 0.4) / 0.6));
      } else if (d.kind === 'collapse') {
        // các thân tre đổ rạp xuống rồi mờ dần
        ctx.save();
        ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 6; i++) {
          const a = (i - 2.5) * 0.35 + (i % 2 ? 1 : -1) * k * 1.4;
          const bx = x - 18 + i * 7;
          const by = y + 12;
          ctx.beginPath();
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + Math.sin(a) * 40, by - Math.cos(a) * 40 * (1 - k * 0.6));
          ctx.lineWidth = 7;
          ctx.strokeStyle = PAL.ink;
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.lineWidth = 4;
          ctx.strokeStyle = PAL.bamboo;
          ctx.stroke();
        }
        ctx.restore();
      } else if (d.kind === 'spikebreak') {
        ctx.globalAlpha = 1 - k;
        for (let i = 0; i < 4; i++) {
          const a = i * 1.6 + d.seed * 4;
          ctx.beginPath();
          ctx.moveTo(x + Math.cos(a) * 8, y + Math.sin(a) * 5);
          ctx.lineTo(x + Math.cos(a) * 20, y + Math.sin(a) * 12);
          ctx.lineWidth = 3.5;
          ctx.strokeStyle = PAL.bambooLight;
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
      }
    }
  }

  private drawAuras(game: Game, rt: number): void {
    const ctx = this.ctx;
    for (const s of game.structures) {
      if (!isTowerKind(s.kind) || s.kind === 'drum') continue;
      const cx = s.x * T + T / 2;
      const cy = s.y * T + T / 2 + 18;
      if (s.drumBuff > 0) {
        ctx.save();
        ctx.setLineDash([6, 5]);
        ctx.lineDashOffset = -rt * 20;
        ctx.beginPath();
        ctx.ellipse(cx, cy, 27, 10, 0, 0, TAU);
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = 'rgba(227,167,47,0.95)';
        ctx.stroke();
        ctx.restore();
      }
      if (game.moActive > 0) {
        const p = 0.5 + 0.5 * Math.sin(rt * 8);
        ctx.beginPath();
        ctx.ellipse(cx, cy, 30 + p * 3, 12 + p, 0, 0, TAU);
        ctx.lineWidth = 3;
        ctx.strokeStyle = `rgba(179,58,43,${0.5 + p * 0.4})`;
        ctx.stroke();
      }
    }
    // Sóng trống đồng
    for (const s of game.structures) {
      if (s.kind !== 'drum') continue;
      const st = TOWERS.drum.levels[s.level - 1];
      const ph = (s.beatT % 0.9) / 0.9;
      const cx = s.x * T + T / 2;
      const cy = s.y * T + T / 2;
      ctx.beginPath();
      ctx.arc(cx, cy, st.range * T * ph, 0, TAU);
      ctx.lineWidth = 2;
      ctx.strokeStyle = `rgba(227,167,47,${0.45 * (1 - ph)})`;
      ctx.stroke();
    }
  }

  private drawProjectiles(game: Game): void {
    const ctx = this.ctx;
    for (const p of game.projectiles) {
      if (p.kind === 'arrow') {
        const x = p.x * T;
        const y = p.y * T - 14;
        const dx = Math.cos(p.angle);
        const dy = Math.sin(p.angle);
        // V1-VIS-01: vệt mờ dần phía sau mũi tên, dài ≥ 0.3 ô
        for (let k = 1; k <= ARROW_TRAIL_STEPS; k++) {
          const f = k / ARROW_TRAIL_STEPS;
          ctx.beginPath();
          ctx.moveTo(x - dx * (13 + ARROW_TRAIL_PX * (f - 1 / ARROW_TRAIL_STEPS)), y - dy * (13 + ARROW_TRAIL_PX * (f - 1 / ARROW_TRAIL_STEPS)));
          ctx.lineTo(x - dx * (13 + ARROW_TRAIL_PX * f), y - dy * (13 + ARROW_TRAIL_PX * f));
          ctx.lineWidth = 3.2 * (1 - f * 0.6);
          ctx.strokeStyle = `rgba(74,58,44,${0.45 * (1 - f)})`;
          ctx.lineCap = 'round';
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(x - dx * 13, y - dy * 13);
        ctx.lineTo(x + dx * 5, y + dy * 5);
        ctx.lineWidth = 4;
        ctx.strokeStyle = PAL.ink;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = p.level > 1 ? PAL.goldLight : PAL.woodLight;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + dx * 8, y + dy * 8);
        ctx.lineTo(x + dx * 2 - dy * 3.5, y + dy * 2 + dx * 3.5);
        ctx.lineTo(x + dx * 2 + dy * 3.5, y + dy * 2 - dx * 3.5);
        ctx.closePath();
        ctx.fillStyle = PAL.ink;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(x - dx * 13, y - dy * 13);
        ctx.lineTo(x - dx * 9 - dy * 4, y - dy * 9 + dx * 4);
        ctx.moveTo(x - dx * 13, y - dy * 13);
        ctx.lineTo(x - dx * 9 + dy * 4, y - dy * 9 - dx * 4);
        ctx.lineWidth = 2;
        ctx.strokeStyle = PAL.red;
        ctx.stroke();
      } else {
        const k = Math.min(1, p.t / p.dur);
        const x = p.x * T;
        const y = p.y * T;
        const h = 4 * 70 * k * (1 - k) + (1 - k) * 22;
        groundShadow(ctx, x, y, 8 - h * 0.03, 4, 0.25);
        const r = (p.level > 1 ? 8 : 7) + h * 0.03;
        ctx.beginPath();
        ctx.arc(x, y - h, r, 0, TAU);
        ctx.fillStyle = PAL.stone;
        ctx.fill();
        ctx.lineWidth = 2.4;
        ctx.strokeStyle = PAL.ink;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x - r * 0.3, y - h - r * 0.3, r * 0.35, 0, TAU);
        ctx.fillStyle = PAL.stoneLight;
        ctx.fill();
      }
    }
  }

  private drawParticles(game: Game): void {
    const ctx = this.ctx;
    const fx = game.fx;
    // vòng sóng
    for (const r of fx.rings) {
      const k = r.life / r.max;
      const rad = (r.r0 + (r.r1 - r.r0) * easeOut(k)) * T;
      ctx.beginPath();
      ctx.arc(r.x * T, r.y * T, rad, 0, TAU);
      if (r.fill) {
        ctx.globalAlpha = 1 - k;
        ctx.fillStyle = r.fill;
        ctx.fill();
      }
      ctx.globalAlpha = 1 - k;
      ctx.lineWidth = r.width;
      ctx.strokeStyle = r.color;
      ctx.stroke();
      ctx.globalAlpha = 1;
    }
    // lửa lò rèn
    for (const f of fx.flames) {
      const k = f.life / f.max;
      const x = f.x * T;
      const y = f.y * T;
      const reach = f.reach * T * (0.4 + 0.6 * easeOut(k));
      ctx.globalAlpha = 1 - k;
      for (let i = 0; i < 10; i++) {
        const a = (i / 10) * TAU + k * 2;
        const fx2 = x + Math.cos(a) * reach * 0.85;
        const fy2 = y + Math.sin(a) * reach * 0.85 * 0.8;
        const s = (f.level > 1 ? 11 : 9) * (1 - k * 0.5);
        ctx.beginPath();
        ctx.moveTo(fx2 - s * 0.5, fy2);
        ctx.quadraticCurveTo(fx2 - s * 0.5, fy2 - s, fx2, fy2 - s * 1.6);
        ctx.quadraticCurveTo(fx2 + s * 0.5, fy2 - s, fx2 + s * 0.5, fy2);
        ctx.closePath();
        ctx.fillStyle = i % 2 ? PAL.fire : PAL.fireLight;
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
    // đàn trâu Gọi trâu (V1-SKL-07: ≥ 3 con, trâu Mộng dẫn đầu buộc khăn đỏ)
    for (const st of fx.stampedes) {
      const k = st.life / st.max;
      const alpha = k < 0.15 ? k / 0.15 : k > 0.78 ? (1 - k) / 0.22 : 1;
      const dx = Math.cos(st.angle);
      const dy = Math.sin(st.angle);
      const px = -dy;
      const py = dx;
      const flipX = dx < 0;
      const travel = (st.radius * 2.1) * T;
      const herd: { lag: number; side: number; mong: boolean; scale: number }[] = [
        { lag: -0.22, side: 0, mong: true, scale: 0.78 },
        { lag: 0.04, side: -0.78, mong: false, scale: 0.64 },
        { lag: 0.08, side: 0.75, mong: false, scale: 0.64 },
        { lag: 0.26, side: -0.25, mong: false, scale: 0.58 },
      ];
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      for (let i = 0; i < herd.length; i++) {
        const b = herd[i];
        const prog = (k - b.lag - 0.5) * travel;
        const bx = st.x * T + dx * prog + px * b.side * T;
        const by = st.y * T + dy * prog + py * b.side * T;
        drawBuffaloCharging(ctx, bx, by, st.life * 18 + i * 1.9, b.mong, flipX, b.scale);
      }
      ctx.restore();
    }
    for (const p of fx.particles) {
      const k = p.life / p.max;
      const x = p.x * T;
      const y = (p.y - p.z) * T;
      switch (p.kind) {
        case 'dust':
        case 'smoke': {
          ctx.globalAlpha = (1 - k) * (p.kind === 'dust' ? 0.7 : 0.5);
          ctx.beginPath();
          ctx.arc(x, y, p.size * (0.6 + k * 0.9), 0, TAU);
          ctx.fillStyle = p.color;
          ctx.fill();
          break;
        }
        case 'debris':
        case 'leaf': {
          ctx.globalAlpha = 1 - k * k;
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(p.rot);
          ctx.beginPath();
          if (p.kind === 'leaf') ctx.ellipse(0, 0, p.size, p.size * 0.4, 0, 0, TAU);
          else ctx.rect(-p.size / 2, -p.size / 2, p.size, p.size * 0.8);
          ctx.fillStyle = p.color;
          ctx.fill();
          ctx.lineWidth = 1.2;
          ctx.strokeStyle = PAL.ink;
          ctx.stroke();
          ctx.restore();
          break;
        }
        case 'note': {
          ctx.globalAlpha = 1 - k;
          ctx.font = '600 14px "Sarabun", sans-serif';
          ctx.fillStyle = p.color;
          ctx.fillText('♪', x, y);
          break;
        }
        default: {
          ctx.globalAlpha = 1 - k;
          ctx.beginPath();
          ctx.arc(x, y, p.size * (1 - k * 0.5), 0, TAU);
          ctx.fillStyle = p.color;
          ctx.fill();
        }
      }
    }
    ctx.globalAlpha = 1;
  }

  // ───────────────────────── Ánh sáng ngày/đêm ─────────────────────────

  private drawLighting(
    game: Game,
    rt: number,
    nightVal = game.night,
    secretIntro: SecretIntroController | null = null,
  ): void {
    const ctx = this.ctx;
    const night = nightVal;
    const isSecret = game.level.id === SECRET_LEVEL_ID;
    const dawn = game.phase === 'dawn' || game.phase === 'won';
    if (night <= 0.001) {
      ctx.fillStyle = dawn ? 'rgba(255,150,110,0.14)' : 'rgba(255,214,150,0.07)';
      ctx.fillRect(0, 0, W, H);
      return;
    }
    // ánh trăng xanh phủ toàn cảnh
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = `rgba(${NIGHT_MOON_TINT.rgb.join(',')},${NIGHT_MOON_TINT.alpha * night})`;
    ctx.fillRect(0, 0, W, H);
    ctx.globalCompositeOperation = 'source-over';
    const l = this.lctx;
    const s = this.light.width / W;
    l.setTransform(1, 0, 0, 1, 0, 0);
    l.globalCompositeOperation = 'source-over';
    l.clearRect(0, 0, this.light.width, this.light.height);
    l.fillStyle = `rgba(${NIGHT_DARK_LAYER.rgb.join(',')},${NIGHT_DARK_LAYER.alpha * night})`;
    l.fillRect(0, 0, this.light.width, this.light.height);
    l.globalCompositeOperation = 'destination-out';
    const lights: [number, number, number, number][] = [];
    const flick = (k: number): number => 0.9 + Math.sin(rt * 9 + k) * 0.06 + Math.sin(rt * 23 + k * 3) * 0.04;
    for (const st of game.structures) {
      if (!isTowerKind(st.kind)) continue;
      const cx = st.x * T + T / 2;
      const cy = st.y * T + T / 2;
      lights.push([cx, cy, st.kind === 'forge' ? 120 : 95, flick(st.id)]);
    }
    const sh = game.grid.shrine;
    lights.push([(sh.x + 1) * T, (sh.y + 1.3) * T, isSecret ? 260 : 190, flick(1)]);
    if (isSecret) {
      for (const st of SECRET_STATUES) {
        const docked = secretIntro ? secretIntro.isGuardianDocked(st.id) : true;
        lights.push([st.x * T + T / 2, st.y * T + T / 2, docked ? 115 : 80, flick(st.x * 7 + st.y)]);
        if (secretIntro?.active) {
          const sample = secretIntro.guardianFlightSample(st);
          if (sample) lights.push([sample.x * T, sample.y * T - sample.altitude * 20, 155, sample.alpha]);
        }
      }
      for (const [lx, ly] of [[1, 0.5], [18.5, 0.5], [1, 11.5], [18.5, 11.5]] as [number, number][]) {
        lights.push([lx * T, ly * T, 95, 0.72]);
      }
    }
    for (const e of game.enemies) {
      if (e.kind === 'wisp' && !e.dead) lights.push([(e.x + e.ox) * T, (e.y + e.oy) * T - 16, 90, 0.9]);
    }
    for (const f of game.fx.flames) lights.push([f.x * T, f.y * T, f.reach * T * 1.6, 1 - f.life / f.max]);
    for (const r of game.fx.rings) {
      if (r.fill) lights.push([r.x * T, r.y * T, r.r1 * T * 1.4, 0.8 * (1 - r.life / r.max)]);
    }
    if (game.moActive > 0) {
      const c = game.grid.shrineCenter;
      lights.push([c.x * T, c.y * T, 320, 0.4]);
    }
    for (const [x, y, r, a] of lights) {
      l.globalAlpha = Math.max(0, Math.min(1, a));
      l.drawImage(this.glowWhite, (x - r) * s, (y - r) * s, r * 2 * s, r * 2 * s);
    }
    l.globalAlpha = 1;
    ctx.drawImage(this.light, 0, 0, W, H);

    // ánh đèn ấm cộng thêm
    ctx.globalCompositeOperation = 'lighter';
    for (const [x, y, r, a] of lights) {
      ctx.globalAlpha = 0.22 * night * Math.min(1, a);
      ctx.drawImage(this.glowWarm, x - r * 0.6, y - r * 0.6, r * 1.2, r * 1.2);
    }
    for (const e of game.enemies) {
      if (e.kind !== 'wisp' || e.dead) continue;
      ctx.globalAlpha = 0.35 * night;
      ctx.drawImage(this.glowCyan, (e.x + e.ox) * T - 50, (e.y + e.oy) * T - 66, 100, 100);
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // trăng tròn góc trời + sắc thái 3 Pha Trăng
    const moonPhase = game.moonPhase()?.id ?? null;
    if (moonPhase === 'blood' && !dawn) {
      ctx.fillStyle = `rgba(168, 36, 28, ${(0.14 * night).toFixed(3)})`;
      ctx.fillRect(0, 0, W, H);
    }
    this.drawMoon(night, rt, moonPhase);
    if (dawn) {
      const k = game.phase === 'won' ? 1 : Math.min(1, game.dawnT / GAME.dawnSec);
      const g = ctx.createLinearGradient(W, 0, 0, H);
      g.addColorStop(0, `rgba(255,150,110,${0.32 * k})`);
      g.addColorStop(1, `rgba(255,200,150,${0.08 * k})`);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }
  }

  private drawMoon(night: number, rt: number, moonPhase: MoonPhaseId | null = null): void {
    const ctx = this.ctx;
    const mx = W - 58;
    const my = 56;
    ctx.globalAlpha = night;
    ctx.globalCompositeOperation = 'lighter';
    const halo = moonPhase === 'full' || moonPhase === 'blood' ? this.glowWarm : this.glowCyan;
    ctx.drawImage(halo, mx - 110, my - 110, 220, 220);
    ctx.globalCompositeOperation = 'source-over';
    ctx.beginPath();
    ctx.arc(mx, my, 34, 0, TAU);
    ctx.fillStyle = moonPhase === 'blood' ? '#DF5242' : moonPhase === 'full' ? '#FFF2B8' : '#F4F1DC';
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = PAL.ink;
    ctx.stroke();
    ctx.fillStyle = moonPhase === 'blood' ? 'rgba(110,24,18,0.55)' : 'rgba(169,198,232,0.55)';
    for (const [cx, cy, r] of [[-10, -6, 7], [9, 8, 5], [6, -12, 3.5], [-6, 12, 3]] as [number, number, number][]) {
      ctx.beginPath();
      ctx.arc(mx + cx, my + cy, r, 0, TAU);
      ctx.fill();
    }
    // mây cuộn
    const drift = Math.sin(rt * 0.3) * 6;
    ctx.beginPath();
    const cx = mx - 30 + drift;
    const cy = my + 26;
    ctx.moveTo(cx - 30, cy + 6);
    ctx.bezierCurveTo(cx - 30, cy - 8, cx - 12, cy - 10, cx - 8, cy - 2);
    ctx.bezierCurveTo(cx - 2, cy - 14, cx + 18, cy - 12, cx + 18, cy);
    ctx.bezierCurveTo(cx + 30, cy - 4, cx + 36, cy + 6, cx + 28, cy + 6);
    ctx.closePath();
    ctx.fillStyle = moonPhase === 'blood' ? '#E5B5AD' : '#C9D6EA';
    ctx.fill();
    ctx.lineWidth = 2.2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx + 4, cy, 4, Math.PI, Math.PI * 2.5);
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.globalAlpha = 1;
  }

  // ───────────────────────── Lớp giao diện ─────────────────────────

  private drawPaths(paths: number[][], rt: number, night: number): void {
    const ctx = this.ctx;
    const dotColor = night > 0.5 ? 'rgba(255,248,234,0.95)' : 'rgba(42,31,23,0.75)';
    const halo = night > 0.5 ? 'rgba(20,30,60,0.6)' : 'rgba(255,248,234,0.75)';
    for (const p of paths) {
      if (p.length < 2) continue;
      const pts = p.map((i) => [tx(i) * T + T / 2, ty(i) * T + T / 2] as [number, number]);
      const segs: number[] = [0];
      for (let k = 1; k < pts.length; k++) segs.push(segs[k - 1] + Math.hypot(pts[k][0] - pts[k - 1][0], pts[k][1] - pts[k - 1][1]));
      const total = segs[segs.length - 1];
      const at = (d: number): [number, number, number] => {
        let k = 1;
        while (k < segs.length - 1 && segs[k] < d) k++;
        const s0 = segs[k - 1];
        const f = (d - s0) / (segs[k] - s0 || 1);
        const [x1, y1] = pts[k - 1];
        const [x2, y2] = pts[k];
        return [x1 + (x2 - x1) * f, y1 + (y2 - y1) * f, Math.atan2(y2 - y1, x2 - x1)];
      };
      const spacing = 16;
      const off = (rt * 26) % spacing;
      for (let d = off; d < total - 8; d += spacing) {
        const [x, y, a] = at(d);
        const arrow = Math.round((d - off) / spacing) % 4 === 3;
        if (arrow) {
          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(a);
          ctx.beginPath();
          ctx.moveTo(6, 0);
          ctx.lineTo(-4, -5);
          ctx.lineTo(-2, 0);
          ctx.lineTo(-4, 5);
          ctx.closePath();
          ctx.lineWidth = 3;
          ctx.strokeStyle = halo;
          ctx.stroke();
          ctx.fillStyle = dotColor;
          ctx.fill();
          ctx.restore();
        } else {
          ctx.beginPath();
          ctx.arc(x, y, 2.6, 0, TAU);
          ctx.fillStyle = halo;
          ctx.fill();
          ctx.beginPath();
          ctx.arc(x, y, 1.8, 0, TAU);
          ctx.fillStyle = dotColor;
          ctx.fill();
        }
      }
    }
  }

  private drawBars(game: Game): void {
    const ctx = this.ctx;
    for (const e of game.enemies) {
      if (e.dead || e.hp >= e.maxHp || e.def.isBoss) continue;
      const w = e.kind === 'tiger' || e.kind === 'lizard' || e.kind === 'bear' || e.kind === 'boar' ? 34 : 24;
      const x = (e.x + e.ox) * T - w / 2;
      const y = (e.y + e.oy) * T - (e.def.flying ? 46 : 24);
      bar(ctx, x, y, w, 5, e.hp / e.maxHp, e.hp / e.maxHp > 0.4 ? '#7FB24A' : PAL.red);
    }
    for (const u of game.militia) {
      if (u.dead || u.hp >= u.maxHp) continue;
      bar(ctx, u.x * T - 10, u.y * T - 22, 20, 4, u.hp / u.maxHp, '#5CC8FF');
    }
    for (const s of game.structures) {
      if (s.kind !== 'wall' || s.hp >= s.maxHp) continue;
      bar(ctx, s.x * T + 10, s.y * T - 6, T - 20, 6, s.hp / s.maxHp, PAL.gold);
    }
  }

  /** Vòng vùng tác dụng Gọi trâu (lớp giao diện canvas). */
  private drawSkillTarget(st: { x: number; y: number; r: number }, rt: number): void {
    const ctx = this.ctx;
    const cx = st.x * T + T / 2;
    const cy = st.y * T + T / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, st.r * T, 0, TAU);
    ctx.fillStyle = 'rgba(227,167,47,0.16)';
    ctx.fill();
    ctx.setLineDash([10, 7]);
    ctx.lineDashOffset = -rt * 30;
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(42,31,23,0.75)';
    ctx.stroke();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = 'rgba(243,203,107,0.95)';
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.arc(cx, cy, 5, 0, TAU);
    ctx.fillStyle = 'rgba(243,203,107,0.95)';
    ctx.fill();
    ctx.restore();
  }

  private drawPlacement(game: Game, view: ViewState, rt: number): void {
    const ctx = this.ctx;
    const kind = view.build;
    if (!kind) return;
    // tô sáng mọi ô hợp lệ cho loại đang chọn
    const pulse = 0.5 + 0.5 * Math.sin(rt * 4);
    for (let y = 0; y < GAME.rows; y++) {
      for (let x = 0; x < GAME.cols; x++) {
        const k = game.grid.kind[y * GAME.cols + x];
        const want = isTowerKind(kind) ? 'build' : 'road';
        if (k !== want || game.structAt[y * GAME.cols + x]) continue;
        ctx.fillStyle = `rgba(255,248,200,${0.12 + pulse * 0.1})`;
        ctx.fillRect(x * T + 3, y * T + 3, T - 6, T - 6);
      }
    }
    const h = view.hover;
    if (!h) return;
    const ok = !!view.check?.ok;
    const cx = h.x * T + T / 2;
    const cy = h.y * T + T / 2;
    if (isTowerKind(kind)) {
      const st = TOWERS[kind].levels[0];
      if (st.range > 0) this.rangeRing(cx, cy, st.range, kind === 'drum' ? 'drum' : ok ? 'ok' : 'bad');
    }
    ctx.save();
    ctx.globalAlpha = 0.6;
    const ghost: Structure = {
      id: 7, kind, i: 0, x: h.x, y: h.y, level: 1, spent: 0, cd: 0, angle: Math.PI / 2, fireT: 9, hp: 1, maxHp: 1,
      durability: SPIKE.durability, hitT: 9, drumBuff: 0, bornT: 9, beatT: rt,
    };
    if (kind === 'spike') drawSpike(ctx, cx, cy, SPIKE.durability, SPIKE.durability, 9);
    else if (kind === 'pit') drawPit(ctx, cx, cy, 3);
    else if (kind === 'net') drawNetTrap(ctx, cx, cy, NET.durability, NET.durability, 9);
    else this.drawStructure(ghost, rt);
    ctx.restore();
    ctx.beginPath();
    ctx.roundRect(h.x * T + 2, h.y * T + 2, T - 4, T - 4, 8);
    ctx.lineWidth = 4;
    ctx.strokeStyle = ok ? 'rgba(80,170,70,0.95)' : 'rgba(200,50,40,0.95)';
    ctx.stroke();
    if (!ok) {
      ctx.fillStyle = 'rgba(200,50,40,0.18)';
      ctx.fill();
    }
  }

  private rangeRing(cx: number, cy: number, range: number, mode: 'ok' | 'bad' | 'drum' | 'sel'): void {
    const ctx = this.ctx;
    const col = mode === 'bad' ? '200,50,40' : mode === 'drum' ? '227,167,47' : mode === 'sel' ? '255,248,234' : '80,150,70';
    ctx.beginPath();
    ctx.arc(cx, cy, range * T, 0, TAU);
    ctx.fillStyle = `rgba(${col},0.12)`;
    ctx.fill();
    ctx.setLineDash([10, 7]);
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = `rgba(${col},0.9)`;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(42,31,23,0.5)';
    ctx.stroke();
  }

  private drawSelection(game: Game, s: Structure, rt: number): void {
    if (game.structAt[s.i] !== s) return;
    const ctx = this.ctx;
    const cx = s.x * T + T / 2;
    const cy = s.y * T + T / 2;
    if (isTowerKind(s.kind)) {
      const st = TOWERS[s.kind].levels[s.level - 1];
      if (st.range > 0) this.rangeRing(cx, cy, st.range, s.kind === 'drum' ? 'drum' : 'sel');
    }
    const p = 0.5 + 0.5 * Math.sin(rt * 5);
    ctx.beginPath();
    ctx.roundRect(s.x * T + 2, s.y * T + 2, T - 4, T - 4, 8);
    ctx.lineWidth = 3;
    ctx.strokeStyle = `rgba(243,203,107,${0.6 + p * 0.4})`;
    ctx.stroke();
  }

  private drawTutorialTile(t: { x: number; y: number }, rt: number): void {
    const ctx = this.ctx;
    const p = 0.5 + 0.5 * Math.sin(rt * 5);
    ctx.beginPath();
    ctx.roundRect(t.x * T - 3 - p * 3, t.y * T - 3 - p * 3, T + 6 + p * 6, T + 6 + p * 6, 12);
    ctx.lineWidth = 4;
    ctx.strokeStyle = PAL.gold;
    ctx.stroke();
    ctx.fillStyle = `rgba(243,203,107,${0.18 + p * 0.15})`;
    ctx.fill();
  }

  private drawTexts(game: Game): void {
    const ctx = this.ctx;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';
    for (const t of game.fx.texts) {
      const k = t.life / t.max;
      const pop = k < 0.15 ? 0.6 + (k / 0.15) * 0.4 : 1;
      ctx.globalAlpha = k > 0.7 ? 1 - (k - 0.7) / 0.3 : 1;
      ctx.font = `800 ${Math.round(t.size * pop)}px "Sarabun", sans-serif`;
      ctx.lineWidth = 4;
      ctx.strokeStyle = PAL.ink;
      ctx.strokeText(t.text, t.x * T, t.y * T);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x * T, t.y * T);
    }
    ctx.globalAlpha = 1;
  }
}

/** Rắn độc đang ở trong ô luỹ còn máu (ô hiện tại = from, hoặc to khi đã qua nửa đoạn). */
function isInsideWall(game: Game, e: Enemy): Structure | null {
  if (e.kind !== 'venom' || e.dead) return null;
  const tile = e.state === 'move' && e.t >= 0.5 ? e.to : e.from;
  const s = game.structAt[tile];
  return s && s.kind === 'wall' && s.hp > 0 ? s : null;
}

function venomsInWalls(game: Game): Map<Structure, Enemy[]> {
  const out = new Map<Structure, Enemy[]>();
  for (const e of game.enemies) {
    const w = isInsideWall(game, e);
    if (!w) continue;
    const arr = out.get(w);
    if (arr) arr.push(e);
    else out.set(w, [e]);
  }
  return out;
}

function bar(ctx: Ctx, x: number, y: number, w: number, h: number, k: number, color: string): void {
  ctx.fillStyle = PAL.ink;
  ctx.beginPath();
  ctx.roundRect(x - 1.5, y - 1.5, w + 3, h + 3, 3);
  ctx.fill();
  ctx.fillStyle = '#5A4A3A';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, k)), h);
}

function easeOut(k: number): number {
  return 1 - (1 - k) * (1 - k);
}
function easeOutBack(k: number): number {
  const c1 = 1.70158;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(k - 1, 3) + c1 * Math.pow(k - 1, 2);
}

/** Vẽ biểu tượng một mục xây dựng / quái ra canvas nhỏ (dùng cho UI HTML). */
export function renderIcon(
  kind: BuildKind | Enemy['kind'] | 'shrine' | 'bamboo' | 'rice' | 'mo' | 'rain' | 'incense',
  size = 64,
): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const dpr = 2;
  c.width = c.height = size * dpr;
  const ctx = c.getContext('2d')!;
  ctx.scale((size * dpr) / 64, (size * dpr) / 64);
  const cx = 32;
  const cy = 32;
  switch (kind) {
    case 'archer': ctx.translate(0, 10); ctx.scale(0.82, 0.82); ctx.translate(7, 0); drawArcher(ctx, cx, cy, 1, 0.4, 9, 0); break;
    case 'catapult': ctx.translate(0, 4); drawCatapult(ctx, cx, cy, 1, -0.3, 9); break;
    case 'drum': ctx.translate(0, 4); drawDrum(ctx, cx, cy, 1, 0.5, 0); break;
    case 'forge': ctx.translate(0, 4); drawForge(ctx, cx, cy, 1, 0.3, 9, 0.2); break;
    case 'farm': ctx.translate(0, 4); drawFarm(ctx, cx, cy, 2, 0); break;
    case 'barracks': ctx.translate(0, 8); ctx.scale(0.88, 0.88); ctx.translate(4, 0); drawBarracks(ctx, cx, cy, 1, 0); break;
    case 'spike': ctx.translate(0, 6); drawSpike(ctx, cx, cy, SPIKE.durability, SPIKE.durability, 9); break;
    case 'pit': drawPit(ctx, cx, cy, 3); break;
    case 'net': ctx.translate(0, 2); drawNetTrap(ctx, cx, cy, NET.durability, NET.durability, 9); break;
    case 'flood': drawFloodTile(ctx, cx, cy, 0, false); break;
    case 'wall': ctx.translate(0, 12); ctx.scale(0.85, 0.85); ctx.translate(5, 0); drawBambooClump(ctx, cx, cy, 0, 11, {}); break;
    case 'rat': drawRat(ctx, cx - 2, cy, 0, 0, 0); break;
    case 'tiger': ctx.scale(0.72, 0.72); ctx.translate(14, 12); drawTiger(ctx, cx - 4, cy, 0, 0, 0); break;
    case 'lizard': ctx.scale(0.8, 0.8); ctx.translate(10, 8); drawLizard(ctx, cx, cy, 0, 0, 0); break;
    case 'boar': ctx.scale(0.82, 0.82); ctx.translate(7, 7); drawBoar(ctx, cx - 2, cy, 0, 0, 0); break;
    case 'bear': ctx.scale(0.75, 0.75); ctx.translate(10, 10); drawBear(ctx, cx - 2, cy, 0, 0, 0); break;
    case 'wasp': ctx.translate(0, 14); drawWasp(ctx, cx, cy, 0, 0, 0); break;
    case 'shrimp': ctx.scale(0.88, 0.88); ctx.translate(4, 5); drawShrimp(ctx, cx - 2, cy, 0, 0, 0); break;
    case 'crab': ctx.scale(0.8, 0.8); ctx.translate(8, 8); drawCrab(ctx, cx, cy, 0, 0, 0); break;
    case 'boss-tiger': ctx.scale(0.54, 0.54); ctx.translate(27, 26); drawBossTiger(ctx, cx - 4, cy, 0, 0, 0); break;
    case 'boss-catfish': ctx.scale(0.56, 0.56); ctx.translate(25, 25); drawBossCatfish(ctx, cx, cy, 0, 0, 0, false); break;
    case 'boss-dragon': {
      const tr: number[] = [];
      for (let k = 0; k < 24; k++) tr.push((44 - k * 1.6) / 64, (32 + Math.sin(k * 0.5) * 6) / 64);
      ctx.scale(0.75, 0.75);
      ctx.translate(8, 10);
      drawBossDragon(ctx, tr, 64, 0, 0, 1);
      break;
    }
    case 'boss-rat-king': ctx.scale(0.74, 0.74); ctx.translate(10, 10); drawBossRatKing(ctx, cx - 2, cy, 0, 0, 0); break;
    case 'boss-rock-lizard': ctx.scale(0.62, 0.62); ctx.translate(18, 18); drawBossRockLizard(ctx, cx, cy, 0, 0, 0); break;
    case 'boss-wasp-scout': ctx.scale(0.76, 0.76); ctx.translate(10, 18); drawBossWaspScout(ctx, cx, cy, 0, 0, 0); break;
    case 'boss-silver-boar': ctx.scale(0.62, 0.62); ctx.translate(18, 18); drawBossSilverBoar(ctx, cx - 2, cy, 0, 0, 0, false, false); break;
    case 'boss-great-wisp': ctx.scale(0.7, 0.7); ctx.translate(14, 24); drawBossGreatWisp(ctx, cx, cy, 0, 0, null, false); break;
    case 'boss-wasp-queen': ctx.scale(0.66, 0.66); ctx.translate(16, 22); drawBossWaspQueen(ctx, cx, cy, 0, 0, 0, false); break;
    case 'boss-stone-bear': ctx.scale(0.58, 0.58); ctx.translate(22, 22); drawBossStoneBear(ctx, cx - 2, cy, 0, 0, 0, false); break;
    case 'boss-iron-tiger': ctx.scale(0.56, 0.56); ctx.translate(24, 24); drawBossIronTiger(ctx, cx - 4, cy, 0, 0, 0, false); break;
    case 'boss-alpha-bear': ctx.scale(0.54, 0.54); ctx.translate(26, 26); drawBossAlphaBear(ctx, cx - 2, cy, 0, 0, 0, false); break;
    case 'boss-ancient-tree': ctx.scale(0.58, 0.58); ctx.translate(23, 25); drawBossAncientTree(ctx, cx, cy, 0, 0, false); break;
    case 'boss-mask-white': ctx.scale(0.6, 0.6); ctx.translate(21, 22); drawBossMaskWhite(ctx, cx, cy, 0, 0, 0, false); break;
    case 'boss-mask-red': ctx.scale(0.6, 0.6); ctx.translate(21, 22); drawBossMaskRed(ctx, cx, cy, 0, 0, 0, false); break;
    case 'boss-nine-tail': ctx.scale(0.56, 0.56); ctx.translate(26, 25); drawBossNineTail(ctx, cx - 2, cy, 0, 0, 0, 1); break;
    case 'boss-water-snake': {
      const tr: number[] = [];
      for (let k = 0; k < 16; k++) tr.push((46 - k * 2.2) / 64, (32 + Math.sin(k * 0.55) * 5) / 64);
      drawBossWaterSnake(ctx, tr, 64, 0, 0);
      break;
    }
    case 'boss-python': {
      const tr: number[] = [];
      for (let k = 0; k < 22; k++) tr.push((44 - k * 1.8) / 64, (32 + Math.sin(k * 0.5) * 6) / 64);
      ctx.scale(0.84, 0.84);
      ctx.translate(4, 6);
      drawBossPython(ctx, tr, 64, 0, 0, false);
      break;
    }
    case 'wisp': ctx.translate(0, 14); drawWisp(ctx, cx, cy, 0, 0, null); break;
    case 'snake': {
      const tr: number[] = [];
      for (let k = 0; k < 12; k++) tr.push((44 - k * 3) / 64, (32 + Math.sin(k * 0.8) * 5) / 64);
      drawSnake(ctx, tr, 64, 0, 0, 0, 0);
      break;
    }
    case 'venom': {
      const tr: number[] = [];
      for (let k = 0; k < VENOM_BODY_POINTS; k++) tr.push((50 - k * 2.2) / 64, (32 + Math.sin(k * 0.6) * 5) / 64);
      drawVenom(ctx, tr, 64, 0, 0, 0, 0);
      break;
    }
    case 'boss': {
      const tr: number[] = [];
      for (let k = 0; k < 26; k++) tr.push((40 - k * 1.6) / 64, (30 + Math.sin(k * 0.45) * 6) / 64);
      ctx.scale(0.8, 0.8);
      ctx.translate(6, 8);
      drawBoss(ctx, tr, 64, 0, 0);
      break;
    }
    case 'shrine': ctx.scale(0.5, 0.5); ctx.translate(0, -6); drawShrine(ctx, 0, 0, 0, 9); break;
    case 'bamboo': {
      for (const [x, h, col] of [[22, 46, PAL.bambooDark], [34, 52, PAL.bamboo], [44, 40, PAL.bamboo]] as [number, number, string][]) {
        ctx.beginPath();
        ctx.moveTo(x, 58);
        ctx.lineTo(x + 2, 58 - h);
        ctx.lineWidth = 9;
        ctx.strokeStyle = PAL.ink;
        ctx.lineCap = 'round';
        ctx.stroke();
        ctx.lineWidth = 5.5;
        ctx.strokeStyle = col;
        ctx.stroke();
        for (let k = 1; k < 4; k++) {
          const y = 58 - (h * k) / 4;
          ctx.beginPath();
          ctx.moveTo(x - 3, y);
          ctx.lineTo(x + 4, y);
          ctx.lineWidth = 1.6;
          ctx.strokeStyle = PAL.ink;
          ctx.stroke();
        }
      }
      ctx.beginPath();
      ctx.ellipse(46, 14, 10, 3.5, -0.5, 0, TAU);
      ctx.fillStyle = PAL.bambooLight;
      ctx.fill();
      ctx.lineWidth = 1.6;
      ctx.strokeStyle = PAL.ink;
      ctx.stroke();
      break;
    }
    case 'rice': drawRiceIcon(ctx); break;
    case 'mo': drawMo(ctx); break;
    case 'rain': drawRainIcon(ctx); break;
    case 'incense': drawIncenseIcon(ctx); break;
  }
  return c;
}

/** Mõ gỗ hình cá + dùi. */
function drawMo(ctx: Ctx): void {
  ctx.beginPath();
  ctx.moveTo(12, 38);
  ctx.bezierCurveTo(10, 18, 30, 12, 44, 18);
  ctx.bezierCurveTo(56, 24, 56, 44, 44, 50);
  ctx.bezierCurveTo(32, 56, 14, 54, 12, 38);
  ctx.closePath();
  ctx.fillStyle = PAL.red;
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.ink;
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, 38);
  ctx.quadraticCurveTo(32, 44, 48, 36);
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(40, 27, 3, 0, TAU);
  ctx.fillStyle = PAL.gold;
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(24, 28, 5, Math.PI * 1.1, Math.PI * 1.7);
  ctx.lineWidth = 2;
  ctx.strokeStyle = PAL.goldLight;
  ctx.stroke();
  // dùi
  ctx.beginPath();
  ctx.moveTo(30, 6);
  ctx.lineTo(54, 14);
  ctx.lineWidth = 6;
  ctx.strokeStyle = PAL.ink;
  ctx.lineCap = 'round';
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.strokeStyle = PAL.woodLight;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(29, 6, 5, 0, TAU);
  ctx.fillStyle = PAL.wood;
  ctx.fill();
  ctx.lineWidth = 2.2;
  ctx.strokeStyle = PAL.ink;
  ctx.stroke();
}
