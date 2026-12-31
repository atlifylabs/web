import React from "react";

type MarkKind = "atlify" | "skriv" | "tavle" | "lytt" | "gnist" | "hvisk";

export function LogoMark({
  kind,
  className = "h-7 w-7",
}: {
  kind: MarkKind;
  className?: string;
}) {
  switch (kind) {
    case "atlify":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" strokeWidth="3.5" />
          <path d="M18 47L32 16L46 47" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M23.5 36.5H40.5" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="32" cy="16" r="3" fill="currentColor" />
          <circle cx="18" cy="47" r="3" fill="currentColor" />
          <circle cx="46" cy="47" r="3" fill="currentColor" />
        </svg>
      );
    case "skriv":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" strokeWidth="3.5" />
          <path d="M16 20H48V40H27L16 48V20Z" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M24 28H40M24 34H34" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      );
    case "tavle":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" strokeWidth="3.5" />
          <rect x="15" y="17" width="34" height="30" rx="4" stroke="currentColor" strokeWidth="3.2" />
          <path d="M26 17V47M38 17V47M26 29H49" stroke="currentColor" strokeWidth="3" />
        </svg>
      );
    case "lytt":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" strokeWidth="3.5" />
          <circle cx="32" cy="32" r="15" stroke="currentColor" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="6" stroke="currentColor" strokeWidth="3.2" />
          <circle cx="32" cy="32" r="2" fill="currentColor" />
        </svg>
      );
    case "gnist":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" strokeWidth="3.5" />
          <path d="M35 14L20 35H32L29 50L44 29H32L35 14Z" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case "hvisk":
      return (
        <svg viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <rect x="4" y="4" width="56" height="56" rx="14" stroke="currentColor" strokeWidth="3.5" />
          <circle cx="32" cy="31" r="14" stroke="currentColor" strokeWidth="3.2" strokeDasharray="6 4" />
          <path d="M26 31C28 28 30 34 32 31C34 28 36 34 38 31" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}
