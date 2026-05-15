"use client";

import { useState } from "react";
import { useAlbums } from "@/lib/albums-context";

function BarShell({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={`relative z-40 border-b px-4 py-3 ${className ?? ""}`}>
      <div className="mx-auto max-w-6xl">{children}</div>
    </div>
  );
}

function SecretForm({
  secret,
  setSecret,
  busy,
  error,
  submitLabel,
  onCancel,
}: {
  secret: string;
  setSecret: (v: string) => void;
  busy: boolean;
  error: string;
  submitLabel: string;
  onCancel: () => void;
}) {
  return (
    <div className="flex flex-col gap-2 sm:items-end">
      <div className="flex flex-wrap items-center gap-2">
        <input
          type="password"
          autoComplete="off"
          placeholder="管理员密钥"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          className="min-w-[180px] rounded-lg border border-groove bg-ink-950 px-3 py-2 text-sm text-stone-200 outline-none placeholder:text-stone-600 focus:ring-1 focus:ring-wax/40"
        />
        <button
          type="submit"
          disabled={busy || !secret.trim()}
          className="rounded-full bg-wax px-4 py-2 text-xs font-medium text-ink-950 disabled:opacity-50"
        >
          {busy ? "请稍候…" : submitLabel}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="text-xs text-stone-500 underline underline-offset-2 hover:text-stone-300"
        >
          取消
        </button>
      </div>
      {error ? <p className="text-xs text-red-400">{error}</p> : null}
    </div>
  );
}

export function AdminBar() {
  const {
    cloudEnabled,
    adminRequired,
    isAdmin,
    canEdit,
    loginAsAdmin,
    logoutAdmin,
    lastSyncError,
    saveAdminSecretAndRetry,
    dismissSyncError,
  } = useAlbums();

  const [loginOpen, setLoginOpen] = useState(false);
  const [secret, setSecret] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!cloudEnabled && !adminRequired) {
    return null;
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const ok = await loginAsAdmin(secret);
    setBusy(false);
    if (ok) {
      setSecret("");
      setLoginOpen(false);
    } else {
      setError("密钥不正确，请检查是否与 Vercel 中 ALBUM_ADMIN_SECRET 一致。");
    }
  }

  async function handleRetry(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const ok = await saveAdminSecretAndRetry(secret);
    setBusy(false);
    if (ok) {
      setSecret("");
    } else {
      setError("密钥不正确或保存失败，请重试。");
    }
  }

  if (lastSyncError === "admin_not_configured") {
    return (
      <BarShell className="border-amber-900/60 bg-amber-950/90 text-amber-100">
        <p className="text-sm">
          云端已连接，但尚未在 Vercel 配置{" "}
          <code className="rounded bg-black/30 px-1 text-xs">ALBUM_ADMIN_SECRET</code>
          ，暂时无法保存修改。请在环境变量中添加管理员密钥后重新部署。
        </p>
      </BarShell>
    );
  }

  if (lastSyncError === "network") {
    return (
      <BarShell className="border-red-900/50 bg-red-950/80 text-red-200">
        <p className="text-sm">
          云端保存失败，请检查网络后重试。
          <button
            type="button"
            onClick={dismissSyncError}
            className="ml-3 underline underline-offset-2 hover:text-red-50"
          >
            关闭
          </button>
        </p>
      </BarShell>
    );
  }

  if (lastSyncError === "auth") {
    return (
      <BarShell className="border-amber-900/60 bg-amber-950/90 text-amber-100">
        <form
          onSubmit={handleRetry}
          className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm">保存到云端需要有效的管理员密钥，请重新输入：</p>
          <SecretForm
            secret={secret}
            setSecret={setSecret}
            busy={busy}
            error={error}
            submitLabel="保存并重试"
            onCancel={dismissSyncError}
          />
        </form>
      </BarShell>
    );
  }

  if (isAdmin) {
    return (
      <BarShell className="border-wax/30 bg-ink-900/95 text-stone-300">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">
            <span className="text-wax">●</span> 管理员模式：你的修改会同步到云端，访客可见。
          </p>
          <button
            type="button"
            onClick={() => {
              logoutAdmin();
              setLoginOpen(false);
            }}
            className="rounded-full border border-groove px-4 py-1.5 text-xs text-stone-400 transition hover:border-wax-dim/50 hover:text-stone-200"
          >
            退出管理
          </button>
        </div>
      </BarShell>
    );
  }

  if (loginOpen) {
    return (
      <BarShell className="border-groove bg-ink-900/95 text-stone-300">
        <form
          onSubmit={handleLogin}
          className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-sm">本站为只读展示。输入管理员密钥后可添加、编辑唱片。</p>
          <SecretForm
            secret={secret}
            setSecret={setSecret}
            busy={busy}
            error={error}
            submitLabel="登录"
            onCancel={() => {
              setLoginOpen(false);
              setError("");
              setSecret("");
            }}
          />
        </form>
      </BarShell>
    );
  }

  if (adminRequired && !canEdit) {
    return (
      <BarShell className="border-groove bg-ink-900/95 text-stone-400">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm">访客浏览模式 · 仅站主可编辑内容</p>
          <button
            type="button"
            onClick={() => setLoginOpen(true)}
            className="rounded-full border border-wax/30 bg-wax/10 px-4 py-1.5 text-xs text-wax transition hover:bg-wax/20"
          >
            管理员登录
          </button>
        </div>
      </BarShell>
    );
  }

  return null;
}
