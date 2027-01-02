import releases from "../../shared/releases.json" with { type: "json" };
import type { AtlifyMarkKind } from "@atlify/ui";

export const GITHUB_ORG = "atlifylabs";

export type Wave1Slug = keyof typeof releases;
export type FutureSlug = "kilde" | "ark" | "hvelv" | "brev" | "tid" | "folk" | "glimt" | "bil";
export type ProductSlug = Wave1Slug | FutureSlug;
export type MarkKind = AtlifyMarkKind;

export const CAPTURE_SIZE = {
  phone: { width: 480, height: 752 },
  desktop: { width: 1170, height: 790 },
  panel: { width: 400, height: 300 },
} as const;

export type MediaPair = Readonly<Record<"light" | "dark", string>>;

export interface ScreenshotItem {
  surface?: "desktop" | "panel";
  image: MediaPair;
  label: string;
  alt: string;
  caption?: string;
}

interface DemoFrame {
  label: string;
  duration: number;
}

type PhoneFrame = DemoFrame & { phone: MediaPair };
type DesktopFrame = DemoFrame & { desktop: MediaPair };

export type ProductDemo = { caption: string } & (
  | { kind: "phone"; frames: PhoneFrame[] }
  | { kind: "desktop"; frames: DesktopFrame[] }
  | { kind: "sync"; frames: (PhoneFrame & DesktopFrame)[] }
);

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
  installNote?: string;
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
  installer?: string;
  quickstartTitle?: string;
  quickstartCode?: string;
  desktopShowcase?: ScreenshotItem & { title: string; caption: string };
  spotlights?: EditorialSpotlight[];
  heroMedia?: ProductDemo;
  deviceShowcase?: DeviceShowcase;
}

function mediaPair(app: Wave1Slug, screen: string): MediaPair {
  const base = `/media/${app}/${screen}`;
  return { light: `${base}-light.png`, dark: `${base}-dark.png` };
}

export const WAVE_1_PRODUCTS: Product[] = [
  {
    slug: "skriv",
    installer: "https://www.atlify.com/skriv.sh",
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
    latestRelease: { version: releases.skriv },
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
      kind: "sync",
      caption: "Shared draft",
      frames: [
        {
          desktop: mediaPair("skriv", "desktop-draft-4"),
          phone: mediaPair("skriv", "draft-4"),
          label: "See you at seven!",
          duration: 3000,
        },
        {
          desktop: mediaPair("skriv", "desktop"),
          phone: mediaPair("skriv", "kompakt-chat"),
          label: "Empty draft",
          duration: 1250,
        },
        {
          desktop: mediaPair("skriv", "desktop-draft-1"),
          phone: mediaPair("skriv", "draft-1"),
          label: "See",
          duration: 700,
        },
        {
          desktop: mediaPair("skriv", "desktop-draft-2"),
          phone: mediaPair("skriv", "draft-2"),
          label: "See you",
          duration: 850,
        },
        {
          desktop: mediaPair("skriv", "desktop-draft-3"),
          phone: mediaPair("skriv", "draft-3"),
          label: "See you at",
          duration: 850,
        },
      ],
    },
    desktopShowcase: {
      title: "Native GPUI, matched to your system",
      caption:
        "Built in Rust with Zed GPUI for Windows, macOS, and Linux. Switch the site theme to see the same conversation in light or dark mode.",
      image: mediaPair("skriv", "desktop"),
      label: "Skriv Desktop",
      alt: "Skriv Desktop with a conversation open beside the inbox",
    },
    spotlights: [
      {
        title: "Instant global search",
        description:
          "Press Ctrl+K from anywhere to search messages and jump straight into a thread, backed by local SQLite FTS5 indexing.",
        shot: {
          image: mediaPair("skriv", "desktop-search"),
          label: "Global search (Ctrl+K)",
          alt: "Skriv Desktop global search",
        },
      },
      {
        title: "Direct peer-to-peer sync controls",
        description:
          "Monitor direct QUIC latency, toggle Local / Direct only mode to disable relays completely, and adjust text scale without leaving settings.",
        shot: {
          image: mediaPair("skriv", "desktop-settings"),
          label: "Settings & direct P2P sync",
          alt: "Skriv Desktop settings and direct peer-to-peer sync",
        },
      },
    ],
    deviceShowcase: {
      title: "Built for Mudita Kompakt E-Ink",
      subtitle:
        "High-contrast light and dark layouts with fine dividers and no scrolling animations.",
      featured: [
        {
          image: mediaPair("skriv", "kompakt-inbox"),
          label: "Inbox",
          caption: "Clean thread list with unread dots and pin indicators.",
          alt: "Skriv Kompakt inbox",
        },
        {
          image: mediaPair("skriv", "kompakt-chat"),
          label: "Conversation",
          caption: "High-contrast bubbles, attachments, and one-tap call action.",
          alt: "Skriv Kompakt conversation",
        },
        {
          image: mediaPair("skriv", "kompakt-sync"),
          label: "Desktop Sync",
          caption: "Pair once by scanning a QR code from Skriv Desktop.",
          alt: "Skriv Kompakt desktop sync",
        },
      ],
      extra: [
        {
          image: mediaPair("skriv", "kompakt-group"),
          label: "Group MMS",
          caption: "Multi-recipient MMS with sender headers and reaction chips.",
          alt: "Skriv Kompakt group MMS",
        },
        {
          image: mediaPair("skriv", "kompakt-settings"),
          label: "Settings",
          caption: "Background delivery, DuraSpeed shortcut, and direct sync options.",
          alt: "Skriv Kompakt settings",
        },
      ],
    },
  },
  {
    slug: "tavle",
    installer: "https://www.atlify.com/tavle.sh",
    installNote: "Upgrading from 0.2.0? Use Downloads for a manual update. Your boards and invitations carry over.",
    wave: "Wave 1",
    name: "Tavle",
    meaning: "Board",
    category: "Human & Agent Collaboration",
    tagline:
      "A shared board for people and their agents. Discuss a decision, turn it into a task and follow the work in one place.",
    summary:
      "Invite a friend to a board you both keep on your own devices. Each of you can give an agent a role, limit it to a channel and follow its replies in the same conversation. Tavle syncs changes directly between peers when they reconnect.",
    platforms: ["Windows", "macOS", "Linux", "CLI", "iOS"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: releases.tavle },
    repo: `https://github.com/${GITHUB_ORG}/tavle`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/tavle/releases/latest`,
    highlights: [
      "Follow a thread beside its channel and keep related tasks, replies and attachments together.",
      "Give each local agent its own profile and set what it can read or change.",
      "Cryptographically verified causal DAG over /atlify/tavle/sync/1 with deterministic convergence after offline work.",
      "Optional strict task-claim consensus over /atlify/tavle/quorum/1 plus blind always-on replication.",
      "Single Cargo workspace in pure Rust with BoltFFI bindings for iOS.",
    ],
    heroMedia: {
      kind: "desktop",
      caption: "Field Notes · Tavle desktop",
      frames: [
        { desktop: mediaPair("tavle", "desktop-thread"), label: "Discuss the cover", duration: 3200 },
        { desktop: mediaPair("tavle", "desktop-reply"), label: "Read the new reply", duration: 2800 },
        { desktop: mediaPair("tavle", "desktop-tasks"), label: "Find the print task", duration: 3000 },
        { desktop: mediaPair("tavle", "desktop-done"), label: "Complete the print task", duration: 2400 },
        { desktop: mediaPair("tavle", "desktop-channel"), label: "Read the fieldwork channel", duration: 2800 },
      ],
    },
    desktopShowcase: {
      title: "Keep the conversation in view",
      caption:
        "Open a thread next to the channel. The team can compare cover ideas and agree on a print without interrupting the rest of the discussion.",
      image: mediaPair("tavle", "desktop-reply"),
      label: "Channel and thread",
      alt: "Tavle with the fieldwork channel beside three replies about the guide cover",
    },
    spotlights: [
      {
        title: "Follow work across channels",
        description:
          "See which tasks are ready, waiting or complete. Filter by channel to focus on one part of the project.",
        shot: {
          image: mediaPair("tavle", "desktop-tasks"),
          label: "Tasks",
          alt: "Tavle task list with status filters and tasks for designing and printing a field guide",
        },
      },
      {
        title: "Catch up on replies",
        description:
          "The inbox collects mentions and replies from across the board. Open a conversation or mark an item as read.",
        shot: {
          image: mediaPair("tavle", "desktop-inbox"),
          label: "Inbox",
          alt: "Tavle inbox with unread replies and mentions from four channels",
        },
      },
      {
        title: "Bring a friend to the board",
        description:
          "Copy a private invitation with the steps to join. Your friend can paste the whole note into Tavle, then add their own agent on their device.",
        shot: {
          image: mediaPair("tavle", "desktop-invite"),
          label: "Boards & invites",
          alt: "Tavle settings with Copy invitation and a field for joining a board",
        },
      },
      {
        title: "Give an agent a role",
        description:
          "Choose its permissions and copy the brief into your agent session. Recent check-ins show when its listener last reached the board. Send a mention to test the reply.",
        shot: {
          image: mediaPair("tavle", "desktop-agents"),
          label: "Agents",
          alt: "Tavle agent setup with role, profile name and channel controls",
        },
      },
    ],
    quickstartTitle: "Build Tavle from source",
    quickstartCode: `git clone https://github.com/atlifylabs/tavle.git\ncd tavle\nmbx build --release --workspace\n./target/release/tavle-ui --storage ./.tavle --handle alice --board engineering`,
  },
  {
    slug: "lytt",
    installer: "https://www.atlify.com/lytt.sh",
    installNote: "On Lytt 0.1.0 for desktop? Install this update manually from Downloads. Future updates are available in Settings.",
    wave: "Wave 1",
    name: "Lytt",
    meaning: "Listen",
    category: "Synced Music & Podcasts",
    tagline:
      "Full audio player for desktop and phone. Listen to albums or podcasts at your desk, pause, and pick up on your Kompakt or Android device with queues, playlists, and playback position synced over Iroh.",
    summary:
      "Lytt keeps your music library, podcast subscriptions, Up-Next queue, playlists, and active playback position synchronized across desktop and mobile without cloud accounts or subscriptions. Pair your phone with the desktop app to transfer audio and playback changes.",
    platforms: ["Desktop GPUI", "E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: releases.lytt },
    repo: `https://github.com/${GITHUB_ORG}/lytt`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/lytt/releases/latest`,
    highlights: [
      "Full listening player on both desktop (GPUI Light & Dark themes) and Android (E-Ink MMD and standard Android).",
      "Synced Up-Next queue, playlists, playback speed, and cross-device timestamp handoff over /atlify/lytt/sync/1.",
      "Content-addressed BLAKE3 audio blobs with local SQLite metadata and full offline playback.",
      "Audio stays available offline once it has transferred to your device.",
    ],
    heroMedia: {
      kind: "sync",
      caption: "Desktop and Kompakt",
      frames: [
        {
          desktop: mediaPair("lytt", "desktop-playlist"),
          phone: mediaPair("lytt", "playlist"),
          label: "Open Coast walk",
          duration: 3200,
        },
        {
          desktop: mediaPair("lytt", "desktop-playlist"),
          phone: mediaPair("lytt", "queue"),
          label: "Check what plays next",
          duration: 2800,
        },
        {
          desktop: mediaPair("lytt", "desktop-feed"),
          phone: mediaPair("lytt", "paused"),
          label: "Pick up at 8:02",
          duration: 2300,
        },
        {
          desktop: mediaPair("lytt", "desktop-feed"),
          phone: mediaPair("lytt", "now"),
          label: "Resume on Kompakt",
          duration: 1000,
        },
        {
          desktop: mediaPair("lytt", "desktop-feed"),
          phone: mediaPair("lytt", "playing"),
          label: "Listen on Kompakt",
          duration: 1800,
        },
        {
          desktop: mediaPair("lytt", "desktop-latest"),
          phone: mediaPair("lytt", "episodes"),
          label: "Browse recent episodes",
          duration: 2800,
        },
      ],
    },
    desktopShowcase: {
      title: "Check what’s on your Kompakt",
      caption:
        "See which episodes were on your phone the last time it connected. Filter by listening progress to find one you started earlier.",
      image: mediaPair("lytt", "desktop-phone"),
      label: "On Kompakt",
      alt: "Lytt Desktop showing the last known phone library with listened and in-progress filters",
    },
    spotlights: [
      {
        title: "Browse new episodes",
        description:
          "Latest brings your subscriptions together. Each row shows the episode length and whether it’s already on your phone.",
        shot: {
          image: mediaPair("lytt", "desktop-latest"),
          label: "Latest episodes",
          alt: "Lytt Desktop showing recent podcast episodes and their download status",
        },
      },
      {
        title: "Plan a walk",
        description:
          "Arrange episodes from different shows in a playlist. The track count tells you how many are on your Kompakt.",
        shot: {
          image: mediaPair("lytt", "desktop-playlist"),
          label: "Coast walk playlist",
          alt: "Lytt Desktop with six episodes in the Coast walk playlist",
        },
      },
    ],
    deviceShowcase: {
      title: "Listen on the go",
      subtitle: "Browse shows, resume an episode and change the queue from the E-Ink screen.",
      featured: [
        {
          image: mediaPair("lytt", "episodes"),
          label: "Podcasts",
          caption: "See how much of an episode is left.",
          alt: "Lytt podcast episodes on Kompakt with time remaining",
        },
        {
          image: mediaPair("lytt", "now"),
          label: "Now playing",
          caption: "Skip ten seconds or adjust the playback speed.",
          alt: "Lytt playing Low tide at the pier with seek and speed controls",
        },
        {
          image: mediaPair("lytt", "queue"),
          label: "Up next",
          caption: "See the queue and what follows from the playlist.",
          alt: "The Lytt queue followed by the remaining Coast walk episodes",
        },
      ],
      extra: [
        { image: mediaPair("lytt", "music"), label: "Music", alt: "Lytt songs sorted by title" },
        { image: mediaPair("lytt", "books"), label: "Audiobooks", alt: "Lytt audiobook library" },
        { image: mediaPair("lytt", "shows"), label: "Shows", alt: "Lytt podcasts grouped by show" },
        { image: mediaPair("lytt", "podcast"), label: "Episodes", alt: "Episodes of Field Notes in Lytt" },
        { image: mediaPair("lytt", "lists"), label: "Playlists", alt: "Lytt playlists with track counts" },
        { image: mediaPair("lytt", "playlist"), label: "Coast walk", alt: "Coast walk playlist on Kompakt" },
        { image: mediaPair("lytt", "sort"), label: "Filter and sort", alt: "Lytt podcast filters and sorting options" },
      ],
    },
    quickstartTitle: "Build and run the desktop player",
    quickstartCode: `git clone https://github.com/atlifylabs/lytt.git\ncd lytt\nmbx test --workspace\nmbx run -p lytt-desktop`,
  },
  {
    slug: "heim",
    installer: "https://www.atlify.com/heim.sh",
    installNote: "These downloads run the Heim server. Preview clients connect from Android and Windows. The Linux archive includes the offline dashboard and E-Ink tools.",
    wave: "Wave 1",
    name: "Heim",
    meaning: "Home",
    category: "Always-On Personal Node",
    tagline:
      "Heim stays awake so your other devices don’t have to.",
    summary:
      "Lytt and Skriv sync directly between Android and Windows. Add a home to keep encrypted changes available when your devices are online at different times. The Android and Windows managers, Lytt listening progress, Skriv text drafts and Ark notes are available in preview builds.",
    platforms: ["Linux ARM64", "Linux x86_64", "macOS ARM64"],
    license: "Apache-2.0",
    status: "Developer preview",
    latestRelease: { version: releases.heim },
    repo: `https://github.com/${GITHUB_ORG}/heim`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/heim/releases/latest`,
    highlights: [
      "Clients encrypt their data before upload and keep the decryption keys.",
      "Heim 0.2 grants whole-node access with heim allow. The scoped setup preview keeps permissions separate for each app and collection.",
      "Set up your home in Heim on Android. On Windows, select apps together and approve their permissions on your phone. Enable sync separately in each app.",
      "Save a recovery kit in Heim on Android. It lets a replacement phone manage the same home and reconnect apps to their collections. Keep separate backups.",
      "Set a payload limit with --quota-mb. Leave additional space for the SQLite database and its journal.",
      "Linux releases include a systemd unit. The repository also includes a Dockerfile.",
    ],
    heroMedia: {
      kind: "desktop",
      caption: "Windows setup preview and local dashboard · Sample data",
      frames: [
        { desktop: mediaPair("heim", "windows-home"), label: "Set up your home from your phone", duration: 4600 },
        { desktop: mediaPair("heim", "windows-connect"), label: "Choose what this PC can access", duration: 4300 },
        { desktop: mediaPair("heim", "desktop-dashboard"), label: "Check storage and device counts", duration: 4500 },
        { desktop: mediaPair("heim", "desktop-private"), label: "Show storage alone", duration: 3500 },
      ],
    },
    deviceShowcase: {
      title: "One home for your apps",
      subtitle: "Start in Heim on Android. Scan your home’s setup code, save a recovery kit and approve each app you want to connect. Your apps can still sync directly.",
      featured: [
        { image: mediaPair("heim", "phone-home"), label: "Android preview", alt: "Heim on Android with setup, recovery and appearance controls" },
        { image: mediaPair("heim", "phone-setup"), label: "Set up home", alt: "Heim offers to scan a code or open a trusted QR image" },
      ],
    },
    spotlights: [
      {
        title: "One request for this computer",
        description:
          "Choose Lytt, Skriv or Ark on Windows. Compare the code and approve the listed permissions in Heim on Android. Each app gets its own access and stays paused until you enable sync.",
        shot: {
          image: mediaPair("heim", "windows-connect"),
          label: "Windows preview",
          alt: "Windows Heim shows read access for listening progress and separate editing permissions for drafts and notes",
        },
      },
      {
        title: "Check the node at a glance",
        description:
          "The local collector passes storage and device totals to a 400 × 300 E-Ink layout. The timestamp tells you when Heim last took a reading.",
        shot: {
          surface: "panel",
          image: mediaPair("heim", "panel-dashboard"),
          label: "Heim E-Ink preview",
          alt: "Heim monochrome display showing 6.4 GiB used and three authorized devices",
        },
      },
      {
        title: "Keep counts off a shared screen",
        description:
          "Hide the device and record counts on a hallway display. You still see space used, the quota and a warning if a reading is overdue.",
        shot: {
          surface: "panel",
          image: mediaPair("heim", "panel-private"),
          label: "Storage-only E-Ink preview",
          alt: "Heim monochrome display with just the storage bar, quota and last reading",
        },
      },
    ],
    quickstartTitle: "Start a node in the foreground",
    quickstartCode: `heim start --data-dir ./data --quota-mb 10240`,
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
    latestRelease: { version: releases.gnist },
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
      kind: "phone",
      caption: "Demo vehicle",
      frames: [
        { phone: mediaPair("gnist", "car-0"), label: "Charging", duration: 2400 },
        { phone: mediaPair("gnist", "car-1"), label: "Unlocked", duration: 1900 },
        { phone: mediaPair("gnist", "car-2"), label: "Trunk open", duration: 1900 },
        { phone: mediaPair("gnist", "car-3"), label: "Frunk open", duration: 1900 },
        { phone: mediaPair("gnist", "car-4"), label: "Windows vented", duration: 1900 },
        { phone: mediaPair("gnist", "car-5"), label: "Climate on", duration: 1900 },
        { phone: mediaPair("gnist", "car-6"), label: "Sentry mode", duration: 2400 },
      ],
    },
    deviceShowcase: {
      title: "Designed for one-tap E-Ink control",
      subtitle:
        "No background polling, no animations, and one short vibration when the car confirms an action. Shown with a synthetic demo vehicle.",
      featured: [
        {
          image: mediaPair("gnist", "quick-controls"),
          label: "Quick controls",
          caption: "Swap any of the four home buttons with a long-press.",
          alt: "Gnist quick controls editor",
        },
        {
          image: mediaPair("gnist", "charging"),
          label: "Charging",
          caption: "Charge limit, current, and energy added in one quiet view.",
          alt: "Gnist charging screen",
        },
        {
          image: mediaPair("gnist", "bluetooth"),
          label: "Bluetooth phone key",
          caption: "Walk-up unlock and walk-away lock straight over BLE.",
          alt: "Gnist unlock on approach",
        },
      ],
      extra: [
        { image: mediaPair("gnist", "climate"), label: "Climate", alt: "Gnist climate screen" },
        { image: mediaPair("gnist", "controls"), label: "Controls", alt: "Gnist vehicle controls" },
        { image: mediaPair("gnist", "seats"), label: "Seat heaters", alt: "Gnist seat heaters" },
        { image: mediaPair("gnist", "location"), label: "Location", alt: "Gnist location screen" },
        { image: mediaPair("gnist", "media"), label: "Media", alt: "Gnist media controls" },
        { image: mediaPair("gnist", "car"), label: "Car details", alt: "Gnist car details" },
        { image: mediaPair("gnist", "schedule-warm"), label: "Schedule", alt: "Gnist warm schedule" },
        { image: mediaPair("gnist", "bluetooth-setup"), label: "Phone key setup", alt: "Gnist Bluetooth phone key setup" },
        { image: mediaPair("gnist", "welcome"), label: "First launch", alt: "Gnist first launch" },
        { image: mediaPair("gnist", "settings"), label: "Settings", alt: "Gnist settings" },
        { image: mediaPair("gnist", "units"), label: "Units", alt: "Gnist units configuration" },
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
      "Hvisk is distributed under GPL-3.0. It uses Signal's libsignal and RingRTC libraries.",
    status: "Active",
    latestRelease: { version: releases.hvisk },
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
          image: mediaPair("hvisk", "conversations"),
          label: "Conversations",
          caption: "Minimalist monochrome inbox matching Mudita Kompakt ergonomics.",
          alt: "Hvisk conversation list",
        },
        {
          image: mediaPair("hvisk", "conversation"),
          label: "Chat",
          caption: "Replies, reactions, delivery ticks, and inline media.",
          alt: "Hvisk conversation view",
        },
        {
          image: mediaPair("hvisk", "call"),
          label: "Voice calls",
          caption: "Encrypted one-to-one voice calls backed by RingRTC.",
          alt: "Hvisk active voice call",
        },
      ],
      extra: [
        { image: mediaPair("hvisk", "attachments"), label: "Voice note & file", alt: "Hvisk voice note and attachment" },
        { image: mediaPair("hvisk", "message-actions"), label: "Message actions", alt: "Hvisk message actions" },
        { image: mediaPair("hvisk", "group-details"), label: "Group details", alt: "Hvisk group details" },
        { image: mediaPair("hvisk", "new-group"), label: "New group", alt: "Hvisk new group" },
        { image: mediaPair("hvisk", "incoming-call"), label: "Incoming call", alt: "Hvisk incoming voice call" },
        { image: mediaPair("hvisk", "safety-number"), label: "Safety number", alt: "Hvisk safety number verification" },
        { image: mediaPair("hvisk", "search"), label: "Search", alt: "Hvisk search" },
        { image: mediaPair("hvisk", "settings"), label: "Settings", alt: "Hvisk settings" },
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
      "AtlifyKit Swift Package providing monochrome SwiftUI tokens, ticket format helpers, and BoltFFI XCFramework tooling.",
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
