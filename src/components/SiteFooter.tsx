"use client";

import { useAlbums } from "@/lib/albums-context";

export function SiteFooter() {
  const { cloudEnabled } = useAlbums();

  return (
    <footer className="mx-auto max-w-6xl px-5 pb-16 pt-8">
      <div className="flex flex-col gap-3 border-t border-groove/80 pt-10 text-center text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p>
          唱片柜 · 仅为个人展示
          <span className="mt-2 block text-stone-700">
            {cloudEnabled
              ? "已启用云端同步：所有访客会加载同一份列表；你在页面上保存的修改在同步成功后会反映给他人（可能有几秒延迟，可尝试强制刷新）。"
              : "未配置云端时，在页面里添加、编辑的内容只保存在本机浏览器；换设备或清除站点数据会丢失。在 Vercel 中配置 Upstash Redis 后，可多人看到同一份数据。"}
          </span>
        </p>
        <p className="text-stone-700">
          部署：连接 Git 仓库至{" "}
          <a
            href="https://vercel.com"
            target="_blank"
            rel="noopener noreferrer"
            className="text-wax-muted underline decoration-wax-dim/50 underline-offset-4 transition hover:text-wax"
          >
            Vercel
          </a>
          ，推送即构建
        </p>
      </div>
    </footer>
  );
}
