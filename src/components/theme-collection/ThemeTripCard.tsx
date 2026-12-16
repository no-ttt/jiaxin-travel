import { priceAffixes } from "@/lib/currency";
import type { PublicTripCard } from "@/lib/api/types/trip";
import { DARK_CARD_SHADOW, DepartureDate, ExternalTripBadge, TripCardLink } from "@/components/trip-card/TripCardParts";

export default function ThemeTripCard({ trip }: { trip: PublicTripCard }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  const image = trip.cover ? (trip.cover.variants.card ?? trip.cover.url) : null;
  const departures = trip.departure_count ?? 0;
  const externalUrl = trip.trip_type === "external" ? trip.external_url : null;

  return (
    // Partner (external) trips have no detail page here; the card opens the partner's page instead.
    <TripCardLink
      tripCode={trip.trip_code}
      externalUrl={externalUrl}
      className={`flex w-full cursor-pointer flex-col overflow-hidden rounded-2xl bg-[#14111A] max-md:border max-md:border-[#292433] ${DARK_CARD_SHADOW} max-md:shadow-[0_10px_24px_rgba(0,0,0,0.35)]`}
    >
      <div className="relative h-64 w-full shrink-0 bg-[#292433] max-md:h-[200px]">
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
          <span className="absolute bottom-3 left-3 flex h-[26px] items-center rounded-lg bg-[rgba(11,9,15,0.8)] px-2.5 text-xs font-medium text-white md:hidden">
            {departures} 個出發日
          </span>
        )}
      </div>
      <div className="flex min-h-[200px] flex-1 flex-col px-6 py-5 max-md:min-h-0 max-md:px-4 max-md:pb-[18px] max-md:pt-4">
        <div className="flex flex-1 flex-col gap-3 pb-6 max-md:gap-2 max-md:pb-3.5">
          {trip.image_summary && <span className="text-[13px] text-[#A29DB0] md:hidden">{trip.image_summary}</span>}
          <h3 className="text-lg font-medium leading-6 text-white max-md:line-clamp-2 max-md:text-base max-md:leading-[1.5]">
            {trip.product_name}
          </h3>
          <p className="text-sm leading-[1.6] text-[#A29DB0] max-md:line-clamp-2 max-md:leading-[1.65] max-md:empty:hidden">
            {trip.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#292433] pt-3">
          {/* Phones: partner trips say they open another website (md:contents keeps desktop as it was). */}
          <span className="flex min-w-0 flex-col items-start gap-1.5 md:contents">
            <DepartureDate date={trip.departure_date} dark />
            {externalUrl && <ExternalTripBadge className="border-white/25! bg-white/[0.06]! text-[#D9D4E3]!" />}
          </span>
          {/* The floating LINE button never comes to rest on the price (FloatingActions). */}
          <div data-floating-keep-clear className="flex items-baseline gap-1">
            <span className="text-[13px] leading-6 text-[#14D7B6] max-md:hidden">{prefix} </span>
            <span className="text-[25px] font-semibold leading-8 text-white max-md:text-[22px] max-md:font-bold">
              {trip.price_from != null ? trip.price_from.toLocaleString() : "—"}
            </span>
            <span className="text-[13px] leading-6 text-[#14D7B6] max-md:text-xs">{suffix}</span>
          </div>
        </div>
      </div>
    </TripCardLink>
  );
}
