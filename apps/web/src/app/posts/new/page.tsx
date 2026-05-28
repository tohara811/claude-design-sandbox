export const runtime = "edge";

export default function NewPostPage() {
  return (
    <main className="mx-auto flex min-h-[60vh] max-w-3xl items-center justify-center px-4 py-16 lg:px-8">
      <div className="space-y-4 text-center">
        <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          live demo
        </p>
        <h1 className="font-display text-4xl font-black tracking-tight md:text-5xl">
          投稿作成ページ
        </h1>
        <p className="mx-auto max-w-md text-sm text-muted-foreground md:text-base">
          この画面は勉強会のライブデモで実装します。
        </p>
      </div>
    </main>
  );
}
