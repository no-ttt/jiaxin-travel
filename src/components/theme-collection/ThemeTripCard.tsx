import { priceAffixes } from "@/lib/currency";
import type { PublicTripCard } from "@/lib/api/types/trip";
import { DARK_CARD_SHADOW, DepartureDate, TripCardLink } from "@/components/trip-card/TripCardParts";

export default function ThemeTripCard({ trip }: { trip: PublicTripCard }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  const image = trip.cover ? (trip.cover.variants.card ?? trip.cover.url) : null;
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
      </div>
      <div className="flex min-h-[200px] flex-1 flex-col px-6 py-5 max-md:min-h-0 max-md:px-4 max-md:pb-[18px] max-md:pt-4">
        <div className="flex flex-1 flex-col gap-3 pb-6 max-md:gap-2 max-md:pb-3.5">
          <h3 className="text-lg font-medium leading-6 text-white max-md:line-clamp-2 max-md:text-[15px] max-md:font-bold max-md:leading-[1.5]">
            {trip.product_name}
          </h3>
          <p className="text-sm leading-[1.6] text-[#A29DB0] max-md:line-clamp-2 max-md:leading-[1.65] max-md:empty:hidden">
            {trip.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#292433] pt-3">
          <DepartureDate date={trip.departure_date} dark />
          <div className="flex items-baseline gap-1">
            <span className="text-[13px] leading-6 text-[#14D7B6] max-md:hidden">{prefix} </span>
            <span className="text-[25px] font-semibold leading-8 text-white max-md:text-xl max-md:font-bold">
              {trip.price_from != null ? trip.price_from.toLocaleString() : "—"}
            </span>
            <span className="text-[13px] leading-6 text-[#14D7B6] max-md:text-xs">{suffix}</span>
          </div>
        </div>
      </div>
    </TripCardLink>
  );
}
