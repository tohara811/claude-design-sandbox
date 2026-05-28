import { cn } from "@/lib/utils";

type Size = "sm" | "md" | "lg";

const sizeClass: Record<Size, string> = {
  sm: "h-7 w-9 text-xs",
  md: "h-9 w-12 text-base",
  lg: "h-12 w-16 text-xl",
};

function bgFromRating(rating: number): string {
  if (rating >= 4.5) return "bg-primary text-primary-foreground";
  if (rating >= 4.0) return "bg-primary/80 text-primary-foreground";
  if (rating >= 3.5) return "bg-accent/80 text-accent-foreground";
  if (rating >= 3.0) return "bg-muted text-muted-foreground";
  return "bg-muted/60 text-muted-foreground";
}

export function RatingBadge({
  rating,
  size = "md",
  className,
}: {
  rating: number;
  size?: Size;
  className?: string;
}) {
  return (
    <span
      aria-label={`評価 ${rating.toFixed(1)}`}
      className={cn(
        "inline-flex items-center justify-center rounded-sm font-bold tracking-tight tabular-nums",
        sizeClass[size],
        bgFromRating(rating),
        className,
      )}
    >
      {rating.toFixed(1)}
    </span>
  );
}
