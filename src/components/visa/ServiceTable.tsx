"use client";

import { useState } from "react";
import Image from "next/image";
import ServiceDetailDrawer from "./ServiceDetailDrawer";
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
};

export default function ServiceTable({ columns, rows }: ServiceTableProps) {
  const [itemLabel, validityLabel, durationLabel, feeLabel, detailLabel] = columns;
  const [selectedRow, setSelectedRow] = useState<ServiceRow | null>(null);

  return (
    <>
      {/* Phones: one card per service, the table's header tint on its name and each value under its own
          label. The whole card is the button.
          data-floating-avoid: the floating 回到頂部 button would cover 查看詳情 on the right. */}
      <ul data-floating-avoid className="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <li key={row.id}>
            <button
              type="button"
              onClick={() => setSelectedRow(row)}
              aria-haspopup="dialog"
              className="block w-full cursor-pointer overflow-hidden rounded-2xl border border-[#E0E3E8] bg-white text-left active:bg-[#F5F8FF]"
            >
              <span className="flex min-h-11 items-center justify-between gap-2 bg-[#ECF1FA] px-3.5 py-2.5">
                <span className="min-w-0 text-sm font-medium leading-[1.5] text-[#090909]">
                  {/* One line from 360px up; narrower, it wraps between these parts, never inside 「14 歲以上」. */}
                  {(row.item.match(/[^｜|・／]*[｜|・／]?/g) ?? []).filter(Boolean).map((part, i) => (
                    <span key={i} className="inline-block">{part}</span>
                  ))}
                </span>
                <span className="flex shrink-0 items-center text-xs font-medium text-[#0053E0]">
                  查看詳情
                  <Image src="/images/chevron-right-icon.svg" alt="" width={14} height={14} />
                </span>
              </span>
              <span className="grid grid-cols-3 divide-x divide-[#E0E3E8] py-3 text-center">
                {[
                  { label: validityLabel, value: row.validity },
                  { label: durationLabel, value: row.duration },
                  { label: feeLabel, value: row.fee },
                ].map(({ label, value }) => (
                  <span key={label} className="flex min-w-0 flex-col gap-0.5 px-1">
                    <span className="text-xs leading-[1.5] text-[#535F71]">{label}</span>
                    <span className="text-sm leading-[1.5] text-[#090909]">{value}</span>
                  </span>
                ))}
              </span>
            </button>
          </li>
        ))}
      </ul>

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
