"use client";

import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Camera,
  Check,
  Heart,
  Info,
  MapPin,
  Star,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PostCard } from "@/components/post/PostCard";
import { NoodleIcon, NOODLE_THICKNESS } from "@/components/shared/NoodleIcon";
import { usePosts } from "@/components/providers/PostsProvider";
import { restaurants, restaurantsById } from "@/data/restaurants";
import { currentUser } from "@/data/current-user";
import type { Post, Restaurant } from "@/data/types";
import { cn } from "@/lib/utils";

const RATING_WORDS: Record<number, string> = {
  0: "タップで評価",
  1: "もう一歩",
  2: "まあまあ",
  3: "うまい",
  4: "かなり好き",
  5: "殿堂入り",
};

const restaurantItems = restaurants.map((r) => ({
  value: r.id,
  label: `${r.name}（${r.area}）`,
}));

function signatureMenu(restaurant: Restaurant): string {
  const signature = restaurant.menuItems.find((m) => m.isSignature);
  return signature?.name ?? restaurant.menuItems[0]?.name ?? "ラーメン";
}

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

export function NewPostClient() {
  const router = useRouter();
  const { addPost } = usePosts();
  const fileRef = useRef<HTMLInputElement>(null);

  const [photo, setPhoto] = useState<string | null>(null);
  const [restaurantId, setRestaurantId] = useState<string | null>(null);
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [thickness, setThickness] = useState(0);
  const [comment, setComment] = useState("");
  const [dragging, setDragging] = useState(false);
  const [showError, setShowError] = useState(false);
  const [submitted, setSubmitted] = useState<Post | null>(null);

  const restaurant = restaurantId ? restaurantsById[restaurantId] : undefined;
  const shownRating = hover || rating;
  const valid = useMemo(
    () => Boolean(photo && restaurantId && rating > 0),
    [photo, restaurantId, rating],
  );

  function readFile(file?: File) {
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = (e) => setPhoto(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  function openPicker() {
    fileRef.current?.click();
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    readFile(e.dataTransfer.files[0]);
  }

  function submit() {
    if (!valid || !restaurant) {
      setShowError(true);
      return;
    }
    const newPost: Post = {
      id: crypto.randomUUID(),
      userId: currentUser.id,
      restaurantId: restaurant.id,
      menuName: signatureMenu(restaurant),
      rating,
      comment: comment.trim(),
      image: photo as string,
      visitedAt: today(),
      createdAt: new Date().toISOString(),
      likeCount: 0,
      noodleThickness: thickness || undefined,
    };
    addPost(newPost);
    setSubmitted(newPost);
  }

  function resetForm() {
    setPhoto(null);
    setRestaurantId(null);
    setRating(0);
    setHover(0);
    setThickness(0);
    setComment("");
    setShowError(false);
    setSubmitted(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 lg:px-8 lg:py-14">
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => readFile(e.target.files?.[0])}
      />

      {/* 見出し */}
      <header className="space-y-2.5">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          new entry
        </p>
        <h1 className="font-display text-4xl font-black tracking-tight md:text-5xl">
          一杯を記録する
        </h1>
        <p className="max-w-md text-sm text-muted-foreground md:text-base">
          食べたラーメンを書き残す。投稿するとホームのフィードに表示されます。
        </p>
      </header>

      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-10">
        {/* 写真（メイン要素） */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 text-xs font-semibold">
            丼の写真 <span className="text-primary">*</span>
            <span className="ml-auto font-medium text-muted-foreground">
              メインの一枚を
            </span>
          </div>

          <div
            role="button"
            tabIndex={0}
            onClick={photo ? undefined : openPicker}
            onKeyDown={(e) => {
              if (!photo && (e.key === "Enter" || e.key === " ")) openPicker();
            }}
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={cn(
              "relative aspect-[4/5] w-full overflow-hidden rounded-xl border bg-card transition-colors",
              photo
                ? "border-border"
                : "cursor-pointer border-2 border-dashed border-primary/35 bg-accent/35 hover:border-primary/60",
              dragging && "border-primary bg-primary/10",
            )}
          >
            {photo ? (
              <>
                {/* data URL のため next/image ではなく img を使用（unoptimized 構成） */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={photo}
                  alt="投稿する丼の写真"
                  className="h-full w-full object-cover"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 to-transparent to-[42%]" />
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    openPicker();
                  }}
                  className="absolute right-3 top-3 rounded-full bg-card/85 backdrop-blur-sm"
                >
                  <Upload />
                  変更
                </Button>
                <p className="absolute bottom-3.5 left-3.5 right-3.5 truncate font-display text-xl font-bold text-white drop-shadow-md">
                  {restaurant?.name ?? "店名を選択"}
                </p>
              </>
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3.5 px-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/15 text-primary">
                  <Camera size={26} />
                </span>
                <span className="font-display text-lg font-bold text-foreground">
                  写真をドラッグ＆ドロップ
                </span>
                <span className="max-w-60 text-sm leading-relaxed text-muted-foreground">
                  湯気・スープの照り・トッピングが伝わる一枚を。クリックで選択もできます。
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1.5 text-xs font-semibold">
                  <Upload size={14} />
                  ファイルを選ぶ
                </span>
              </div>
            )}
          </div>
        </div>

        {/* フォーム */}
        <div className="flex flex-col gap-7">
          {/* 店名 */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-1.5 text-xs font-semibold">
              <MapPin size={14} className="text-muted-foreground" />
              店名 <span className="text-primary">*</span>
            </label>
            <Select
              items={restaurantItems}
              value={restaurantId}
              onValueChange={(value) => setRestaurantId(value as string)}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="店名・エリアで検索" />
              </SelectTrigger>
              <SelectContent>
                {restaurants.map((r) => (
                  <SelectItem key={r.id} value={r.id}>
                    {r.name}（{r.area}）
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 評価 */}
          <div className="space-y-2.5">
            <div className="text-xs font-semibold">
              評価 <span className="text-primary">*</span>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex gap-1" onMouseLeave={() => setHover(0)}>
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    aria-label={`${n}つ星`}
                    onMouseEnter={() => setHover(n)}
                    onClick={() => setRating(n)}
                    className={cn(
                      "cursor-pointer p-0.5 transition-transform hover:scale-110",
                      shownRating >= n ? "text-primary" : "text-muted-foreground/40",
                    )}
                  >
                    <Star
                      size={32}
                      className={shownRating >= n ? "fill-current" : ""}
                    />
                  </button>
                ))}
              </div>
              <span
                className={cn(
                  "min-w-[52px] font-display text-2xl font-black tabular-nums",
                  shownRating ? "text-primary" : "text-muted-foreground",
                )}
              >
                {shownRating ? shownRating.toFixed(1) : "–"}
              </span>
              <span className="text-xs font-semibold text-muted-foreground">
                {RATING_WORDS[shownRating]}
              </span>
            </div>
          </div>

          {/* 麺の太さ */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold">
              麺の太さ
              <span className="font-medium text-muted-foreground">任意</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              {NOODLE_THICKNESS.map((t) => (
                <button
                  key={t.level}
                  type="button"
                  aria-pressed={thickness === t.level}
                  onClick={() =>
                    setThickness(thickness === t.level ? 0 : t.level)
                  }
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-2 rounded-lg border px-1 pb-2.5 pt-3 transition-colors",
                    thickness === t.level
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground",
                  )}
                >
                  <NoodleIcon weight={t.weight} />
                  <span className="text-[11px] font-semibold tracking-wide">
                    {t.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* 感想 */}
          <div className="space-y-2.5">
            <label className="flex items-center gap-2 text-xs font-semibold">
              感想
              <span className="ml-auto font-medium text-muted-foreground">
                任意 · 50〜150字目安
              </span>
            </label>
            <Textarea
              value={comment}
              maxLength={300}
              onChange={(e) => setComment(e.target.value)}
              placeholder="麺・スープ・トッピング、食べた順番や卓上の味変まで。記憶に残る一杯を言葉に。"
              className="min-h-28"
            />
            <p className="text-right font-mono text-[11px] text-muted-foreground">
              {comment.length} / 300
            </p>
          </div>

          {/* 送信 */}
          <div className="flex flex-col gap-3 border-t border-border/60 pt-5">
            {showError && !valid && (
              <p className="flex items-center gap-1.5 text-xs text-destructive">
                <AlertCircle size={13} />
                写真・店名・評価は必須です。
              </p>
            )}
            <Button
              type="button"
              size="lg"
              onClick={submit}
              className="w-full rounded-full py-3.5 text-[15px] font-bold"
            >
              <Heart />
              この一杯を記録する
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
              <Info size={14} />
              投稿するとホームのフィードに反映されます
            </p>
          </div>
        </div>
      </div>

      {/* 完了オーバーレイ */}
      {submitted && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center bg-foreground/45 p-6 backdrop-blur-sm"
          onClick={resetForm}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-xl border border-border bg-card shadow-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 pb-3.5 pt-6 text-center">
              <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-secondary/15 text-secondary">
                <Check size={24} />
              </span>
              <h2 className="font-display text-xl font-bold">
                ホームに反映しました
              </h2>
              <p className="mt-1.5 text-xs text-muted-foreground">
                あなたのフィードに新しい一杯が追加されました。
              </p>
            </div>
            <div className="px-5">
              <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.15em] text-muted-foreground">
                ホームでの表示
              </p>
              <PostCard post={submitted} />
            </div>
            <div className="flex gap-2.5 p-5">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                className="flex-1 rounded-full"
              >
                続けて記録
              </Button>
              <Button
                type="button"
                onClick={() => router.push("/")}
                className="flex-1 rounded-full"
              >
                ホームで見る
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
