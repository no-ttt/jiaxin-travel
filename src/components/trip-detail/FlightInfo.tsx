import type { FlightLeg } from "./types";

// Time and city sit in their own columns so they line up across rows (times right next to their city).
const cell = "h-12 px-2 align-middle";

function FlightRow({ flight }: { flight: FlightLeg }) {
  return (
    <tr className="break-inside-avoid border-t border-[#E0E3E8] first:border-t-0">
      <td className={`${cell} text-center text-[13px] font-medium text-[#090909]`}>{flight.date}</td>
      <td className={`${cell} text-center`}>
        <span className="flex flex-wrap items-baseline justify-center gap-x-2">
          <span className="text-[13px] text-[#090909]">{flight.airline}</span>
          <span className="text-[13px] font-semibold text-[#535F71]">{flight.flightNumber}</span>
        </span>
      </td>
      <td className={`${cell} pl-6 text-left text-base font-semibold text-[#090909]`}>{flight.departTime}</td>
      <td className={`${cell} text-left text-sm text-[#090909]`}>{flight.departCity}</td>
      <td className={`${cell} text-center text-sm text-[#535F71]`}>→</td>
      <td className={`${cell} pl-6 text-left`}>
        <span className="flex items-center gap-1.5">
          <span className="text-base font-semibold text-[#090909]">{flight.arriveTime}</span>
          {flight.nextDay && (
            <span className="flex h-[22px] w-[30px] shrink-0 items-center justify-center rounded-[11px] bg-[#ECF1FA] text-xs font-medium text-[#0053E0]">
              ＋1
            </span>
          )}
        </span>
      </td>
      <td className={`${cell} text-left text-sm text-[#090909]`}>{flight.arriveCity}</td>
    </tr>
  );
}

/** Phones (< 768px, design「TripDetail」): one card per leg instead of the wide table. Airport names
 * and the airline are 13px, the smallest size phones use for information. */
function FlightCard({ flight }: { flight: FlightLeg }) {
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-[#E3E8F0] p-3.5">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px]">
        <span className="font-medium text-[#3A4557]">{flight.date}</span>
        <span className="ml-auto text-[#5B6577]">
          {flight.airline} <span className="font-semibold">{flight.flightNumber}</span>
        </span>
      </div>
      {/* The plane column is a fixed 56px so the times get the room: "＋1 07:20" stays on one line
          down to 360px wide. */}
      <div className="grid grid-cols-[minmax(0,1fr)_56px_minmax(0,1fr)] items-start gap-2">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="sr-only">起飛</span>
          <span className="whitespace-nowrap text-xl font-semibold leading-[1.2] text-[#0B1E3F]">{flight.departTime}</span>
          <span className="text-[13px] leading-[1.5] text-[#3A4557]">{flight.departCity}</span>
        </div>
        <div className="flex items-center gap-1 pt-3" aria-hidden="true">
          <span className="flex-1 border-t border-dashed border-[#B8C4D6]" />
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#0053E0" strokeWidth="1.8" strokeLinejoin="round" className="shrink-0">
            <path d="M2 13l7-1 4-8h2l-1 8 6 1v2l-6 1 1 5h-2l-4-5-7-1z" />
          </svg>
          <span className="flex-1 border-t border-dashed border-[#B8C4D6]" />
        </div>
        <div className="flex min-w-0 flex-col items-end gap-1 text-right">
          <span className="sr-only">抵達</span>
          <span className="flex flex-wrap items-center justify-end gap-x-1.5">
            {flight.nextDay && (
              <span className="flex h-5 items-center whitespace-nowrap rounded-full bg-[#ECF1FA] px-1.5 text-xs font-medium text-[#0053E0]">
                ＋1
              </span>
            )}
            <span className="whitespace-nowrap text-xl font-semibold leading-[1.2] text-[#0B1E3F]">{flight.arriveTime}</span>
          </span>
          <span className="text-[13px] leading-[1.5] text-[#3A4557]">{flight.arriveCity}</span>
        </div>
      </div>
    </li>
  );
}

export default function FlightInfo({ flights, note }: { flights: FlightLeg[]; note?: string }) {
  const th = "h-[42px] px-2 text-center text-[13px] font-medium text-[#535F71]";
  return (
    <section
      id="flights"
      className="flex scroll-mt-28 flex-col gap-[18px] pt-10 max-md:scroll-mt-[calc(var(--header-height)+52px)] max-md:gap-3.5 max-md:border-t-8 max-md:border-[#F3F6FB] max-md:px-5 max-md:py-6"
    >
      <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-xl max-md:leading-[1.4]">航程資訊</h2>
      {/* 後台「航程備註」; nothing is shown when it's empty. Phones show it under the flights. */}
      {note?.trim() && (
        <p className="flex min-h-[42px] items-center whitespace-pre-line text-[13px] text-[#535F71] max-md:order-last max-md:min-h-0 max-md:leading-[1.6]">
          {note.trim()}
        </p>
      )}

      <ul className="flex flex-col gap-3 md:hidden">
        {flights.map((flight, i) => (
          <FlightCard key={`${flight.flightNumber}-${i}`} flight={flight} />
        ))}
      </ul>

      <div className="overflow-x-auto rounded-[14px] bg-white shadow-[0px_8px_24px_0px_rgba(5,18,36,0.05)] print:border print:border-[#E0E3E8] max-md:hidden">
        <table className="w-full min-w-[850px] border-collapse">
          <colgroup>
            <col className="w-[130px]" />
            <col className="w-[180px]" />
            <col className="w-[84px]" />
            <col />
            <col className="w-[48px]" />
            <col className="w-[118px]" />
            <col />
          </colgroup>
          <thead>
            <tr className="border-b border-[#E0E3E8] bg-[#ECF1FA]">
              <th className={th}>班機日期</th>
              <th className={th}>航空公司／航班編號</th>
              <th colSpan={2} className={th}>起飛時間及城市</th>
              <th className="h-[42px]" />
              <th colSpan={2} className={th}>抵達時間及城市（跨日+1）</th>
            </tr>
          </thead>
          <tbody>
            {flights.map((flight, i) => (
              <FlightRow key={`${flight.flightNumber}-${i}`} flight={flight} />
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
