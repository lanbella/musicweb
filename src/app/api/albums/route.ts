import { Redis } from "@upstash/redis";
import { NextResponse } from "next/server";
import type { Album } from "@/data/albums";
import { defaultAlbums } from "@/data/albums";

const KV_KEY = "record-shelf-albums:v1";

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

function isAlbumArray(data: unknown): data is Album[] {
  if (!Array.isArray(data)) return false;
  return data.every((item) => {
    if (!item || typeof item !== "object") return false;
    const o = item as Record<string, unknown>;
    return (
      typeof o.id === "string" &&
      typeof o.title === "string" &&
      typeof o.artist === "string" &&
      typeof o.year === "number" &&
      Number.isFinite(o.year) &&
      typeof o.genre === "string" &&
      typeof o.favoriteTrack === "string" &&
      typeof o.note === "string" &&
      typeof o.coverUrl === "string" &&
      typeof o.accent === "string" &&
      (o.label === undefined || typeof o.label === "string")
    );
  });
}

function parseStored(raw: unknown): Album[] | null {
  if (raw == null) return null;
  const parsed =
    typeof raw === "string"
      ? (JSON.parse(raw) as unknown)
      : raw;
  if (!isAlbumArray(parsed)) return null;
  return parsed;
}

/** 读取列表：未配置 Redis 时返回本地默认数据（与旧行为兼容） */
export async function GET() {
  const redis = getRedis();

  if (!redis) {
    return NextResponse.json({
      albums: defaultAlbums,
      cloud: false,
      adminRequired: false,
    });
  }

  const raw = await redis.get(KV_KEY);
  const parsed = parseStored(raw);

  if (!parsed) {
    await redis.set(KV_KEY, JSON.stringify(defaultAlbums));
    return NextResponse.json({
      albums: defaultAlbums,
      cloud: true,
      adminRequired: true,
      seeded: true,
    });
  }

  return NextResponse.json({
    albums: parsed,
    cloud: true,
    adminRequired: true,
  });
}

/** 覆盖保存整张列表；需在 Vercel 配置 Upstash 环境变量 */
export async function PUT(request: Request) {
  const redis = getRedis();
  if (!redis) {
    return NextResponse.json(
      {
        error: "NO_CLOUD",
        message: "Server has no Redis (set UPSTASH_REDIS_REST_URL / TOKEN on Vercel).",
      },
      { status: 503 },
    );
  }

  const admin = process.env.ALBUM_ADMIN_SECRET;
  if (!admin) {
    return NextResponse.json(
      {
        error: "ADMIN_NOT_CONFIGURED",
        message: "请在 Vercel 配置 ALBUM_ADMIN_SECRET 后才能保存到云端。",
      },
      { status: 503 },
    );
  }

  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${admin}`) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "BAD_JSON" }, { status: 400 });
  }

  const albums = (body as { albums?: unknown }).albums;
  if (!isAlbumArray(albums)) {
    return NextResponse.json({ error: "INVALID_ALBUMS" }, { status: 400 });
  }

  await redis.set(KV_KEY, JSON.stringify(albums));
  return NextResponse.json({ ok: true });
}
