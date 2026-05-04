"use client";

import { useEffect, useState } from "react";
import type { Album } from "@/data/albums";

const empty = (): Omit<Album, "id"> => ({
  title: "",
  artist: "",
  year: new Date().getFullYear(),
  genre: "",
  label: "",
  favoriteTrack: "",
  note: "",
  coverUrl: "",
  accent: "#c9a227",
});

type Props = {
  /** 编辑时传入完整 Album；新建不传或传部分 */
  initial?: Partial<Album> & { id?: string };
  submitLabel: string;
  onSubmit: (album: Album) => void;
  onCancel?: () => void;
  onDelete?: () => void;
  /** 编辑模式且需要显示删除时传入 album.id */
  editingId?: string;
};

export function AlbumForm({
  initial,
  submitLabel,
  onSubmit,
  onCancel,
  onDelete,
  editingId,
}: Props) {
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [genre, setGenre] = useState("");
  const [label, setLabel] = useState("");
  const [favoriteTrack, setFavoriteTrack] = useState("");
  const [note, setNote] = useState("");
  const [coverUrl, setCoverUrl] = useState("");
  const [accent, setAccent] = useState("#c9a227");

  useEffect(() => {
    const base = empty();
    const s = { ...base, ...initial };
    setTitle(s.title);
    setArtist(s.artist);
    setYear(String(s.year));
    setGenre(s.genre);
    setLabel(s.label ?? "");
    setFavoriteTrack(s.favoriteTrack);
    setNote(s.note);
    setCoverUrl(s.coverUrl);
    setAccent(s.accent);
  }, [initial]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const y = Number.parseInt(year, 10);
    const album: Album = {
      id: editingId ?? initial?.id ?? "",
      title: title.trim(),
      artist: artist.trim(),
      year: Number.isFinite(y) ? y : new Date().getFullYear(),
      genre: genre.trim(),
      label: label.trim() || undefined,
      favoriteTrack: favoriteTrack.trim(),
      note: note.trim(),
      coverUrl: coverUrl.trim(),
      accent: accent.trim() || "#c9a227",
    };
    if (!album.title || !album.artist) {
      return;
    }
    if (editingId || initial?.id) {
      album.id = editingId ?? initial!.id!;
    }
    onSubmit(album);
  }

  const field =
    "mt-1.5 w-full rounded-lg border border-groove bg-ink-950/80 px-3 py-2 text-stone-200 placeholder:text-stone-600 outline-none ring-wax/30 focus:border-wax-dim/50 focus:ring-1";

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-stone-500">
          专辑名 <span className="text-red-400">*</span>
          <input
            className={field}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="例如 Blue Train"
            required
          />
        </label>
        <label className="block text-xs text-stone-500">
          艺人 <span className="text-red-400">*</span>
          <input
            className={field}
            value={artist}
            onChange={(e) => setArtist(e.target.value)}
            placeholder="艺人或乐队"
            required
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-xs text-stone-500">
          发行年份
          <input
            type="number"
            className={field}
            value={year}
            onChange={(e) => setYear(e.target.value)}
            min={1900}
            max={2100}
          />
        </label>
        <label className="block text-xs text-stone-500">
          风格
          <input
            className={field}
            value={genre}
            onChange={(e) => setGenre(e.target.value)}
            placeholder="例如 爵士、摇滚"
          />
        </label>
      </div>

      <label className="block text-xs text-stone-500">
        厂牌（可选）
        <input
          className={field}
          value={label}
          onChange={(e) => setLabel(e.target.value)}
        />
      </label>

      <label className="block text-xs text-stone-500">
        最爱一曲
        <input
          className={field}
          value={favoriteTrack}
          onChange={(e) => setFavoriteTrack(e.target.value)}
        />
      </label>

      <label className="block text-xs text-stone-500">
        封面图 URL
        <input
          className={field}
          value={coverUrl}
          onChange={(e) => setCoverUrl(e.target.value)}
          placeholder="https://..."
        />
      </label>

      <div className="grid gap-4 sm:grid-cols-[auto_1fr] sm:items-end">
        <label className="block text-xs text-stone-500">
          主题色（卡片光晕）
          <input
            type="color"
            className="mt-1.5 h-10 w-full max-w-[5rem] cursor-pointer rounded border border-groove bg-ink-950 p-1"
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
          />
        </label>
        <label className="block text-xs text-stone-500 sm:col-span-1">
          色值
          <input
            className={field}
            value={accent}
            onChange={(e) => setAccent(e.target.value)}
            placeholder="#c9a227"
          />
        </label>
      </div>

      <label className="block text-xs text-stone-500">
        随听随记
        <textarea
          className={`${field} min-h-[120px] resize-y`}
          value={note}
          onChange={(e) => setNote(e.target.value)}
          rows={5}
        />
      </label>

      <div className="flex flex-wrap items-center gap-3 pt-2">
        <button
          type="submit"
          className="rounded-full bg-wax px-5 py-2.5 text-sm font-medium text-ink-950 transition hover:bg-wax/90"
        >
          {submitLabel}
        </button>
        {onCancel ? (
          <button
            type="button"
            onClick={onCancel}
            className="rounded-full border border-groove px-5 py-2.5 text-sm text-stone-400 transition hover:border-wax-dim/50 hover:text-stone-200"
          >
            取消
          </button>
        ) : null}
        {onDelete && editingId ? (
          <button
            type="button"
            onClick={onDelete}
            className="ml-auto rounded-full border border-red-900/60 bg-red-950/40 px-4 py-2 text-sm text-red-300 transition hover:bg-red-950/70"
          >
            删除此唱片
          </button>
        ) : null}
      </div>
    </form>
  );
}
