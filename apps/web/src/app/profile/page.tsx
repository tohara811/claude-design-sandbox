import Image from "next/image";
import { ProfileActivityClient } from "@/components/profile/ProfileActivityClient";
import { currentUser } from "@/data/current-user";

export const runtime = "edge";

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-7xl space-y-12 px-4 py-10 lg:px-8 lg:py-14">
      {/* Profile header (Server-only: 投稿に依存しない) */}
      <section className="flex flex-col gap-6 md:flex-row md:items-end">
        <Image
          src={currentUser.avatar}
          alt={currentUser.name}
          width={128}
          height={128}
          className="h-28 w-28 rounded-full border-4 border-background ring-2 ring-border md:h-32 md:w-32"
        />
        <div className="flex-1 space-y-3">
          <div>
            <h1 className="font-display text-4xl font-black tracking-tight md:text-5xl">
              {currentUser.name}
            </h1>
            <p className="text-sm text-muted-foreground">{currentUser.handle}</p>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-foreground/85">
            {currentUser.bio}
          </p>
          <div className="flex items-center gap-5 text-sm">
            <div>
              <span className="font-semibold">
                {currentUser.followerCount.toLocaleString()}
              </span>
              <span className="ml-1 text-muted-foreground">フォロワー</span>
            </div>
            <div>
              <span className="font-semibold">
                {currentUser.followingCount.toLocaleString()}
              </span>
              <span className="ml-1 text-muted-foreground">フォロー中</span>
            </div>
          </div>
        </div>
      </section>

      {/* 投稿依存部分（Context 連動） */}
      <ProfileActivityClient />
    </main>
  );
}
