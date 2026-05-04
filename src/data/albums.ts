export type Album = {
  id: string;
  title: string;
  artist: string;
  year: number;
  genre: string;
  label?: string;
  favoriteTrack: string;
  /** 简短个人随笔，可换行 */
  note: string;
  coverUrl: string;
  /** 用于卡片边沿微光，tailwind 颜色名或任意 CSS color */
  accent: string;
};

/**
 * 首次访问站点时的默认唱片列表；在页面里修改后的数据会保存在浏览器本地。
 * 封面建议使用正方形图（Unsplash 等外链需在 next.config 里加入域名）。
 */
export const defaultAlbums: Album[] = [
  {
    id: "1",
    title: "Blue Train",
    artist: "John Coltrane",
    year: 1957,
    genre: "硬波普 · 爵士",
    label: "Blue Note",
    favoriteTrack: "Moment's Notice",
    note: "铜管像在夜色里开了一条隧道，适合深夜独处时从头放到尾。",
    coverUrl:
      "https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=800&q=80",
    accent: "#c9a227",
  },
  {
    id: "2",
    title: "Selected Ambient Works 85–92",
    artist: "Aphex Twin",
    year: 1992,
    genre: "氛围电子",
    label: "Apollo",
    favoriteTrack: "Xtal",
    note: "像透过磨砂玻璃看记忆，每一轨都像单独的房间。",
    coverUrl:
      "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?w=800&q=80",
    accent: "#7c9cbf",
  },
  {
    id: "3",
    title: "Hounds of Love",
    artist: "Kate Bush",
    year: 1985,
    genre: "艺术流行",
    label: "EMI",
    favoriteTrack: "Running Up That Hill",
    note: "戏剧张力与私密耳语并存，雨夜公路片的配乐。",
    coverUrl:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=800&q=80",
    accent: "#c45c6a",
  },
  {
    id: "4",
    title: "Remain in Light",
    artist: "Talking Heads",
    year: 1980,
    genre: "新浪潮 · 世界音乐",
    label: "Sire",
    favoriteTrack: "Once in a Lifetime",
    note: "多层节奏叠上去却不乱，像都市脉搏被具象成声音。",
    coverUrl:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800&q=80",
    accent: "#e8b84a",
  },
  {
    id: "5",
    title: "In Rainbows",
    artist: "Radiohead",
    year: 2007,
    genre: "另类摇滚",
    label: "XL",
    favoriteTrack: "Weird Fishes / Arpeggi",
    note: "电子与有机音色拧在一起，像潮湿森林里漏电的音箱。",
    coverUrl:
      "https://images.unsplash.com/photo-1514320291840-2e0a9bf2a9ae?w=800&q=80",
    accent: "#6b8f71",
  },
  {
    id: "6",
    title: "Madvillainy",
    artist: "Madvillain",
    year: 2004,
    genre: "地下嘻哈",
    label: "Stones Throw",
    favoriteTrack: "Accordion",
    note: "碎片采样拼出的连环画，越听越像在读一本地下漫画。",
    coverUrl:
      "https://images.unsplash.com/photo-1571330735066-03aaa9429d89?w=800&q=80",
    accent: "#9d8b6f",
  },
];

/** @deprecated 使用 useAlbums().albums */
export const albums = defaultAlbums;
