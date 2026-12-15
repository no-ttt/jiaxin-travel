import { priceAffixes } from "@/lib/currency";
import type { PublicTripCard } from "@/lib/api/types/trip";
import { CARD_SHADOW, DepartureDate, TripCardLink } from "@/components/trip-card/TripCardParts";

export default function MeianTripCard({ trip }: { trip: PublicTripCard }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  const image = trip.cover ? (trip.cover.variants.card ?? trip.cover.url) : null;

  return (
    // Partner (external) trips have no detail page here; the card opens the partner's page instead.
    <TripCardLink
      tripCode={trip.trip_code}
      externalUrl={trip.trip_type === "external" ? trip.external_url : null}
      className={`flex w-full max-w-[360px] cursor-pointer flex-col overflow-hidden rounded-2xl bg-white ${CARD_SHADOW}`}
    >
      <div className="relative h-64 w-full shrink-0 bg-[#ECF1FA]">
        {image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={image} alt={trip.product_name} className="absolute inset-0 h-full w-full object-cover" />
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 px-6 py-5">
        <h3 className="text-lg font-medium leading-6 text-[#1A1C1E]">{trip.product_name}</h3>
        {/* Design: one or two lines under the title. */}
        <p className="line-clamp-2 text-sm leading-[1.6] text-[#5B6574]">{trip.description}</p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] px-6 pb-5 pt-3">
        <DepartureDate date={trip.departure_date} />
        <div className="flex items-baseline gap-1">
          <span className="text-[13px] leading-6 text-[#002366]">{prefix} </span>
          <span className="text-[25px] font-semibold leading-8 text-[#0053E0]">
            {trip.price_from != null ? trip.price_from.toLocaleString() : "—"}
          </span>
          <span className="text-[13px] leading-6 text-[#002366]">{suffix}</span>
        </div>
      </div>
    </TripCardLink>
  );
}
