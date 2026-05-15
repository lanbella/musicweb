"use client";

import { useState } from "react";
import { AlbumCard } from "@/components/AlbumCard";
import { AlbumFormModal } from "@/components/AlbumFormModal";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { useAlbums } from "@/lib/albums-context";
import type { Album } from "@/data/albums";

export function HomeContent() {
  const { albums, hydrated, addAlbum, updateAlbum, deleteAlbum, resetToDefaults, canEdit } =
    useAlbums();
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<"create" | "edit">("create");
  const [editing, setEditing] = useState<Album | null>(null);

  function openCreate() {
    setEditing(null);
    setModalMode("create");
    setModalOpen(true);
  }

  function openEdit(album: Album) {
    setEditing(album);
    setModalMode("edit");
    setModalOpen(true);
  }

  function handleSave(album: Album) {
    if (modalMode === "create") {
      const { id: _id, ...rest } = album;
      void _id;
      addAlbum(rest);
    } else {
      updateAlbum(album);
    }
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

      <SiteHeader />

      {canEdit ? (
        <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-5 sm:flex-row sm:items-center sm:justify-end">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={openCreate}
              className="rounded-full bg-wax px-5 py-2.5 text-sm font-medium text-ink-950 transition hover:bg-wax/90"
            >
              添加唱片
            </button>
            <button
              type="button"
              onClick={() => {
                if (
                  typeof window !== "undefined" &&
                  !window.confirm(
                    "确定恢复为初始示例数据吗？当前列表（含你添加的唱片）会被覆盖。",
                  )
                ) {
                  return;
                }
                resetToDefaults();
              }}
              className="rounded-full border border-groove px-4 py-2 text-sm text-stone-500 transition hover:border-wax-dim/40 hover:text-stone-300"
            >
              恢复示例数据
            </button>
          </div>
        </div>
      ) : null}

      <main className="relative mx-auto max-w-6xl px-5 pb-24 pt-6">
        {!hydrated ? (
          <p className="text-center text-stone-500">加载中…</p>
        ) : albums.length === 0 ? (
          <p className="text-center text-stone-500">
            {canEdit ? "还没有唱片，点击「添加唱片」开始吧。" : "暂无唱片。"}
          </p>
        ) : (
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {albums.map((album, index) => (
              <div
                key={album.id}
                className="animate-fade-up opacity-0"
                style={{
                  animationDelay: `${320 + index * 70}ms`,
                  animationFillMode: "forwards",
                }}
              >
                <AlbumCard
                  album={album}
                  index={index}
                  onEdit={canEdit ? () => openEdit(album) : undefined}
                />
              </div>
            ))}
          </div>
        )}
      </main>

      <SiteFooter />

      {canEdit ? (
        <AlbumFormModal
          open={modalOpen}
          onClose={() => setModalOpen(false)}
          mode={modalMode}
          album={editing}
          onSave={handleSave}
          onDelete={deleteAlbum}
        />
      ) : null}
    </div>
  );
}
