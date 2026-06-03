export type Genre =
  | "家系"
  | "二郎系"
  | "煮干し系"
  | "中華そば"
  | "濃厚豚骨"
  | "つけ麺"
  | "汁なし";

export const ALL_GENRES: Genre[] = [
  "中華そば",
  "煮干し系",
  "家系",
  "二郎系",
  "濃厚豚骨",
  "つけ麺",
  "汁なし",
];

export type MenuItem = {
  id: string;
  name: string;
  price: number;
  image: string;
  description?: string;
  isSignature: boolean;
};

export type Restaurant = {
  id: string;
  name: string;
  nameKana: string;
  genre: Genre;
  area: string;
  station: string;
  address: string;
  hours: string;
  closedOn: string;
  heroImage: string;
  description: string;
  averageRating: number;
  visitCount: number;
  wantToVisitCount: number;
  menuItems: MenuItem[];
  tags: string[];
};

export type User = {
  id: string;
  name: string;
  handle: string;
  avatar: string;
  bio: string;
  visitedCount: number;
  postCount: number;
  followerCount: number;
  followingCount: number;
};

export type Post = {
  id: string;
  userId: string;
  restaurantId: string;
  menuName: string;
  rating: number;
  comment: string;
  image: string;
  visitedAt: string;
  createdAt: string;
  likeCount: number;
  /** 麺の太さ 1〜5（極細〜極太）。任意項目のため未指定の投稿もある。 */
  noodleThickness?: number;
};
