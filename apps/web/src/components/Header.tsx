"use client";

import Image from "next/image";
import Link from "next/link";
import { Plus, Search, UtensilsCrossed, Menu } from "lucide-react";
import { useState } from "react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { currentUser } from "@/data/current-user";

const navItems = [
  { label: "ホーム", href: "/" },
  { label: "店舗を探す", href: "/restaurants" },
  { label: "行きたい", href: "/wishlist" },
  { label: "プロフィール", href: "/profile" },
];

export function Header() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 lg:px-8">
        <div className="flex items-center gap-8">
          <Link
            href="/"
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => setOpen(false)}
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <UtensilsCrossed size={16} />
            </span>
            <span className="font-display text-xl font-black tracking-tight">
              Ramen Diary
            </span>
          </Link>

          <nav className="hidden items-center gap-6 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground cursor-pointer"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="検索"
            className="hidden h-9 w-9 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-card hover:text-foreground md:inline-flex cursor-pointer"
          >
            <Search size={16} />
          </button>

          <Link
            href="/posts/new"
            className="hidden items-center gap-1.5 rounded-full bg-primary px-3.5 py-1.5 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90 md:inline-flex cursor-pointer"
          >
            <Plus size={14} />
            投稿
          </Link>

          <Link
            href="/profile"
            className="hidden md:inline-flex cursor-pointer"
            aria-label="プロフィール"
          >
            <Image
              src={currentUser.avatar}
              alt={currentUser.name}
              width={32}
              height={32}
              className="h-8 w-8 rounded-full border border-border"
            />
          </Link>

          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              aria-label="メニューを開く"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-foreground md:hidden cursor-pointer"
            >
              <Menu size={18} />
            </SheetTrigger>
            <SheetContent side="right" className="bg-card">
              <SheetHeader>
                <SheetTitle className="font-display text-xl">
                  Ramen Diary
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 px-4">
                {navItems.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="rounded-md px-3 py-3 text-base font-medium text-foreground/90 hover:bg-muted cursor-pointer"
                  >
                    {item.label}
                  </Link>
                ))}
                <Link
                  href="/posts/new"
                  onClick={() => setOpen(false)}
                  className="mt-4 inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-3.5 py-2.5 text-sm font-semibold text-primary-foreground cursor-pointer"
                >
                  <Plus size={14} />
                  投稿を作成
                </Link>
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
