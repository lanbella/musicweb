import Image from "next/image";
import Link from "next/link";
import type { Album } from "@/data/albums";

type Props = {
  album: Album;
  index: number;
  onEdit?: () => void;
};

export function AlbumCard({ album, index, onEdit }: Props) {
  return (
    <div className="group relative flex flex-col overflow-hidden rounded-2xl border border-groove/80 bg-ink-900/90 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] backdrop-blur-sm transition duration-500 hover:border-wax-dim/50 hover:shadow-[0_28px_80px_-24px_rgba(201,162,39,0.15)]">
      {onEdit ? (
        <button
          type="button"
          onClick={onEdit}
          className="absolute right-2 top-2 z-20 rounded-full border border-groove/90 bg-ink-950/90 px-3 py-1 text-xs text-stone-300 backdrop-blur-sm transition hover:border-wax-dim/50 hover:text-wax"
        >
          编辑
        </button>
      ) : null}
    <Link
      href={`/album/${album.id}`}
      aria-label={`查看《${album.title}》详情`}
      className="flex flex-1 flex-col outline-none ring-wax/40 transition duration-500 focus-visible:ring-2"
    >
    <article className="flex flex-1 flex-col">
      <div
        className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-500 group-hover:opacity-100"
        style={{
          background: `radial-gradient(800px circle at 80% 10%, ${album.accent}18, transparent 45%)`,
        }}
      />

      <div className="relative aspect-square w-full overflow-hidden">
        <Image
          src={album.coverUrl}
          alt={`${album.artist} — ${album.title}`}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-700 group-hover:scale-[1.03]"
          priority={index < 3}
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/40 to-transparent opacity-90"
          aria-hidden
        />
        <div className="absolute bottom-0 left-0 right-0 p-5">
          <p className="font-display text-2xl font-medium tracking-tight text-stone-50 text-balance sm:text-3xl">
            {album.title}
          </p>
          <p className="mt-1 text-sm text-wax-muted">{album.artist}</p>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col gap-4 p-5 pt-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-stone-500">
          <span className="rounded-full border border-groove bg-ink-800/80 px-2.5 py-0.5 text-stone-400">
            {album.year}
          </span>
          <span className="rounded-full border border-groove bg-ink-800/80 px-2.5 py-0.5 text-stone-400">
            {album.genre}
          </span>
          {album.label ? (
            <span className="rounded-full border border-wax/20 bg-wax/5 px-2.5 py-0.5 text-wax-muted">
              {album.label}
            </span>
          ) : null}
        </div>

        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-600">
            最爱一曲
          </p>
          <p className="mt-1 font-medium text-stone-200">{album.favoriteTrack}</p>
        </div>

        <p className="text-sm leading-relaxed text-stone-400">{album.note}</p>

        <div
          className="mt-auto h-px w-full bg-gradient-to-r from-transparent via-groove to-transparent opacity-70"
          aria-hidden
        />
      </div>
    </article>
    </Link>
    </div>
  );
}
