import { NextResponse } from "next/server";

/** 校验管理员密钥（与 PUT /api/albums 使用同一 secret） */
export async function POST(request: Request) {
  const admin = process.env.ALBUM_ADMIN_SECRET;
  if (!admin) {
    return NextResponse.json(
      {
        ok: false,
        error: "ADMIN_NOT_CONFIGURED",
        message: "请在 Vercel 配置 ALBUM_ADMIN_SECRET 环境变量。",
      },
      { status: 503 },
    );
  }

  const auth = request.headers.get("authorization");
  if (auth !== `Bearer ${admin}`) {
    return NextResponse.json({ ok: false, error: "UNAUTHORIZED" }, { status: 401 });
  }

  return NextResponse.json({ ok: true });
}
