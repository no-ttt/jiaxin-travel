"use client";

import { useState } from "react";
import Image from "next/image";
import { useFooter } from "@/lib/api/hooks/useCms";
import type { VisaDownload, VisaServiceDetail } from "@/lib/api/types/cms";
import { isBlankHtml } from "@/lib/html";
import { colorListMarkers } from "@/lib/listMarkerColor";
import type { ServiceRow } from "./ServiceTable";

/*
 * The body of a service's 查看詳情: the 需備資料／辦證須知／文件下載 tabs and the contact box.
 * Used by the drawer (a bottom sheet on phones).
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

/** Phones: the notes are read word by word before sending documents, so line height 1.75 (14px, as the terms pages). */
const HTML_CLASS =
  "text-[13px] leading-[1.6] text-[#535F71] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:text-justify max-md:[text-wrap-style:auto] max-md:[&_:is(p,li)]:[text-wrap-style:auto] max-md:text-sm max-md:leading-[1.7] max-md:text-[#4A5568] max-md:max-[22.4375rem]:text-[13px]";

const ITEM_TITLE_CLASS = 
  "text-sm font-bold leading-[1.5] text-[#090909] max-md:bg-[#ECF1FA] max-md:px-3.5 max-md:py-2.5 max-md:font-medium";

const TAB_HEADING_CLASS =
  "font-serif text-lg font-bold text-[#090909] md:text-xl max-md:text-base max-md:text-[#0B1E3F]";

/** Phones: the same card as the service list (tinted title, white body). */
const ITEM_CLASS =
  "flex flex-col gap-[5px] border-b border-[#E0E3E8] pb-5 pt-2 max-md:gap-0 max-md:overflow-hidden max-md:rounded-2xl max-md:border max-md:bg-white max-md:p-0";

/** Phones: pads what is under the title; md+ the wrapper dissolves into the item's own column. */
const ITEM_BODY_CLASS = "flex flex-col gap-2.5 px-3.5 py-3 md:contents";

const ITEM_LIST_CLASS = "flex flex-col max-md:gap-3";

/** Remount with `key={row.id}` so each service opens on its first visible tab. */
export default function ServiceDetailPanels({ row }: { row: ServiceRow }) {
  const { data: footer } = useFooter();
  const tabs = visibleTabs(row.detail);
  const [activeTab, setActiveTab] = useState<DrawerTab | null>(tabs[0] ?? null);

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
              className={`flex h-12 w-[200px] max-w-[33.33%] cursor-pointer items-center justify-center px-5 text-sm tracking-[0.0571em] max-md:h-11 max-md:w-auto max-md:max-w-none max-md:flex-1 max-md:rounded-lg max-md:px-1 max-md:text-sm ${
                activeTab === tab
                  ? "border-b-[3px] border-[#0053E0] bg-[#ECF1FA] font-bold text-[#002366] max-md:border-b-0 max-md:bg-white max-md:text-[#0053E0] max-md:shadow-[0_1px_3px_rgba(15,40,90,0.12)]"
                  : "font-medium text-[#535F71] hover:text-slate-700 max-md:text-[#4A5568]"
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
            <h3 className={TAB_HEADING_CLASS}>
              {row.detail.required_docs_title || TAB_LABELS.documents}
            </h3>
            {row.detail.required_docs.length > 0 && (
              <div className={ITEM_LIST_CLASS}>
                {row.detail.required_docs.map((doc, i) => (
                  <div key={i} className={ITEM_CLASS}>
                    <p className={ITEM_TITLE_CLASS}>{doc.title}</p>
                    {(!isBlankHtml(doc.body_html) || doc.downloads.length > 0) && (
                      <div className={ITEM_BODY_CLASS}>
                        {!isBlankHtml(doc.body_html) && (
                          <div className={HTML_CLASS} dangerouslySetInnerHTML={{ __html: colorListMarkers(doc.body_html) }} />
                        )}
                        {doc.downloads.length > 0 && (
                          <div className="flex flex-wrap gap-2.5 pt-2 max-md:grid max-md:grid-cols-2 max-md:gap-2 max-md:pt-0">
                            {doc.downloads.map((file, j) => (
                              <DownloadButton key={j} file={file} />
                            ))}
                          </div>
                        )}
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
            <h3 className={TAB_HEADING_CLASS}>{row.detail.notice_title || TAB_LABELS.notes}</h3>
            <div className={ITEM_LIST_CLASS}>
              {row.detail.notice_docs.map((doc, i) => (
                <div key={i} className={ITEM_CLASS}>
                  {doc.title && <p className={ITEM_TITLE_CLASS}>{doc.title}</p>}
                  {!isBlankHtml(doc.body_html) && (
                    <div className={ITEM_BODY_CLASS}>
                      <div className={HTML_CLASS} dangerouslySetInnerHTML={{ __html: colorListMarkers(doc.body_html) }} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "downloads" && (
          <div className="flex flex-col gap-3">
            <h3 className={TAB_HEADING_CLASS}>
              {row.detail.downloads_title || TAB_LABELS.downloads}
            </h3>
            <div className={ITEM_LIST_CLASS}>
              {row.detail.downloads.map((file, i) => (
                <div key={i} className={ITEM_CLASS}>
                  {file.title && (
                    <p className={ITEM_TITLE_CLASS}>{file.title}</p>
                  )}
                  <div className={ITEM_BODY_CLASS}>
                    {file.description_html ? (
                      <div
                        className={HTML_CLASS}
                        dangerouslySetInnerHTML={{ __html: colorListMarkers(file.description_html) }}
                      />
                    ) : (
                      file.description && (
                        <p className="text-[13px] leading-[21px] text-[#535F71] max-md:text-justify max-md:[text-wrap-style:auto] max-md:[&_:is(p,li)]:[text-wrap-style:auto] max-md:text-sm max-md:leading-[1.7] max-md:text-[#4A5568] max-md:max-[22.4375rem]:text-[13px]">
                          {file.description}
                        </p>
                      )
                    )}
                    <div className="flex gap-2.5 max-md:empty:hidden max-md:[&>a]:flex-1">
                      <DownloadButton file={file} />
                    </div>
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
        className="flex flex-col gap-3 rounded-[18px] bg-[#ECF1FA] p-5 md:p-[18px_20px] max-md:rounded-[20px] max-md:bg-[linear-gradient(90deg,rgba(235,245,255,1)_0%,rgba(251,246,235,1)_100%)] max-md:px-3.5 max-md:py-5"
      >
        <h3 className="font-serif text-lg font-bold text-[#090909] max-md:text-base">
          準備好資料了嗎？
        </h3>
        <p className="text-[13px] leading-[1.55] text-[#535F71] max-md:-mt-2 max-md:text-sm max-md:leading-[1.6]">
          直接聯繫專人幫您核對文件與送件方式。
        </p>
        <div className="flex flex-col gap-4 md:flex-row max-md:grid max-md:grid-cols-2 max-md:gap-2">
          <a
            href={footer?.line_url || "#"}
            target="_blank"
            rel="noopener noreferrer"
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full bg-[#0053E0] text-[13px] font-bold text-white hover:bg-[#0047c2] max-md:h-11 max-md:gap-1.5 max-md:whitespace-nowrap max-md:px-2 max-md:text-sm"
          >
            <Image src="/images/visa-chat-icon.svg" alt="" width={18} height={18} />
            LINE 線上預約
          </a>
          <a
            href={footer?.phone ? `tel:${footer.phone}` : "#"}
            className="flex h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#0053E0] bg-white text-[13px] font-bold text-[#0053E0] hover:bg-[#F5F8FF] max-md:h-11 max-md:gap-1.5 max-md:whitespace-nowrap max-md:px-2 max-md:text-sm"
          >
            <Image src="/images/phone-call.svg" alt="" width={18} height={18} />
            電話諮詢
          </a>
        </div>
      </div>
    </>
  );
}

/** Phones: one cell of the three in the drawer's bordered box, as on the service cards. */
export function QuickFact({ label, value, isAccent = false }: { label: string; value: string; isAccent?: boolean }) {
  return (
    <div className="flex flex-1 flex-col gap-2 rounded-2xl bg-[#F6F6F6] p-4 max-md:min-w-0 max-md:gap-0.5 max-md:rounded-none max-md:bg-transparent max-md:px-1 max-md:py-0 max-md:text-center">
      <span className="text-xs text-[#535F71] max-md:leading-[1.5]">{label}</span>
      <span
        className={`text-base font-bold text-[#090909] max-md:text-sm max-md:font-normal max-md:leading-[1.5] ${
          isAccent ? "font-['TASA_Orbiter',_sans-serif] text-lg max-md:[font-family:inherit]" : ""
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
      className="flex h-[38px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border border-[#C3C6D6] bg-white px-5 text-xs font-medium text-[#0053E0] hover:bg-[#F5F8FF] max-md:h-11 max-md:min-w-0 max-md:gap-1.5 max-md:rounded-[10px] max-md:border-[#BFD3F5] max-md:px-2 max-md:text-[13px] max-md:max-[22.4375rem]:gap-1 max-md:max-[22.4375rem]:px-1 max-md:max-[22.4375rem]:text-xs"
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
