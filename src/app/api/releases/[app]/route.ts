import { NextResponse } from "next/server";
import { ALLOWED_RELEASE_SLUGS, GITHUB_ORG } from "@/lib/catalog";

export async function GET(
  _req: Request,
  context: { params: Promise<{ app: string }> }
) {
  const { app } = await context.params;
  const slug = app.toLowerCase();
  if (!ALLOWED_RELEASE_SLUGS.has(slug)) {
    return NextResponse.json({ error: "Unknown Atlify app" }, { status: 404 });
  }
  const target = `https://github.com/${GITHUB_ORG}/${slug}/releases/latest`;
  return NextResponse.redirect(target, {
    status: 302,
    headers: { "Cache-Control": "public, max-age=300" },
  });
}
