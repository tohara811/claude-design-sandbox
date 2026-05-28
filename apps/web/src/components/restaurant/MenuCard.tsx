import Image from "next/image";
import { Sparkles } from "lucide-react";
import type { MenuItem } from "@/data/types";

export function MenuCard({ menu }: { menu: MenuItem }) {
  return (
    <div className="group overflow-hidden rounded-lg border border-border bg-card/40 transition-colors hover:bg-card">
      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={menu.image}
          alt={menu.name}
          fill
          sizes="(max-width: 768px) 50vw, 25vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {menu.isSignature && (
          <div className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-full bg-primary px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-primary-foreground">
            <Sparkles size={10} />
            看板
          </div>
        )}
      </div>
      <div className="space-y-1 p-3">
        <h4 className="font-semibold leading-tight">{menu.name}</h4>
        {menu.description && (
          <p className="line-clamp-2 text-xs text-muted-foreground">
            {menu.description}
          </p>
        )}
        <p className="pt-1 font-display text-lg font-bold text-primary">
          {menu.price === 0 ? "無料" : `¥${menu.price.toLocaleString()}`}
        </p>
      </div>
    </div>
  );
}
