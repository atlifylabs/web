import versions from "./releases.json" with { type: "json" };

export function releaseRedirect(request: Request, asset: boolean) {
  const parts = new URL(request.url).pathname.split("/").filter(Boolean);
  // Vercel may pass the original release domain path or the rewritten API path.
  if (parts[0] === "api" && parts[1] === "releases") parts.splice(0, 2);
  const slug = parts[0]?.toLowerCase();
  const file = parts[1];
  if (
    parts.length !== (asset ? 2 : 1) ||
    !Object.hasOwn(versions, slug) ||
    (asset && !/^[A-Za-z0-9][A-Za-z0-9._-]*$/.test(file))
  ) {
    return Response.json({ error: "Not found" }, { status: 404 });
  }
  const base = `https://github.com/atlifylabs/${slug}/releases/latest`;
  return new Response(null, {
    status: 302,
    headers: {
      Location: asset ? `${base}/download/${file}` : base,
      "Cache-Control": "public, max-age=300",
    },
  });
}
