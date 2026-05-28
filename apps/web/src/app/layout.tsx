export const runtime = "edge";

import type { Metadata } from "next";
import { Playfair_Display, Inter, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PostsProvider } from "@/components/providers/PostsProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-display",
  weight: ["400", "700", "900"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
});

const notoSansJP = Noto_Sans_JP({
  subsets: ["latin"],
  variable: "--font-jp",
  weight: ["400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Ramen Diary — 食べたラーメンの記録帳",
  description:
    "食べたラーメンを記録する、食欲のためのソーシャルダイアリー。Letterboxd × ラーメン日記。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body
        className={`${playfair.variable} ${inter.variable} ${notoSansJP.variable} antialiased flex min-h-screen flex-col bg-background text-foreground`}
      >
        <PostsProvider>
          <Header />
          <div className="flex-1">{children}</div>
          <Footer />
        </PostsProvider>
      </body>
    </html>
  );
}
