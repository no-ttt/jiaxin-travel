"use client";

import { useState } from "react";
import Image from "next/image";
import { useFooter } from "@/lib/api/hooks/useCms";
import type { VisaDownload, VisaServiceDetail } from "@/lib/api/types/cms";
import { isBlankHtml } from "@/lib/html";
import { colorListMarkers } from "@/lib/listMarkerColor";
import LineIcon from "@/components/ui/LineIcon";
import type { ServiceRow } from "./ServiceTable";

/*
 * The body of a service's 查看詳情: the 需備資料／辦證須知／文件下載 tabs and the contact box.
 * Used by the drawer (desktop, and the visa list on phones) and inline in the phone passport cards.
 * Desktop classes come first; `max-md:` gives the phone look of the mobile design.
 */

type DrawerTab = "documents" | "notes" | "downloads";

const TAB_LABELS: Record<DrawerTab, string> = {
  documents: "需備資料",
  notes: "辦證須知",
  downloads: "文件下載",
};

function visibleTabs(detail: VisaServiceDetail): DrawerTab[] {
  const tabs: DrawerTab[] = [];
  if (detail.required_docs_visible) tabs.push("documents");
  if (detail.notice_visible) tabs.push("notes");
  if (detail.downloads_visible) tabs.push("downloads");
  return tabs;
}

/**
 * Whether 查看詳情 has anything beyond the three key facts and the contact box. Phones skip the
 * details for a service without any (straight to a LINE button instead), so it never opens onto
 * an almost empty panel.
 */
export const hasDetailTabs = (detail: VisaServiceDetail) => visibleTabs(detail).length > 0;

/** Phones: the notes are read word by word before sending documents, so line height 1.75 (14px, as the terms pages). */
const HTML_CLASS =
  "text-[13px] leading-[1.6] text-[#535F71] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:text-sm max-md:leading-[1.7] max-md:text-[#4A5568]";

const ITEM_TITLE_CLASS = "text-sm font-bold leading-[1.5] text-[#090909] max-md:text-[15px] max-md:text-[#1C2433]";

const TAB_HEADING_CLASS =
  "font-serif text-lg font-bold text-[#090909] md:text-xl max-md:text-base max-md:text-[#0B1E3F]";

const ITEM_CLASS =
  "flex flex-col gap-[5px] border-b border-[#E0E3E8] pb-5 pt-2 max-md:gap-1 max-md:border-[#E6EBF2] max-md:py-3.5 max-md:first:pt-0 max-md:last:border-b-0 max-md:last:pb-0";

/**
 * Remount with `key={row.id}` so each service opens on its first visible tab.
 * `nested`: inside a card whose title is an h3, so the headings here step down to h4.
 */
export default function ServiceDetailPanels({ row, nested = false }: { row: ServiceRow; nested?: boolean }) {
  const { data: footer } = useFooter();
  const tabs = visibleTabs(row.detail);
  const [activeTab, setActiveTab] = useState<DrawerTab | null>(tabs[0] ?? null);
  const Heading = nested ? "h4" : "h3";
  // The two contact buttons stay on one line; in the narrower card below 375px (e.g. 360) they also
  // tighten the icon gap, padding and text a little so 「LINE 線上預約」 fits.
  // (23.4375rem = 375px: written in rem so Tailwind orders it after max-md, 48rem, and it wins.)
  const contactNarrowClass = nested ? "max-[23.4375rem]:gap-1 max-[23.4375rem]:px-1.5 max-[23.4375rem]:text-[13px]" : "";

  return (
    <>
      {tabs.length > 0 && (
        <div className="flex rounded-t-2xl border-b border-[#E0E3E8] bg-[#F8FAFC] max-md:rounded-[10px] max-md:border-b-0 max-md:bg-[#F3F6FB] max-md:p-[3px]">
          {tabs.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              aria-pressed={activeTab === tab}
              className={`flex h-12 w-[200px] max-w-[33.33%] cursor-pointer items-center justify-center px-5 text-sm tracking-[0.0571em] max-md:h-11 max-md:w-auto max-md:max-w-none max-md:flex-1 max-md:rounded-lg max-md:px-1 max-md:text-sm max-md:tracking-normal ${
                activeTab === tab
                  ? "border-b-[3px] border-[#0053E0] bg-[#ECF1FA] font-bold text-[#002366] max-md:border-b-0 max-md:bg-white max-md:text-[#0053E0] max-md:shadow-[0_1px_3px_rgba(15,40,90,0.12)]"
                  : "font-medium text-[#535F71] hover:text-slate-700 max-md:font-normal max-md:text-[#4A5568]"
              }`}
            >
              {TAB_LABELS[tab]}
            </button>
          ))}
        </div>
      )}

      {/* With no tab to show, phones drop this empty box so it adds no second gap above the contact box. */}
      <div className={activeTab ? undefined : "max-md:hidden"}>
        {activeTab === "documents" && (
          <div className="flex flex-col gap-3">
            <Heading className={TAB_HEADING_CLASS}>
              {row.detail.required_docs_title || TAB_LABELS.documents}
            </Heading>
            {row.detail.required_docs.length > 0 && (
              <div className="flex flex-col">
                {row.detail.required_docs.map((doc, i) => (
                  <div key={i} className={ITEM_CLASS}>
                    <p className={ITEM_TITLE_CLASS}>{doc.title}</p>
                    {!isBlankHtml(doc.body_html) && (
                      <div className={HTML_CLASS} dangerouslySetInnerHTML={{ __html: colorListMarkers(doc.body_html) }} />
                    )}
                    {doc.downloads.length > 0 && (
                      <div className="flex flex-wrap gap-2.5 pt-2 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:pt-1">
                        {doc.downloads.map((file, j) => (
                          <DownloadButton key={j} file={file} />
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "notes" && (
          <div className="flex flex-col gap-3">
            <Heading className={TAB_HEADING_CLASS}>{row.detail.notice_title || TAB_LABELS.notes}</Heading>
            <div className="flex flex-col">
              {row.detail.notice_docs.map((doc, i) => (
                <div key={i} className={ITEM_CLASS}>
                  {doc.title && <p className={ITEM_TITLE_CLASS}>{doc.title}</p>}
                  {!isBlankHtml(doc.body_html) && (
                    <div className={HTML_CLASS} dangerouslySetInnerHTML={{ __html: colorListMarkers(doc.body_html) }} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "downloads" && (
          <div className="flex flex-col gap-3">
            <Heading className={TAB_HEADING_CLASS}>
              {row.detail.downloads_title || TAB_LABELS.downloads}
            </Heading>
            <div className="flex flex-col">
              {row.detail.downloads.map((file, i) => (
                <div key={i} className={ITEM_CLASS}>
                  {file.title && (
                    <p className="text-sm font-bold leading-[21px] text-[#090909] max-md:text-[15px] max-md:leading-[1.5] max-md:text-[#1C2433]">
                      {file.title}
                    </p>
                  )}
                  {file.description_html ? (
                    <div
                      className={HTML_CLASS}
                      dangerouslySetInnerHTML={{ __html: colorListMarkers(file.description_html) }}
                    />
                  ) : (
                    file.description && (
                      <p className="text-[13px] leading-[21px] text-[#535F71] max-md:text-sm max-md:leading-[1.7] max-md:text-[#4A5568]">
                        {file.description}
                      </p>
                    )
                  )}
                  <div className="flex gap-2.5 max-md:pt-1">
                    <DownloadButton file={file} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* data-floating-avoid: on phones the floating 回到頂部 button would cover 電話諮詢 on the right. */}
      <div
        data-floating-avoid
        className="flex flex-col gap-3 rounded-[18px] bg-[#ECF1FA] p-5 md:p-[18px_20px] max-md:rounded-[14px] max-md:bg-[#EEF3FB] max-md:p-4"
      >
        <Heading className="font-serif text-lg font-bold text-[#090909] max-md:font-sans max-md:text-base max-md:text-[#0B1E3F]">
          準備好資料了嗎？
        </Heading>
        <p className="text-[13px] leading-[1.55] text-[#535F71] max-md:-mt-2 max-md:text-sm max-md:leading-[1.6] max-md:text-[#4A5568]">
          直接聯繫專人幫您核對文件與送件方式。
        </p>
        <div className="flex flex-col gap-4 md:flex-row max-md:grid max-md:grid-cols-2 max-md:gap-2">
          <a
            href={footer?.line_url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0053E0] text-[13px] font-bold text-white hover:bg-[#0047c2] max-md:h-11 max-md:gap-1.5 max-md:whitespace-nowrap max-md:bg-[#06C755] max-md:px-2 max-md:text-sm max-md:hover:bg-[#05B04B] ${contactNarrowClass}`}
          >
            <Image src="/images/visa-chat-icon.svg" alt="" width={18} height={18} className="max-md:hidden" />
            {/* Phones: LINE's green with its bubble, as on every LINE button there. */}
            <LineIcon
              size={20}
              textColor="#06C755"
              className={`shrink-0 text-white md:hidden ${nested ? "max-[23.4375rem]:size-[18px]" : ""}`}
            />
            LINE 線上預約
          </a>
          <a
            href={footer?.phone ? `tel:${footer.phone}` : "#"}
            className={`flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#0053E0] bg-white text-[13px] font-bold text-[#0053E0] hover:bg-[#F5F8FF] max-md:h-11 max-md:gap-1.5 max-md:whitespace-nowrap max-md:px-2 max-md:text-sm ${contactNarrowClass}`}
          >
            <Image src="/images/phone-call.svg" alt="" width={18} height={18} className="max-md:hidden" />
            {/* Phones: the blue outline phone of the mobile design. */}
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0053E0"
              strokeWidth="2"
              className="shrink-0 md:hidden"
            >
              <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
            </svg>
            電話諮詢
          </a>
        </div>
      </div>
    </>
  );
}

/**
 * `compact`: in the phone passport card, which is narrower than the drawer. Below 375px (e.g. 360) the
 * padding and value size step down a little so 「10 個工作天」「NT$ 1,800」 stay on one line.
 */
export function QuickFact({
  label,
  value,
  isAccent = false,
  compact = false,
}: {
  label: string;
  value: string;
  isAccent?: boolean;
  compact?: boolean;
}) {
  return (
    <div
      className={`flex flex-1 flex-col gap-2 rounded-2xl bg-[#F6F6F6] p-4 max-md:min-w-0 max-md:gap-1 max-md:rounded-[10px] max-md:bg-[#F3F6FB] max-md:p-2.5 ${
        compact ? "max-[23.4375rem]:px-2" : ""
      }`}
    >
      <span className="text-xs text-[#535F71] max-md:text-[13px] max-md:text-[#5B6577]">{label}</span>
      <span
        className={`text-base font-bold text-[#090909] ${
          isAccent
            ? `font-['TASA_Orbiter',_sans-serif] text-lg max-md:text-[15px] max-md:text-[#0053E0] ${compact ? "max-[23.4375rem]:text-sm" : ""}`
            : `max-md:text-sm max-md:text-[#1C2433] ${compact ? "max-[23.4375rem]:text-[13px]" : ""}`
        }`}
      >
        {value}
      </span>
    </div>
  );
}

function DownloadButton({ file }: { file: VisaDownload }) {
  if (!file.url) return null;
  return (
    <a
      href={file.url}
      target="_blank"
      rel="noopener noreferrer"
      download
      className="flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C3C6D6] bg-white px-5 text-xs font-medium text-[#0053E0] hover:bg-[#F5F8FF] max-md:h-11 max-md:min-w-0 max-md:gap-1.5 max-md:rounded-[10px] max-md:border-[#BFD3F5] max-md:px-2 max-md:text-[13px]"
    >
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="shrink-0">
        <path
          d="M8 2V10M8 10L5 7M8 10L11 7M3 13H13"
          stroke="#0053E0"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {file.label}
    </a>
  );
}
