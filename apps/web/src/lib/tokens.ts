/**
 * デザイントークン
 *
 * globals.css の CSS 変数を TS から参照しやすい形でまとめ、
 * かつよく使う Tailwind class の組み合わせを semantic class として
 * export する単一ソース。
 *
 * 詳細なブランド規約は DESIGN.md を参照。
 */

/** CSS 変数のショートカット（必要なら CSS-in-JS / style 属性で使う想定） */
export const colorVar = {
  background: "var(--background)",
  foreground: "var(--foreground)",
  card: "var(--card)",
  cardForeground: "var(--card-foreground)",
  popover: "var(--popover)",
  popoverForeground: "var(--popover-foreground)",
  primary: "var(--primary)",
  primaryForeground: "var(--primary-foreground)",
  secondary: "var(--secondary)",
  secondaryForeground: "var(--secondary-foreground)",
  muted: "var(--muted)",
  mutedForeground: "var(--muted-foreground)",
  accent: "var(--accent)",
  accentForeground: "var(--accent-foreground)",
  destructive: "var(--destructive)",
  destructiveForeground: "var(--destructive-foreground)",
  border: "var(--border)",
  input: "var(--input)",
  ring: "var(--ring)",
  chart1: "var(--chart-1)",
  chart2: "var(--chart-2)",
  chart3: "var(--chart-3)",
  chart4: "var(--chart-4)",
  chart5: "var(--chart-5)",
} as const;

/**
 * Semantic class — 再利用可能な Tailwind class の組み合わせ。
 *
 * Claude Code が新規 UI を書くとき、これを使うことで配色・形状の
 * ばらつきを抑える。直書きの `bg-gray-*` 等への退化を防ぐためのガード。
 *
 * 使用例:
 *   <div className={cn(semanticClass.card, "p-6")}>
 *   <button className={semanticClass.ctaPrimary}>投稿する</button>
 */
export const semanticClass = {
  /** ページ全体の Layout 用ラッパー */
  pageContainer: "mx-auto max-w-7xl px-4 lg:px-8",

  /** カード / パネルの地 */
  card: "rounded-lg border border-border bg-card/40 transition-colors",
  cardHover: "rounded-lg border border-border bg-card/40 transition-colors hover:bg-card",
  cardSolid: "rounded-lg border border-border bg-card",

  /** セクションヘッダー周り */
  sectionTitle: "font-display text-2xl font-bold tracking-tight md:text-3xl",
  sectionSubtitle: "text-sm text-muted-foreground",

  /** 主動 CTA（醤油オレンジ、1 画面 1 つだけ） */
  ctaPrimary:
    "inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 cursor-pointer",

  /** 副 CTA（ghost / outline 寄り） */
  ctaSecondary:
    "inline-flex items-center justify-center gap-1.5 rounded-full border border-border bg-card/80 px-5 py-2.5 text-sm font-semibold text-foreground transition-colors hover:bg-card cursor-pointer",

  /** アイコンボタン（hover で淡くハイライト） */
  iconButton:
    "inline-flex h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground cursor-pointer",

  /** ラベル小文字キャプス（情報補助・カテゴリ） */
  labelCaps:
    "text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground",

  /** プライマリのラベル小文字キャプス（discover、tonight's diary 等） */
  labelCapsPrimary:
    "text-[10px] font-semibold uppercase tracking-[0.18em] text-primary",

  /** 写真の上に文字を読ませるための黒グラデーション */
  imageOverlay: "absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent",

  /** 写真の上のテキスト（白文字、影なし） */
  imageOverlayText: "text-white",

  /** 区切り線 */
  divider: "border-t border-border/60",

  /** タグ・チップ（ジャンル以外の補助タグ） */
  chip: "rounded-full border border-border bg-background/60 px-2.5 py-1 text-xs text-foreground/80",

  /** 入力枠（shadcn Input の上から塗る補助。基本は shadcn を使う） */
  inputFrame:
    "w-full rounded-md border border-border bg-card px-3 py-2 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-primary/30",
} as const;

/**
 * よく使う比率・サイズの定数（Tailwind 直書きで OK だが、
 * 共有しておくと値のブレを抑えられる）
 */
export const layoutToken = {
  containerMaxWidth: "max-w-7xl",
  containerPadding: "px-4 lg:px-8",
  sectionSpacing: "space-y-12 lg:space-y-16",
  gridGap: "gap-4",
} as const;
