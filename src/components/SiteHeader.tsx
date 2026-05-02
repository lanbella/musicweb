export function SiteHeader() {
  return (
    <header className="relative mx-auto max-w-6xl px-5 pb-16 pt-20 sm:pb-20 sm:pt-28">
      <div
        className="pointer-events-none absolute -left-32 top-10 h-64 w-64 rounded-full bg-wax/10 blur-3xl"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -right-20 top-40 h-72 w-72 rounded-full bg-blue-500/5 blur-3xl"
        aria-hidden
      />

      <p
        className="animate-fade-up font-medium uppercase tracking-[0.35em] text-wax-muted opacity-0"
        style={{ animationDelay: "0ms", animationFillMode: "forwards" }}
      >
        私人收藏
      </p>
      <h1
        className="animate-fade-up mt-4 font-display text-5xl font-medium tracking-tight text-stone-100 opacity-0 sm:text-6xl md:text-7xl"
        style={{ animationDelay: "80ms", animationFillMode: "forwards" }}
      >
        唱片柜
      </h1>
      <p
        className="animate-fade-up mt-5 max-w-xl text-pretty text-lg leading-relaxed text-stone-400 opacity-0 sm:text-xl"
        style={{ animationDelay: "160ms", animationFillMode: "forwards" }}
      >
        一张唱片是一条时间的折痕。这里收着我反复播放的那几张——封面、厂牌、最爱曲目，还有几句随听随记。
      </p>
      <div
        className="animate-fade-up mt-10 flex flex-wrap items-center gap-6 text-sm text-stone-500 opacity-0"
        style={{ animationDelay: "240ms", animationFillMode: "forwards" }}
      >
        <span className="inline-flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 animate-float rounded-full bg-wax"
            aria-hidden
          />
          可按自己的清单替换下方数据
        </span>
      </div>
    </header>
  );
}
