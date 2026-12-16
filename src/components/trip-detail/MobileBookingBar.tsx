"use client";

import { useFooter } from "@/lib/api/hooks/useCms";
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
  // Design: the date without its year (MM/DD), so the line still fits beside LINE and 立即洽詢.
  const shortDate = trip.startDate.replace(/^\d{4}\//, "");

  return (
    <div
      data-mobile-bottom-bar
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E8F0] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(15,40,90,0.10)] md:hidden print:hidden"
    >
      {/* 71px + the 1px top border = the 72px the page reserves. Side insets clear the notch in landscape. */}
      <div className="flex h-[71px] items-center gap-2.5 pl-[max(16px,env(safe-area-inset-left))] pr-[max(16px,env(safe-area-inset-right))]">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-baseline gap-1 whitespace-nowrap text-[#0053E0]">
            <span className="text-sm font-bold">$</span>
            <span className="text-xl font-bold leading-[1.3]">{trip.price}</span>
            <span className="text-xs text-[#5B6577]">售價</span>
          </span>
          <span className="truncate text-[11px] leading-[1.5] text-[#5B6577]">
            {shortDate && `${shortDate} 出發・`}訂金 {trip.deposit}/人
          </span>
        </div>
        {lineHref && (
          <a
            href={lineHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LINE 線上諮詢"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#06C755] text-[11px] font-extrabold text-white transition hover:bg-[#05b34c]"
          >
            LINE
          </a>
        )}
        {/* Same target as the 立即洽詢 button in the trip summary (external trips open the partner site).
            Narrow phones (< 375px): a little narrower, so the 訂金 line isn't cut off. */}
        <a
          href={trip.externalUrl ?? `/contact?tripId=${encodeURIComponent(trip.id)}`}
          {...(trip.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="flex h-12 w-[132px] shrink-0 max-[374px]:w-[116px] items-center justify-center rounded-xl bg-[#0053E0] text-base font-bold text-white transition hover:bg-[#0044b8]"
        >
          立即洽詢
        </a>
      </div>
    </div>
  );
}
