function hashInt(seed: string): number {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h << 5) - h + seed.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
}

function hashHue(seed: string): number {
  return hashInt(seed) % 360;
}

function svgToDataUri(svg: string): string {
  const trimmed = svg.replace(/\s+/g, " ").trim();
  return `data:image/svg+xml;utf8,${encodeURIComponent(trimmed)}`;
}

const RAMEN_IMAGE_COUNT = 5;
const SHOP_IMAGE_COUNT = 5;

function pickFromPool(seed: string, basePath: string, count: number): string {
  const index = (hashInt(seed) % count) + 1;
  return `${basePath}-${index}.webp`;
}

/**
 * ラーメン写真プレースホルダー。
 * apps/web/public/images/ramen/ramen-{1..5}.webp から 1 枚を選ぶ。
 *
 * - `genre` 指定あり: 同じジャンルなら常に同じ画像（一覧で世界観が揃う）
 * - `genre` 指定なし: seed ベースのランダム選択（個別性が出る）
 *
 * 同じ入力なら常に同じ画像が返るので SSR と Client で一貫する。
 */
export function ramenPlaceholder(seed: string, genre?: string): string {
  const key = genre ?? seed;
  return pickFromPool(key, "/images/ramen/ramen", RAMEN_IMAGE_COUNT);
}

/**
 * 店舗ヒーロー画像プレースホルダー。
 * apps/web/public/images/shops/shop-{1..5}.webp から seed ベースで 1 枚を選ぶ。
 */
export function shopPlaceholder(seed: string): string {
  return pickFromPool(seed, "/images/shops/shop", SHOP_IMAGE_COUNT);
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
