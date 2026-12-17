import { describe, expect, it } from 'vitest';
import { mergeSaves } from '../src/core/progress-merge';
import { SAVE_KEY, SaveStore, StorageLike, defaultSave, validateV2 } from '../src/core/save';
import { GAME } from '../src/data/config';
import { LEVELS } from '../src/data/levels';
import { SECRET_LEVEL, SECRET_LEVEL_ID, SECRET_SCENE, SECRET_STATUES, secretMoonPhaseForWave } from '../src/data/level-secret';
import { SCENES, sceneFor } from '../src/data/scenes';
import { Game } from '../src/game/game';
import { idx } from '../src/game/grid';
import { INTRO_TOTAL_SEC, SecretIntroController, SecretIntroCue } from '../src/game/tulinh-sprites';
import { WaveSpawner } from '../src/game/wave-spawner';

const makeMem = (): StorageLike => {
  const mem = new Map<string, string>();
  return { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => { mem.set(k, v); } };
};

describe('Màn Ẩn Cuối — Đêm Hội Ngọc Vực (Bảo Vệ Kinh Thành & Tứ Linh)', () => {
  it('giữ nguyên 16 màn chính và 16 cảnh quan, sceneFor(17) trả về SECRET_SCENE', () => {
    expect(LEVELS).toHaveLength(16);
    expect(SCENES).toHaveLength(16);
    expect(sceneFor(SECRET_LEVEL_ID)).toBe(SECRET_SCENE);
  });

  it('phân tích lưới 20×12 hợp lệ, có 2 Ngọ Môn phía Tây, Điện Thái Hoà 2×2 phía Đông, 4 Tứ Trụ không xây được và đủ 15 đợt quái', () => {
    expect(SECRET_LEVEL.waves).toHaveLength(15);
    expect(SECRET_LEVEL.waveGates).toHaveLength(15);
    const g = new Game(SECRET_LEVEL, 'normal');

    expect(g.grid.cols).toBe(GAME.cols);
    expect(g.grid.rows).toBe(GAME.rows);
    expect(g.grid.gates).toEqual([{ x: 0, y: 2 }, { x: 0, y: 9 }]);
    expect(g.grid.shrine).toEqual({ x: 15, y: 5 });
    // The four pillars form a square centred on the palace
    for (const st of SECRET_STATUES) {
      expect(Math.abs(st.x + 0.5 - g.grid.shrineCenter.x)).toBe(2.5);
      expect(Math.abs(st.y + 0.5 - g.grid.shrineCenter.y)).toBe(2.5);
    }
    expect(g.totalWaves).toBe(15);
    expect(g.canStartWave()).toBe(true);

    // Chạy thử vài giây lúc ban ngày (trước khi bấm Bắt đầu đợt) không lỗi
    for (let k = 0; k < 60; k++) g.step(1 / 30);
    expect(g.phase).toBe('day');
    expect(g.isOver).toBe(false);

    // 4 Tứ Trụ là ô Cản ('block' + 'statue'), không cho đặt tháp hay luỹ
    for (const st of SECRET_STATUES) {
      const i = idx(st.x, st.y);
      expect(g.grid.kind[i]).toBe('block');
      expect(g.grid.deco[i]).toBe('statue');
      expect(g.checkPlace('archer', st.x, st.y).ok).toBe(false);
      expect(g.checkPlace('wall', st.x, st.y).ok).toBe(false);
    }
  });

  it('cả 2 Ngọ Môn đi đường uốn khúc tới Điện Thái Hoà, luỹ bẻ hướng sang Đoan Môn kia nhưng không bít hết đường', () => {
    const g = new Game(SECRET_LEVEL, 'normal');
    g.debugAddBamboo(500);
    const initialPaths = g.previewPaths();
    expect(initialPaths).toHaveLength(2);
    // Winding serpentine: at least 26 tiles from each gate, through both switchbacks
    for (const p of initialPaths) expect(p.length).toBeGreaterThanOrEqual(26);
    expect(initialPaths[0]).toContain(idx(4, 4));
    expect(initialPaths[0]).toContain(idx(6, 1));
    expect(initialPaths[1]).toContain(idx(4, 7));
    expect(initialPaths[1]).toContain(idx(6, 10));

    // Walling the north Đoan Môn sends the north column round to the south one (longer)
    expect(g.place('wall', 12, 4).ok).toBe(true);
    const rerouted = g.previewPaths();
    expect(rerouted[0].length).toBeGreaterThan(initialPaths[0].length);
    expect(rerouted[0]).toContain(idx(12, 7));

    // Sealing the second Đoan Môn would cut every route, so it is refused
    expect(g.checkPlace('wall', 12, 7).ok).toBe(false);

    // Towers go on the build land inside the switchbacks
    expect(g.place('archer', 5, 2).ok).toBe(true);
  });

  it('SecretIntroController chạy Flyview tuần tự từng linh vật, giữ camera trong biên và hỗ trợ skip / reduced', () => {
    const intro = new SecretIntroController();
    intro.start(false);
    expect(intro.active).toBe(true);
    expect(intro.done).toBe(false);

    const cues: SecretIntroCue[] = [];
    for (let k = 0; k < 50; k++) {
      cues.push(...intro.tick(0.2));
      if (intro.active) {
        const cam = intro.cameraState();
        const halfW = GAME.cols / (2 * cam.zoom);
        const halfH = GAME.rows / (2 * cam.zoom);
        expect(cam.zoom).toBeGreaterThanOrEqual(1);
        expect(cam.zoom).toBeLessThanOrEqual(1.3);
        expect(cam.cx).toBeGreaterThanOrEqual(halfW - 1e-6);
        expect(cam.cx).toBeLessThanOrEqual(GAME.cols - halfW + 1e-6);
        expect(cam.cy).toBeGreaterThanOrEqual(halfH - 1e-6);
        expect(cam.cy).toBeLessThanOrEqual(GAME.rows - halfH + 1e-6);
      }
    }
    expect(intro.elapsed).toBe(INTRO_TOTAL_SEC);
    expect(intro.active).toBe(false);
    expect(intro.done).toBe(true);
    expect(intro.cameraState()).toEqual({ cx: 10, cy: 6, zoom: 1 });

    const spotlights = cues.filter((c) => c.type === 'spotlight').map((c) => c.statue.id);
    expect(spotlights).toEqual(['kimQuy', 'kyLan', 'phuongHoang', 'rongThan']);

    const lands = cues.filter((c) => c.type === 'land');
    expect(lands).toHaveLength(4);
    expect(lands.map((l) => l.isFinal)).toEqual([false, false, false, true]);
    expect(cues.some((c) => c.type === 'complete')).toBe(true);
    for (const st of SECRET_STATUES) {
      expect(intro.isGuardianDocked(st.id)).toBe(true);
    }

    // Kiểm tra từng linh vật chỉ bay trong cửa sổ riêng của mình với altitude & flipX hợp lệ
    for (const st of SECRET_STATUES) {
      intro.start(false);
      intro.tick((st.startSec + st.landSec) / 2);
      const sample = intro.guardianFlightSample(st);
      expect(sample).not.toBeNull();
      expect(sample!.altitude).toBeGreaterThan(0);
      expect(typeof sample!.flipX).toBe('boolean');
      expect(sample!.trail.length).toBeGreaterThan(4);
      expect(intro.isGuardianDocked(st.id)).toBe(false);
      for (const other of SECRET_STATUES) {
        if (other.id !== st.id) expect(intro.guardianFlightSample(other)).toBeNull();
      }
    }

    // Skip lập tức đưa cả 4 linh vật về trụ và camera về toàn cảnh
    intro.skip();
    expect(intro.active).toBe(false);
    expect(intro.done).toBe(true);
    expect(intro.cameraState()).toEqual({ cx: 10, cy: 6, zoom: 1 });
    for (const st of SECRET_STATUES) expect(intro.isGuardianDocked(st.id)).toBe(true);

    // Giảm hiệu ứng bỏ qua bay lượn ngay từ đầu
    intro.start(true);
    expect(intro.active).toBe(false);
    expect(intro.done).toBe(true);
    expect(intro.cameraState()).toEqual({ cx: 10, cy: 6, zoom: 1 });
  });

  it('SaveStore lưu secretUnlocked, cấp đủ 16 mảnh debug và mergeSaves hợp nhất đúng', () => {
    const storage = makeMem();
    const st = new SaveStore(storage);
    expect(st.data.secretUnlocked).toBe(false);

    st.debugGrantAllJadeShards();
    expect(st.data.jadeShards).toHaveLength(16);
    expect(st.data.pendingJadeShards).toEqual([]);

    st.unlockSecretLevel();
    expect(st.data.secretUnlocked).toBe(true);

    const parsed = validateV2(JSON.parse(storage.getItem(SAVE_KEY)!));
    expect(parsed?.secretUnlocked).toBe(true);

    const blank = defaultSave();
    const merged = mergeSaves(blank, st.data, { settingsFromIncoming: false });
    expect(merged.secretUnlocked).toBe(true);
  });

  it('báo cửa theo từng đợt (Ngọ Môn Bắc / Nam) và WaveSpawner chỉ sinh quái ở cửa chỉ định', () => {
    // Màn thường không bật báo cửa giữ nguyên null
    const normalGame = new Game(LEVELS[0], 'normal');
    expect(normalGame.upcomingGates()).toBeNull();
    expect(normalGame.upcomingGateLabel()).toBeNull();

    // The secret level announces Ngọ Môn Bắc [0] first
    const secretGame = new Game(SECRET_LEVEL, 'normal');
    expect(secretGame.upcomingGates()).toEqual([0]);
    expect(secretGame.upcomingGateLabel()).toBe('Ngọ Môn Bắc');

    secretGame.setPreviewGates([1]);
    expect(secretGame.upcomingGateLabel()).toBe('Ngọ Môn Nam');

    secretGame.setPreviewGates([0, 1]);
    expect(secretGame.upcomingGates()).toEqual([0, 1]);
    expect(secretGame.upcomingGateLabel()).toBe('Song Môn Ngọ Môn');

    // WaveSpawner với activeGates chỉ sinh đúng các cửa được chỉ định
    const spawner = new WaveSpawner();
    spawner.begin([{ kind: 'rat', count: 6 }], 4, [1]);
    const gatesOnlySouth = spawner.takeDue(100).map((o) => o.gate);
    expect(gatesOnlySouth).toEqual([1, 1, 1, 1, 1, 1]);

    spawner.begin([{ kind: 'rat', count: 4 }], 4, [0, 1]);
    const gatesBoth = spawner.takeDue(100).map((o) => o.gate);
    expect(gatesBoth).toEqual([0, 1, 0, 1]);
  });

  it('thả quái 15 đợt theo đúng cửa chỉ định và áp dụng 3 Pha Trăng (Thường / Tròn / Huyết Nguyệt)', () => {
    // 3 Pha Trăng chỉ áp dụng cho Màn Ẩn Cuối, màn thường trả null
    expect(secretMoonPhaseForWave(1, 6)).toBeNull();
    expect(secretMoonPhaseForWave(SECRET_LEVEL_ID, 1)?.id).toBe('normal');
    expect(secretMoonPhaseForWave(SECRET_LEVEL_ID, 6)?.id).toBe('full');
    expect(secretMoonPhaseForWave(SECRET_LEVEL_ID, 11)?.id).toBe('blood');

    const g = new Game(SECRET_LEVEL, 'normal');
    // Wave 1 opens only Ngọ Môn Bắc [0]
    expect(g.boardGates()).toEqual([0]);
    expect(g.pressWave()).toBe(true);
    for (let k = 0; k < 20; k++) g.step(0.1);
    expect(g.enemies.length).toBeGreaterThan(0);
    for (const e of g.enemies) expect(e.gate).toBe(0);
    expect(g.boardGates()).toEqual([0]);

    // Dọn hết hàng đợi đợt 1 để sang thời gian nghỉ → boardGates tự chuyển sang Đợt 2 (Ngọ Môn Nam [1])
    for (let k = 0; k < 100 && g.waveActive; k++) {
      g.debugKillAll();
      g.step(0.25);
    }
    expect(g.waveActive).toBe(false);
    expect(g.intermission).not.toBeNull();
    expect(g.boardGates()).toEqual([1]);
    expect(g.upcomingGateLabel()).toBe('Ngọ Môn Nam');

    // Gọi sớm Đợt 2 → quái mới chỉ sinh ra tại Ngọ Môn Nam [1]
    expect(g.pressWave()).toBe(true);
    g.step(0.1);
    const wave2Spawned = g.enemies.filter((e) => !e.dead);
    expect(wave2Spawned.length).toBeGreaterThan(0);
    for (const e of wave2Spawned) expect(e.gate).toBe(1);

    // Kiểm tra máu & tốc độ tăng ở Pha Trăng Tròn (Đợt 6) so với Đợt 1 (Trăng Thường)
    const gNormalWave1 = new Game(SECRET_LEVEL, 'normal');
    gNormalWave1.waveIndex = 1;
    gNormalWave1.debugSpawn('rat', 1);
    gNormalWave1.step(0.05);
    const ratNormal = gNormalWave1.enemies[0];

    const gFullWave6 = new Game(SECRET_LEVEL, 'normal');
    gFullWave6.waveIndex = 6;
    gFullWave6.debugSpawn('rat', 1);
    gFullWave6.step(0.05);
    const ratFull = gFullWave6.enemies[0];
    expect(ratFull.maxHp).toBeGreaterThan(ratNormal.maxHp);
    expect(ratFull.speed).toBeGreaterThan(ratNormal.speed);
  });
});
