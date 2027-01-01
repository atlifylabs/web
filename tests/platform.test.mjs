import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { after, test } from "node:test";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { createServer } from "vite";
import versions from "../shared/releases.json" with { type: "json" };
import { buildUptimeStrip, observedHealth } from "../shared/health.ts";

// Resolve serverless TypeScript imports exactly as the bundler does, without an HTTP listener.
const server = await createServer({
  configFile: false,
  envFile: false,
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(() => server.close());

test("app routes, published versions and release redirects agree", async () => {
  const { ALL_PRODUCTS, WAVE_1_PRODUCTS } = await server.ssrLoadModule("/src/lib/catalog.ts");
  const app = await server.ssrLoadModule("/api/releases/[app]/index.ts");
  const asset = await server.ssrLoadModule("/api/releases/[app]/[file].ts");
  const config = JSON.parse(await readFile(new URL("../vercel.json", import.meta.url)));
  const routes = new RegExp("^" + config.rewrites.find(r => r.destination === "/index.html").source + "$");
  assert.ok(routes.test("/status"));
  assert.deepEqual(WAVE_1_PRODUCTS.map(p => p.slug).sort(), Object.keys(versions).sort());
  for (const product of ALL_PRODUCTS) {
    const { slug, latestRelease, releasesUrl } = product;
    assert.ok(routes.test("/" + slug));
    assert.equal(latestRelease?.version, versions[slug]);
    for (const prefix of ["", "/api/releases"]) {
      const url = "https://releases.atlify.com" + prefix + "/" + slug;
      const release = app.GET(new Request(url));
      const file = asset.HEAD(new Request(url + "/SHA256SUMS.txt", { method: "HEAD" }));
      if (!latestRelease) {
        assert.equal(release.status, 404);
        assert.equal(file.status, 404);
      } else {
        assert.equal(release.status, 302);
        assert.equal(release.headers.get("Location"), releasesUrl);
        assert.equal(file.headers.get("Location"), releasesUrl + "/download/SHA256SUMS.txt");
      }
    }
  }
  for (const path of ["unknown/name", "constructor/name", "tavle/a%2Fb", "tavle/.hidden", "bad/heim/x"]) {
    assert.equal(asset.GET(new Request("https://releases.atlify.com/" + path)).status, 404);
  }
});

test("only actual samples count toward observed health, even across a UTC year boundary", () => {
  const today = new Date("2027-01-01T00:00:00Z");
  const empty = buildUptimeStrip({}, today);
  assert.equal(empty.length, 30);
  assert.equal(observedHealth(empty), "No data");
  const days = buildUptimeStrip({
    "2026-12-31": { ok: 2, total: 2 },
    "2027-01-01": { ok: 1, total: 2 },
  }, today);
  assert.equal(days.at(-3).pct, null);
  assert.equal(days.at(-2).pct, 100);
  assert.equal(days.at(-1).pct, 50);
  assert.equal(observedHealth(days), "75.00%");
});

test("a failed storage read cannot erase history or generate a false relay outage", async t => {
  const calls = [];
  t.mock.method(DynamoDBClient.prototype, "send", async command => {
    calls.push(command.constructor.name);
    throw new Error("storage offline");
  });
  const { putNodeSnapshot } = await server.ssrLoadModule("/api/_lib/dynamo.ts");
  await assert.rejects(putNodeSnapshot("example", { series: [] }), /storage offline/);
  assert.deepEqual(calls, ["GetItemCommand"]);
  const metrics = await server.ssrLoadModule("/api/metrics.ts");
  const badge = await server.ssrLoadModule("/api/badge.ts");
  const response = await metrics.GET();
  assert.equal(response.status, 503);
  assert.equal(response.headers.get("Cache-Control"), "no-store");
  const svg = await badge.GET(new Request("https://atlify.com/api/badge.svg"));
  assert.match(await svg.text(), /unknown/);
});

test("a metadata-only table returns unknown and paginated scans include later regions", async t => {
  const { scanNodeSnapshots } = await server.ssrLoadModule("/api/_lib/dynamo.ts");
  const metrics = await server.ssrLoadModule("/api/metrics.ts");
  const meta = { region: { S: "_alerts_meta" } };
  let more = false;
  t.mock.method(DynamoDBClient.prototype, "send", async command => {
    assert.equal(command.constructor.name, "ScanCommand");
    if (!command.input.ExclusiveStartKey) {
      return { Items: [meta], LastEvaluatedKey: more ? meta : undefined };
    }
    assert.deepEqual(command.input.ExclusiveStartKey, meta);
    return { Items: [{ region: { S: "second" }, payload: { S: '{"region":"second"}' } }] };
  });
  assert.equal((await metrics.GET()).status, 503);
  more = true;
  assert.deepEqual((await scanNodeSnapshots()).map(node => node.region), ["second"]);
});

test("changing readings do not repeat alerts and failed recovery delivery is retried", async t => {
  const handlers = await server.ssrLoadModule("/api/alerts/check.ts");
  const env = { CRON_SECRET: "fixture", ALERT_WEBHOOK_URL: "https://example.invalid/test" };
  for (const [key, value] of Object.entries(env)) {
    const old = process.env[key];
    process.env[key] = value;
    t.after(() => {
      if (old === undefined) delete process.env[key];
      else process.env[key] = old;
    });
  }
  let percentage = 82;
  let state;
  let failRead = false;
  let failDelivery = false;
  let deliveries = 0;
  t.mock.method(globalThis, "fetch", async url => {
    assert.equal(url, env.ALERT_WEBHOOK_URL);
    deliveries++;
    return new Response(null, { status: failDelivery ? 503 : 200 });
  });
  t.mock.method(DynamoDBClient.prototype, "send", async command => {
    switch (command.constructor.name) {
      case "ScanCommand": {
        const Items = ["us-west-2", "eu-central-1"].map(region => ({
          region: { S: region },
          received_at: { N: String(Date.now()) },
          payload: { S: JSON.stringify({
            region, status: "operational", series: [], relay: {}, quota: { pct_soft: percentage },
            tls: { days_left: 90 }, host: {},
          }) },
        }));
        return { Items };
      }
      case "GetItemCommand":
        if (failRead) throw new Error("storage offline");
        return { Item: state };
      case "PutItemCommand":
        state = command.input.Item;
        return {};
      default:
        throw new Error("Unexpected operation");
    }
  });
  const check = () => handlers.GET(new Request("https://example.invalid/api/alerts/check", {
    headers: { Authorization: "Bearer fixture" },
  }));
  assert.equal((await check()).status, 503);
  assert.equal(deliveries, 1);
  const incident = state.active_key.S;
  percentage = 83;
  assert.equal((await check()).status, 503);
  assert.equal(deliveries, 1);
  failRead = true;
  assert.equal((await check()).status, 503);
  assert.equal(deliveries, 1);
  failRead = false;
  state.last_sent_at.N = "0";
  await check();
  assert.equal(deliveries, 2);
  percentage = 12;
  failDelivery = true;
  assert.equal((await check()).status, 503);
  assert.equal(state.active_key.S, incident);
  failDelivery = false;
  assert.equal((await check()).status, 200);
  assert.equal(state.active_key.S, "");
  assert.equal((await check()).status, 200);
  assert.equal(deliveries, 4);
});
