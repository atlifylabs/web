import { collectFleetSnapshot } from "./_lib/metrics.js";

export async function GET(): Promise<Response> {
  const snapshot = await collectFleetSnapshot();
  return Response.json(snapshot, {
    headers: {
      "Cache-Control": "public, s-maxage=5, stale-while-revalidate=10",
    },
  });
}

export const HEAD = GET;
