export const GITHUB_ORG = "atlifylabs";

export type MarkKind =
  | "atlify"
  | "skriv"
  | "tavle"
  | "lytt"
  | "heim"
  | "gnist"
  | "hvisk";

export interface Product {
  slug: Exclude<MarkKind, "atlify">;
  name: string;
  meaning: string;
  category: string;
  tagline: string;
  platforms: string[];
  license: "Apache-2.0" | "GPL-3.0";
  status: string;
  repo: string;
}

export const WAVE_1_PRODUCTS: Product[] = [
  {
    slug: "skriv",
    name: "Skriv",
    meaning: "write",
    category: "SMS, MMS & Desktop Sync",
    tagline:
      "Minimal E-Ink messaging for Mudita Kompakt paired directly to a native desktop client. Start a reply or attach a photo on one device and finish on the other with live draft sync.",
    platforms: ["E-Ink Android", "Windows", "macOS", "Linux"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/skriv`,
  },
  {
    slug: "tavle",
    name: "Tavle",
    meaning: "board",
    category: "Human & Agent Collaboration",
    tagline:
      "Peer-to-peer workspace with channels, threads, tasks, and a scriptable CLI for AI agents. Every node keeps its own local SQLite causal log with no central server.",
    platforms: ["Windows", "macOS", "Linux", "CLI", "iOS"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/tavle`,
  },
  {
    slug: "lytt",
    name: "Lytt",
    meaning: "listen",
    category: "Synced Music & Podcasts",
    tagline:
      "Full audio player for desktop and phone. Listen to albums or podcasts at your desk, pause, and pick up on your Kompakt or Android device with queues, playlists, and playback position synced over Iroh.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/lytt`,
  },
  {
    slug: "heim",
    name: "Heim",
    meaning: "home",
    category: "Always-On Personal Node",
    tagline:
      "A single static Rust binary for a Raspberry Pi, home server, or Lightsail instance. Stores end-to-end encrypted replicas and blobs while your phone or laptop sleeps, without ever holding decryption keys.",
    platforms: ["Linux ARM64", "Linux x86_64", "Docker"],
    license: "Apache-2.0",
    status: "New",
    repo: `https://github.com/${GITHUB_ORG}/heim`,
  },
  {
    slug: "gnist",
    name: "Gnist",
    meaning: "spark",
    category: "BLE Tesla Phone Key",
    tagline:
      "Offline-first Bluetooth phone key and E-Ink remote talking straight to your car using the signed Vehicle Command Protocol. No account required for Bluetooth.",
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
      "Quiet monochrome Signal client designed for E-Ink displays with zero animations, full libsignal encryption, and clean unread notifications.",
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
      "Shared Rust workspace covering Iroh 1.7 networking, Ed25519 identity and pairing tickets, causal DAG and Loro CRDT sync, GPUI themes, minisign updates, and mobile FFI.",
    repo: `https://github.com/${GITHUB_ORG}/sdk`,
    license: "Apache-2.0",
  },
  {
    name: "android",
    layer: "E-Ink & Android Compose",
    description:
      "Multi-module Kotlin library providing shared core tokens, DuraSpeed keep-alive runtime, E-Ink QR scanner, Mudita Mindful Design components, and Material 3 standard Android UI.",
    repo: `https://github.com/${GITHUB_ORG}/android`,
    license: "Apache-2.0",
  },
  {
    name: "apple",
    layer: "iOS & SwiftUI",
    description:
      "AtlifyKit Swift Package providing monochrome SwiftUI tokens, ticket validators, and BoltFFI XCFramework tooling.",
    repo: `https://github.com/${GITHUB_ORG}/apple`,
    license: "Apache-2.0",
  },
  {
    name: "relay",
    layer: "Iroh 1.7 QUIC Relays",
    description:
      "Dual-region self-hosted relay fleet in Oregon and Frankfurt forwarding encrypted QUIC traffic only, with public zero-PII status at status.atlify.com.",
    repo: `https://github.com/${GITHUB_ORG}/relay`,
    license: "Apache-2.0",
  },
  {
    name: "standards",
    layer: "Design, RFCs & Roadmap",
    description:
      "Unified E-Ink, Desktop GPUI, Mobile, and SolidJS Web design specs, protocol RFCs, Trunk-Based workflows, and the multi-wave roadmap.",
    repo: `https://github.com/${GITHUB_ORG}/standards`,
    license: "Apache-2.0",
  },
];

export const ROADMAP_FUTURE = [
  { wave: "Wave 2", slug: "kilde", meaning: "source", replaces: "App Stores", summary: "Account-free E-Ink app store, SHA-256 verifier, and updater." },
  { wave: "Wave 3", slug: "ark", meaning: "sheet", replaces: "Cloud Docs", summary: "Local-first Markdown notes and collaborative CRDT documents over Iroh." },
  { wave: "Wave 3", slug: "hvelv", meaning: "vault", replaces: "Cloud Drive", summary: "End-to-end encrypted peer-to-peer file vault via iroh-blobs." },
  { wave: "Wave 3", slug: "brev", meaning: "letter", replaces: "Cloud Mail", summary: "Offline-first IMAP and JMAP mail client for E-Ink and GPUI desktop." },
  { wave: "Wave 3", slug: "tid", meaning: "time", replaces: "Cloud Calendar", summary: "Local-first calendar and scheduling with CalDAV and Iroh sync." },
  { wave: "Wave 3", slug: "folk", meaning: "people", replaces: "Cloud Contacts", summary: "Local-first address book feeding Skriv and Brev." },
  { wave: "Wave 3", slug: "glimt", meaning: "glimpse", replaces: "Cloud Photos", summary: "Encrypted peer-to-peer photo archive with calm browsing." },
  { wave: "Wave 4", slug: "bil", meaning: "car", replaces: "Connected Car Apps", summary: "Reserved for open, multi-make offline vehicle and BLE key control." },
];
