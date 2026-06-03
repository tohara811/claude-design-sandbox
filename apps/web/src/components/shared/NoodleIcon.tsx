/**
 * 麺の太さを表す自作アイコン。lucide に該当アイコンが無いため、
 * ブランドアイコン同様に inline SVG コンポーネントで実装する（Footer.tsx と同方針）。
 * `weight` で麺線の太さを変え、極細〜極太を視覚的に表現する。
 */
export function NoodleIcon({
  weight = 2.6,
  size = 26,
  className,
}: {
  weight?: number;
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
      stroke="currentColor"
      strokeWidth={weight}
      strokeLinecap="round"
      aria-hidden="true"
      className={className}
    >
      <path d="M3 9 C 7 4.5, 11 13.5, 15 9 S 23 4.5, 25 9" />
      <path d="M3 19 C 7 14.5, 11 23.5, 15 19 S 23 14.5, 25 19" />
    </svg>
  );
}

/** 麺の太さ 5 段階の定義（極細 → 極太）。投稿フォームとカード表示で共有する。 */
export const NOODLE_THICKNESS = [
  { level: 1, label: "極細", weight: 1.1 },
  { level: 2, label: "細麺", weight: 1.8 },
  { level: 3, label: "中太", weight: 2.8 },
  { level: 4, label: "太麺", weight: 4.0 },
  { level: 5, label: "極太", weight: 5.4 },
] as const;

export function thicknessByLevel(level: number) {
  return NOODLE_THICKNESS.find((t) => t.level === level);
}
