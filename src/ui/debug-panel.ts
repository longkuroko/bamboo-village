import { DIFFICULTIES, DIFFICULTY_ORDER, Difficulty } from '../data/difficulty';
import type { EffectsGovernor } from '../game/effects';
import type { Game } from '../game/game';
import { sceneMetrics } from '../game/scenery/scene-metrics';
import { button, h } from './dom';

/** Những gì bảng debug cần từ ứng dụng — không phụ thuộc lớp App cụ thể. */
export interface DebugHost {
  currentGame(): Game | null;
  unlockAllLevels(): void;
  unlockNightmare(): void;
  setDifficulty(d: Difficulty): void;
  resetSeenFlags(): void;
  /** cấp mảnh Ấn Ngọc Vực kế tiếp (1..16) và mở hộp thoại xem hiệu ứng */
  debugGrantNextJadeShard?(): void;
  /** cấp đủ 16/16 mảnh Ấn Ngọc Vực và mở Ấn Ngọc Vực */
  debugGrantAllJadeShards?(): void;
  /** vào Màn Ẩn Cuối hoặc phát lại hiệu ứng 4 linh vật bay nhập Tứ Trụ */
  debugReplaySecretIntro?(): void;
  /** đổi cửa báo trước trong Đêm Hội Ngọc Vực (Ngọ Môn Bắc / Nam / Song Môn) */
  debugCycleSecretGate?(): void;
  /** mở sẵn 4 Tứ Linh + Ấn Sơn Hà trong Màn Ẩn Cuối */
  debugUnlockAllTulinh?(): void;
  /** vẽ lại thẻ Chọn màn nếu đang ở màn đó */
  refreshLevels(): void;
  toast(msg: string): void;
  effects: EffectsGovernor;
}

const FPS_WINDOW_FRAMES = 30;
const FPS_LONG_WINDOW_MS = 30000;

/** Bảng debug `?debug=1` (V1-TEST-04) + bộ đếm FPS. */
export class DebugPanel {
  readonly el: HTMLElement;
  private fpsEl = h('div', { class: 'debug-fps' }, 'FPS —');
  private fpsSamples: number[] = [];
  private fpsLong: { t: number; f: number }[] = [];

  constructor(private host: DebugHost) {
    const g = (): Game | null => host.currentGame();
    const btn = (label: string, fn: () => void): HTMLButtonElement => button(`<span>${label}</span>`, 'debug-btn', fn);
    const title = h('button', { type: 'button', class: 'debug-title', title: 'Thu gọn / mở rộng' }, 'Debug −');
    this.el = h('div', { class: 'debug-panel' },
      title,
      this.fpsEl,
      btn('Mở khoá mọi màn', () => {
        host.unlockAllLevels();
        host.refreshLevels();
        host.toast('Đã mở khoá mọi màn');
      }),
      btn('Mở Ác mộng', () => {
        host.unlockNightmare();
        host.refreshLevels();
        host.toast('Đã mở Ác mộng');
      }),
      h('div', { class: 'debug-row' }, ...DIFFICULTY_ORDER.map((d) => btn(DIFFICULTIES[d].label, () => {
        if (d === 'nightmare') host.unlockNightmare();
        host.setDifficulty(d);
        host.refreshLevels();
        host.toast(`Độ khó: ${DIFFICULTIES[d].label} (áp từ trận sau)`);
      }))),
      btn('Bật/tắt tự giảm hiệu ứng (đo FPS)', () => {
        host.effects.autoEnabled = !host.effects.autoEnabled;
        host.toast(`Tự giảm hiệu ứng khi FPS thấp: ${host.effects.autoEnabled ? 'bật' : 'tắt'}`);
      }),
      btn('+500 tre', () => g()?.debugAddBamboo(500)),
      btn('+100 lúa', () => g()?.debugAddRice(100)),
      btn('Hồi chiêu kỹ năng ngay', () => g()?.debugResetCooldowns()),
      btn('Đặt lại cờ đã xem', () => {
        host.resetSeenFlags();
        host.toast('Đã đặt lại hướng dẫn / truyện / gợi ý / thẻ quái');
      }),
      btn('Gây 1 lỗi JS thử', () => {
        window.setTimeout(() => {
          throw new Error('Lỗi thử từ bảng debug');
        }, 0);
      }),
      btn('Sinh 50 Chuột đồng', () => g()?.debugSpawnRats(50)),
      btn('Sinh 10 Rắn độc', () => g()?.debugSpawn('venom', 10)),
      btn('Sinh 5 Lợn lòi', () => g()?.debugSpawn('boar', 5)),
      btn('Sinh 3 Gấu + 8 Ong', () => { g()?.debugSpawn('bear', 3); g()?.debugSpawn('wasp', 8); }),
      btn('Sinh 8 Tôm binh', () => g()?.debugSpawn('shrimp', 8)),
      btn('Sinh Cua tướng', () => g()?.debugSpawn('crab', 3)),
      btn('Sinh Cọp Ba Móng', () => g()?.debugSpawn('boss-tiger', 1)),
      btn('Sinh Cá Trê Tinh', () => g()?.debugSpawn('boss-catfish', 1)),
      btn('Sinh Thuồng luồng (Trùm cuối)', () => g()?.debugSpawn('boss-dragon', 1)),
      btn('Sinh Chuột Chúa (Yếu)', () => g()?.debugSpawn('boss-rat-king', 1)),
      btn('Sinh Chúa Ong (Vừa)', () => g()?.debugSpawn('boss-wasp-queen', 1)),
      btn('Sinh Heo Nanh Bạc (Vừa)', () => g()?.debugSpawn('boss-silver-boar', 1)),
      btn('Sinh Mãng Xà (Mạnh)', () => g()?.debugSpawn('boss-python', 1)),
      btn('Ép boss pha 2', () => {
        if (g()?.debugForceBossPhase2()) host.toast('Boss đã sang pha 2');
        else host.toast('Chưa có boss đang sống ở pha 1');
      }),
      btn('Hạ toàn bộ quái', () => g()?.debugKillAll()),
      btn('Thắng 3 sao ngay', () => {
        const game = g();
        if (!game) {
          host.toast('Hãy vào một màn chơi trước');
          return;
        }
        if (!game.debugWinThreeStars()) {
          host.toast('Trận đấu đã kết thúc');
          return;
        }
        if (game.difficulty === 'easy') {
          host.toast('Đang ở độ Dễ — hãy thử Thường/Ác mộng để nhận Mảnh Ngọc Vực');
        }
      }),
      btn('Thử ghép +1 mảnh Ngọc', () => host.debugGrantNextJadeShard?.()),
      btn('Đủ 16/16 mảnh Ngọc', () => host.debugGrantAllJadeShards?.()),
      btn('Phát lại hiệu ứng Tứ Linh', () => host.debugReplaySecretIntro?.()),
      btn('Đổi cửa báo thử (Ngọ Môn Bắc/Nam/Song Môn)', () => host.debugCycleSecretGate?.()),
      btn('Mở sẵn 4 Tứ Linh', () => host.debugUnlockAllTulinh?.()),
      btn('Sinh Mộc Tinh Cổ Thụ', () => g()?.debugSpawn('boss-ancient-tree', 1)),
      btn('Sinh Song Diện Ma Tuồng', () => { g()?.debugSpawn('boss-mask-white', 1); g()?.debugSpawn('boss-mask-red', 1); }),
      btn('Sinh Cửu Vĩ Yêu Hồ', () => g()?.debugSpawn('boss-nine-tail', 1)),
    );
    title.addEventListener('click', () => {
      const collapsed = this.el.classList.toggle('collapsed');
      title.textContent = collapsed ? 'Debug +' : 'Debug −';
    });
  }

  /** Gọi mỗi khung hình: dt (giây), now (ms). */
  trackFps(dt: number, now: number): void {
    if (dt <= 0) return;
    this.fpsSamples.push(dt);
    if (this.fpsSamples.length < FPS_WINDOW_FRAMES) return;
    const avg = this.fpsSamples.reduce((a, b) => a + b, 0) / this.fpsSamples.length;
    this.fpsSamples.length = 0;
    this.fpsLong.push({ t: now, f: 1 / avg });
    while (this.fpsLong.length && now - this.fpsLong[0].t > FPS_LONG_WINDOW_MS) this.fpsLong.shift();
    const longAvg = this.fpsLong.reduce((a, b) => a + b.f, 0) / this.fpsLong.length;
    const game = this.host.currentGame();
    const info = game ? ` · quái ${game.aliveCount()} · công trình ${game.structures.length}` : '';
    const fx = this.host.effects;
    const auto = fx.autoDegraded ? ' · ĐANG TỰ GIẢM hiệu ứng' : fx.autoEnabled ? '' : ' · tự giảm: tắt';
    this.fpsEl.textContent = `FPS ${Math.round(1 / avg)} · TB 30s ${longAvg.toFixed(1)}${info}${auto} · ${sceneMetrics.summary()}`;
  }
}
