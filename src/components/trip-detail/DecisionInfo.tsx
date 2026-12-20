import Image from "next/image";
import { colorListMarkers } from "@/lib/listMarkerColor";
import { priceAffixes } from "@/lib/currency";
import type { TripDetail } from "./types";

/** Editor output often ends with blank paragraphs (extra Enter presses); they'd add empty lines above the price. */
function trimTrailingEmptyParagraphs(html: string): string {
  return html.replace(/(?:<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>\s*)+$/i, "");
}

/**
 * Admins type 「★ 」 at the start of a line. Marks the line and wraps its star, so phones can hang the
 * star at the left with the text in its own column (globals.css). Elsewhere it looks as typed.
 */
function markStarLines(html: string): string {
  return html.replace(
    /<p([^>]*)>((?:\s*<(?!\/|p\b|br\b)[^>]*>)*)((?:\s|&nbsp;)*[★☆](?:\s|&nbsp;)*)/gi,
    "<p data-star-line$1>$2<span data-star>$3</span>",
  );
}

/** 特色景點: the admin's formatted text when present, else the plain list. */
function HighlightsList({ trip, className = "" }: { trip: TripDetail; className?: string }) {
  if (trip.highlightsHtml && trip.highlights.length > 0) {
    return (
      <div
        className={`trip-highlights [overflow-wrap:anywhere] ${className}`}
        dangerouslySetInnerHTML={{ __html: markStarLines(colorListMarkers(trimTrailingEmptyParagraphs(trip.highlightsHtml))) }}
      />
    );
  }
  if (trip.highlights.length === 0) return null;
  return (
    <ul className={`flex flex-col gap-0.5 ${className}`}>
      {trip.highlights.map((highlight, index) => (
        <li key={`${index}-${highlight}`} className="flex items-center gap-1 [overflow-wrap:anywhere]">
          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0053E0]" />
          {highlight}
        </li>
      ))}
    </ul>
  );
}

/**
 * Phones (< 768px, design「TripDetail」): full-width cover photo, then 團號／狀態, the title, date
 * chips, 特色景點 and the price box. 立即洽詢 lives in the fixed bottom bar (MobileBookingBar).
 */
function MobileCover({ trip }: { trip: TripDetail }) {
  return (
    <>
      <div className="relative h-[260px] w-full md:hidden">
        {/* The phone page's LCP image: fetch it first. Same file as the desktop card's photo, so wider
            screens don't download anything extra. */}
        <Image
          src={trip.heroImage}
          alt={trip.title}
          fill
          sizes="100vw"
          loading="eager"
          fetchPriority="high"
          className="object-cover"
        />
        <span className="absolute left-4 top-4 flex h-[26px] items-center rounded-full bg-[rgba(6,18,42,0.62)] px-2.5 text-xs font-medium text-white">
          {trip.departureCity}出發：{trip.durationDays}天
        </span>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 pt-5 md:hidden">
        <span className="min-w-0 text-[13px] tracking-wide text-[#5B6577]">團號：{trip.groupCode}</span>
        {trip.status && (
          <span className="flex h-6 shrink-0 items-center rounded-full border border-[#E0E3E8] bg-[#ECF1FA] px-2.5 text-xs font-medium text-[#0053E0]">
            {trip.status}
          </span>
        )}
      </div>
    </>
  );
}

function MobileSummary({ trip }: { trip: TripDetail }) {
  // Written as on the search and home cards ("76,000 元起"), not the desktop "$ 76,000 售價".
  const { suffix } = priceAffixes(trip.currency);
  return (
    <div className="flex flex-col gap-3 px-5 pb-6 pt-3 md:hidden">
      <div className="flex flex-wrap gap-2 text-[13px] text-[#3A4557]">
        <span className="flex min-h-7 items-center rounded-lg bg-[#EEF3FA] px-2.5 py-1">
          {trip.startDate} {trip.departureCity}出發
        </span>
        <span className="flex min-h-7 items-center rounded-lg bg-[#EEF3FA] px-2.5 py-1">{trip.durationDays} 天</span>
      </div>

      {trip.tags.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          {trip.tags.map((tag) => (
            <span
              key={tag}
              className="rounded-[14px] border border-[#E0E3E8] bg-[#ECF1FA] px-2.5 py-[3px] text-xs font-medium text-[#002366]"
            >
              {tag}
            </span>
          ))}
        </div>
      )}

      <HighlightsList trip={trip} className="text-sm leading-[1.7] text-[#1C2433]" />

      <div className="mt-0.5 flex items-end justify-between gap-3 rounded-xl bg-[#F3F6FB] px-4 py-3.5">
        <div className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[13px] text-[#5B6577]">售價</span>
          <span className="flex items-baseline gap-1">
            <span className="text-[26px] font-semibold leading-[1.2] text-[#0053E0]">{trip.price}</span>
            {trip.price !== "—" && <span className="text-sm text-[#3A4557]">{suffix}</span>}
          </span>
        </div>
        <span className="shrink-0 pb-1 text-sm text-[#3A4557]">
          訂金 {trip.deposit}/人
        </span>
      </div>
    </div>
  );
}

export default function DecisionInfo({ trip }: { trip: TripDetail }) {
  return (
    <div className="flex break-inside-avoid flex-col gap-3 pb-10 max-md:gap-0 max-md:pb-0">
      <MobileCover trip={trip} />
      <h1 className="px-[5px] font-serif text-xl font-semibold leading-[1.45] text-[#090909] max-md:px-5 max-md:pt-3 max-md:text-justify max-md:text-xl max-md:text-[#0B1E3F] max-md:[text-spacing-trim:trim-start] max-md:[text-wrap-style:auto] max-md:[word-break:normal]">
        {trip.coverHeadline || trip.title}
      </h1>
      <MobileSummary trip={trip} />

      {/* Tablet / desktop summary card. */}
      <div className="flex flex-col items-stretch gap-4 rounded-[18px] border border-[#E0E3E8] bg-white p-2.5 shadow-[0px_8px_24px_0px_rgba(5,18,36,0.05)] sm:min-h-[292px] sm:flex-row max-md:hidden">
        <div className="relative h-[220px] w-full shrink-0 overflow-hidden rounded-2xl sm:h-auto sm:min-h-[272px] sm:w-[408px]">
          <Image src={trip.heroImage} alt={trip.title} fill className="object-cover" />
          <div className="absolute left-2.5 top-2.5 rounded-[10px] bg-[#002366] px-2 py-0.5">
            <span className="text-[13px] font-medium text-white">
              {trip.departureCity}出發：{trip.durationDays}天
            </span>
          </div>
        </div>

        <div className="flex min-w-0 flex-1 flex-col gap-1 py-2">
          <span className="text-[13px] tracking-wide text-[#535F71]">團號：{trip.groupCode}</span>

          {trip.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 py-1">
            {trip.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-[14px] border border-[#E0E3E8] bg-[#ECF1FA] px-2.5 py-[3px] text-xs font-medium text-[#002366]"
              >
                {tag}
              </span>
            ))}
          </div>
          )}

          <div className="flex flex-col gap-1 rounded-[10px] text-[15px] leading-[1.9] text-[#333]">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-[15px] text-[#333]">{trip.startDate}</span>
                <span className="text-[15px] text-[#333]">{trip.departureCity}出發</span>
              </div>
              <div className="h-[18px] w-px bg-[#E0E3E8]" />
              <div className="flex items-center gap-1">
                <span className="text-[15px] text-[#333]">{trip.durationDays}</span>
                <span className="text-[15px] text-[#333]">天</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <span className="text-[15px] text-[#333]">訂金</span>
                <span className="text-[15px] text-[#333]">{trip.deposit}/人</span>
              </div>
              {trip.status && <div className="h-[18px] w-px bg-[#E0E3E8]" />}
              {trip.status && (
                <span className="flex min-h-7 min-w-[78px] items-center justify-center rounded-[14px] border border-[#E0E3E8] bg-[#ECF1FA] px-2.5 text-[13px] font-medium leading-[1.5] text-[#0053E0]">
                  {trip.status}
                </span>
              )}
            </div>
          </div>

          <HighlightsList trip={trip} className="pt-3 text-[15px] leading-[1.6] text-[#333]" />

          <div className="flex flex-1 items-end justify-end gap-5 pr-[18px] pt-4">
            <div className="flex items-center gap-2">
              <span className="text-base text-[#E85B20]">$</span>
              <span className="text-[26px] font-semibold text-[#E85B20]">{trip.price}</span>
              <span className="text-base text-[#E85B20]">售價</span>
            </div>
            <a
              href={trip.externalUrl ?? `/contact?tripId=${encodeURIComponent(trip.id)}`}
              {...(trip.externalUrl ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="flex h-10 w-[120px] cursor-pointer items-center justify-center rounded-[10px] bg-[#0053E0] text-sm font-medium text-white transition hover:bg-[#0044b8]"
            >
              立即洽詢
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
