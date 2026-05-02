export function SiteFooter() {
  return (
    <footer className="mx-auto max-w-6xl px-5 pb-16 pt-8">
      <div className="flex flex-col gap-3 border-t border-groove/80 pt-10 text-center text-sm text-stone-600 sm:flex-row sm:items-center sm:justify-between sm:text-left">
        <p>唱片柜 · 仅为个人展示</p>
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
