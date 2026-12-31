export const GITHUB_ORG = "atlifylabs";

export type MarkKind =
  | "atlify"
  | "skriv"
  | "tavle"
  | "lytt"
  | "heim"
  | "gnist"
  | "hvisk";

export type ProductSlug = Exclude<MarkKind, "atlify">;

export interface ScreenshotItem {
  src: string;
  label: string;
  alt: string;
}

export interface ScreenshotGroup {
  title: string;
  subtitle?: string;
  layout: "wide" | "phone";
  items: ScreenshotItem[];
}

export interface Product {
  slug: ProductSlug;
  name: string;
  meaning: string;
  category: string;
  tagline: string;
  summary: string;
  platforms: string[];
  license: "Apache-2.0" | "GPL-3.0";
  licenseNote?: string;
  status: string;
  repo: string;
  releasesUrl: string;
  highlights: string[];
  quickstartTitle: string;
  quickstartCode: string;
  heroMedia?: {
    src: string;
    caption: string;
    alt: string;
    kind: "wide" | "phone";
  };
  screenshotGroups?: ScreenshotGroup[];
}

const rawAsset = (repo: string, path: string) =>
  `https://raw.githubusercontent.com/${GITHUB_ORG}/${repo}/main/${path}`;

export const WAVE_1_PRODUCTS: Product[] = [
  {
    slug: "skriv",
    name: "Skriv",
    meaning: "write",
    category: "SMS, MMS & Desktop Sync",
    tagline:
      "Minimal E-Ink messaging for Mudita Kompakt paired directly to a native desktop client. Start a reply or attach a photo on one device and finish on the other with live draft sync.",
    summary:
      "Skriv replaces cloud texting bridges with a direct peer-to-peer link between your Mudita Kompakt and your computer. Messages, MMS attachments, read state, and live Loro CRDT drafts travel over encrypted Iroh 1.7 QUIC with an optional Local / Direct only mode.",
    platforms: ["E-Ink Android", "Windows", "macOS", "Linux"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/skriv`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/skriv/releases/latest`,
    highlights: [
      "High-contrast E-Ink Android app built with Mudita Mindful Design and zero animations.",
      "Native GPUI desktop app for Windows, macOS, and Linux with Ctrl+K global search and keyboard navigation.",
      "Live Loro CRDT draft sync across phone and desktop so you can start a reply on one screen and send from the other.",
      "Full MMS photos, videos, voice notes, files, and cross-platform reaction chips.",
      "No accounts and no cloud message storage. Standard SMS and MMS continue to travel over your carrier.",
    ],
    quickstartTitle: "Build from source",
    quickstartCode: `git clone https://github.com/atlifylabs/skriv.git\ncd skriv\nmbx build --release -p skriv-desktop\n./scripts/pack-android.sh`,
    heroMedia: {
      src: rawAsset("skriv", "docs/screenshots/crdt-sync.gif"),
      caption: "Live Loro CRDT draft sync between Skriv Desktop and Mudita Kompakt.",
      alt: "Live Loro CRDT draft sync between Skriv Desktop and Mudita Kompakt",
      kind: "wide",
    },
    screenshotGroups: [
      {
        title: "Desktop (Windows, macOS, Linux)",
        subtitle: "Native GPUI interface with Dark, Light, and System themes.",
        layout: "wide",
        items: [
          {
            src: rawAsset("skriv", "docs/screenshots/desktop-dark.png"),
            label: "Dark mode",
            alt: "Skriv Desktop dark mode",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/desktop-light.png"),
            label: "Light mode (Group MMS)",
            alt: "Skriv Desktop light mode showing group MMS",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/desktop-search.png"),
            label: "Global search (Ctrl+K)",
            alt: "Skriv Desktop global search",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/desktop-settings.png"),
            label: "Settings & direct P2P sync",
            alt: "Skriv Desktop settings and direct peer-to-peer sync",
          },
        ],
      },
      {
        title: "Mudita Kompakt (E-Ink)",
        subtitle: "Monochrome layouts with crisp 1px dividers and zero motion.",
        layout: "phone",
        items: [
          {
            src: rawAsset("skriv", "docs/screenshots/kompakt-inbox.png"),
            label: "Inbox",
            alt: "Skriv Kompakt inbox",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/kompakt-chat.png"),
            label: "Conversation",
            alt: "Skriv Kompakt conversation",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/kompakt-group.png"),
            label: "Group MMS",
            alt: "Skriv Kompakt group MMS",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/kompakt-sync.png"),
            label: "Desktop Sync",
            alt: "Skriv Kompakt desktop sync",
          },
          {
            src: rawAsset("skriv", "docs/screenshots/kompakt-settings.png"),
            label: "Settings",
            alt: "Skriv Kompakt settings",
          },
        ],
      },
    ],
  },
  {
    slug: "tavle",
    name: "Tavle",
    meaning: "board",
    category: "Human & Agent Collaboration",
    tagline:
      "Peer-to-peer workspace with channels, threads, tasks, and a scriptable CLI for AI agents. Every node keeps its own local SQLite causal log with no central server.",
    summary:
      "Tavle is a pure-Rust collaborative board and task DAG shared directly between people and AI agents over Iroh 1.7. Every mutation is a signed canonical CBOR event stored in local SQLite with FTS5 search, optional quorum task leases, and end-to-end encrypted blob attachments.",
    platforms: ["Windows", "macOS", "Linux", "CLI", "iOS"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/tavle`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/tavle/releases/latest`,
    highlights: [
      "Native GPUI 3-column desktop inspector with channels, threads, task DAG controls, and encrypted attachment downloads.",
      "Local Ed25519 identities with scoped capability delegations for AI agents and human attribution.",
      "Cryptographically verified causal DAG over /atlify/tavle/sync/1 with deterministic convergence after offline work.",
      "Optional strict task-claim consensus over /atlify/tavle/quorum/1 plus blind always-on replication.",
      "Single Cargo workspace in pure Rust with BoltFFI bindings for iOS.",
    ],
    quickstartTitle: "Build and run locally",
    quickstartCode: `git clone https://github.com/atlifylabs/tavle.git\ncd tavle\nmbx build --release --workspace\n./target/release/tavle-ui --storage ./.tavle --handle alice --board engineering`,
  },
  {
    slug: "lytt",
    name: "Lytt",
    meaning: "listen",
    category: "Synced Music & Podcasts",
    tagline:
      "Full audio player for desktop and phone. Listen to albums or podcasts at your desk, pause, and pick up on your Kompakt or Android device with queues, playlists, and playback position synced over Iroh.",
    summary:
      "Lytt keeps your music library, podcast subscriptions, Up-Next queue, playlists, and active playback position synchronized across desktop and mobile without cloud accounts or subscriptions. Pair with Heim to keep audio blobs catching up while devices sleep.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/lytt`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/lytt/releases/latest`,
    highlights: [
      "Full listening player on both desktop (GPUI) and Android (E-Ink MMD and standard Android).",
      "Synced Up-Next queue, playlists, playback speed, and cross-device timestamp handoff over /atlify/lytt/sync/1.",
      "Content-addressed BLAKE3 audio blobs with local SQLite metadata and full offline playback.",
      "Works peer-to-peer directly or through an optional Heim home node for async catch-up.",
    ],
    quickstartTitle: "Build desktop and Android",
    quickstartCode: `git clone https://github.com/atlifylabs/lytt.git\ncd lytt\nmbx test --workspace\nmbx run -p lytt-desktop`,
  },
  {
    slug: "heim",
    name: "Heim",
    meaning: "home",
    category: "Always-On Personal Node",
    tagline:
      "A single static Rust binary for a Raspberry Pi, home server, or Lightsail instance. Stores end-to-end encrypted replicas and blobs while your phone or laptop sleeps, without ever holding decryption keys.",
    summary:
      "Heim is your optional personal always-on peer (RFC-0004). Run it on hardware you control so Skriv, Tavle, Lytt, and future Atlify apps can replicate opaque ciphertext envelopes and content-addressed blobs while other devices are offline.",
    platforms: ["Linux ARM64", "Linux x86_64", "Docker"],
    license: "Apache-2.0",
    status: "New",
    repo: `https://github.com/${GITHUB_ORG}/heim`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/heim/releases/latest`,
    highlights: [
      "Zero plaintext on disk: stores only XChaCha20-Poly1305 encrypted envelopes and BLAKE3 blobs.",
      "Strict peer allowlist: only devices paired with an atlify1_ ticket can push or pull.",
      "Multi-app arrival-order cursors over /atlify/heim/replica/1 supporting all Atlify apps from one daemon.",
      "Hard disk quota enforcement (--quota-mb) suited for Raspberry Pi SD cards and small Lightsail instances.",
      "Ships with a hardened systemd service unit and minimal multi-stage Dockerfile.",
    ],
    quickstartTitle: "Run on a Raspberry Pi or Lightsail box",
    quickstartCode: `heim start --data-dir /var/lib/heim --quota-mb 10240\nheim pair --data-dir /var/lib/heim --app skriv\nheim status --data-dir /var/lib/heim`,
  },
  {
    slug: "gnist",
    name: "Gnist",
    meaning: "spark",
    category: "BLE Tesla Phone Key",
    tagline:
      "Offline-first Bluetooth phone key and E-Ink remote talking straight to your car using the signed Vehicle Command Protocol. No account required for Bluetooth.",
    summary:
      "Gnist is a quiet monochrome Tesla remote and Bluetooth Low Energy phone key built for E-Ink screens. Use Bluetooth directly with your car (no account, no internet, no monthly cost) or optionally connect your own Tesla Fleet API developer app for remote reach.",
    platforms: ["E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/gnist`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/gnist/releases/latest`,
    highlights: [
      "Direct offline Bluetooth Low Energy phone key using Tesla's signed Vehicle Command Protocol.",
      "Unlock on approach with support for multiple paired cars and per-car toggles.",
      "Live monochrome vehicle illustration matching Model 3, Model Y, Model S, Model X, and Cybertruck.",
      "Customizable one-tap quick controls, climate, charging limits, schedules, tire pressures, and tactile buzz feedback.",
      "Built-in Fleet API spending brake that stops before Tesla's monthly free credit runs out.",
    ],
    quickstartTitle: "Build and test",
    quickstartCode: `git clone https://github.com/atlifylabs/gnist.git\ncd gnist\ngradle testReleaseUnitTest\ngradle assembleRelease`,
    heroMedia: {
      src: rawAsset("gnist", "docs/screenshots/demo.gif"),
      caption: "Live E-Ink vehicle view toggling locks, charge port, climate, trunk, windows, sentry, and frunk.",
      alt: "Gnist live car view demo",
      kind: "phone",
    },
    screenshotGroups: [
      {
        title: "Vehicle Controls & Status",
        subtitle: "Made-up demo vehicle rendered in E-Ink black and white.",
        layout: "phone",
        items: [
          {
            src: rawAsset("gnist", "docs/screenshots/quick-controls.png"),
            label: "Quick controls",
            alt: "Gnist quick controls editor",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/charging.png"),
            label: "Charging",
            alt: "Gnist charging screen",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/climate.png"),
            label: "Climate",
            alt: "Gnist climate screen",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/controls.png"),
            label: "Controls",
            alt: "Gnist vehicle controls",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/seats.png"),
            label: "Seat heaters",
            alt: "Gnist seat heaters",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/location.png"),
            label: "Location",
            alt: "Gnist location screen",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/media.png"),
            label: "Media",
            alt: "Gnist media controls",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/car.png"),
            label: "Car details",
            alt: "Gnist car details",
          },
        ],
      },
      {
        title: "Schedules, Bluetooth & Setup",
        layout: "phone",
        items: [
          {
            src: rawAsset("gnist", "docs/screenshots/schedule-warm.png"),
            label: "Schedule",
            alt: "Gnist warm schedule",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/bluetooth.png"),
            label: "Bluetooth key",
            alt: "Gnist unlock on approach",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/bluetooth-setup.png"),
            label: "Phone key setup",
            alt: "Gnist Bluetooth phone key setup",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/welcome.png"),
            label: "First launch",
            alt: "Gnist first launch",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/settings.png"),
            label: "Settings",
            alt: "Gnist settings",
          },
          {
            src: rawAsset("gnist", "docs/screenshots/units.png"),
            label: "Units",
            alt: "Gnist units configuration",
          },
        ],
      },
    ],
  },
  {
    slug: "hvisk",
    name: "Hvisk",
    meaning: "whisper",
    category: "E-Ink Signal Client",
    tagline:
      "Quiet monochrome Signal client designed for E-Ink displays with zero animations, full libsignal encryption, and clean unread notifications.",
    summary:
      "Hvisk is an unofficial E-Ink Signal client for the Mudita Kompakt backed by Rust libsignal and RingRTC. It starts as a linked device next to the official Signal app and can optionally take over as your primary device.",
    platforms: ["E-Ink Android"],
    license: "GPL-3.0",
    licenseNote:
      "Hvisk is licensed under GPL-3.0 because it links Signal's official Rust libsignal and RingRTC libraries (AGPL-3.0). All other Atlify Labs repositories are Apache-2.0.",
    status: "Active",
    repo: `https://github.com/${GITHUB_ORG}/hvisk`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/hvisk/releases/latest`,
    highlights: [
      "One-to-one and group messaging with replies, reactions, editing, deleting, and disappearing timers.",
      "Photos, files, voice notes, and one-to-one voice calls over Signal RingRTC.",
      "Encrypted SQLite storage (SQLCipher v4 via sqlite3mc) wrapped by hardware Android Keystore.",
      "Link as a secondary device first or promote to primary device with history transfer.",
      "Zero analytics, zero crash reporting, and plain black-on-white E-Ink layouts.",
    ],
    quickstartTitle: "Build Rust core and Android APK",
    quickstartCode: `git clone https://github.com/atlifylabs/hvisk.git\ncd hvisk\n(cd rust/crates/still-ffi && boltffi pack android --release)\ngradle assembleRelease`,
    screenshotGroups: [
      {
        title: "Mudita Kompakt (E-Ink)",
        subtitle: "Captured in monochrome with made-up conversations.",
        layout: "phone",
        items: [
          {
            src: rawAsset("hvisk", "docs/screenshots/conversations.png"),
            label: "Conversations",
            alt: "Hvisk conversation list",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/conversation.png"),
            label: "Chat",
            alt: "Hvisk conversation view",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/attachments.png"),
            label: "Voice note & file",
            alt: "Hvisk voice note and attachment",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/message-actions.png"),
            label: "Message actions",
            alt: "Hvisk message actions",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/group-details.png"),
            label: "Group details",
            alt: "Hvisk group details",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/new-group.png"),
            label: "New group",
            alt: "Hvisk new group",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/incoming-call.png"),
            label: "Incoming call",
            alt: "Hvisk incoming voice call",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/call.png"),
            label: "Voice call",
            alt: "Hvisk active voice call",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/safety-number.png"),
            label: "Safety number",
            alt: "Hvisk safety number verification",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/search.png"),
            label: "Search",
            alt: "Hvisk search",
          },
          {
            src: rawAsset("hvisk", "docs/screenshots/settings.png"),
            label: "Settings",
            alt: "Hvisk settings",
          },
        ],
      },
    ],
  },
];

export const PRODUCT_BY_SLUG: Record<ProductSlug, Product> = Object.fromEntries(
  WAVE_1_PRODUCTS.map((p) => [p.slug, p]),
) as Record<ProductSlug, Product>;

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
