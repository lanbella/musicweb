"use client";

import { useState } from "react";
import { useAlbums } from "@/lib/albums-context";

export function SyncBanner() {
  const {
    cloudEnabled,
    lastSyncError,
    saveAdminSecretAndRetry,
    dismissSyncError,
  } = useAlbums();
  const [secret, setSecret] = useState("");
  const [busy, setBusy] = useState(false);

  if (!cloudEnabled) {
    return null;
  }

  if (lastSyncError === "network") {
    return (
      <div
        role="status"
        className="relative z-40 border-b border-red-900/50 bg-red-950/80 px-4 py-2.5 text-center text-sm text-red-200"
      >
        云端暂时保存失败，已写在本机；其他人可能还看不到最新列表，请稍后在网络稳定时再试或刷新页面。
        <button
          type="button"
          onClick={dismissSyncError}
          className="ml-3 underline underline-offset-2 hover:text-red-50"
        >
          关闭提示
        </button>
      </div>
    );
  }

  if (lastSyncError !== "auth") {
    return null;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    try {
      await saveAdminSecretAndRetry(secret);
      setSecret("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      role="alert"
      className="relative z-40 border-b border-amber-900/60 bg-amber-950/90 px-4 py-3 text-sm text-amber-100"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p>
          云端保存需要管理员密钥（与 Vercel 环境变量{" "}
          <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">
            ALBUM_ADMIN_SECRET
          </code>{" "}
          一致）。上次保存未成功，请在下方填写后重试。
        </p>
        <form
          onSubmit={handleSubmit}
          className="flex flex-wrap items-center gap-2 sm:justify-end"
        >
          <input
            type="password"
            autoComplete="off"
            placeholder="管理员密钥"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            className="min-w-[200px] flex-1 rounded-lg border border-amber-800/80 bg-black/30 px-3 py-2 text-amber-50 outline-none placeholder:text-amber-700 focus:ring-1 focus:ring-amber-500"
          />
          <button
            type="submit"
            disabled={busy || !secret.trim()}
            className="rounded-full bg-amber-500 px-4 py-2 text-sm font-medium text-ink-950 disabled:opacity-50"
          >
            {busy ? "保存中…" : "保存并重试同步"}
          </button>
          <button
            type="button"
            onClick={dismissSyncError}
            className="text-xs text-amber-600 underline underline-offset-2 hover:text-amber-400"
          >
            稍后再说
          </button>
        </form>
      </div>
    </div>
  );
}
