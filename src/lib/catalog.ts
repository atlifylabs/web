export const GITHUB_ORG = "atlifylabs";

export const ALLOWED_RELEASE_SLUGS = new Set([
  "skriv",
  "tavle",
  "lytt",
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

export interface Product {
  slug: "skriv" | "tavle" | "lytt" | "gnist" | "hvisk";
  name: string;
  meaning: string;
  category: string;
  tagline: string;
  platforms: string[];
  license: "Apache-2.0" | "GPL-3.0";
  status: "Showcase" | "Active" | "Iroh Rewrite";
  repo: string;
  alpn?: string;
}

export const WAVE_1_PRODUCTS: Product[] = [
  {
    slug: "skriv",
    name: "Skriv",
    meaning: "write",
    category: "SMS / MMS & Desktop Sync",
    tagline:
      "Minimal E-Ink SMS & MMS for Mudita Kompakt paired peer-to-peer over Iroh 1.7 to a 120 fps GPUI desktop client with live Loro CRDT draft sync.",
    platforms: ["E-Ink Android", "Windows", "macOS", "Linux"],
    license: "Apache-2.0",
    status: "Showcase",
    repo: `https://github.com/${GITHUB_ORG}/skriv`,
    alpn: "/atlify/skriv/sync/1",
  },
  {
    slug: "tavle",
    name: "Tavle",
    meaning: "board",
    category: "Human + Agent Collaboration",
    tagline:
      "Decentralized peer-to-peer workspace with signed causal-DAG event sourcing, channels, threads, distributed task quorum, and native CLI for AI agents.",
    platforms: ["Windows", "macOS", "Linux", "CLI", "iOS"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/tavle`,
    alpn: "/atlify/tavle/sync/1",
  },
  {
    slug: "lytt",
    name: "Lytt",
    meaning: "listen",
    category: "Music & Podcasts",
    tagline:
      "Offline-first music and podcast player syncing libraries, playlists, and playback state directly over Iroh blobs — zero subscriptions, zero cloud lock-in.",
    platforms: ["E-Ink Android", "Desktop GPUI", "Android"],
    license: "Apache-2.0",
    status: "Iroh Rewrite",
    repo: `https://github.com/${GITHUB_ORG}/lytt`,
    alpn: "/atlify/lytt/sync/1",
  },
  {
    slug: "gnist",
    name: "Gnist",
    meaning: "spark",
    category: "BLE Tesla Phone Key",
    tagline:
      "Offline-first Bluetooth Low Energy phone key and minimalist E-Ink remote talking directly to your vehicle using the signed Vehicle Command Protocol.",
    platforms: ["E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/gnist`,
  },
  {
    slug: "hvisk",
    name: "Hvisk",
    meaning: "whisper",
    category: "E-Ink Signal Client",
    tagline:
      "Calm, monochrome Signal client built for E-Ink displays with zero animations, full libsignal encryption, and mindful unread notifications.",
    platforms: ["E-Ink Android"],
    license: "GPL-3.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/hvisk`,
  },
];

export const PLATFORM_REPOS = [
  {
    name: "sdk",
    layer: "Rust Core & GPUI",
    description:
      "Shared Rust workspace: atlify-net (Iroh 1.7 + relays), atlify-identity (Ed25519 + atlify1_ tickets), atlify-sync (DAG/CRDT/SQLite), atlify-gpui, atlify-updater, and atlify-ffi.",
    repo: `https://github.com/${GITHUB_ORG}/sdk`,
    license: "Apache-2.0",
  },
  {
    name: "android",
    layer: "E-Ink & Android Compose",
    description:
      "Multi-module Kotlin library: :core, :runtime (DuraSpeed keep-alive), :scanner (E-Ink QR), :eink-ui (Mudita MMD), and :ui (Material 3 standard Android).",
    repo: `https://github.com/${GITHUB_ORG}/android`,
    license: "Apache-2.0",
  },
  {
    name: "apple",
    layer: "iOS & SwiftUI",
    description:
      "AtlifyKit Swift Package providing quiet monochrome SwiftUI tokens, ticket validators, and BoltFFI XCFramework tooling.",
    repo: `https://github.com/${GITHUB_ORG}/apple`,
    license: "Apache-2.0",
  },
  {
    name: "relay",
    layer: "Iroh 1.7 QUIC Relays",
    description:
      "Dual-region self-hosted relay fleet (Oregon + Frankfurt) forwarding TLS 1.3 encrypted traffic only, with zero-PII live telemetry at status.atlify.com.",
    repo: `https://github.com/${GITHUB_ORG}/relay`,
    license: "Apache-2.0",
  },
  {
    name: "standards",
    layer: "Design, RFCs & Roadmap",
    description:
      "Unified E-Ink, Desktop GPUI, and Mobile design systems, protocol RFCs, Trunk-Based agent workflows, and the SaaS-for-Humans roadmap.",
    repo: `https://github.com/${GITHUB_ORG}/standards`,
    license: "Apache-2.0",
  },
];

export const ROADMAP_FUTURE = [
  { wave: "Wave 2", slug: "kilde", meaning: "source", replaces: "App Stores", summary: "Account-free E-Ink app store, SHA-256 verifier & updater." },
  { wave: "Wave 3", slug: "ark", meaning: "sheet", replaces: "Notion / Docs", summary: "Local-first Markdown & collaborative CRDT documents over Iroh." },
  { wave: "Wave 3", slug: "hvelv", meaning: "vault", replaces: "Dropbox / Drive", summary: "End-to-end encrypted peer-to-peer file vault via iroh-blobs." },
  { wave: "Wave 3", slug: "brev", meaning: "letter", replaces: "Cloud Mail", summary: "Offline-first IMAP/JMAP mail client for E-Ink & GPUI desktop." },
  { wave: "Wave 3", slug: "tid", meaning: "time", replaces: "Cloud Calendar", summary: "Local-first calendar & scheduling with CalDAV + Iroh sync." },
  { wave: "Wave 3", slug: "folk", meaning: "people", replaces: "Cloud Contacts", summary: "Local-first P2P address book feeding Skriv and Brev." },
  { wave: "Wave 3", slug: "glimt", meaning: "glimpse", replaces: "Cloud Photos", summary: "Encrypted peer-to-peer photo archive with calm browsing." },
  { wave: "Wave 4", slug: "bil", meaning: "car", replaces: "Connected Car SaaS", summary: "Reserved for open, multi-make offline vehicle & BLE key control." },
];
