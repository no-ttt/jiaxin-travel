import type { TripDetail } from "./types";

/**
 * Phones only (< 768px): bar fixed to the bottom with the price and 立即洽詢 (design「TripDetail」).
 * `data-mobile-bottom-bar` lets the site's floating LINE button move above it (globals.css), and the
 * page reserves 72px + the home-indicator inset at its end (TripDetailView).
 */
export default function MobileBookingBar({ trip }: { trip: TripDetail }) {
  return (
    <div
      data-mobile-bottom-bar
      className="fixed inset-x-0 bottom-0 z-30 border-t border-[#E3E8F0] bg-white pb-[env(safe-area-inset-bottom)] shadow-[0_-6px_20px_rgba(15,40,90,0.10)] md:hidden print:hidden"
    >
      {/* 71px + the 1px top border = the 72px the page reserves. */}
      <div className="flex h-[71px] items-center gap-2.5 px-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <span className="flex items-baseline gap-1 whitespace-nowrap text-[#0053E0]">
            <span className="text-sm font-bold">$</span>
            <span className="text-xl font-bold leading-[1.3]">{trip.price}</span>
            <span className="text-xs text-[#5B6577]">售價</span>
          </span>
          <span className="truncate text-[11px] leading-[1.5] text-[#5B6577]">
            {trip.startDate && `${trip.startDate} 出發・`}訂金 {trip.deposit}/人
          </span>
        </div>
        {/* Same target as the 立即洽詢 button in the trip summary (external trips open the partner site). */}
        <a
          href={trip.externalUrl ?? `/contact?tripId=${encodeURIComponent(trip.id)}`}
          {...(trip.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="flex h-12 w-[132px] shrink-0 items-center justify-center rounded-xl bg-[#0053E0] text-base font-bold text-white transition hover:bg-[#0044b8]"
        >
          立即洽詢
        </a>
      </div>
    </div>
  );
}
