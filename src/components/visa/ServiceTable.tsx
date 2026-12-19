"use client";

import { useId, useRef, useState } from "react";
import Image from "next/image";
import ServiceDetailDrawer from "./ServiceDetailDrawer";
import ServiceDetailPanels, { QuickFact, hasDetailTabs } from "./ServiceDetailPanels";
import LineIcon from "@/components/ui/LineIcon";
import { useFooter } from "@/lib/api/hooks/useCms";
import type { VisaServiceDetail } from "@/lib/api/types/cms";

export type ServiceRow = {
  id: string;
  kind: "passport" | "visa";
  item: string;
  validity: string;
  duration: string;
  fee: string;
  detail: VisaServiceDetail;
};

type ServiceTableProps = {
  columns: [string, string, string, string, string];
  rows: ServiceRow[];
  /**
   * Phone layout (the table is desktop/tablet only): `cards` open their details inline (護照代辦);
   * `list` is a compact list whose rows open the detail sheet (熱門國家簽證).
   * On both, a service with no details yet (no 需備資料／辦證須知／文件下載) shows a LINE button
   * instead, rather than opening onto the same three facts and a contact box.
   */
  mobileLayout?: "cards" | "list";
};

export default function ServiceTable({ columns, rows, mobileLayout = "cards" }: ServiceTableProps) {
  const [itemLabel, validityLabel, durationLabel, feeLabel, detailLabel] = columns;
  const [selectedRow, setSelectedRow] = useState<ServiceRow | null>(null);
  // Without the LINE link (footer settings not loaded) a service falls back to its details.
  const lineUrl = useFooter().data?.line_url;
  const lineFor = (row: ServiceRow) => (lineUrl && !hasDetailTabs(row.detail) ? lineUrl : null);

  return (
    <>
      {mobileLayout === "cards" ? (
        <div className="flex flex-col gap-3 md:hidden">
          {rows.map((row) => (
            <ServiceCard key={row.id} row={row} lineUrl={lineFor(row)} />
          ))}
        </div>
      ) : (
        // data-floating-avoid: the rows' LINE marks sit on the right edge, under the floating 回到頂部 button.
        <ul data-floating-avoid className="flex flex-col overflow-hidden rounded-2xl border border-[#E3E8F0] bg-white md:hidden">
          {rows.map((row) => {
            const rowLineUrl = lineFor(row);
            const summary = (
              <span className="flex min-w-0 flex-1 flex-col gap-1">
                <span className="text-[15px] font-bold leading-[1.45] text-[#1C2433]">{row.item}</span>
                {/* inline-block parts: a narrow screen wraps between them, not mid-word. */}
                <span className="text-[13px] leading-[1.5] text-[#5B6577]">
                  <span className="inline-block">效期 {row.validity}・</span>
                  <span className="inline-block">天數 {row.duration}・</span>
                  <span className="inline-block font-medium text-[#0053E0]">{row.fee}</span>
                </span>
              </span>
            );
            return (
              <li key={row.id} className="border-b border-[#EEF1F6] last:border-b-0">
                {rowLineUrl ? (
                  // No details yet: the whole row asks on LINE (the green mark replaces the chevron).
                  <a
                    href={rowLineUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left"
                  >
                    {summary}
                    <span className="sr-only">，LINE 詢問</span>
                    <LineMark />
                  </a>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedRow(row)}
                    className="flex min-h-11 w-full cursor-pointer items-center gap-3 px-4 py-3.5 text-left"
                  >
                    {summary}
                    <ChevronIcon direction="right" color="#8A94A6" size={18} />
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <div className="hidden w-full overflow-x-auto rounded-[18px] border border-[#E0E3E8] bg-white md:block">
        <div className="min-w-[880px]">
          <div className="flex min-h-[54px] items-center bg-[#ECF1FA] py-2 text-[13px] font-medium text-[#090909]">
            <div className="min-w-[160px] flex-[2] px-[18px]">{itemLabel}</div>
            <div className="w-[150px] shrink-0 px-[18px] text-center">{validityLabel}</div>
            <div className="w-[190px] shrink-0 px-[18px] text-center">{durationLabel}</div>
            <div className="w-[180px] shrink-0 px-[18px] text-center">{feeLabel}</div>
            <div className="w-[200px] shrink-0 px-[18px] text-center">{detailLabel}</div>
          </div>

          {rows.map((row) => (
            <div
              key={row.id}
              className="flex min-h-16 items-center border-t py-3 border-[#E0E3E8] text-sm text-[#535F71]"
            >
              <div className="min-w-[160px] flex-[2] px-[18px] text-[#090909]">{row.item}</div>
              <div className="w-[150px] shrink-0 px-[18px] text-center">{row.validity}</div>
              <div className="w-[190px] shrink-0 px-[18px] text-center">{row.duration}</div>
              <div className="w-[180px] shrink-0 px-[18px] text-center">{row.fee}</div>
              <div className="flex w-[200px] shrink-0 justify-center px-[18px]">
                <button
                  type="button"
                  onClick={() => setSelectedRow(row)}
                  className="flex h-[38px] w-[126px] cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C3C6D6] bg-white text-[13px] font-medium text-[#0053E0] hover:bg-[#F5F8FF]"
                >
                  查看詳情
                  <Image src="/images/chevron-right-icon.svg" alt="" width={16} height={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <ServiceDetailDrawer row={selectedRow} onClose={() => setSelectedRow(null)} />
    </>
  );
}

/** LINE's mark as on the floating button: the white bubble on a green circle (32px, or 24px when `small`). */
function LineMark({ small = false }: { small?: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full bg-[#06C755] ${small ? "size-6" : "size-8"}`}
    >
      <LineIcon size={small ? 18 : 23} textColor="#06C755" className="text-white" />
    </span>
  );
}

/**
 * Phone card: the key facts, and 查看詳情 expands the full details in place (收合詳情 folds them).
 * `lineUrl`: the service has no details, so the card offers LINE instead of 查看詳情.
 */
function ServiceCard({ row, lineUrl }: { row: ServiceRow; lineUrl: string | null }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const cardRef = useRef<HTMLElement>(null);
  const detailId = useId();

  const toggle = () => {
    setIsExpanded((open) => !open);
    // Folding a long card from its bottom button: bring the card's top back into view if it is
    // above or under the sticky header (scroll-margin-top = header height + 12px).
    const card = cardRef.current;
    if (!isExpanded || !card) return;
    const offset = parseFloat(getComputedStyle(card).scrollMarginTop) || 0;
    if (card.getBoundingClientRect().top < offset) card.scrollIntoView({ block: "start", behavior: "instant" });
  };

  return (
    <article
      ref={cardRef}
      className={`scroll-mt-[calc(var(--header-height)+12px)] overflow-hidden rounded-2xl border bg-white ${
        isExpanded ? "border-[#0053E0] shadow-[0_8px_24px_rgba(0,83,224,0.10)]" : "border-[#E3E8F0]"
      }`}
    >
      {isExpanded ? (
        <div className="flex flex-col gap-3 px-4 pt-4">
          <span className="text-xs font-semibold tracking-[0.16em] text-[#0053E0]">
            {row.kind === "passport" ? "PASSPORT SERVICE" : "VISA SERVICE"}
          </span>
          <h3 className="-mt-1.5 font-serif text-lg font-bold leading-[1.4] text-[#0B1E3F]">{row.item}</h3>
          <div className="grid grid-cols-3 gap-2">
            <QuickFact label="辦理天數" value={row.duration} compact />
            <QuickFact label="代辦費用" value={row.fee} isAccent compact />
            <QuickFact label="證件效期" value={row.validity} compact />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 px-4 pb-3.5 pt-4">
          <h3 className="text-[15px] font-bold leading-[1.45] text-[#1C2433]">{row.item}</h3>
          <dl className="grid grid-cols-3 gap-2">
            {[
              { label: "辦理天數", value: row.duration },
              { label: "代辦費用", value: row.fee, isAccent: true },
              { label: "證件效期", value: row.validity },
            ].map(({ label, value, isAccent }) => (
              <div key={label} className="flex min-w-0 flex-col gap-0.5">
                <dt className="text-[13px] text-[#5B6577]">{label}</dt>
                <dd className={isAccent ? "text-[15px] font-bold text-[#0053E0]" : "text-sm font-bold text-[#1C2433]"}>
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {isExpanded && (
        <div id={detailId} className="flex flex-col gap-3.5 px-4 pt-4">
          <ServiceDetailPanels row={row} nested />
        </div>
      )}

      {lineUrl ? (
        <a
          href={lineUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 border-t border-[#E6EBF2] bg-white text-sm font-medium text-[#1C2433]"
        >
          <LineMark small />
          LINE 詢問辦理
          <span className="sr-only">：{row.item}</span>
        </a>
      ) : (
        <button
          type="button"
          onClick={toggle}
          aria-expanded={isExpanded}
          aria-controls={isExpanded ? detailId : undefined}
          className={`flex w-full cursor-pointer items-center justify-center gap-1.5 border-t border-[#E6EBF2] bg-white text-sm font-medium text-[#0053E0] ${
            isExpanded ? "mt-3 h-12" : "h-11"
          }`}
        >
          {isExpanded ? "收合詳情" : "查看詳情"}
          <ChevronIcon direction={isExpanded ? "up" : "down"} color="#0053E0" size={16} />
        </button>
      )}
    </article>
  );
}

function ChevronIcon({ direction, color, size }: { direction: "up" | "down" | "right"; color: string; size: number }) {
  const path = { up: "M6 15l6-6 6 6", down: "M6 9l6 6 6-6", right: "M9 6l6 6-6 6" }[direction];
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
