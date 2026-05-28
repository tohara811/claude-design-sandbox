import { ExploreClient } from "@/components/restaurant/ExploreClient";

export const runtime = "edge";

export default function RestaurantsPage() {
  return (
    <main className="mx-auto max-w-7xl space-y-10 px-4 py-10 lg:px-8 lg:py-14">
      <header className="space-y-3">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          discover
        </p>
        <h1 className="font-display text-4xl font-black tracking-tight md:text-6xl">
          店舗を探す
        </h1>
        <p className="max-w-xl text-sm text-muted-foreground md:text-base">
          ジャンル・エリア・タグから次に食べたい一杯を見つける。
        </p>
      </header>

      <ExploreClient />
    </main>
  );
}
