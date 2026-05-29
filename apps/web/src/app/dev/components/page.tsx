import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { RatingBadge } from "@/components/shared/RatingBadge";
import { GenreTag } from "@/components/shared/GenreTag";
import { StatBlock } from "@/components/shared/StatBlock";
import { SectionHeader } from "@/components/shared/SectionHeader";
import { PostCard } from "@/components/post/PostCard";
import { PostGrid } from "@/components/post/PostGrid";
import { RestaurantCard } from "@/components/restaurant/RestaurantCard";
import { MenuCard } from "@/components/restaurant/MenuCard";
import { ReviewItem } from "@/components/restaurant/ReviewItem";
import { Flame, UtensilsCrossed } from "lucide-react";
import { ALL_GENRES } from "@/data/types";
import { restaurants } from "@/data/restaurants";
import { posts } from "@/data/posts";

export default function ComponentsGalleryPage() {
  if (process.env.NODE_ENV === "production") notFound();

  const samplePost = posts[0];
  const sampleRestaurant = restaurants[0];

  return (
    <main className="mx-auto max-w-7xl space-y-16 px-4 py-10 lg:px-8 lg:py-14">
      <header className="space-y-2">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          dev only · hidden in production
        </p>
        <h1 className="font-display text-4xl font-black tracking-tight md:text-5xl">
          コンポーネントギャラリー
        </h1>
        <p className="max-w-2xl text-sm text-muted-foreground">
          このページは Claude Design / Claude Code への参照用です。各コンポーネントの見た目と props 例を確認できます。本番ビルドでは 404 になります。
        </p>
      </header>

      {/* 1. RatingBadge */}
      <Section title="RatingBadge" path="components/shared/RatingBadge.tsx">
        <div className="flex flex-wrap items-end gap-4">
          <Stack label="sm">
            <RatingBadge rating={3.2} size="sm" />
            <RatingBadge rating={4.0} size="sm" />
            <RatingBadge rating={4.6} size="sm" />
          </Stack>
          <Stack label="md (default)">
            <RatingBadge rating={3.2} />
            <RatingBadge rating={4.0} />
            <RatingBadge rating={4.6} />
          </Stack>
          <Stack label="lg">
            <RatingBadge rating={3.2} size="lg" />
            <RatingBadge rating={4.0} size="lg" />
            <RatingBadge rating={4.6} size="lg" />
          </Stack>
        </div>
      </Section>

      {/* 2. GenreTag */}
      <Section title="GenreTag" path="components/shared/GenreTag.tsx">
        <Stack label="default">
          <div className="flex flex-wrap gap-2">
            {ALL_GENRES.map((g) => (
              <GenreTag key={g} genre={g} />
            ))}
          </div>
        </Stack>
        <Stack label="on-image（写真の上に乗せる）">
          <div className="relative inline-flex flex-wrap gap-2 rounded-lg bg-foreground/70 p-3">
            {ALL_GENRES.map((g) => (
              <GenreTag key={g} genre={g} variant="on-image" />
            ))}
          </div>
        </Stack>
      </Section>

      {/* 3. StatBlock */}
      <Section title="StatBlock" path="components/shared/StatBlock.tsx">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <StatBlock
            label="訪問店舗"
            value={87}
            unit="軒"
            icon={<UtensilsCrossed size={12} />}
          />
          <StatBlock label="食べた杯数" value={124} unit="杯" icon={<Flame size={12} />} />
          <StatBlock label="制覇ジャンル" value={5} unit="/ 7" />
          <StatBlock label="今月" value={8} unit="杯" />
        </div>
      </Section>

      {/* 4. SectionHeader */}
      <Section title="SectionHeader" path="components/shared/SectionHeader.tsx">
        <SectionHeader title="最近の投稿" subtitle="フォロー中のユーザーが今日食べた一杯" href="/restaurants" linkLabel="もっと見る" />
        <SectionHeader title="今週の人気店" />
      </Section>

      {/* 5. PostCard */}
      <Section title="PostCard" path="components/post/PostCard.tsx">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <PostCard post={samplePost} />
          <PostCard post={posts[1]} />
        </div>
      </Section>

      {/* 6. PostGrid */}
      <Section title="PostGrid" path="components/post/PostGrid.tsx">
        <PostGrid posts={posts.slice(0, 12)} />
      </Section>

      {/* 7. RestaurantCard */}
      <Section title="RestaurantCard" path="components/restaurant/RestaurantCard.tsx">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {restaurants.slice(0, 4).map((r) => (
            <RestaurantCard key={r.id} restaurant={r} />
          ))}
        </div>
      </Section>

      {/* 8. MenuCard */}
      <Section title="MenuCard" path="components/restaurant/MenuCard.tsx">
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
          {sampleRestaurant.menuItems.slice(0, 3).map((m) => (
            <MenuCard key={m.id} menu={m} />
          ))}
        </div>
      </Section>

      {/* 9. ReviewItem */}
      <Section title="ReviewItem" path="components/restaurant/ReviewItem.tsx">
        <div className="space-y-5 rounded-lg border border-border bg-card/40 p-5">
          {posts.slice(0, 3).map((p) => (
            <ReviewItem key={p.id} post={p} />
          ))}
        </div>
      </Section>

      {/* 10. shadcn/ui Button */}
      <Section title="shadcn Button" path="components/ui/button.tsx">
        <Stack label="variants">
          <div className="flex flex-wrap items-center gap-3">
            <Button>default</Button>
            <Button variant="outline">outline</Button>
            <Button variant="secondary">secondary</Button>
            <Button variant="ghost">ghost</Button>
            <Button variant="destructive">destructive</Button>
            <Button variant="link">link</Button>
          </div>
        </Stack>
        <Stack label="sizes">
          <div className="flex flex-wrap items-center gap-3">
            <Button size="xs">xs</Button>
            <Button size="sm">sm</Button>
            <Button>default</Button>
            <Button size="lg">lg</Button>
          </div>
        </Stack>
      </Section>

      {/* 11. shadcn/ui Badge */}
      <Section title="shadcn Badge" path="components/ui/badge.tsx">
        <div className="flex flex-wrap gap-2">
          <Badge>default</Badge>
          <Badge variant="secondary">secondary</Badge>
          <Badge variant="outline">outline</Badge>
          <Badge variant="destructive">destructive</Badge>
        </div>
      </Section>

      {/* 12. shadcn/ui Avatar */}
      <Section title="shadcn Avatar" path="components/ui/avatar.tsx">
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src="https://i.pravatar.cc/80" alt="user" />
            <AvatarFallback>RT</AvatarFallback>
          </Avatar>
          <Avatar>
            <AvatarFallback>JD</AvatarFallback>
          </Avatar>
        </div>
      </Section>

      {/* 13. shadcn/ui Card */}
      <Section title="shadcn Card" path="components/ui/card.tsx">
        <Card className="max-w-md p-6">
          <h3 className="font-display text-lg font-bold">カード見出し</h3>
          <p className="mt-2 text-sm text-muted-foreground">
            shadcn の Card コンポーネント。基本は padding なしで、内部で必要な余白を当てる。
          </p>
        </Card>
      </Section>

      {/* 14. shadcn/ui Input */}
      <Section title="shadcn Input" path="components/ui/input.tsx">
        <div className="max-w-sm space-y-3">
          <Input placeholder="店名を入力..." />
          <Input type="email" placeholder="email@example.com" />
          <Input disabled placeholder="disabled" />
        </div>
      </Section>

      {/* 15. Separator */}
      <Section title="Separator" path="components/ui/separator.tsx">
        <div className="max-w-md">
          <p>上のテキスト</p>
          <Separator className="my-3" />
          <p>下のテキスト</p>
        </div>
      </Section>

      {/* 16. Color tokens */}
      <Section title="カラートークン" path="DESIGN.md §2 / globals.css :root">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Swatch name="background" className="bg-background border border-border" />
          <Swatch name="foreground" className="bg-foreground" inverted />
          <Swatch name="card" className="bg-card border border-border" />
          <Swatch name="primary" className="bg-primary" inverted />
          <Swatch name="secondary" className="bg-secondary" inverted />
          <Swatch name="muted" className="bg-muted" />
          <Swatch name="accent" className="bg-accent" />
          <Swatch name="destructive" className="bg-destructive" inverted />
          <Swatch name="border" className="bg-border" />
        </div>
      </Section>
    </main>
  );
}

function Section({
  title,
  path,
  children,
}: {
  title: string;
  path: string;
  children: React.ReactNode;
}) {
  return (
    <section className="space-y-4">
      <div className="flex items-baseline justify-between border-b border-border/60 pb-2">
        <h2 className="font-display text-2xl font-bold">{title}</h2>
        <code className="text-xs text-muted-foreground">{path}</code>
      </div>
      <div className="space-y-4">{children}</div>
    </section>
  );
}

function Stack({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
        {label}
      </p>
      <div className="space-y-2">{children}</div>
    </div>
  );
}

function Swatch({
  name,
  className,
  inverted,
}: {
  name: string;
  className: string;
  inverted?: boolean;
}) {
  return (
    <div className="overflow-hidden rounded-lg border border-border">
      <div className={`flex h-20 items-end p-3 ${className}`}>
        <span
          className={`text-xs font-semibold ${inverted ? "text-white" : "text-foreground"}`}
        >
          {name}
        </span>
      </div>
      <div className="bg-card p-2 text-[10px] text-muted-foreground">
        var(--{name})
      </div>
    </div>
  );
}
