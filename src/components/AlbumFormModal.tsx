"use client";

import { useEffect } from "react";
import type { Album } from "@/data/albums";
import { AlbumForm } from "@/components/AlbumForm";
import { useAlbums } from "@/lib/albums-context";

type Props = {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  album?: Album | null;
  onSave: (album: Album) => void;
  onDelete?: (id: string) => void;
};

export function AlbumFormModal({
  open,
  onClose,
  mode,
  album,
  onSave,
  onDelete,
}: Props) {
  const { cloudEnabled } = useAlbums();

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 pb-8 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="album-form-modal-title"
    >
      <button
        type="button"
        className="absolute inset-0 cursor-default"
        aria-label="关闭"
        onClick={onClose}
      />
      <div
        className="relative z-10 max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-groove bg-ink-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="album-form-modal-title"
          className="font-display text-xl text-stone-100"
        >
          {mode === "create" ? "添加唱片" : "编辑唱片"}
        </h2>
        <p className="mt-1 text-xs text-stone-500">
          {cloudEnabled
            ? "保存后将同步到云端，访客会看到更新后的列表（若配置了管理员密钥，需在横幅处填写后才能写入）。"
            : "当前未配置云端：修改仅保存在本机浏览器。"}
        </p>
        <div className="mt-6">
          <AlbumForm
            key={album?.id ?? "new"}
            initial={album ?? undefined}
            editingId={mode === "edit" && album ? album.id : undefined}
            submitLabel={mode === "create" ? "添加" : "保存"}
            onSubmit={(a) => {
              onSave(a);
              onClose();
            }}
            onCancel={onClose}
            onDelete={
              mode === "edit" && album && onDelete
                ? () => {
                    onDelete(album.id);
                    onClose();
                  }
                : undefined
            }
          />
        </div>
      </div>
    </div>
  );
}
