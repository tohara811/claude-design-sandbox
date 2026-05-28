import { cn } from "@/lib/utils";
import type { Genre } from "@/data/types";

const palette: Record<Genre, string> = {
  家系: "bg-rose-100 text-rose-800 border-rose-200",
  二郎系: "bg-amber-100 text-amber-900 border-amber-200",
  煮干し系: "bg-sky-100 text-sky-800 border-sky-200",
  中華そば: "bg-emerald-100 text-emerald-800 border-emerald-200",
  濃厚豚骨: "bg-orange-100 text-orange-800 border-orange-200",
  つけ麺: "bg-violet-100 text-violet-800 border-violet-200",
  汁なし: "bg-yellow-100 text-yellow-900 border-yellow-200",
};

const onImagePalette: Record<Genre, string> = {
  家系: "bg-rose-500/90 text-white border-transparent",
  二郎系: "bg-amber-500/90 text-white border-transparent",
  煮干し系: "bg-sky-500/90 text-white border-transparent",
  中華そば: "bg-emerald-600/90 text-white border-transparent",
  濃厚豚骨: "bg-orange-500/90 text-white border-transparent",
  つけ麺: "bg-violet-500/90 text-white border-transparent",
  汁なし: "bg-yellow-500/90 text-white border-transparent",
};

export function GenreTag({
  genre,
  variant = "default",
  className,
}: {
  genre: Genre;
  variant?: "default" | "outline" | "on-image";
  className?: string;
}) {
  const palette_ =
    variant === "default"
      ? palette[genre]
      : variant === "on-image"
        ? onImagePalette[genre]
        : "border-border bg-transparent text-foreground/80";

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em]",
        palette_,
        className,
      )}
    >
      {genre}
    </span>
  );
}
