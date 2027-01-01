import { collectFleetSnapshot } from "./_lib/metrics.js";

export async function GET(): Promise<Response> {
  const snapshot = await collectFleetSnapshot().catch(() => null);
  if (!snapshot) {
    return Response.json({ error: "Relay metrics unavailable" }, {
      status: 503, headers: { "Cache-Control": "no-store" },
    });
  }
  return Response.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10",
    },
  });
}

export const HEAD = GET;
