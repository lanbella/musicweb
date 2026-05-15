"use client";

import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AlbumForm } from "@/components/AlbumForm";
import { SiteFooter } from "@/components/SiteFooter";
import { useAlbums } from "@/lib/albums-context";

export function AlbumDetailClient() {
  const params = useParams();
  const raw = params.id;
  const id = typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : "";
  const router = useRouter();
  const { getById, hydrated, updateAlbum, deleteAlbum, cloudEnabled, canEdit } = useAlbums();
  const album = id ? getById(id) : undefined;
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    if (!hydrated || !album) return;
    document.title = `${album.title} · ${album.artist}`;
    return () => {
      document.title = "唱片柜 · Record Shelf";
    };
  }, [hydrated, album]);

  if (!hydrated) {
    return (
      <div className="relative min-h-screen px-5 py-24 text-center text-stone-500">
        加载中…
      </div>
    );
  }

  if (!album) {
    return (
      <div className="relative flex min-h-screen flex-col items-center justify-center px-5">
        <div
          className="pointer-events-none fixed inset-0 bg-noise opacity-[0.07] mix-blend-overlay"
          aria-hidden
        />
        <p className="relative font-display text-2xl text-stone-200">未找到这张唱片</p>
        <Link
          href="/"
          className="relative mt-8 rounded-full border border-groove px-5 py-2.5 text-sm text-wax-muted transition hover:border-wax-dim/50 hover:text-wax"
        >
          ← 返回唱片柜
        </Link>
      </div>
    );
  }

  if (editing && canEdit) {
    return (
      <div className="relative min-h-screen overflow-hidden">
        <div
          className="pointer-events-none fixed inset-0 bg-noise opacity-[0.07] mix-blend-overlay"
          aria-hidden
        />
        <div
          className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(201,162,39,0.12),transparent)]"
          aria-hidden
        />

        <main className="relative mx-auto max-w-2xl px-5 pb-24 pt-12 sm:pt-16">
          <nav className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-sm text-stone-500 transition hover:text-wax"
            >
              ← 返回浏览
            </button>
            <Link href="/" className="text-sm text-stone-600 transition hover:text-stone-400">
              回首页
            </Link>
          </nav>

          <h1 className="mt-10 font-display text-2xl text-stone-100">编辑唱片</h1>
          <p className="mt-1 text-xs text-stone-500">
            {cloudEnabled
              ? "保存后会同步到云端。删除后将返回首页。"
              : "保存后写入本机浏览器。删除后将返回首页。"}
          </p>

          <div className="mt-8 rounded-2xl border border-groove bg-ink-900/90 p-6">
            <AlbumForm
              initial={album}
              editingId={album.id}
              submitLabel="保存修改"
              onSubmit={(next) => {
                updateAlbum(next);
                setEditing(false);
              }}
              onCancel={() => setEditing(false)}
              onDelete={() => {
                if (
                  typeof window !== "undefined" &&
                  !window.confirm("确定删除这张唱片？此操作不可撤销。")
                ) {
                  return;
                }
                deleteAlbum(album.id);
                router.push("/");
              }}
            />
          </div>
        </main>

        <SiteFooter />
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden">
      <div
        className="pointer-events-none fixed inset-0 bg-noise opacity-[0.07] mix-blend-overlay"
        aria-hidden
      />
      <div
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_90%_60%_at_50%_-10%,rgba(201,162,39,0.12),transparent)]"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[800px] -translate-x-1/2 opacity-40 blur-3xl"
        style={{
          background: `radial-gradient(ellipse at center, ${album.accent}35, transparent 65%)`,
        }}
        aria-hidden
      />

      <main className="relative mx-auto max-w-4xl px-5 pb-24 pt-12 sm:pt-16">
        <nav
          className="flex flex-wrap items-center justify-between gap-3 animate-fade-up opacity-0"
          style={{ animationFillMode: "forwards" }}
        >
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-sm text-stone-500 transition hover:text-wax"
          >
            <span aria-hidden className="text-lg leading-none">
              ←
            </span>
            返回唱片柜
          </Link>
          {canEdit ? (
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="rounded-full border border-groove bg-ink-900/80 px-4 py-2 text-sm text-stone-300 transition hover:border-wax-dim/50 hover:text-wax"
            >
              编辑此页
            </button>
          ) : null}
        </nav>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,320px)_1fr] lg:items-start lg:gap-12">
          <div className="relative mx-auto w-full max-w-[320px] lg:mx-0">
            <div
              className="animate-fade-up relative aspect-square overflow-hidden rounded-2xl border border-groove/80 shadow-[0_32px_80px_-24px_rgba(0,0,0,0.75)] opacity-0"
              style={{ animationDelay: "80ms", animationFillMode: "forwards" }}
            >
              <Image
                src={album.coverUrl}
                alt={`${album.artist} — ${album.title}`}
                fill
                sizes="(max-width: 1024px) 90vw, 320px"
                className="object-cover"
                priority
              />
              <div
                className="pointer-events-none absolute inset-0 ring-1 ring-inset ring-white/5"
                aria-hidden
              />
            </div>
          </div>

          <div className="min-w-0">
            <p
              className="animate-fade-up font-medium uppercase tracking-[0.35em] text-wax-muted opacity-0"
              style={{ animationDelay: "120ms", animationFillMode: "forwards" }}
            >
              专辑详情
            </p>
            <h1
              className="animate-fade-up mt-3 font-display text-4xl font-medium tracking-tight text-stone-100 text-balance opacity-0 sm:text-5xl"
              style={{ animationDelay: "160ms", animationFillMode: "forwards" }}
            >
              {album.title}
            </h1>
            <p
              className="animate-fade-up mt-2 text-xl text-wax-muted opacity-0"
              style={{ animationDelay: "200ms", animationFillMode: "forwards" }}
            >
              {album.artist}
            </p>

            <dl
              className="animate-fade-up mt-10 grid gap-6 border-y border-groove/80 py-8 opacity-0 sm:grid-cols-2"
              style={{ animationDelay: "240ms", animationFillMode: "forwards" }}
            >
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-600">
                  发行年份
                </dt>
                <dd className="mt-1.5 text-lg text-stone-200">{album.year}</dd>
              </div>
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-600">
                  风格
                </dt>
                <dd className="mt-1.5 text-lg text-stone-200">{album.genre}</dd>
              </div>
              {album.label ? (
                <div>
                  <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-600">
                    厂牌
                  </dt>
                  <dd className="mt-1.5 text-lg text-stone-200">{album.label}</dd>
                </div>
              ) : null}
              <div>
                <dt className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-600">
                  最爱一曲
                </dt>
                <dd className="mt-1.5 text-lg text-stone-200">{album.favoriteTrack}</dd>
              </div>
            </dl>

            <section
              className="animate-fade-up mt-10 opacity-0"
              style={{ animationDelay: "280ms", animationFillMode: "forwards" }}
            >
              <h2 className="text-[10px] font-medium uppercase tracking-[0.2em] text-stone-600">
                随听随记
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-stone-400">{album.note}</p>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
