import type { User } from "./types";
import { avatarPlaceholder } from "@/lib/placeholder";

const avatar = (seed: string) => avatarPlaceholder(seed);

export const users: User[] = [
  {
    id: "u-001",
    name: "ラーメン太郎",
    handle: "@ramen_taro",
    avatar: avatar("ramen_taro"),
    bio: "週5でラーメンを食べる人間。煮干し系と中華そばが特に好き。胃の容量が無限であってほしい。",
    visitedCount: 87,
    postCount: 124,
    followerCount: 1284,
    followingCount: 412,
  },
  {
    id: "u-002",
    name: "麺道 千夜",
    handle: "@sengoku_men",
    avatar: avatar("sengoku_men"),
    bio: "麺の硬さに人生を捧げている。家系の九条ねぎ増しが至高。",
    visitedCount: 142,
    postCount: 201,
    followerCount: 3450,
    followingCount: 220,
  },
  {
    id: "u-003",
    name: "出汁 圭",
    handle: "@dashi_kei",
    avatar: avatar("dashi_kei"),
    bio: "スープを最後の一滴まで飲む派。鴨と煮干しに目がない。",
    visitedCount: 65,
    postCount: 78,
    followerCount: 890,
    followingCount: 311,
  },
  {
    id: "u-004",
    name: "海月 さや",
    handle: "@kurage_saya",
    avatar: avatar("kurage_saya"),
    bio: "デザイナー。器とビジュアルから語るラーメンレビュー。",
    visitedCount: 53,
    postCount: 60,
    followerCount: 2210,
    followingCount: 178,
  },
  {
    id: "u-005",
    name: "黄昏 アキラ",
    handle: "@tasogare_akira",
    avatar: avatar("tasogare_akira"),
    bio: "夜のラーメンが世界で一番うまいと思っている。締めの一杯専門。",
    visitedCount: 98,
    postCount: 110,
    followerCount: 1532,
    followingCount: 430,
  },
  {
    id: "u-006",
    name: "月夜 ニコル",
    handle: "@tsukiyo_nicole",
    avatar: avatar("tsukiyo_nicole"),
    bio: "鶏白湯と濃厚豚骨が三度の飯より好き。たまに自作も。",
    visitedCount: 41,
    postCount: 47,
    followerCount: 612,
    followingCount: 280,
  },
];

export const usersById: Record<string, User> = Object.fromEntries(
  users.map((u) => [u.id, u]),
);
