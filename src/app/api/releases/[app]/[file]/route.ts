import { NextResponse } from "next/server";
import { ALLOWED_RELEASE_SLUGS, GITHUB_ORG } from "@/lib/catalog";

const SAFE_FILENAME = /^[A-Za-z0-9._-]+$/;

export async function GET(
  _req: Request,
  context: { params: Promise<{ app: string; file: string }> }
) {
  const { app, file } = await context.params;
  const slug = app.toLowerCase();
  if (!ALLOWED_RELEASE_SLUGS.has(slug) || !SAFE_FILENAME.test(file)) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const target = `https://github.com/${GITHUB_ORG}/${slug}/releases/latest/download/${file}`;
  return NextResponse.redirect(target, {
    status: 302,
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
