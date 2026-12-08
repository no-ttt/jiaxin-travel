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

/** "2027-04-21" → "2027/04/21". */
const slashDate = (iso: string) => iso.slice(0, 10).replaceAll("-", "/");

/** Design: 「2026/05/29 出發」— date 16px semibold, 出發 14px. Renders nothing without a date. */
export function DepartureDate({ date, dark = false }: { date?: string | null; dark?: boolean }) {
  if (!date) return <span />;
  return (
    <span className="flex items-baseline gap-1.5 whitespace-nowrap">
      <span className={`font-['TASA_Orbiter'] text-base font-semibold leading-none ${dark ? "text-white" : "text-[#002366]"}`}>
        {slashDate(date)}
      </span>
      <span className={`text-sm leading-none ${dark ? "text-[#A29DB0]" : "text-[#5B6574]"}`}>出發</span>
    </span>
  );
}
