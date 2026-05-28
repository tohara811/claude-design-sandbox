import { cn } from "@/lib/utils";
import type { Post } from "@/data/types";

const WEEKS = 26;
const DAYS = 7;
const TOTAL_CELLS = WEEKS * DAYS;

function levelColor(level: number): string {
  if (level === 0) return "bg-muted/40";
  if (level === 1) return "bg-primary/25";
  if (level === 2) return "bg-primary/50";
  if (level === 3) return "bg-primary/75";
  return "bg-primary";
}

export function MonthlyHeatmap({ posts }: { posts: Post[] }) {
  const today = new Date("2026-05-28");
  const startDate = new Date(today);
  startDate.setDate(today.getDate() - (TOTAL_CELLS - 1));

  const dailyCount = new Map<string, number>();
  for (const p of posts) {
    dailyCount.set(p.visitedAt, (dailyCount.get(p.visitedAt) ?? 0) + 1);
  }

  const cells = Array.from({ length: TOTAL_CELLS }, (_, i) => {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    const iso = d.toISOString().slice(0, 10);
    const count = dailyCount.get(iso) ?? 0;
    return { iso, count };
  });

  // Group into columns of 7 (weeks)
  const weeks: { iso: string; count: number }[][] = [];
  for (let w = 0; w < WEEKS; w++) {
    weeks.push(cells.slice(w * DAYS, w * DAYS + DAYS));
  }

  return (
    <div className="space-y-3">
      <div className="flex gap-[3px]">
        {weeks.map((week, idx) => (
          <div key={idx} className="flex flex-col gap-[3px]">
            {week.map((cell) => {
              const level =
                cell.count === 0
                  ? 0
                  : cell.count === 1
                    ? 2
                    : cell.count >= 3
                      ? 4
                      : 3;
              return (
                <span
                  key={cell.iso}
                  title={`${cell.iso}: ${cell.count} 杯`}
                  className={cn(
                    "h-3 w-3 rounded-[2px]",
                    levelColor(level),
                  )}
                />
              );
            })}
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
        <span>少</span>
        {[0, 1, 2, 3, 4].map((l) => (
          <span key={l} className={cn("h-2.5 w-2.5 rounded-[2px]", levelColor(l))} />
        ))}
        <span>多</span>
      </div>
    </div>
  );
}
