import Image from "next/image";
import { priceAffixes } from "@/lib/currency";
import { CARD_SHADOW, DepartureDate, ExternalTripBadge, TripCardLink } from "@/components/trip-card/TripCardParts";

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
  /** Trip length in days; phones show 「・N 天」 beside the date. */
  durationDays?: number | null;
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
      </div>
      <div className="flex flex-1 flex-col gap-5 p-5 md:gap-8 md:p-6 max-md:gap-2 max-md:p-3.5">
        <div className="flex flex-1 flex-col gap-3 max-md:gap-1">
          <h3 className="text-xl font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:text-[15px] max-md:font-bold max-md:leading-[1.5] max-md:text-[#1C2433]">
            {trip.title}
          </h3>
          <p className="text-sm leading-[1.6] text-[#5B6574] max-md:line-clamp-2 max-md:text-[#5B6577] max-md:empty:hidden">
            {trip.description}
          </p>
        </div>
        {/* Phones: a partner trip's two-line left column (date, then its badge) sits centred against
            the price, like the theme／美安 cards; otherwise date and price share a baseline. */}
        <div
          className={`flex items-center justify-between gap-3 border-t border-[#C3C6D6] pt-3 max-md:border-[#EEF1F6] max-md:pt-2.5 ${
            trip.externalUrl ? "" : "max-md:items-baseline"
          }`}
        >
          {/* Same details as the desktop card; phones drop the TWD prefix, like the homepage cards. */}
          {/* Phones: 「2026/12/16 出發・5 天」, and under it the partner-site badge (same place as on the
              other trip cards); from md both wrappers drop out and the row is as before. */}
          <span className="flex min-w-0 flex-col items-start gap-1.5 md:contents">
            <span className="flex min-w-0 items-baseline whitespace-nowrap md:contents">
              <DepartureDate date={trip.departureDate} compactOnMobile />
              {trip.durationDays != null && trip.durationDays > 0 && (
                <span className="text-[13px] font-medium leading-none text-[#3A4557] md:hidden">
                  {trip.departureDate ? "・" : ""}
                  {trip.durationDays} 天
                </span>
              )}
            </span>
            {/* Phones: say up front that this card leaves for the partner's site (new tab). */}
            {trip.externalUrl && <ExternalTripBadge />}
          </span>
          {/* The floating LINE button never comes to rest on the price (FloatingActions). */}
          <div data-floating-keep-clear className="flex items-baseline gap-1">
            <span className="text-[13px] leading-6 text-[#002366] max-md:hidden">{prefix} </span>
            <span className="text-[25px] font-semibold leading-8 text-[#0053E0] max-md:text-xl max-md:font-bold max-md:leading-7">
              {trip.price}
            </span>
            <span className="text-[13px] leading-6 text-[#002366] max-md:text-[#5B6577]">{suffix}</span>
          </div>
        </div>
      </div>
    </TripCardLink>
  );
}
