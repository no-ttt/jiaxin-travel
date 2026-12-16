import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Trip card shadows (Figma 2701:9032): resting, and on hover a deeper one. Dark (主題) cards glow
 * green-gray on hover instead.
 */
export const CARD_SHADOW =
  "shadow-[0px_10px_28px_0px_rgba(8,28,58,0.07)] transition-shadow duration-200 hover:shadow-[0px_22px_40px_-2px_rgba(8,28,58,0.18)] focus-visible:shadow-[0px_22px_40px_-2px_rgba(8,28,58,0.18)]";
export const DARK_CARD_SHADOW =
  "shadow-[0px_10px_28px_0px_rgba(8,28,58,0.07)] transition-shadow duration-200 hover:shadow-[0px_22px_40px_-2px_#4E6A65] focus-visible:shadow-[0px_22px_40px_-2px_#4E6A65]";

/**
 * The whole card is one link: the trip page, or the partner's page in a new tab for
 * external-link trips.
 */
export function TripCardLink({
  tripCode,
  externalUrl,
  className,
  style,
  children,
}: {
  tripCode: string;
  externalUrl?: string | null;
  className: string;
  style?: React.CSSProperties;
  children: ReactNode;
}) {
  if (externalUrl) {
    return (
      <a href={externalUrl} target="_blank" rel="noopener noreferrer" className={className} style={style}>
        {children}
      </a>
    );
  }
  return (
    <Link href={`/trips/${encodeURIComponent(tripCode)}`} className={className} style={style}>
      {children}
    </Link>
  );
}

/**
 * Phones only: marks a card that opens the partner's site in a new tab, so the jump to another
 * website isn't a surprise. Desktop cards are unchanged (md:hidden).
 */
export function ExternalTripBadge({ className = "" }: { className?: string }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border border-[#D5DCE6] bg-white px-2 py-0.5 text-xs font-medium leading-[1.5] text-[#3A4557] md:hidden ${className}`}
    >
      合作行程・另開網站
      <svg aria-hidden="true" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
      </svg>
    </span>
  );
}

/** "2027-04-21" → "2027/04/21". */
const slashDate = (iso: string) => iso.slice(0, 10).replaceAll("-", "/");

/**
 * Design: 「2026/05/29 出發」— date 16px semibold, 出發 14px. Renders nothing without a date.
 * `compactOnMobile` (light cards only): phones (< md) get the mobile design's smaller 14px／12px.
 * `className` is added to the outer span (e.g. to hide it at one breakpoint).
 */
export function DepartureDate({
  date,
  dark = false,
  compactOnMobile = false,
  className,
}: {
  date?: string | null;
  dark?: boolean;
  compactOnMobile?: boolean;
  className?: string;
}) {
  if (!date) return <span className={className} />;
  const compact = compactOnMobile && !dark;
  return (
    <span className={`flex items-baseline gap-1.5 whitespace-nowrap${className ? ` ${className}` : ""}`}>
      <span
        className={`font-['TASA_Orbiter'] text-base font-semibold leading-none ${dark ? "text-white" : "text-[#002366]"}${
          compact ? " max-md:text-sm max-md:text-[#0B1E3F]" : ""
        }`}
      >
        {slashDate(date)}
      </span>
      <span
        className={`text-sm leading-none ${dark ? "text-[#A29DB0]" : "text-[#5B6574]"}${
          compact ? " max-md:text-[13px] max-md:text-[#5B6577]" : ""
        }`}
      >
        出發
      </span>
    </span>
  );
}
