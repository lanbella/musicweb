import { AlbumCard } from "@/components/AlbumCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { albums } from "@/data/albums";

export default function Home() {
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

      <main className="relative mx-auto max-w-6xl px-5 pb-24">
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
              <AlbumCard album={album} index={index} />
            </div>
          ))}
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
