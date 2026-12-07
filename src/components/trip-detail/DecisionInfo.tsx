import Image from "next/image";
import { colorListMarkers } from "@/lib/listMarkerColor";
import type { TripDetail } from "./types";

/** Editor output often ends with blank paragraphs (extra Enter presses); they'd add empty lines above the price. */
function trimTrailingEmptyParagraphs(html: string): string {
  return html.replace(/(?:<p>(?:\s|&nbsp;|<br\s*\/?>)*<\/p>\s*)+$/i, "");
}

export default function DecisionInfo({ trip }: { trip: TripDetail }) {
  return (
    <div className="flex break-inside-avoid flex-col gap-3 pb-10">
      <h1 className="px-[5px] font-serif text-xl font-semibold leading-[1.45] text-[#090909]">
        {trip.coverHeadline || trip.title}
      </h1>

      <div className="flex flex-col items-stretch gap-4 rounded-[18px] border border-[#E0E3E8] bg-white p-2.5 shadow-[0px_8px_24px_0px_rgba(5,18,36,0.05)] sm:min-h-[292px] sm:flex-row">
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

          {trip.highlightsHtml && trip.highlights.length > 0 ? (
            <div
              className="trip-highlights pt-3 text-[15px] leading-[1.6] text-[#333] [overflow-wrap:anywhere]"
              dangerouslySetInnerHTML={{ __html: colorListMarkers(trimTrailingEmptyParagraphs(trip.highlightsHtml)) }}
            />
          ) : trip.highlights.length > 0 && (
            <ul className="flex flex-col gap-0.5 pt-3">
              {trip.highlights.map((highlight, index) => (
                <li key={`${index}-${highlight}`} className="flex items-center gap-1 text-[15px] leading-6 text-[#333] [overflow-wrap:anywhere]">
                  <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#0053E0]" />
                  {highlight}
                </li>
              ))}
            </ul>
          )}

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
