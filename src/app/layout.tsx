import type { Metadata } from "next";
import { Noto_Sans_SC, Noto_Serif_SC } from "next/font/google";
import { SyncBanner } from "@/components/SyncBanner";
import { AlbumsProvider } from "@/lib/albums-context";
import "./globals.css";

const display = Noto_Serif_SC({
  weight: ["500", "600"],
  subsets: ["latin"],
  variable: "--font-display",
  display: "swap",
});

const sans = Noto_Sans_SC({
  weight: ["400", "500"],
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "唱片柜 · Record Shelf",
  description: "我喜欢的唱片与随笔 — 个人收藏展示",
  openGraph: {
    title: "唱片柜 · Record Shelf",
    description: "我喜欢的唱片与随笔",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-Hans" className={`${display.variable} ${sans.variable}`}>
      <body className="font-sans">
        <AlbumsProvider>
          <SyncBanner />
          {children}
        </AlbumsProvider>
      </body>
    </html>
  );
}
