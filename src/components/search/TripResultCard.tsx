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
  /** Phones: e.g. 即將額滿, over the photo. */
  badge?: string | null;
  /** Phones: e.g. 「台北出發・5天」 above the title. */
  imageSummary?: string | null;
};

export default function TripResultCard({ trip }: { trip: TripResult }) {
  const { prefix, suffix } = priceAffixes(trip.currency);
  return (
    // Phones: photo on top, text below; side by side from md up. The whole card is the link.
    <TripCardLink
      tripCode={trip.id}
      externalUrl={trip.externalUrl}
      className={`flex cursor-pointer flex-col overflow-hidden rounded-2xl bg-white md:flex-row ${CARD_SHADOW} max-md:border max-md:border-[#E6EBF2] max-md:shadow-[0_2px_12px_rgba(15,40,90,0.06)]`}
    >
      {/* Phones: 16:9 photo (201px tall at 390 wide, as in the mobile design). */}
      <div className="relative aspect-video w-full shrink-0 md:aspect-auto md:h-64 md:w-[360px]">
        {trip.image ? (
          <Image src={trip.image} alt={trip.title} fill sizes="(min-width: 768px) 360px, 100vw" className="object-cover" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#E0E3E8] text-sm text-[#94969C]">
            無圖片
          </div>
        )}
        {trip.badge && (
          <span
            className={`absolute left-2.5 top-2.5 flex h-6 items-center rounded-full px-2.5 text-xs font-bold text-white md:hidden ${
              trip.badge === "即將額滿" ? "bg-[#C2410C]" : "bg-[#0053E0]"
            }`}
          >
            {trip.badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5 md:gap-8 md:p-6 max-md:gap-2 max-md:p-3.5">
        {/* Phones (mobile design 03): 出發地・天數 and the date above the title. */}
        {(trip.imageSummary || trip.departureDate) && (
          <div className="flex items-baseline justify-between gap-3 text-xs text-[#5B6577] md:hidden">
            <span className="min-w-0 truncate">{trip.imageSummary}</span>
            <DepartureDate date={trip.departureDate} compactOnMobile />
          </div>
        )}
        <div className="flex flex-1 flex-col gap-3 max-md:gap-1">
          <h3 className="text-xl font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:text-[15px] max-md:font-bold max-md:leading-[1.5] max-md:text-[#1C2433]">
            {trip.title}
          </h3>
          <p className="text-sm leading-[1.6] text-[#5B6574] max-md:line-clamp-2 max-md:text-[13px] max-md:text-[#5B6577] max-md:empty:hidden">
            {trip.description}
          </p>
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] pt-3 max-md:items-baseline max-md:border-[#EEF1F6] max-md:pt-2.5">
          <DepartureDate date={trip.departureDate} className="max-md:hidden" />
          {/* Phones: the trip code where desktop shows the date. */}
          <span className="min-w-0 truncate font-['TASA_Orbiter'] text-[11px] text-[#5B6577] md:hidden">{trip.id}</span>
          <div className="flex items-baseline gap-1">
            <span className="text-[13px] leading-6 text-[#002366] max-md:text-xs max-md:text-[#5B6577]">{prefix} </span>
            <span className="text-[25px] font-semibold leading-8 text-[#0053E0] max-md:text-xl max-md:font-bold max-md:leading-7">
              {trip.price}
            </span>
            <span className="text-[13px] leading-6 text-[#002366] max-md:text-xs max-md:text-[#5B6577]">{suffix}</span>
          </div>
        </div>
      </div>
    </TripCardLink>
  );
}
