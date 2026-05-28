function hashHue(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h << 5) - h + seed.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h) % 360;
}

function svgToDataUri(svg: string): string {
  const trimmed = svg.replace(/\s+/g, " ").trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(trimmed)}`;
}

/** ラーメン丼を真上から見たイラスト風プレースホルダー */
export function ramenPlaceholder(seed: string): string {
  const hue = hashHue(seed);
  const broth = `hsl(${(hue + 25) % 360} 65% 60%)`;
  const brothDark = `hsl(${(hue + 20) % 360} 55% 45%)`;
  const bowl = `hsl(${(hue + 200) % 360} 40% 22%)`;
  const noodle = `hsl(${(hue + 35) % 360} 70% 88%)`;
  const accent = `hsl(${(hue + 145) % 360} 55% 35%)`;
  const cha = `hsl(${(hue + 15) % 360} 45% 30%)`;
  const yolk = `hsl(${(hue + 40) % 360} 80% 65%)`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 800">
    <defs>
      <radialGradient id="g" cx="50%" cy="45%" r="55%">
        <stop offset="0%" stop-color="${broth}" />
        <stop offset="100%" stop-color="${brothDark}" />
      </radialGradient>
    </defs>
    <rect width="800" height="800" fill="${bowl}" />
    <circle cx="400" cy="400" r="340" fill="${bowl}" />
    <circle cx="400" cy="400" r="320" fill="url(#g)" />
    <g stroke="${noodle}" stroke-width="6" fill="none" opacity="0.9">
      <path d="M150 360 Q 300 320 450 380 T 650 360" />
      <path d="M170 410 Q 320 370 470 420 T 660 410" />
      <path d="M180 460 Q 320 420 470 470 T 660 460" />
      <path d="M200 510 Q 340 470 490 520 T 640 510" />
    </g>
    <circle cx="290" cy="290" r="60" fill="${cha}" />
    <circle cx="290" cy="290" r="60" fill="none" stroke="${noodle}" stroke-width="3" opacity="0.4" />
    <circle cx="540" cy="320" r="55" fill="${yolk}" />
    <circle cx="540" cy="320" r="38" fill="${noodle}" opacity="0.85" />
    <rect x="470" y="470" width="120" height="14" rx="4" fill="${accent}" />
    <rect x="470" y="495" width="100" height="10" rx="3" fill="${accent}" opacity="0.7" />
    <circle cx="220" cy="500" r="14" fill="${accent}" />
    <circle cx="260" cy="540" r="10" fill="${accent}" opacity="0.7" />
  </svg>`;

  return svgToDataUri(svg);
}

/** 暖簾と店舗外観風のプレースホルダー */
export function shopPlaceholder(seed: string): string {
  const hue = hashHue(seed);
  const sky = `hsl(${(hue + 200) % 360} 25% 78%)`;
  const eaves = `hsl(${(hue + 25) % 360} 35% 22%)`;
  const wall = `hsl(${(hue + 30) % 360} 25% 65%)`;
  const noren = `hsl(${(hue + 15) % 360} 60% 45%)`;
  const norenLight = `hsl(${(hue + 10) % 360} 50% 80%)`;
  const lantern = `hsl(${(hue + 5) % 360} 75% 60%)`;
  const lanternRing = `hsl(${(hue) % 360} 40% 25%)`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
    <rect width="1600" height="900" fill="${sky}" />
    <rect y="450" width="1600" height="450" fill="${wall}" />
    <rect y="300" width="1600" height="160" fill="${eaves}" />
    <polygon points="0,300 1600,300 1600,250 800,180 0,250" fill="${eaves}" />
    <g>
      ${Array.from({ length: 7 }, (_, i) => {
        const x = 200 + i * 180;
        return `<rect x="${x}" y="460" width="120" height="220" fill="${noren}" />
                <rect x="${x}" y="460" width="120" height="20" fill="${norenLight}" opacity="0.8" />
                <line x1="${x + 60}" y1="480" x2="${x + 60}" y2="680" stroke="${norenLight}" stroke-width="2" opacity="0.5" />`;
      }).join("")}
    </g>
    <g>
      <circle cx="160" cy="380" r="60" fill="${lantern}" />
      <rect x="100" y="375" width="120" height="10" fill="${lanternRing}" opacity="0.7" />
      <circle cx="1440" cy="380" r="60" fill="${lantern}" />
      <rect x="1380" y="375" width="120" height="10" fill="${lanternRing}" opacity="0.7" />
    </g>
  </svg>`;

  return svgToDataUri(svg);
}

/** ユーザーアバター（人物シルエット）プレースホルダー */
export function avatarPlaceholder(seed: string): string {
  const hue = hashHue(seed);
  const bg = `hsl(${hue} 55% 70%)`;
  const fg = `hsl(${(hue + 30) % 360} 60% 30%)`;

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">
    <rect width="200" height="200" fill="${bg}" />
    <circle cx="100" cy="78" r="34" fill="${fg}" />
    <path d="M40 175 C 40 130 70 110 100 110 C 130 110 160 130 160 175 Z" fill="${fg}" />
  </svg>`;

  return svgToDataUri(svg);
}
