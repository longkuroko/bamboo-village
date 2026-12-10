/** Phông nền làng quê đêm trăng cho Menu chính / Chọn màn (SVG vẽ bằng code). */

function rng(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function bambooGrove(x0: number, baseY: number, count: number, dir: number, r: () => number, color: string, leaf: string): string {
  let out = '';
  for (let k = 0; k < count; k++) {
    const x = x0 + k * (18 + r() * 16) * dir;
    const h = 420 + r() * 260;
    const lean = (r() - 0.3) * 60 * dir;
    const w = 9 + r() * 6;
    const tx = x + lean;
    const ty = baseY - h;
    out += `<path d="M${x} ${baseY} Q${x + lean * 0.3} ${baseY - h * 0.5} ${tx} ${ty}" stroke="${color}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    const nodes = Math.floor(h / 70);
    for (let n = 1; n < nodes; n++) {
      const t = n / nodes;
      const nx = x + (tx - x) * t * t * 0.7 + lean * 0.3 * t;
      const ny = baseY - h * t;
      out += `<path d="M${nx - w * 0.7} ${ny} h${w * 1.4}" stroke="${leaf}" stroke-width="2" opacity="0.5"/>`;
    }
    for (let l = 0; l < 7; l++) {
      const t = 0.55 + r() * 0.45;
      const lx = x + (tx - x) * t;
      const ly = baseY - h * t;
      const a = (r() - 0.5) * 120 + (dir > 0 ? 30 : -30);
      const len = 36 + r() * 30;
      out += `<ellipse cx="${lx}" cy="${ly}" rx="${len / 2}" ry="${5 + r() * 3}" fill="${leaf}" transform="rotate(${a} ${lx} ${ly}) translate(${(len / 2) * (dir > 0 ? 1 : -1)} 0)"/>`;
    }
  }
  return out;
}

export function villageScene(): string {
  const r = rng(42);
  let stars = '';
  for (let k = 0; k < 70; k++) {
    const x = r() * 1600;
    const y = r() * 420;
    const s = 0.8 + r() * 1.8;
    stars += `<circle class="star" style="animation-delay:${(r() * 4).toFixed(2)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${s.toFixed(1)}" fill="#F2E3C6" opacity="${(0.4 + r() * 0.5).toFixed(2)}"/>`;
  }
  let flies = '';
  for (let k = 0; k < 16; k++) {
    const x = 200 + r() * 1200;
    const y = 600 + r() * 220;
    flies += `<circle class="firefly" style="animation-delay:${(r() * 6).toFixed(2)}s;animation-duration:${(5 + r() * 5).toFixed(1)}s" cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="3" fill="#F3E58A"/>`;
  }
  const groveL = bambooGrove(40, 900, 9, 1, r, '#13231A', '#1B3424');
  const groveR = bambooGrove(1560, 900, 9, -1, r, '#13231A', '#1B3424');
  return `
<svg class="scene-svg" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#0E1A33"/>
      <stop offset="0.55" stop-color="#22385C"/>
      <stop offset="1" stop-color="#4A5F86"/>
    </linearGradient>
    <radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#E9F1FF" stop-opacity="0.55"/>
      <stop offset="0.45" stop-color="#A9C6E8" stop-opacity="0.22"/>
      <stop offset="1" stop-color="#A9C6E8" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="lamp" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#FFD27A" stop-opacity="0.9"/>
      <stop offset="1" stop-color="#FFB040" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="water" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2A4468"/>
      <stop offset="1" stop-color="#16253F"/>
    </linearGradient>
  </defs>
  <rect width="1600" height="900" fill="url(#sky)"/>
  ${stars}
  <circle cx="1170" cy="250" r="330" fill="url(#halo)"/>
  <g class="moon">
    <circle cx="1170" cy="250" r="118" fill="#F4F1DC" stroke="#2A1F17" stroke-width="6"/>
    <circle cx="1132" cy="222" r="22" fill="#A9C6E8" opacity="0.45"/>
    <circle cx="1205" cy="285" r="16" fill="#A9C6E8" opacity="0.4"/>
    <circle cx="1190" cy="205" r="9" fill="#A9C6E8" opacity="0.4"/>
    <circle cx="1145" cy="300" r="8" fill="#A9C6E8" opacity="0.35"/>
  </g>
  <g class="cloud cloud-a" stroke="#2A1F17" stroke-width="5" stroke-linejoin="round">
    <path d="M930 330 c0 -40 50 -50 70 -26 c14 -44 90 -46 104 -4 c30 -22 86 -8 80 30 c32 0 46 34 18 40 h-262 c-30 0 -40 -36 -10 -40z" fill="#C9D6EA"/>
    <path d="M1010 330 c10 -18 30 -16 34 0 M1110 316 c8 -14 26 -12 28 2" fill="none" stroke-width="3.5"/>
  </g>
  <g class="cloud cloud-b" stroke="#2A1F17" stroke-width="4.5" stroke-linejoin="round">
    <path d="M250 190 c0 -30 40 -38 56 -18 c12 -34 72 -34 82 -2 c24 -16 66 -4 60 24 c24 2 30 26 10 30 h-196 c-22 0 -30 -28 -12 -34z" fill="#9FB3D1"/>
    <path d="M318 188 c8 -14 24 -12 26 0" fill="none" stroke-width="3"/>
  </g>
  <path d="M0 640 C200 560 360 600 520 570 C700 535 860 600 1040 560 C1230 520 1400 580 1600 540 V900 H0z" fill="#1F3152"/>
  <path d="M0 690 C180 650 340 680 560 650 C760 625 980 670 1200 640 C1380 615 1500 650 1600 630 V900 H0z" fill="#182844"/>
  <g class="dinh">
    <rect x="640" y="640" width="320" height="44" fill="#120E0B"/>
    <path d="M560 646 Q600 652 620 604 Q650 560 700 548 H900 Q950 560 980 604 Q1000 652 1040 646 Q1010 664 960 664 H640 Q590 664 560 646z" fill="#0D0A08" stroke="#2A1F17" stroke-width="4"/>
    <path d="M690 548 H910 M700 538 Q720 520 742 530 M900 538 Q880 520 858 530" stroke="#0D0A08" stroke-width="12" stroke-linecap="round" fill="none"/>
    <circle cx="800" cy="526" r="12" fill="#0D0A08"/>
    <circle cx="680" cy="684" r="46" fill="url(#lamp)" class="lamp-glow"/>
    <circle cx="920" cy="684" r="46" fill="url(#lamp)" class="lamp-glow" style="animation-delay:.7s"/>
    <ellipse cx="680" cy="684" rx="9" ry="11" fill="#E0553F" stroke="#2A1F17" stroke-width="3"/>
    <ellipse cx="920" cy="684" rx="9" ry="11" fill="#E0553F" stroke="#2A1F17" stroke-width="3"/>
    <rect x="700" y="660" width="200" height="40" fill="#E3A72F" opacity="0.18"/>
  </g>
  <path d="M0 720 H1600 V900 H0z" fill="url(#water)"/>
  <g class="reflect">
    <ellipse cx="1170" cy="790" rx="90" ry="12" fill="#F4F1DC" opacity="0.5"/>
    <ellipse cx="1170" cy="815" rx="60" ry="7" fill="#F4F1DC" opacity="0.35"/>
    <ellipse cx="1170" cy="836" rx="34" ry="5" fill="#F4F1DC" opacity="0.25"/>
  </g>
  <g stroke="#0E1A2C" stroke-width="7" stroke-linecap="round" opacity="0.9">
    ${Array.from({ length: 22 }, (_, k) => {
      const x = 60 + k * 72;
      const y = 760 + (k % 3) * 34;
      return `<path d="M${x} ${y} l-8 -26 M${x} ${y} l2 -30 M${x} ${y} l10 -24"/>`;
    }).join('')}
  </g>
  <path d="M0 720 C300 712 500 726 800 718 C1100 710 1300 726 1600 716" stroke="#3B5A82" stroke-width="4" fill="none" opacity="0.7"/>
  ${groveL}
  ${groveR}
  ${flies}
</svg>`;
}
