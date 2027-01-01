import crypto from "node:crypto";
import { getAlertState, putAlertState } from "../_lib/dynamo.js";
import { collectFleetSnapshot } from "../_lib/metrics.js";

const REMINDER_INTERVAL_MS = 6 * 60 * 60 * 1000;
const STATUS_URL = "https://www.atlify.com/status";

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

async function sendWebhook(url: string, title: string, message: string): Promise<boolean> {
  try {
    if (url.includes("discord.com/api/webhooks")) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: `**${title}**\n${message}\n${STATUS_URL}` }),
      });
      return res.ok;
    }
    if (url.includes("hooks.slack.com")) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: `*${title}*\n${message}\n${STATUS_URL}` }),
      });
      return res.ok;
    }
    if (url.includes("ntfy.sh") || url.includes("/ntfy")) {
      const res = await fetch(url, {
        method: "POST",
        headers: { Title: title, Click: STATUS_URL },
        body: message,
      });
      return res.ok;
    }
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, message, url: STATUS_URL }),
    });
    return res.ok;
  } catch {
    return false;
  }
}

export async function GET(request: Request): Promise<Response> {
  const expected =
    process.env.CRON_SECRET?.trim() || process.env.ATLIFY_METRICS_TOKEN?.trim() || "";
  if (!tokenMatches(request.headers.get("authorization"), expected)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  const fleet = await collectFleetSnapshot().catch(() => null);
  if (!fleet) {
    return Response.json({ error: "Relay metrics unavailable" }, {
      status: 503, headers: { "Cache-Control": "no-store" },
    });
  }
  const alerts: string[] = [];
  // Sample ages and percentages change every poll, even in the same incident.
  const conditions: string[] = [];

  for (const node of fleet.nodes) {
    if (node.status !== "operational") {
      conditions.push(`${node.region}:${node.status}`);
      alerts.push(`${node.region}: status=${node.status}${node.error ? ` (${node.error})` : ""}`);
    }
    if (node.tls.days_left !== null && node.tls.days_left < 14) {
      conditions.push(`${node.region}:tls`);
      alerts.push(`${node.region}: TLS cert expires in ${node.tls.days_left} days`);
    }
    if (node.quota.pct_soft >= 80) {
      conditions.push(`${node.region}:quota`);
      alerts.push(
        `${node.region}: monthly egress at ${node.quota.pct_soft.toFixed(1)}% of the configured limit`,
      );
    }
  }

  const webhookUrl = process.env.ALERT_WEBHOOK_URL?.trim() || "";
  const activeKey = conditions.sort().join("|");
  const now = Date.now();
  let notified = false;

  if (webhookUrl) {
    const prev = await getAlertState().catch(() => undefined);
    if (prev === undefined) {
      return Response.json({ error: "Alert state unavailable" }, {
        status: 503, headers: { "Cache-Control": "no-store" },
      });
    }
    if (alerts.length > 0) {
      const changed = !prev || prev.activeKey !== activeKey;
      const reminderDue = !prev || now - prev.lastSentAt >= REMINDER_INTERVAL_MS;
      if (changed || reminderDue) {
        notified = await sendWebhook(
          webhookUrl,
          `Atlify Relay Alert (${fleet.totals.nodes_online}/${fleet.totals.nodes_total} online)`,
          alerts.map((a) => `• ${a}`).join("\n"),
        );
        if (notified) {
          await putAlertState({ activeKey, lastSentAt: now });
        }
      }
    } else if (prev && prev.activeKey) {
      notified = await sendWebhook(
        webhookUrl,
        `Atlify Relays Recovered (${fleet.totals.nodes_online}/${fleet.totals.nodes_total} online)`,
        "All relay regions are operational, TLS certificates healthy, and egress within quota.",
      );
      if (!notified) {
        // Keep the prior incident open so the next poll retries recovery.
        return Response.json({ error: "Recovery notification failed" }, {
          status: 503, headers: { "Cache-Control": "no-store" },
        });
      }
      await putAlertState({ activeKey: "", lastSentAt: now });
    }
  }

  return Response.json(
    {
      ok: alerts.length === 0,
      overall_status: fleet.overall_status,
      nodes_online: fleet.totals.nodes_online,
      nodes_total: fleet.totals.nodes_total,
      alerts,
      notified,
    },
    { status: alerts.length === 0 ? 200 : 503 },
  );
}
