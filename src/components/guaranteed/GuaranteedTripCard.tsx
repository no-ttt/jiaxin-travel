import { priceAffixes } from "@/lib/currency";
import type { PublicTripCard } from "@/lib/api/types/trip";
import { CARD_SHADOW, DepartureDate, ExternalTripBadge, TripCardLink } from "@/components/trip-card/TripCardParts";

export default function GuaranteedTripCard({ trip }: { trip: PublicTripCard }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  const image = trip.cover ? (trip.cover.variants.card ?? trip.cover.url) : null;
  const departures = trip.departure_count ?? 0;
  const externalUrl = trip.trip_type === "external" ? trip.external_url : null;

  return (
    // Partner (external) trips have no detail page here; the card opens the partner's page instead.
    <TripCardLink
      tripCode={trip.trip_code}
      externalUrl={externalUrl}
      className={`flex w-full max-w-[360px] cursor-pointer flex-col overflow-hidden rounded-2xl bg-white max-md:max-w-none max-md:border max-md:border-[#E6EBF2] ${CARD_SHADOW} max-md:shadow-[0_2px_12px_rgba(15,40,90,0.06)]`}
    >
      <div className="relative h-64 w-full shrink-0 bg-[#ECF1FA] max-md:h-[196px]">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={trip.product_name} className="absolute inset-0 h-full w-full object-cover" />
        )}
        {/* Phones (mobile design): 保證出團 mark and the next departure date over the photo. */}
        <span className="absolute left-2.5 top-2.5 flex h-[26px] items-center gap-1 rounded-full bg-[#0F6B43] px-2.5 text-xs font-bold text-white md:hidden">
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          </svg>
          保證出團
        </span>
        {trip.departure_date && (
          // The page's key fact, at the right edge where the floating LINE rests: kept clear of it too.
          <span
            data-floating-keep-clear
            className="absolute bottom-2.5 right-2.5 flex h-7 items-center gap-1.5 rounded-lg bg-white/95 px-2.5 text-xs font-bold text-[#0B1E3F] md:hidden"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#0053E0" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4" />
            </svg>
            {trip.departure_date.slice(0, 10).replaceAll("-", "/")} 出發
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 px-6 py-5 max-md:gap-2 max-md:p-3.5 max-md:pb-0">
        {(trip.image_summary || trip.badge) && (
          <div className="flex items-center justify-between gap-2 text-[13px] text-[#5B6577] md:hidden">
            <span>{trip.image_summary}</span>
            {trip.badge && (
              <span className={`shrink-0 font-bold ${trip.badge === "即將額滿" ? "text-[#B23A0B]" : "text-[#0053E0]"}`}>
                {trip.badge}
              </span>
            )}
          </div>
        )}
        <h3 className="text-lg font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:text-[15px] max-md:font-bold max-md:leading-[1.5]">
          {trip.product_name}
        </h3>
        <p className="text-sm leading-[1.6] text-[#5B6574] max-md:line-clamp-2 max-md:leading-[1.65] max-md:text-[#5B6577] max-md:empty:hidden">
          {trip.description}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] px-6 pb-5 pt-3 max-md:mx-3.5 max-md:mt-2 max-md:items-baseline max-md:border-[#EEF1F6] max-md:px-0 max-md:pb-3.5 max-md:pt-2.5">
        {/* Phones show the date on the photo and the number of departures here instead. */}
        {/* Partner trips also say they open another website. */}
        <span className="flex min-w-0 flex-col items-start gap-1.5 md:hidden">
          <span className="text-[13px] text-[#5B6577]">{departures > 0 ? `共 ${departures} 個出發日` : ""}</span>
          {externalUrl && <ExternalTripBadge />}
        </span>
        <span className="max-md:hidden md:contents">
          <DepartureDate date={trip.departure_date} />
        </span>
        {/* The floating LINE button never comes to rest on the price (FloatingActions). */}
        <div data-floating-keep-clear className="flex items-baseline gap-1">
          <span className="text-[13px] leading-6 text-[#002366] max-md:hidden">{prefix} </span>
          <span className="text-[25px] font-semibold leading-8 text-[#0053E0] max-md:text-xl max-md:font-bold">
            {trip.price_from != null ? trip.price_from.toLocaleString() : "—"}
          </span>
          <span className="text-[13px] leading-6 text-[#002366] max-md:text-xs max-md:text-[#5B6577]">{suffix}</span>
        </div>
      </div>
    </TripCardLink>
  );
}
