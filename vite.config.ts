import { readFileSync } from 'node:fs';
import { defineConfig, loadEnv, type Plugin } from 'vite';
import type { InlineConfig } from 'vitest/node';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as { version: string };

/**
 * V1-REL-05: URL tuyệt đối duy nhất (canonical, og:url) sinh lúc build từ biến SITE_URL.
 * Không đặt SITE_URL → không có thẻ nào chứa tên miền; mọi đường dẫn trong game vẫn tương đối (base './').
 */
function siteMeta(siteUrl: string): Plugin {
  const url = siteUrl.trim().replace(/\/*$/, '/');
  const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  return {
    name: 'ttlt-site-meta',
    transformIndexHtml(html) {
      if (!siteUrl.trim()) return html;
      if (!/^https:\/\/[^\s"'<>]+$/.test(url)) throw new Error(`SITE_URL không hợp lệ (cần https://…): ${siteUrl}`);
      const tags = [
        `<link rel="canonical" href="${esc(url)}" />`,
        `<meta property="og:url" content="${esc(url)}" />`,
      ].join('\n    ');
      return html.replace('</head>', `    ${tags}\n  </head>`);
    },
  };
}

/** V1-REL-07: kèm giấy phép SIL OFL 1.1 của hai font vào dist/licenses/. */
function fontLicenses(): Plugin {
  const fonts: [string, string][] = [
    ['alfa-slab-one', 'Alfa-Slab-One-OFL.txt'],
    ['sarabun', 'Sarabun-OFL.txt'],
  ];
  return {
    name: 'ttlt-font-licenses',
    apply: 'build',
    generateBundle() {
      for (const [pkgName, file] of fonts) {
        const source = readFileSync(new URL(`./node_modules/@fontsource/${pkgName}/LICENSE`, import.meta.url), 'utf8');
        this.emitFile({ type: 'asset', fileName: `licenses/${file}`, source });
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const test: InlineConfig = {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
  };
  return {
    base: './',
    define: {
      __APP_VERSION__: JSON.stringify(pkg.version),
    },
    plugins: [siteMeta(env.SITE_URL ?? ''), fontLicenses()],
    build: {
      target: 'es2020',
      assetsInlineLimit: 0,
      chunkSizeWarningLimit: 600,
    },
    // Dev: /api cùng origin với trang (cookie phiên dùng được); trong docker compose đặt API_PROXY_TARGET=http://api:8787.
    server: {
      proxy: { '/api': { target: env.API_PROXY_TARGET || 'http://127.0.0.1:8787' } },
    },
    test,
  };
});
