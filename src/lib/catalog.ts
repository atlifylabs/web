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
  compatibility?: { label: string; section: string };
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
      "Read and send SMS and MMS from your E-Ink phone or desktop. Start a reply on one screen and finish it on the other.",
    summary:
      "Pair your phone and computer with a QR code. Skriv syncs messages, attachments, read status and drafts over an encrypted peer-to-peer connection. Your phone still sends and receives SMS and MMS through your carrier.",
    platforms: ["E-Ink Android", "Windows", "macOS", "Linux"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: releases.skriv },
    repo: `https://github.com/${GITHUB_ORG}/skriv`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/skriv/releases/latest`,
    highlights: [
      "Read messages in high contrast on E-Ink, with no scrolling animations.",
      "Search all conversations with Ctrl+K and navigate by keyboard on Windows, macOS and Linux.",
      "Start a reply on your phone and keep editing it on your computer as the draft syncs.",
      "Attach photos, videos, voice notes and files to MMS messages.",
      "Choose Local / Direct only to disable relays. Pairing requires no account.",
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
          phone: mediaPair("skriv", "phone-chat"),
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
      title: "Your inbox on desktop",
      caption:
        "Read a conversation beside your inbox on Windows, macOS or Linux. Switch the site theme to preview light and dark modes.",
      image: mediaPair("skriv", "desktop"),
      label: "Skriv Desktop",
      alt: "Skriv Desktop with a conversation open beside the inbox",
    },
    spotlights: [
      {
        title: "Instant global search",
        description:
          "Press Ctrl+K to search messages on your computer and jump straight into a thread.",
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
      title: "Designed for E-Ink phones",
      subtitle:
        "High-contrast light and dark layouts with fine dividers and no scrolling animations.",
      featured: [
        {
          image: mediaPair("skriv", "phone-inbox"),
          label: "Inbox",
          caption: "Clean thread list with unread dots and pin indicators.",
          alt: "Skriv inbox on an E-Ink phone",
        },
        {
          image: mediaPair("skriv", "phone-chat"),
          label: "Conversation",
          caption: "High-contrast bubbles, attachments, and one-tap call action.",
          alt: "Skriv conversation on an E-Ink phone",
        },
        {
          image: mediaPair("skriv", "phone-sync"),
          label: "Desktop Sync",
          caption: "Pair once by scanning a QR code from Skriv Desktop.",
          alt: "Skriv desktop pairing on an E-Ink phone",
        },
      ],
      extra: [
        {
          image: mediaPair("skriv", "phone-group"),
          label: "Group MMS",
          caption: "Multi-recipient MMS with sender headers and reaction chips.",
          alt: "Group MMS in Skriv on an E-Ink phone",
        },
        {
          image: mediaPair("skriv", "phone-settings"),
          label: "Settings",
          caption: "Background delivery and direct sync options.",
          alt: "Skriv settings on an E-Ink phone",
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
      "Keep working offline. When peers reconnect, Tavle verifies and combines their changes.",
      "Enable stricter task assignment when only one person or agent should claim a task.",
      "Run an optional always-on replica to pass encrypted updates between peers.",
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
    installNote: "The installer gets the published release. The shared library, streaming and optional Heim audio backup shown here are in development. Desktop 0.1.0 users should install the update manually.",
    wave: "Wave 1",
    name: "Lytt",
    meaning: "Listen",
    category: "Music & Podcasts",
    tagline:
      "Your music, podcasts and audiobooks, ready for the train or the trail.",
    summary:
      "Listen to your files on a phone or computer without an account. In the shared library preview, paired devices see the same tracks. Stream from the other player or download just what you want to carry.",
    platforms: ["Desktop", "E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: releases.lytt },
    repo: `https://github.com/${GITHUB_ORG}/lytt`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/lytt/releases/latest`,
    highlights: [
      "Listen offline to files you already have.",
      "Follow podcasts in Discover on desktop. The paired phone shows available episodes before you download them.",
      "Pair the players in Settings → Devices. Use either screen to pause, skip or choose a track. Select Play here to move the sound.",
      "Set automatic download limits in Settings → Storage. Each player decides whether the other can change its settings.",
      "Approve Lytt audio in Heim, then enable it in Lytt to play backed-up tracks when the other player is asleep.",
    ],
    heroMedia: {
      kind: "sync",
      caption: "Shared library preview",
      frames: [
        {
          desktop: mediaPair("lytt", "desktop-library"),
          phone: mediaPair("lytt", "shared"),
          label: "Browse the same library",
          duration: 3500,
        },
        {
          desktop: mediaPair("lytt", "desktop-handoff"),
          phone: mediaPair("lytt", "stream"),
          label: "Control the phone from your computer or choose Play here to switch speakers",
          duration: 3000,
        },
        {
          desktop: mediaPair("lytt", "desktop-queue"),
          phone: mediaPair("lytt", "paired-queue"),
          label: "See the same queue and shuffle order on both screens",
          duration: 3000,
        },
        {
          desktop: mediaPair("lytt", "desktop-offline"),
          phone: mediaPair("lytt", "offline"),
          label: "See what’s saved on each device",
          duration: 3200,
        },
      ],
    },
    desktopShowcase: {
      title: "One library across devices",
      caption:
        "In the preview, a recording on your phone appears next to files on your computer. The source beside each track tells you where it can play from.",
      image: mediaPair("lytt", "desktop-library"),
      label: "Shared library preview",
      alt: "Seven tracks in Music with a phone recording and separate connection icons for the phone and Heim",
    },
    spotlights: [
      {
        title: "Find a track from any tab",
        description:
          "Select Search in the middle of the title bar or press Ctrl+K. Type part of a title, artist, show or playlist. Matches light up as you type. Use the arrow keys and Enter to open a result.",
        shot: {
          image: mediaPair("lytt", "desktop-search"),
          label: "Search the library",
          alt: "Lytt highlights Field in three results and selects Fjord crossing by Field studies",
        },
      },
      {
        title: "One menu for each track",
        description:
          "Right-click a row or open its … menu to like a track, add it to a playlist or choose when it plays. If the track is on another device, choose Download for offline.",
        shot: {
          image: mediaPair("lytt", "desktop-menu"),
          label: "Track options",
          alt: "The menu for a phone recording offers Play next, Play last in queue and Download for offline",
        },
      },
      {
        title: "Line up the next track",
        description:
          "Open the queue with Ctrl+5. Drag tracks to reorder them on both devices. Your picks play first, followed by the list under Next from. Shuffle, repeat and likes travel with you.",
        shot: {
          image: mediaPair("lytt", "desktop-queue"),
          label: "Desktop queue",
          alt: "A quiet morning is paused on the phone. The desktop queue shows Recording next, followed by Fjord crossing.",
        },
      },
      {
        title: "Choose what to take",
        description:
          "Long-press a track on your phone or choose Download for offline below the player. Select Offline to see what you can play when you lose the signal. Each device keeps its own downloads.",
        shot: {
          image: mediaPair("lytt", "desktop-offline"),
          label: "Offline on this computer",
          alt: "Lytt’s Offline filter shows only files saved on the computer",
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
          alt: "Lytt podcast episodes on an E-Ink phone with time remaining",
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
        { image: mediaPair("lytt", "saved"), label: "Downloaded", alt: "Now Playing shows a local copy of A quiet morning with its playback position preserved" },
        { image: mediaPair("lytt", "available"), label: "From Discover", alt: "A followed podcast episode is available to download on the paired computer" },
        { image: mediaPair("lytt", "actions"), label: "Track actions", alt: "Long-press a track to download it for offline playback or add it to the queue" },
        { image: mediaPair("lytt", "storage"), label: "Storage", alt: "Phone and computer settings for automatic downloads, storage limits and Heim backup" },
        { image: mediaPair("lytt", "music"), label: "Liked songs", alt: "Two liked songs on the phone. One is downloaded and one is on the computer." },
        { image: mediaPair("lytt", "books"), label: "Audiobooks", alt: "Lytt audiobook library" },
        { image: mediaPair("lytt", "shows"), label: "Shows", alt: "Lytt podcasts grouped by show" },
        { image: mediaPair("lytt", "podcast"), label: "Episodes", alt: "Episodes of Field Notes in Lytt" },
        { image: mediaPair("lytt", "lists"), label: "Playlists", alt: "Lytt playlists with track counts" },
        { image: mediaPair("lytt", "playlist"), label: "Coast walk", alt: "Coast walk playlist on an E-Ink phone" },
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
      "Keep encrypted changes on a home node so your phone and computer can sync at different times.",
    summary:
      "Run Heim on a computer you control. Your apps encrypt changes before sending them to Heim, then pick them up when they reconnect. Preview builds support Skriv drafts, Ark notes and Lytt listening progress. You can also approve Lytt audio separately to back up tracks and stream them when the original player is asleep.",
    platforms: ["Linux ARM64", "Linux x86_64", "macOS ARM64"],
    license: "Apache-2.0",
    status: "Developer preview",
    latestRelease: { version: releases.heim },
    repo: `https://github.com/${GITHUB_ORG}/heim`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/heim/releases/latest`,
    highlights: [
      "Clients encrypt their data before upload and keep the decryption keys.",
      "Heim 0.2 grants access to the whole node. In the setup preview, choose permissions for each app and collection.",
      "Set up your home in Heim on Android. On Windows, select apps together and approve their permissions on your phone. Enable sync separately in each app.",
      "Save a recovery kit in Heim on Android. It lets a replacement phone manage the same home and reconnect apps to their collections. Keep separate backups.",
      "Set a storage limit for encrypted records and leave room for the local database.",
      "Open Heim from a Windows app to manage access and check space. The Linux home service runs without a desktop and can show totals on an E-Ink display.",
    ],
    heroMedia: {
      kind: "desktop",
      caption: "Windows manager and Linux dashboard · Sample data",
      frames: [
        { desktop: mediaPair("heim", "windows-home"), label: "Check available storage in Heim for Windows", duration: 4600 },
        { desktop: mediaPair("heim", "windows-connect"), label: "Choose what this PC can access", duration: 4300 },
        { desktop: mediaPair("heim", "desktop-dashboard"), label: "View the local dashboard on Linux", duration: 4500 },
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
          "Choose Lytt progress, Lytt audio, Skriv drafts or Ark notes in Heim for Windows. Compare the code and approve the permissions on your phone. Turn on sync in each app when you’re ready.",
        shot: {
          image: mediaPair("heim", "windows-connect"),
          label: "Windows preview",
          alt: "Heim for Windows shows separate Lytt progress and audio permissions alongside Skriv drafts and Ark notes",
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
    category: "Bluetooth Phone Key",
    compatibility: { label: "Vehicle requirements", section: "architecture" },
    tagline:
      "Unlock a compatible car with your phone, even offline. Use the E-Ink remote to adjust the climate, check charging or lock the doors.",
    summary:
      "Gnist pairs your Android phone with a compatible car over Bluetooth. The phone key works offline without an account. Remote access beyond Bluetooth range requires a separate developer app and account.",
    platforms: ["E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Active",
    latestRelease: { version: releases.gnist },
    repo: `https://github.com/${GITHUB_ORG}/gnist`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/gnist/releases/latest`,
    highlights: [
      "Pair a phone key over Bluetooth and send signed commands directly to the car.",
      "Choose which paired cars unlock when you approach.",
      "See open doors, windows and charging status on a monochrome drawing of your car.",
      "Customize quick controls for climate, charging and other frequent actions.",
      "Limit spending on remote commands with a monthly cutoff.",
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
        { phone: mediaPair("gnist", "car-6"), label: "Parked monitoring", duration: 2400 },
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
    category: "Private Messaging & Calls",
    compatibility: { label: "Account requirements", section: "technical-notes" },
    tagline:
      "Send private messages and make voice calls from an E-Ink phone. A high-contrast inbox keeps unread conversations easy to find.",
    summary:
      "Link Hvisk to an existing messaging account to chat, share photos and make encrypted voice calls. Clear unread marks and a layout without animations make conversations easy to follow on E-Ink.",
    platforms: ["E-Ink Android"],
    license: "GPL-3.0",
    licenseNote:
      "Hvisk is an independent client distributed under GPL-3.0. See the project README for license details.",
    status: "Active",
    latestRelease: { version: releases.hvisk },
    repo: `https://github.com/${GITHUB_ORG}/hvisk`,
    releasesUrl: `https://github.com/${GITHUB_ORG}/hvisk/releases/latest`,
    highlights: [
      "Reply and react in private or group chats. Set a timer for disappearing messages.",
      "Send photos, files and voice notes, or make a one-to-one voice call.",
      "Keep messages encrypted on your phone with keys protected by Android Keystore.",
      "Link a phone first. You can make it your primary device later.",
      "Use the app without analytics or crash reporting.",
    ],
    quickstartTitle: "Build Rust core and Android APK",
    quickstartCode: `git clone https://github.com/atlifylabs/hvisk.git\ncd hvisk\n(cd rust/crates/still-ffi && boltffi pack android --release)\ngradle assembleRelease`,
    deviceShowcase: {
      title: "Messages and calls on E-Ink",
      subtitle:
        "Plain rows, crisp contrast, and encrypted local storage. Captured in monochrome with made-up conversations.",
      featured: [
        {
          image: mediaPair("hvisk", "conversations"),
          label: "Conversations",
          caption: "A monochrome inbox with clear unread marks.",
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
          caption: "Make encrypted one-to-one voice calls.",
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
    tagline: "Browse, verify and install Android apps on an E-Ink phone without an account.",
    summary:
      "Kilde checks downloads against signed release information before asking Android to install or update an app.",
    platforms: ["E-Ink Android", "Android"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Browse the catalog without signing in or enabling tracking.",
      "Check file hashes and signatures on your device.",
      "Use a high-contrast layout on E-Ink or a standard Android layout.",
    ],
  },
  {
    slug: "ark",
    wave: "Wave 3",
    name: "Ark",
    meaning: "Paper",
    category: "Local-First Notes & Docs",
    replaces: "Cloud Docs",
    tagline: "Write Markdown notes offline and review revisions across devices.",
    summary:
      "Ark keeps your notes on your device. Add Heim to share revisions with another device, even if the two are online at different times.",
    platforms: ["Desktop", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Review both versions when two devices change a note independently.",
      "Search your notes locally and export plain Markdown.",
      "Read and write in light or dark mode.",
    ],
  },
  {
    slug: "hvelv",
    wave: "Wave 3",
    name: "Hvelv",
    meaning: "Vault",
    category: "Encrypted P2P File Vault",
    replaces: "Cloud Drive",
    tagline: "Keep files in an encrypted peer-to-peer vault with optional storage on Heim.",
    summary:
      "Hvelv transfers folders and large files between your devices. It encrypts files before sending them and resumes interrupted transfers.",
    platforms: ["Desktop", "CLI", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Avoid transferring the same chunks twice.",
      "Keep an encrypted copy on your own Heim node.",
      "Hold the keys on your devices.",
    ],
  },
  {
    slug: "brev",
    wave: "Wave 3",
    name: "Brev",
    meaning: "Letter",
    category: "Offline-First Mail Client",
    replaces: "Cloud Mail",
    tagline: "Read and draft mail offline on E-Ink phones and desktops.",
    summary:
      "Brev keeps a local copy of your mail for offline reading and search. Use keyboard shortcuts on desktop and a monochrome reading view on E-Ink.",
    platforms: ["Desktop", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Connect directly to your provider over IMAP or JMAP.",
      "Sync drafts and message status peer to peer.",
      "Look up contacts locally with Folk.",
    ],
  },
  {
    slug: "tid",
    wave: "Wave 3",
    name: "Tid",
    meaning: "Time",
    category: "Local-First Calendar",
    replaces: "Cloud Calendar",
    tagline: "Check your calendar offline and sync schedules directly between devices.",
    summary:
      "Tid keeps a local calendar on your phone and desktop. Share events peer to peer or connect an existing CalDAV calendar.",
    platforms: ["Desktop", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "View your schedule without a network connection.",
      "Sync changes directly between your devices.",
      "Choose light or dark mode on desktop.",
    ],
  },
  {
    slug: "folk",
    wave: "Wave 3",
    name: "Folk",
    meaning: "People",
    category: "Private Address Book",
    replaces: "Cloud Contacts",
    tagline: "Keep a private address book for messaging and mail.",
    summary:
      "Folk stores contacts on your devices and syncs changes over encrypted peer-to-peer connections. Look up names and addresses locally in Skriv and Brev.",
    platforms: ["Desktop", "E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Import and export standard vCards.",
      "Sync contacts directly between your phone and computer.",
      "Connect a CardDAV address book when you need one.",
    ],
  },
  {
    slug: "glimt",
    wave: "Wave 3",
    name: "Glimt",
    meaning: "Glimpse",
    category: "Encrypted Photo Archive",
    replaces: "Cloud Photos",
    tagline: "Back up full-resolution photos to your own devices and browse them offline.",
    summary:
      "Glimt encrypts photos on your phone before sending them to your computer or Heim node. Browse your archive from a local gallery.",
    platforms: ["Desktop", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Planned",
    highlights: [
      "Copy photos over a local network or a direct peer-to-peer connection.",
      "Keep encrypted backups on Heim.",
      "Browse your gallery in light or dark mode.",
    ],
  },
  {
    slug: "bil",
    wave: "Wave 4",
    name: "Bil",
    meaning: "Car",
    category: "Open Multi-Make Vehicle Control",
    replaces: "Connected Car Apps",
    tagline: "An offline vehicle remote and Bluetooth phone key for multiple makes.",
    summary:
      "Bil builds on Gnist’s phone key and vehicle controls. The project would support different makes through a shared interface for E-Ink phones and other mobile devices.",
    platforms: ["E-Ink Android", "Android", "iOS"],
    license: "Apache-2.0",
    status: "Reserved",
    highlights: [
      "Connect directly to supported vehicles over Bluetooth.",
      "Use the same controls on E-Ink and standard mobile displays.",
      "Keep vehicle data on your device.",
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
    layer: "Device pairing & sync",
    description:
      "Rust libraries for device identity, peer-to-peer sync, desktop interfaces and signed updates across Atlify apps.",
    repo: `https://github.com/${GITHUB_ORG}/sdk`,
    license: "Apache-2.0",
  },
  {
    name: "android",
    layer: "E-Ink & Android",
    description:
      "Shared Android components for E-Ink displays, phone and tablet layouts, QR scanning and background services.",
    repo: `https://github.com/${GITHUB_ORG}/android`,
    license: "Apache-2.0",
  },
  {
    name: "apple",
    layer: "iOS & macOS",
    description:
      "Shared Swift tools for iOS and macOS apps, including themes, pairing ticket checks and log redaction.",
    repo: `https://github.com/${GITHUB_ORG}/apple`,
    license: "Apache-2.0",
  },
  {
    name: "web",
    layer: "Website & downloads",
    description:
      "The Atlify website, shared UI components, live network status and app downloads.",
    repo: `https://github.com/${GITHUB_ORG}/web`,
    license: "Apache-2.0",
  },
  {
    name: "relay",
    layer: "Atlify network relays",
    description:
      "Self-hosted relays that carry encrypted traffic when devices on the Atlify network can’t connect directly.",
    repo: `https://github.com/${GITHUB_ORG}/relay`,
    license: "Apache-2.0",
  },
  {
    name: "standards",
    layer: "Design & protocols",
    description:
      "Design guidelines, protocol specifications, engineering practices and the Atlify roadmap.",
    repo: `https://github.com/${GITHUB_ORG}/standards`,
    license: "Apache-2.0",
  },
];
