import Image from "next/image";
import { priceAffixes } from "@/lib/currency";
import { CARD_SHADOW, DepartureDate, TripCardLink } from "@/components/trip-card/TripCardParts";

export type TripResult = {
  /** Trip code — the detail page route segment. */
  id: string;
  image: string | null;
  title: string;
  description: string;
  price: string;
  currency?: string | null;
  /** External-link trips open the partner site in a new tab. */
  externalUrl?: string | null;
  /** Next departure (YYYY-MM-DD), shown as 「出發」. */
  departureDate?: string | null;
};

export default function TripResultCard({ trip }: { trip: TripResult }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  return (
    // Phones: photo on top, text below; side by side from md up. The whole card is the link.
    <TripCardLink
      tripCode={trip.id}
      externalUrl={trip.externalUrl}
      className={`flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white md:flex-row ${CARD_SHADOW}`}
    >
      <div className="relative h-52 w-full shrink-0 sm:h-64 md:w-[360px]">
        {trip.image ? (
          <Image src={trip.image} alt={trip.title} fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#E0E3E8] text-sm text-[#94969C]">
            無圖片
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5 md:gap-8 md:p-6">
        <div className="flex flex-1 flex-col gap-3">
          <h3 className="text-xl font-medium leading-6 text-[#1A1C1E]">{trip.title}</h3>
          <p className="text-sm leading-[1.6] text-[#5B6574]">{trip.description}</p>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] pt-3">
          <DepartureDate date={trip.departureDate} />
          <div className="flex items-baseline gap-1">
            <span className="text-[13px] leading-6 text-[#002366]">{prefix} </span>
            <span className="text-[25px] font-semibold leading-8 text-[#0053E0]">{trip.price}</span>
            <span className="text-[13px] leading-6 text-[#002366]">{suffix}</span>
          </div>
        </div>
      </div>
    </TripCardLink>
  );
}
