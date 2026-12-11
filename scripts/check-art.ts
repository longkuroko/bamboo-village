/** `npm run check:art` — in bảng dung lượng ảnh minh hoạ và báo lỗi khi vượt trần Bảng G (V1-ART-05). */
import { auditArt } from './art-audit';

const kb = (n: number): string => `${(n / 1024).toFixed(1)} KB`;
const report = await auditArt({ root: process.cwd(), includeDist: true });

console.log('| Ảnh | Kích thước | Dung lượng | Trần |');
console.log('|---|---|---|---|');
for (const r of report.rows) console.log(`| ${r.path} | ${r.w}×${r.h} | ${kb(r.bytes)} | ${kb(r.maxBytes)} |`);
console.log(`\nTổng public/art/: ${kb(report.artBytes)} (trần 1945.6 KB)`);
if (report.distBytes !== null) console.log(`dist/: ${kb(report.distBytes)} (trần 3072.0 KB)`);
else console.log('dist/: chưa build, bỏ qua.');

if (report.errors.length) {
  console.error(`\n${report.errors.length} lỗi ảnh:`);
  for (const e of report.errors) console.error(` ✗ ${e}`);
  process.exit(1);
}
console.log('check:art xanh.');
