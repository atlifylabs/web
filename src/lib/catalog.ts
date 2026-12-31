import type { AtlifyMarkKind } from "@atlify/ui";

export const GITHUB_ORG = "atlifylabs";

export type Wave1Slug = "skriv" | "tavle" | "lytt" | "heim" | "gnist" | "hvisk";
export type FutureSlug = "kilde" | "ark" | "hvelv" | "brev" | "tid" | "folk" | "glimt" | "bil";
export type ProductSlug = Wave1Slug | FutureSlug;
export type MarkKind = AtlifyMarkKind;

export interface ScreenshotItem {
  src: string;
  darkSrc?: string;
  label: string;
  alt: string;
  caption?: string;
}

export interface PairedThemeScreenshot {
  title: string;
  subtitle: string;
  light: ScreenshotItem;
  dark: ScreenshotItem;
}

export interface EditorialSpotlight {
  title: string;
  description: string;
  shot: ScreenshotItem;
}

export interface DeviceShowcase {
  title: string;
  subtitle: string;
  featured: ScreenshotItem[];
  extra?: ScreenshotItem[];
}

export interface Product {
  slug: ProductSlug;
  wave: "Wave 1" | "Wave 2" | "Wave 3" | "Wave 4";
  name: string;
  meaning: string;
  category: string;
  replaces?: string;
  tagline: string;
  summary: string;
  platforms: string[];
  license: "Apache-2.0" | "GPL-3.0";
  licenseNote?: string;
  status: string;
  latestRelease?: {
    version: string;
  };
  repo?: string;
  releasesUrl?: string;
  highlights: string[];
  quickstartTitle?: string;
  quickstartCode?: string;
  pairedShowcase?: PairedThemeScreenshot;
  spotlights?: EditorialSpotlight[];
  heroMedia?: {
    src: string;
    caption: string;
    alt: string;
    kind: "wide" | "phone";
  };
  deviceShowcase?: DeviceShowcase;
}

const rawAsset = (repo: string, path: string) =>
  `https://raw.githubusercontent.com/${GITHUB_ORG}/${repo}/main/${path}`;

export const WAVE_1_PRODUCTS: Product[] = [
  {
    slug: "skriv",
    wave: "Wave 1",
    name: "Skriv",
    meaning: "Write",
    category: "SMS, MMS & Desktop Sync",
    tagline:
      "Minimal E-Ink messaging for Mudita Kompakt paired directly to a native desktop client. Start a reply or attach a photo on one device and finish on the other with live draft sync.",
    summary:
      "Skriv replaces cloud texting bridges with a direct peer-to-peer link between your Mudita Kompakt and your computer. Messages, MMS attachments, read state, and live Loro CRDT drafts travel over encrypted Iroh 1.7 QUIC with an optional Local / Direct only mode.",
    platforms: ["E-Ink Android", "Windows", "macOS", "Linux"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: "v0.2.0" },
    repo: `https://github.com/${GITHUB_ORG}/skriv`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/skriv/releases/latest`,
    highlights: [
      "High-contrast E-Ink Android app built with Mudita Mindful Design and zero animations.",
      "Native GPUI desktop app for Windows, macOS, and Linux with Light and Dark modes, Ctrl+K global search, and full keyboard navigation.",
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
    pairedShowcase: {
      title: "Light & Dark mode on Desktop",
      subtitle:
        "Switch the site theme above to compare the same conversation in Light and Dark appearance.",
      light: {
        src: rawAsset("skriv", "docs/screenshots/desktop-light.png"),
        label: "Desktop Light mode",
        alt: "Skriv Desktop light mode",
      },
      dark: {
        src: rawAsset("skriv", "docs/screenshots/desktop-dark.png"),
        label: "Desktop Dark mode",
        alt: "Skriv Desktop dark mode",
      },
    },
    spotlights: [
      {
        title: "Instant global search",
        description:
          "Press Ctrl+K from anywhere to search messages and jump straight into a thread, backed by local SQLite FTS5 indexing.",
        shot: {
          src: rawAsset("skriv", "docs/screenshots/desktop-search.png"),
          label: "Global search (Ctrl+K)",
          alt: "Skriv Desktop global search",
        },
      },
      {
        title: "Direct peer-to-peer sync controls",
        description:
          "Monitor direct QUIC latency, toggle Local / Direct only mode to disable relays completely, and adjust text scale without leaving settings.",
        shot: {
          src: rawAsset("skriv", "docs/screenshots/desktop-settings.png"),
          label: "Settings & direct P2P sync",
          alt: "Skriv Desktop settings and direct peer-to-peer sync",
        },
      },
    ],
    deviceShowcase: {
      title: "Built for Mudita Kompakt E-Ink",
      subtitle:
        "Reflective black-on-white layouts with 1px hairlines, zero animation, and one-tap pairing.",
      featured: [
        {
          src: rawAsset("skriv", "docs/screenshots/kompakt-inbox.png"),
          label: "Inbox",
          caption: "Clean thread list with unread dots and pin indicators.",
          alt: "Skriv Kompakt inbox",
        },
        {
          src: rawAsset("skriv", "docs/screenshots/kompakt-chat.png"),
          label: "Conversation",
          caption: "High-contrast bubbles, attachments, and one-tap call action.",
          alt: "Skriv Kompakt conversation",
        },
        {
          src: rawAsset("skriv", "docs/screenshots/kompakt-sync.png"),
          label: "Desktop Sync",
          caption: "Pair once by scanning a QR code from Skriv Desktop.",
          alt: "Skriv Kompakt desktop sync",
        },
      ],
      extra: [
        {
          src: rawAsset("skriv", "docs/screenshots/kompakt-group.png"),
          label: "Group MMS",
          caption: "Multi-recipient MMS with sender headers and reaction chips.",
          alt: "Skriv Kompakt group MMS",
        },
        {
          src: rawAsset("skriv", "docs/screenshots/kompakt-settings.png"),
          label: "Settings",
          caption: "Background delivery, DuraSpeed shortcut, and direct sync options.",
          alt: "Skriv Kompakt settings",
        },
      ],
    },
  },
  {
    slug: "tavle",
    wave: "Wave 1",
    name: "Tavle",
    meaning: "Board",
    category: "Human & Agent Collaboration",
    tagline:
      "Peer-to-peer workspace with channels, threads, tasks, and a scriptable CLI for AI agents. Every node keeps its own local SQLite causal log with no central server.",
    summary:
      "Tavle is a pure-Rust collaborative board and task DAG shared directly between people and AI agents over Iroh 1.7. Every mutation is a signed canonical CBOR event stored in local SQLite with FTS5 search, optional quorum task leases, and end-to-end encrypted blob attachments.",
    platforms: ["Windows", "macOS", "Linux", "CLI", "iOS"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: "v0.1.3" },
    repo: `https://github.com/${GITHUB_ORG}/tavle`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/tavle/releases/latest`,
    highlights: [
      "Native GPUI 3-column desktop inspector with Light and Dark themes, channels, threads, task DAG controls, and encrypted attachment downloads.",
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
    wave: "Wave 1",
    name: "Lytt",
    meaning: "Listen",
    category: "Synced Music & Podcasts",
    tagline:
      "Full audio player for desktop and phone. Listen to albums or podcasts at your desk, pause, and pick up on your Kompakt or Android device with queues, playlists, and playback position synced over Iroh.",
    summary:
      "Lytt keeps your music library, podcast subscriptions, Up-Next queue, playlists, and active playback position synchronized across desktop and mobile without cloud accounts or subscriptions. Pair with Heim to keep audio blobs catching up while devices sleep.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: "v0.1.0" },
    repo: `https://github.com/${GITHUB_ORG}/lytt`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/lytt/releases/latest`,
    highlights: [
      "Full listening player on both desktop (GPUI Light & Dark themes) and Android (E-Ink MMD and standard Android).",
      "Synced Up-Next queue, playlists, playback speed, and cross-device timestamp handoff over /atlify/lytt/sync/1.",
      "Content-addressed BLAKE3 audio blobs with local SQLite metadata and full offline playback.",
      "Works peer-to-peer directly or through an optional Heim home node for async catch-up.",
    ],
    quickstartTitle: "Build desktop and Android",
    quickstartCode: `git clone https://github.com/atlifylabs/lytt.git\ncd lytt\nmbx test --workspace\nmbx run -p lytt-desktop`,
  },
  {
    slug: "heim",
    wave: "Wave 1",
    name: "Heim",
    meaning: "Home",
    category: "Always-On Personal Node",
    tagline:
      "A single static Rust binary for a Raspberry Pi, home server, or Lightsail instance. Stores end-to-end encrypted replicas and blobs while your phone or laptop sleeps, without ever holding decryption keys.",
    summary:
      "Heim is your optional personal always-on peer (RFC-0004). Run it on hardware you control so Skriv, Tavle, Lytt, and future Atlify apps can replicate opaque ciphertext envelopes and content-addressed blobs while other devices are offline.",
    platforms: ["Linux ARM64", "Linux x86_64", "Docker"],
    license: "Apache-2.0",
    status: "New",
    latestRelease: { version: "v0.1.0" },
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
    wave: "Wave 1",
    name: "Gnist",
    meaning: "Spark",
    category: "BLE Tesla Phone Key",
    tagline:
      "Offline-first Bluetooth phone key and E-Ink remote talking straight to your car using the signed Vehicle Command Protocol. No account required for Bluetooth.",
    summary:
      "Gnist is a quiet monochrome Tesla remote and Bluetooth Low Energy phone key built for E-Ink screens. Use Bluetooth directly with your car (no account, no internet, no monthly cost) or optionally connect your own Tesla Fleet API developer app for remote reach.",
    platforms: ["E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: "v1.7.0" },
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
    deviceShowcase: {
      title: "Designed for one-tap E-Ink control",
      subtitle:
        "No background polling, no animations, and one short vibration when the car confirms an action. Shown with a synthetic demo vehicle.",
      featured: [
        {
          src: rawAsset("gnist", "docs/screenshots/quick-controls.png"),
          label: "Quick controls",
          caption: "Swap any of the four home buttons with a long-press.",
          alt: "Gnist quick controls editor",
        },
        {
          src: rawAsset("gnist", "docs/screenshots/charging.png"),
          label: "Charging",
          caption: "Charge limit, current, and energy added in one quiet view.",
          alt: "Gnist charging screen",
        },
        {
          src: rawAsset("gnist", "docs/screenshots/bluetooth.png"),
          label: "Bluetooth phone key",
          caption: "Walk-up unlock and walk-away lock straight over BLE.",
          alt: "Gnist unlock on approach",
        },
      ],
      extra: [
        { src: rawAsset("gnist", "docs/screenshots/climate.png"), label: "Climate", alt: "Gnist climate screen" },
        { src: rawAsset("gnist", "docs/screenshots/controls.png"), label: "Controls", alt: "Gnist vehicle controls" },
        { src: rawAsset("gnist", "docs/screenshots/seats.png"), label: "Seat heaters", alt: "Gnist seat heaters" },
        { src: rawAsset("gnist", "docs/screenshots/location.png"), label: "Location", alt: "Gnist location screen" },
        { src: rawAsset("gnist", "docs/screenshots/media.png"), label: "Media", alt: "Gnist media controls" },
        { src: rawAsset("gnist", "docs/screenshots/car.png"), label: "Car details", alt: "Gnist car details" },
        { src: rawAsset("gnist", "docs/screenshots/schedule-warm.png"), label: "Schedule", alt: "Gnist warm schedule" },
        { src: rawAsset("gnist", "docs/screenshots/bluetooth-setup.png"), label: "Phone key setup", alt: "Gnist Bluetooth phone key setup" },
        { src: rawAsset("gnist", "docs/screenshots/welcome.png"), label: "First launch", alt: "Gnist first launch" },
        { src: rawAsset("gnist", "docs/screenshots/settings.png"), label: "Settings", alt: "Gnist settings" },
        { src: rawAsset("gnist", "docs/screenshots/units.png"), label: "Units", alt: "Gnist units configuration" },
      ],
    },
  },
  {
    slug: "hvisk",
    wave: "Wave 1",
    name: "Hvisk",
    meaning: "Whisper",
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
    latestRelease: { version: "v0.3.0" },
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
    deviceShowcase: {
      title: "Quiet Signal for E-Ink",
      subtitle:
        "Plain rows, crisp contrast, and encrypted local storage. Captured in monochrome with made-up conversations.",
      featured: [
        {
          src: rawAsset("hvisk", "docs/screenshots/conversations.png"),
          label: "Conversations",
          caption: "Minimalist monochrome inbox matching Mudita Kompakt ergonomics.",
          alt: "Hvisk conversation list",
        },
        {
          src: rawAsset("hvisk", "docs/screenshots/conversation.png"),
          label: "Chat",
          caption: "Replies, reactions, delivery ticks, and inline media.",
          alt: "Hvisk conversation view",
        },
        {
          src: rawAsset("hvisk", "docs/screenshots/call.png"),
          label: "Voice calls",
          caption: "Encrypted one-to-one voice calls backed by RingRTC.",
          alt: "Hvisk active voice call",
        },
      ],
      extra: [
        { src: rawAsset("hvisk", "docs/screenshots/attachments.png"), label: "Voice note & file", alt: "Hvisk voice note and attachment" },
        { src: rawAsset("hvisk", "docs/screenshots/message-actions.png"), label: "Message actions", alt: "Hvisk message actions" },
        { src: rawAsset("hvisk", "docs/screenshots/group-details.png"), label: "Group details", alt: "Hvisk group details" },
        { src: rawAsset("hvisk", "docs/screenshots/new-group.png"), label: "New group", alt: "Hvisk new group" },
        { src: rawAsset("hvisk", "docs/screenshots/incoming-call.png"), label: "Incoming call", alt: "Hvisk incoming voice call" },
        { src: rawAsset("hvisk", "docs/screenshots/safety-number.png"), label: "Safety number", alt: "Hvisk safety number verification" },
        { src: rawAsset("hvisk", "docs/screenshots/search.png"), label: "Search", alt: "Hvisk search" },
        { src: rawAsset("hvisk", "docs/screenshots/settings.png"), label: "Settings", alt: "Hvisk settings" },
      ],
    },
  },
];

export const FUTURE_PRODUCTS: Product[] = [
  {
    slug: "kilde",
    wave: "Wave 2",
    name: "Kilde",
    meaning: "Source",
    category: "Account-Free App Store & Updater",
    replaces: "App Stores",
    tagline: "Account-free E-Ink and Android app catalog with SHA-256 and minisign verification.",
    summary:
      "Kilde installs and updates Atlify and open-source Android apps without a Google account or Play Services. Every release manifest is verified against pinned signing keys over RFC-0003 before installing.",
    platforms: ["E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Zero accounts, zero tracking, and direct downloads from verified GitHub releases.",
      "Verifies SHA-256 hashes and minisign signatures locally before prompting Android to install.",
      "Quiet E-Ink catalog built with com.atlify:eink-ui and Material 3 standard Android UI.",
    ],
  },
  {
    slug: "ark",
    wave: "Wave 3",
    name: "Ark",
    meaning: "Sheet",
    category: "Local-First Notes & Docs",
    replaces: "Cloud Docs",
    tagline: "Local-first Markdown notes and collaborative CRDT documents over Iroh.",
    summary:
      "Ark stores plain Markdown and Loro CRDT documents locally in SQLite and syncs directly across your desktop, phone, and Heim home node without cloud subscriptions.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Conflict-free collaborative editing powered by Loro CRDT over Iroh 1.7.",
      "Clean plain-Markdown export and instant local full-text search.",
      "Native Light and Dark desktop UI on atlify-gpui plus distraction-free E-Ink reading and drafting.",
    ],
  },
  {
    slug: "hvelv",
    wave: "Wave 3",
    name: "Hvelv",
    meaning: "Vault",
    category: "Encrypted P2P File Vault",
    replaces: "Cloud Drive",
    tagline: "End-to-end encrypted peer-to-peer file vault via iroh-blobs and Heim.",
    summary:
      "Hvelv synchronizes folders and large files directly across your devices using content-addressed BLAKE3 chunks encrypted with XChaCha20-Poly1305.",
    platforms: ["Desktop GPUI", "CLI", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Content-addressed deduplication and resumable transfers via iroh-blobs.",
      "Optional blind backup onto your Heim Raspberry Pi or Lightsail node.",
      "Zero cloud storage fees and full client-side encryption.",
    ],
  },
  {
    slug: "brev",
    wave: "Wave 3",
    name: "Brev",
    meaning: "Letter",
    category: "Offline-First Mail Client",
    replaces: "Cloud Mail",
    tagline: "Fast, calm IMAP and JMAP mail client for E-Ink phones and GPUI desktops.",
    summary:
      "Brev caches your mail locally in SQLite with instant FTS5 search, keyboard-first triage on desktop, and a quiet monochrome reading experience on E-Ink.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Direct IMAP and JMAP connections with no middleman cloud sync servers.",
      "Drafts and triage state sync across devices over Iroh.",
      "Integrates locally with Folk for private contact lookup.",
    ],
  },
  {
    slug: "tid",
    wave: "Wave 3",
    name: "Tid",
    meaning: "Time",
    category: "Local-First Calendar",
    replaces: "Cloud Calendar",
    tagline: "Offline-first calendar and scheduling with CalDAV and direct Iroh sync.",
    summary:
      "Tid keeps schedules readable on E-Ink and fast on desktop, syncing peer-to-peer between your own devices or bridging standard CalDAV servers.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Instant offline schedule view with zero notification spam.",
      "Direct peer-to-peer sync over Iroh plus optional CalDAV interoperability.",
      "Shared Light and Dark desktop design language via atlify-gpui.",
    ],
  },
  {
    slug: "folk",
    wave: "Wave 3",
    name: "Folk",
    meaning: "People",
    category: "Private Address Book",
    replaces: "Cloud Contacts",
    tagline: "Local-first contact book feeding Skriv and Brev over encrypted P2P sync.",
    summary:
      "Folk replaces Google and iCloud contact syncing with an encrypted peer-to-peer address book that stays strictly on your own hardware.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Standard vCard import/export and CardDAV bridge support.",
      "Direct encrypted sync between Kompakt, Android, desktop, and Heim.",
      "Zero third-party contact graph harvesting.",
    ],
  },
  {
    slug: "glimt",
    wave: "Wave 3",
    name: "Glimt",
    meaning: "Glimpse",
    category: "Encrypted Photo Archive",
    replaces: "Cloud Photos",
    tagline: "Encrypted peer-to-peer photo archive with calm browsing and Heim backup.",
    summary:
      "Glimt backs up full-resolution camera rolls straight from your phone to your desktop and Heim home node over Iroh without uploading personal photos to third-party clouds.",
    platforms: ["Desktop GPUI", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Automatic LAN and direct-QUIC camera roll replication to Heim or desktop.",
      "Client-side XChaCha20-Poly1305 encryption before bytes leave your phone.",
      "Fast native GPUI Light and Dark gallery with zero AI upsells.",
    ],
  },
  {
    slug: "bil",
    wave: "Wave 4",
    name: "Bil",
    meaning: "Car",
    category: "Open Multi-Make Vehicle Control",
    replaces: "Connected Car Apps",
    tagline: "Reserved for an open, multi-make offline vehicle remote and BLE phone key platform.",
    summary:
      "Bil generalizes the offline-first Bluetooth key and quiet telemetry architecture proven in Gnist into a pluggable multi-manufacturer vehicle control platform.",
    platforms: ["E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Reserved",
    highlights: [
      "Pluggable vehicle transport adapters with offline BLE as the first-class path.",
      "Consistent quiet monochrome E-Ink and standard mobile controls.",
      "Zero telemetry and zero middleman cloud servers.",
    ],
  },
];

export const ALL_PRODUCTS: Product[] = [...WAVE_1_PRODUCTS, ...FUTURE_PRODUCTS];

export const PRODUCT_BY_SLUG: Record<ProductSlug, Product> = Object.fromEntries(
  ALL_PRODUCTS.map((p) => [p.slug, p]),
) as Record<ProductSlug, Product>;

export const PLATFORM_REPOS = [
  {
    name: "sdk",
    layer: "Rust Core & Desktop GPUI",
    description:
      "Shared Rust workspace covering Iroh 1.7 networking, Ed25519 identity and pairing tickets, causal DAG and Loro CRDT sync, atlify-gpui desktop components, minisign updates, and BoltFFI.",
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
    name: "web",
    layer: "SolidJS UI (@atlify/ui) & Web",
    description:
      "Shared SolidJS component library (@atlify/ui), atlify.com app pages, /status relay dashboard, and the RFC-0003 release manifest router.",
    repo: `https://github.com/${GITHUB_ORG}/web`,
    license: "Apache-2.0",
  },
  {
    name: "relay",
    layer: "Iroh 1.7 QUIC Relays",
    description:
      "Dual-region self-hosted relay fleet in Oregon and Frankfurt forwarding encrypted QUIC traffic only, with live telemetry pushed to atlify.com/status.",
    repo: `https://github.com/${GITHUB_ORG}/relay`,
    license: "Apache-2.0",
  },
  {
    name: "standards",
    layer: "Design, RFCs & Roadmap",
    description:
      "Unified E-Ink, Desktop GPUI, Mobile, SolidJS Web, and README design specs, protocol RFCs, Trunk-Based workflows, and the multi-wave roadmap.",
    repo: `https://github.com/${GITHUB_ORG}/standards`,
    license: "Apache-2.0",
  },
];
