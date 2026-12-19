import { priceAffixes } from "@/lib/currency";
import type { PublicTripCard } from "@/lib/api/types/trip";
import { CARD_SHADOW, DepartureDate, TripCardLink } from "@/components/trip-card/TripCardParts";

export default function MeianTripCard({ trip }: { trip: PublicTripCard }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  const image = trip.cover ? (trip.cover.variants.card ?? trip.cover.url) : null;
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
      </div>
      <div className="flex flex-1 flex-col gap-3 px-6 py-5 max-md:gap-1.5 max-md:p-4 max-md:pb-0">
        <h3 className="text-lg font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:text-[15px] max-md:font-bold max-md:leading-[1.5]">
          {trip.product_name}
        </h3>
        {/* Design: one or two lines under the title. */}
        <p className="line-clamp-2 text-sm leading-[1.6] text-[#5B6574] max-md:leading-[1.65] max-md:text-[#5B6577] max-md:empty:hidden">
          {trip.description}
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] px-6 pb-5 pt-3 max-md:mx-4 max-md:mt-3 max-md:border-[#E3E8F0] max-md:px-0 max-md:pb-4">
        <DepartureDate date={trip.departure_date} compactOnMobile />
        <div className="flex items-baseline gap-1">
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
