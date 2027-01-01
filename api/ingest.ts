import crypto from "node:crypto";
import { putNodeSnapshot } from "./_lib/dynamo.js";
import type { NodeSnapshot } from "./_lib/types.js";

const REGION_RE = /^[a-z0-9-]{2,32}$/;
const MAX_BODY_BYTES = 256 * 1024;

function tokenMatches(authHeader: string | null, expected: string): boolean {
  if (!authHeader || !expected || !authHeader.startsWith("Bearer ")) {
    return false;
  }
  const provided = authHeader.slice(7).trim();
  const a = Buffer.from(provided, "utf8");
  const b = Buffer.from(expected, "utf8");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export async function POST(request: Request): Promise<Response> {
  const expected = process.env.ATLIFY_METRICS_TOKEN?.trim() ?? "";
  if (!tokenMatches(request.headers.get("authorization"), expected)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const raw = await request.text();
  if (raw.length === 0 || Buffer.byteLength(raw) > MAX_BODY_BYTES) {
    return Response.json({ error: "invalid payload size" }, { status: 413 });
  }

  let body: NodeSnapshot;
  try {
    body = JSON.parse(raw) as NodeSnapshot;
  } catch {
    return Response.json({ error: "invalid json" }, { status: 400 });
  }

  if (!body || typeof body.region !== "string" || !REGION_RE.test(body.region)) {
    return Response.json({ error: "invalid region" }, { status: 400 });
  }
  if (!body.relay || !body.quota || !body.host || !body.tls || !Array.isArray(body.series)) {
    return Response.json({ error: "incomplete snapshot" }, { status: 400 });
  }

  try {
    await putNodeSnapshot(body.region, body);
  } catch {
    return Response.json({ error: "Metrics storage unavailable" }, { status: 503 });
  }
  return Response.json({ ok: true, region: body.region });
}
