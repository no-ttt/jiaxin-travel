"use client";

import { useFooter } from "@/lib/api/hooks/useCms";
import { priceAffixes } from "@/lib/currency";
import LineIcon from "@/components/ui/LineIcon";
import type { TripDetail } from "./types";

/**
 * Phones only (< 768px): bar fixed to the bottom with the price, LINE and 立即洽詢 (design「TripDetail」).
 * `data-mobile-bottom-bar` hides the site's floating LINE button on this page (globals.css): LINE is in
 * the bar instead. The page reserves the bar's 72px at its end (TripDetailView); the footer adds the
 * home-indicator inset.
 */
export default function MobileBookingBar({ trip }: { trip: TripDetail }) {
  // LINE is maintained in 網站頁尾設定 (same source as the header and menu buttons).
  const { data: footer } = useFooter();
  const lineHref = footer?.line_url ?? undefined;
  // Price written as on the search and home cards ("76,000 元起"); no suffix when there's no price.
  const { suffix } = priceAffixes(trip.currency);
  const hasPrice = trip.price !== "—";

  return (
    <div
      data-mobile-bottom-bar
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E8F0] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(15,40,90,0.10)] md:hidden print:hidden"
    >
      {/* 71px + the 1px top border = the 72px the page reserves. Side insets clear the notch in landscape. */}
      <div className="flex h-[71px] items-center gap-2.5 pl-[max(16px,env(safe-area-inset-left))] pr-[max(16px,env(safe-area-inset-right))]">
        {/* Price and 訂金 only (the departure date is at the top of the page): the line stays whole
            down to 360px wide, even with a 6-digit 訂金. */}
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-baseline gap-1 whitespace-nowrap">
            <span className="text-xl font-bold leading-[1.3] text-[#0053E0]">{trip.price}</span>
            {hasPrice && <span className="text-[13px] text-[#5B6577]">{suffix}</span>}
          </span>
          {trip.deposit !== "—" && (
            <span className="truncate text-[13px] leading-[1.5] text-[#3A4557]">訂金 {trip.deposit}/人</span>
          )}
        </div>
        {lineHref && (
          <a
            href={lineHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LINE 線上諮詢"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#06C755] text-white transition hover:bg-[#05b34c]"
          >
            <LineIcon size={34} />
          </a>
        )}
        {/* Same target as the 立即洽詢 button in the trip summary (external trips open the partner site,
            marked with ↗). Narrow phones (< 375px): a little narrower, to leave the price room. */}
        <a
          href={trip.externalUrl ?? `/contact?tripId=${encodeURIComponent(trip.id)}`}
          {...(trip.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="flex h-12 w-[132px] shrink-0 max-[374px]:w-[116px] items-center justify-center gap-1 rounded-xl bg-[#0053E0] text-base font-bold text-white transition hover:bg-[#0044b8]"
        >
          立即洽詢
          {trip.externalUrl && (
            <>
              <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
              </svg>
              <span className="sr-only">（另開合作網站）</span>
            </>
          )}
        </a>
      </div>
    </div>
  );
}
