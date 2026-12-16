import { priceAffixes } from "@/lib/currency";
import type { PublicTripCard } from "@/lib/api/types/trip";
import { CARD_SHADOW, DepartureDate, ExternalTripBadge, TripCardLink } from "@/components/trip-card/TripCardParts";

export default function MeianTripCard({ trip }: { trip: PublicTripCard }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  const image = trip.cover ? (trip.cover.variants.card ?? trip.cover.url) : null;
  const departures = trip.departure_count ?? 0;
  const externalUrl = trip.trip_type === "external" ? trip.external_url : null;

  return (
    // Partner (external) trips have no detail page here; the card opens the partner's page instead.
    <TripCardLink
      tripCode={trip.trip_code}
      externalUrl={externalUrl}
      className={`flex w-full max-w-[360px] cursor-pointer flex-col overflow-hidden rounded-2xl bg-white max-md:max-w-none ${CARD_SHADOW}`}
    >
      <div className="relative h-64 w-full shrink-0 bg-[#ECF1FA] max-md:h-[200px]">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={trip.product_name} className="absolute inset-0 h-full w-full object-cover" />
        )}
        {/* Phones (mobile design): badge and departure count over the photo. */}
        {trip.badge && (
          <span
            className={`absolute left-3 top-3 flex h-6 items-center rounded-full px-2.5 text-xs font-bold text-white md:hidden ${
              trip.badge === "即將額滿" ? "bg-[#C2410C]" : "bg-[#0053E0]"
            }`}
          >
            {trip.badge}
          </span>
        )}
        {departures > 0 && (
          <span className="absolute bottom-3 left-3 flex h-[26px] items-center gap-1.5 rounded-lg bg-[rgba(11,30,63,0.82)] px-2.5 text-xs font-medium text-white md:hidden">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            {departures} 個出發日
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 px-6 py-5 max-md:gap-1.5 max-md:p-4 max-md:pb-0">
        {trip.image_summary && <span className="text-[13px] text-[#5B6577] md:hidden">{trip.image_summary}</span>}
        <h3 className="text-lg font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:text-base max-md:font-bold max-md:leading-[1.5]">
          {trip.product_name}
        </h3>
        {/* Design: one or two lines under the title. */}
        <p className="line-clamp-2 text-sm leading-[1.6] text-[#5B6574] max-md:leading-[1.65] max-md:text-[#5B6577] max-md:empty:hidden">
          {trip.description}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] px-6 pb-5 pt-3 max-md:mx-4 max-md:mt-3 max-md:border-[#E3E8F0] max-md:px-0 max-md:pb-4">
        {/* Phones: partner trips say they open another website (md:contents keeps desktop as it was). */}
        <span className="flex min-w-0 flex-col items-start gap-1.5 md:contents">
          <DepartureDate date={trip.departure_date} compactOnMobile />
          {externalUrl && <ExternalTripBadge />}
        </span>
        {/* The floating LINE button never comes to rest on the price (FloatingActions). */}
        <div data-floating-keep-clear className="flex items-baseline gap-1">
          <span className="text-[13px] leading-6 text-[#002366] max-md:hidden">{prefix} </span>
          <span className="text-[25px] font-semibold leading-8 text-[#0053E0] max-md:text-[22px] max-md:font-bold">
            {trip.price_from != null ? trip.price_from.toLocaleString() : "—"}
          </span>
          <span className="text-[13px] leading-6 text-[#002366] max-md:text-xs max-md:text-[#5B6577]">{suffix}</span>
        </div>
      </div>
    </TripCardLink>
  );
}
