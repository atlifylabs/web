const ALLOWED_SLUGS = new Set([
  "skriv",
  "tavle",
  "lytt",
  "heim",
  "gnist",
  "hvisk",
  "kilde",
  "ark",
  "hvelv",
  "brev",
  "tid",
  "folk",
  "glimt",
  "bil",
]);

const SAFE_FILENAME = /^[A-Za-z0-9._-]+$/;

export function GET(request: Request) {
  const url = new URL(request.url);
  const parts = url.pathname.split("/").filter(Boolean);
  const file = parts[parts.length - 1] || "";
  const slug = (parts[parts.length - 2] || "").toLowerCase();

  if (!ALLOWED_SLUGS.has(slug) || !SAFE_FILENAME.test(file)) {
    return new Response(JSON.stringify({ error: "Not found" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: `https://github.com/atlifylabs/${slug}/releases/latest/download/${file}`,
      "Cache-Control": "public, max-age=300",
    },
  });
}

export const HEAD = GET;
