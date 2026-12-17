import { describe, expect, it } from 'vitest';
import { ENEMIES } from '../src/data/enemies';
import { LEVELS } from '../src/data/levels';
import { SECRET_LEVEL } from '../src/data/level-secret';
import { Game } from '../src/game/game';
import { idx } from '../src/game/grid';
import { SON_HA_COOLDOWN_SEC, TULINH_COOLDOWN_SEC, TULINH_DRAGON_COST } from '../src/game/tulinh-system';
import { WaveSpawner } from '../src/game/wave-spawner';

describe('4 Boss mới & Hệ thống Nhiệm vụ / Triệu hồi Tứ Linh (Đêm Hội Ngọc Vực)', () => {
  it('4 Boss mới không xuất hiện trong 16 màn chiến dịch và có đủ thông số hợp lệ', () => {
    const secretBosses = ['boss-ancient-tree', 'boss-mask-white', 'boss-mask-red', 'boss-nine-tail'] as const;
    for (const k of secretBosses) {
      expect(ENEMIES[k].isBoss).toBe(true);
      expect(ENEMIES[k].boss?.regions).toEqual([]);
      for (const lv of LEVELS) {
        expect(lv.waves.flat().some((g) => g.kind === k)).toBe(false);
        expect(lv.bossSlots?.some((s) => s.kind === k) ?? false).toBe(false);
      }
    }

    // Đợt 5 có Mộc Tinh, Đợt 10 có Song Diện Ma Tuồng ra 2 Ngọ Môn [0, 1], Đợt 15 có Cửu Vĩ Yêu Hồ
    expect(SECRET_LEVEL.waves[4].some((g) => g.kind === 'boss-ancient-tree')).toBe(true);
    expect(SECRET_LEVEL.waves[9].some((g) => g.kind === 'boss-mask-white')).toBe(true);
    expect(SECRET_LEVEL.waves[9].some((g) => g.kind === 'boss-mask-red')).toBe(true);
    expect(SECRET_LEVEL.waves[14].some((g) => g.kind === 'boss-nine-tail')).toBe(true);

    const spawner = new WaveSpawner();
    spawner.begin(SECRET_LEVEL.waves[9], 4, SECRET_LEVEL.waveGates![9]);
    const orders = spawner.takeDue(200);
    const white = orders.find((o) => o.kind === 'boss-mask-white');
    const red = orders.find((o) => o.kind === 'boss-mask-red');
    expect(white?.gate).toBe(0);
    expect(red?.gate).toBe(1);
  });

  it('Cửu Vĩ Yêu Hồ thi triển Hồ Yêu Hiệu Triệu tăng tốc & giảm sát thương cho đồng minh', () => {
    const g = new Game(SECRET_LEVEL, 'normal');
    g.phase = 'night';
    g.waveIndex = 15;
    g.waveActive = true;
    g.debugSpawn('boss-nine-tail', 1);
    // Đợi sát ngưỡng hồi chiêu Hồ Yêu Hiệu Triệu (~4.275s) rồi mới thả chuột để chuột còn sống khi chiêu nổ
    for (let k = 0; k < 41; k++) g.step(0.1);
    g.debugSpawn('rat', 1);
    g.step(0.05);

    const rat = g.enemies.find((e) => e.kind === 'rat')!;
    expect(rat).toBeDefined();
    expect(rat.rallyT).toBe(0);

    // Cho trôi qua thêm ~1s để Hồ Yêu Hiệu Triệu kích hoạt
    for (let k = 0; k < 15 && rat.rallyT <= 0; k++) g.step(0.1);
    expect(rat.rallyT).toBeGreaterThan(0);

    // Lúc có rallyT > 0, sát thương nhận giảm 20%
    const gBase = new Game(SECRET_LEVEL, 'normal');
    gBase.debugSpawn('rat', 1);
    gBase.step(0.05);
    const ratBase = gBase.enemies[0];
    const hpBeforeBase = ratBase.hp;
    const hpBeforeRallied = rat.hp;
    gBase.damage(ratBase, 20, { ignoreArmor: true, silent: true });
    g.damage(rat, 20, { ignoreArmor: true, silent: true });
    expect(hpBeforeRallied - rat.hp).toBeCloseTo((hpBeforeBase - ratBase.hp) * 0.8, 3);
  });

  it('Mộc Tinh Pha 2 dùng Địa chấn phá luỹ quanh mình', () => {
    const g = new Game(SECRET_LEVEL, 'normal');
    g.debugAddBamboo(500);
    expect(g.place('wall', 2, 1).ok).toBe(true);
    const wall = g.structAt[idx(2, 1)]!;
    const hp0 = wall.hp;

    g.phase = 'night';
    g.waveIndex = 5;
    g.waveActive = true;
    g.debugSpawn('boss-ancient-tree', 1);
    g.step(0.05);
    const tree = g.enemies[0];
    // Kéo xuống Pha 2 (<= 50% máu) và tiến gần luỹ ở (2, 1)
    g.damage(tree, tree.maxHp * 0.6, { ignoreArmor: true, silent: true });
    expect(tree.bossPhase).toBe(2);
    for (let k = 0; k < 60 && wall.hp === hp0 && g.structAt[idx(2, 1)]; k++) g.step(0.2);
    expect(wall.hp).toBeLessThan(hp0);
  });

  it('Kim Quy mở sau Đợt 5 khi Đình ≥ 12 máu; triệu hồi tạo khiên 8s, hồi +5 máu và vá luỹ vỡ', () => {
    const gFail = new Game(SECRET_LEVEL, 'normal');
    gFail.shrineHp = 11;
    gFail.tulinh.onWaveCleared(5, gFail.shrineHp);
    expect(gFail.tulinh.states.kimQuy).toBe('locked');

    const g = new Game(SECRET_LEVEL, 'normal');
    g.debugAddBamboo(500);
    // Đặt 2 luỹ rồi làm 1 luỹ bị phá (hp <= 0)
    expect(g.place('wall', 14, 4).ok).toBe(true);
    const brokenWall = g.structAt[idx(14, 4)]!;
    brokenWall.hp = 0;
    g.removeStructure(brokenWall);
    expect(g.structAt[idx(14, 4)]).toBeUndefined();

    g.shrineHp = 12;
    g.tulinh.onWaveCleared(5, g.shrineHp);
    expect(g.tulinh.states.kimQuy).toBe('ready');

    const res = g.summonTulinh('kimQuy');
    expect(res.ok).toBe(true);
    expect(g.tulinh.displayStatus('kimQuy')).toBe('cooling');
    expect(g.tulinh.cooldowns.kimQuy).toBe(TULINH_COOLDOWN_SEC.kimQuy);
    expect(g.summonTulinh('kimQuy').ok).toBe(false);
    expect(g.tulinh.shrineShieldT).toBe(8);
    expect(g.shrineHp).toBe(17); // 12 + 5
    expect(g.structAt[idx(14, 4)]?.kind).toBe('wall');

    // Khi khiên còn hiệu lực, quái chạm Đình KHÔNG mất máu
    g.debugSpawn('rat', 1);
    g.step(0.05);
    g.reachShrine(g.enemies[0]);
    expect(g.shrineHp).toBe(17);

    // Sau khi hết thời gian hồi chiêu Kim Quy (70s) → sẵn sàng triệu hồi lại
    g.tulinh.tick(TULINH_COOLDOWN_SEC.kimQuy);
    expect(g.tulinh.displayStatus('kimQuy')).toBe('ready');
    expect(g.summonTulinh('kimQuy').ok).toBe(true);
  });

  it('Kỳ Lân & Phượng Hoàng mở đúng điều kiện nhiệm vụ và kích hoạt đủ hiệu ứng', () => {
    const g = new Game(SECRET_LEVEL, 'normal');
    g.debugAddBamboo(5000);
    // Đặt 3 tháp gồm 1 Lò rèn và nâng cả 3 lên Cấp 3 → mở Phượng Hoàng
    expect(g.place('archer', 5, 2).ok).toBe(true);
    expect(g.place('catapult', 5, 3).ok).toBe(true);
    expect(g.place('forge', 8, 2).ok).toBe(true);
    for (const [x, y] of [[5, 2], [5, 3], [8, 2]]) {
      const s = g.structAt[idx(x, y)]!;
      expect(g.upgrade(s).ok).toBe(true);
      expect(g.upgrade(s).ok).toBe(true);
    }
    expect(g.tulinh.states.phuongHoang).toBe('ready');

    // Đặt Điếm canh, cho 1 dân quân ngã xuống → Phượng Hoàng hồi sinh và giảm nửa hồi chiêu
    expect(g.place('barracks', 13, 1).ok).toBe(true);
    g.militia[0].dead = true;
    g.militia[0].hp = 0;
    g.moCd = 20;
    expect(g.summonTulinh('phuongHoang').ok).toBe(true);
    expect(g.militia[0].dead).toBe(false);
    expect(g.moCd).toBe(10);

    // Hạ Mộc Tinh trước khi chạm Đình → mở Kỳ Lân → buff tháp +60% tốc/dame
    g.debugSpawn('boss-ancient-tree', 1);
    g.step(0.05);
    g.kill(g.enemies[0], false);
    expect(g.tulinh.states.kyLan).toBe('ready');
    expect(g.summonTulinh('kyLan').ok).toBe(true);
    expect(g.tulinh.qilinBuffT).toBe(6);
  });

  it('Rồng Thần hỗ trợ cả mở miễn phí (Tứ Linh Tụ Hội + Ấn Sơn Hà) lẫn Tuyệt Cảnh Cầu Long 200 Tre', () => {
    // Nhánh 1: Tuyệt cảnh cầu Long (lỡ Đ14, đến Pha 2 Cửu Vĩ lúc Đình <= 10 máu)
    const gPaid = new Game(SECRET_LEVEL, 'normal');
    gPaid.shrineHp = 10;
    gPaid.tulinh.onShrineDamaged(7, 12);
    gPaid.tulinh.onWaveCleared(14, gPaid.shrineHp);
    expect(gPaid.tulinh.states.rongThan).toBe('locked');
    expect(gPaid.tulinh.convergenceActive).toBe(false);

    gPaid.debugSpawn('boss-nine-tail', 1);
    gPaid.step(0.05);
    const fox = gPaid.enemies[0];
    gPaid.damage(fox, fox.maxHp * 0.45, { ignoreArmor: true, silent: true });
    expect(gPaid.tulinh.states.rongThan).toBe('paidReady');

    // Thời gian hồi chiêu tỉ lệ thuận với sức mạnh Tứ Linh
    expect(TULINH_COOLDOWN_SEC.kyLan).toBeLessThan(TULINH_COOLDOWN_SEC.kimQuy);
    expect(TULINH_COOLDOWN_SEC.kimQuy).toBeLessThan(TULINH_COOLDOWN_SEC.phuongHoang);
    expect(TULINH_COOLDOWN_SEC.phuongHoang).toBeLessThan(TULINH_COOLDOWN_SEC.rongThan);

    gPaid.bamboo = 100;
    expect(gPaid.summonTulinh('rongThan').ok).toBe(false);
    gPaid.bamboo = TULINH_DRAGON_COST * 2 + 50;
    expect(gPaid.summonTulinh('rongThan').ok).toBe(true);
    expect(gPaid.bamboo).toBe(TULINH_DRAGON_COST + 50);
    expect(gPaid.tulinh.displayStatus('rongThan')).toBe('cooling');
    expect(gPaid.tulinh.cooldowns.rongThan).toBe(TULINH_COOLDOWN_SEC.rongThan);
    expect(gPaid.summonTulinh('rongThan').ok).toBe(false);
    gPaid.tulinh.tick(TULINH_COOLDOWN_SEC.rongThan);
    expect(gPaid.tulinh.displayStatus('rongThan')).toBe('paidReady');
    expect(gPaid.summonTulinh('rongThan').ok).toBe(true);
    // The 200-bamboo cost is paid again; kills from the lightning add rewards on top
    expect(gPaid.bamboo).toBeGreaterThanOrEqual(50);

    // Nhánh 2: Hoàn thành trọn vẹn 4/4 nhiệm vụ → kích hoạt Tứ Linh Tụ Hội + Ấn Sơn Hà
    const gFull = new Game(SECRET_LEVEL, 'normal');
    gFull.debugAddBamboo(5000);
    gFull.tulinh.onWaveCleared(5, 20);
    gFull.debugSpawn('boss-ancient-tree', 1);
    gFull.step(0.05);
    gFull.kill(gFull.enemies[0], false);
    expect(gFull.place('archer', 5, 2).ok).toBe(true);
    expect(gFull.place('catapult', 5, 3).ok).toBe(true);
    expect(gFull.place('forge', 8, 2).ok).toBe(true);
    for (const [x, y] of [[5, 2], [5, 3], [8, 2]]) {
      const s = gFull.structAt[idx(x, y)]!;
      gFull.upgrade(s);
      gFull.upgrade(s);
    }
    gFull.shrineHp = 17;
    gFull.tulinh.onShrineDamaged(3, 13);
    gFull.tulinh.onWaveCleared(14, gFull.shrineHp);

    expect(gFull.tulinh.states.rongThan).toBe('ready');
    expect(gFull.tulinh.convergenceActive).toBe(true);
    expect(gFull.bossDamageMul).toBe(1.15);
    expect(gFull.shrineHp).toBe(19); // 17 + 2 hồi từ Tụ Hội
    expect(gFull.tulinh.displaySonHaStatus()).toBe('ready');
    expect(gFull.summonSonHa().ok).toBe(true);
    expect(gFull.tulinh.displaySonHaStatus()).toBe('cooling');
    expect(gFull.tulinh.sonHaCd).toBe(SON_HA_COOLDOWN_SEC);
    expect(gFull.summonSonHa().ok).toBe(false);
    gFull.debugResetCooldowns();
    expect(gFull.tulinh.displaySonHaStatus()).toBe('ready');
    expect(gFull.summonSonHa().ok).toBe(true);
  });
});
