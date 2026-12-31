import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Atlify Labs — SaaS for Humans",
  description:
    "Open-source, offline-first, peer-to-peer software written in Rust for E-Ink phones, fast native desktops, and mobile devices over Iroh.",
  metadataBase: new URL("https://atlify.com"),
  icons: {
    icon: "/logos/atlify.svg",
  },
  openGraph: {
    title: "Atlify Labs — SaaS for Humans",
    description:
      "Open-source, offline-first, peer-to-peer software written in Rust for E-Ink phones and fast native desktops over Iroh.",
    url: "https://atlify.com",
    siteName: "Atlify Labs",
    type: "website",
  },
};

const THEME_INIT_SCRIPT = `
(function() {
  try {
    var m = localStorage.getItem('atlify-theme') || 'system';
    var dark = m === 'dark' || (m === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (dark) document.documentElement.classList.add('dark');
  } catch (_) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={`${geistSans.variable} ${geistMono.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-screen antialiased selection:bg-[var(--accent-blue)]/20">
        {children}
      </body>
    </html>
  );
}
