#!/usr/bin/env node
/**
 * Phát hành (V1-REL-01, V1-REL-04). Chủ nhân chạy trên máy mình — agent không chạy file này.
 *
 *   node scripts/release.mjs pages preview   # wrangler pages deploy dist --branch preview
 *   node scripts/release.mjs pages prod      # wrangler pages deploy dist --branch $CF_PAGES_PROD_BRANCH
 *   node scripts/release.mjs itch            # butler push dist $ITCH_USER/$ITCH_GAME:html5 --userversion <version>
 *
 * Đọc biến từ môi trường hoặc .env.local / .env (xem .env.example). Không đọc/in token: wrangler
 * và butler dùng phiên đăng nhập riêng của chúng (npx wrangler login, butler login).
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';

const root = new URL('..', import.meta.url);

function loadEnvFiles() {
  for (const f of ['.env.local', '.env']) {
    const p = new URL(f, root);
    if (!existsSync(p)) continue;
    for (const line of readFileSync(p, 'utf8').split(/\r?\n/)) {
      const m = /^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/.exec(line);
      if (!m || line.trim().startsWith('#')) continue;
      const v = m[2].replace(/^(['"])(.*)\1$/, '$2');
      if (process.env[m[1]] === undefined) process.env[m[1]] = v;
    }
  }
}

function need(name, hint) {
  const v = (process.env[name] ?? '').trim();
  if (!v) {
    console.error(`Thiếu biến ${name}. ${hint}`);
    process.exit(1);
  }
  return v;
}

function run(cmd, args) {
  console.log(`\n> ${cmd} ${args.join(' ')}\n`);
  const r = spawnSync(cmd, args, { stdio: 'inherit', cwd: root, shell: process.platform === 'win32' });
  if (r.error) {
    console.error(`Không chạy được "${cmd}": ${r.error.message}`);
    process.exit(1);
  }
  process.exit(r.status ?? 1);
}

loadEnvFiles();
const [target, kind] = process.argv.slice(2);
if (!existsSync(new URL('dist/index.html', root))) {
  console.error('Chưa có dist/. Chạy npm run build trước (các lệnh npm run deploy:* đã tự build).');
  process.exit(1);
}
const version = JSON.parse(readFileSync(new URL('package.json', root), 'utf8')).version;

if (target === 'pages' && (kind === 'preview' || kind === 'prod')) {
  const project = need('CF_PAGES_PROJECT', 'Đặt tên project Cloudflare Pages trong .env.local (xem .env.example).');
  const branch = kind === 'prod' ? (process.env.CF_PAGES_PROD_BRANCH || 'production') : 'preview';
  if (kind === 'prod' && branch === 'main') {
    console.error('CF_PAGES_PROD_BRANCH không được là "main" (push lên main chỉ được tạo preview).');
    process.exit(1);
  }
  if (!(process.env.SITE_URL ?? '').trim()) console.warn('Cảnh báo: SITE_URL trống — bản build không có canonical/og:url.');
  run('npx', ['--yes', 'wrangler@4', 'pages', 'deploy', 'dist', '--project-name', project, '--branch', branch,
    '--commit-dirty=true']);
} else if (target === 'itch') {
  const user = need('ITCH_USER', 'Đặt tên người dùng itch.io trong .env.local.');
  const game = need('ITCH_GAME', 'Đặt tên trang game itch.io trong .env.local.');
  run('butler', ['push', 'dist', `${user}/${game}:html5`, '--userversion', version]);
} else {
  console.error('Cách dùng: node scripts/release.mjs pages preview|prod  |  node scripts/release.mjs itch');
  process.exit(2);
}
