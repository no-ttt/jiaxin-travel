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

export default function FlightInfo({ flights, note }: { flights: FlightLeg[]; note?: string }) {
  const th = "h-[42px] px-2 text-center text-[13px] font-medium text-[#535F71]";
  return (
    <section id="flights" className="flex break-inside-avoid scroll-mt-28 flex-col gap-[18px] pt-10">
      <h2 className="font-serif text-2xl font-bold text-[#090909]">航程資訊</h2>
      {/* 後台「航程備註」; nothing is shown when it's empty. */}
      {note?.trim() && (
        <p className="flex min-h-[42px] items-center whitespace-pre-line text-[13px] text-[#535F71]">
          {note.trim()}
        </p>
      )}

      <div className="overflow-x-auto rounded-[14px] bg-white shadow-[0px_8px_24px_0px_rgba(5,18,36,0.05)]">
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
