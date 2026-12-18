"use client";

import { useEffect, useRef, useState } from "react";
import type { TripDetail } from "./types";
import { colorListMarkers } from "@/lib/listMarkerColor";
import { revealTop } from "./revealTop";

const TABS = ["行前必讀", "護照簽證", "旅遊指南", "出入境須知"] as const;
type Tab = (typeof TABS)[number];

const PLACEHOLDER_CONTENT: Record<Exclude<Tab, "行前必讀">, string> = {
  護照簽證: "護照效期須在回國當日起算6個月以上，如需辦理簽證，將由專員協助說明所需文件與流程。",
  旅遊指南: "當地電壓、時差、氣候與穿著建議等旅遊資訊，將於行前說明會提供完整資料。",
  出入境須知: "海關申報、行李限重與免稅規定，請參考各國海關最新公告，專員亦會於出發前提醒。",
};

/** Phones: 15px like the other long reading text; the intro line the banner already says is hidden. */
const RICH_TEXT_CLASS =
  "text-sm leading-relaxed text-[#333] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#3A4557] max-md:[&_p[data-notice-intro]]:hidden";

/** The fixed banner above every tab. */
const NOTICE_INTRO = "為確保您有一趟美好的旅行，報名前請務必詳閱以下內容";
const comparable = (text: string) => text.replace(/[\s★。：:！!]/g, "");

/**
 * The admin's notice text usually opens with the banner's sentence too. Marks that opening
 * paragraph (the first one with any text) so phones can skip the repeat.
 */
function markRepeatedIntro(html: string): string {
  let seenText = false;
  return html.replace(/<p\b([^>]*)>([\s\S]*?)<\/p>/gi, (paragraph, attributes: string, inner: string) => {
    if (seenText) return paragraph;
    const text = inner.replace(/<[^>]+>/g, "").replace(/&nbsp;/gi, " ").trim();
    if (!text) return paragraph;
    seenText = true;
    return comparable(text) === comparable(NOTICE_INTRO) ? `<p data-notice-intro${attributes}>${inner}</p>` : paragraph;
  });
}

/** Whether 訂購須知 has any text (external trips have no tabs at all). */
export function hasNotice(trip: TripDetail) {
  return !trip.noticeTabs || trip.noticeTabs.some((tab) => tab.cards.length > 0);
}

// Phones (design「TripDetail」): 8px divider above, 20px side padding, smaller heading.
// Printing: a section with content starts on a new page.
const PRINT_NEW_PAGE_CLASS = "print:break-before-page print:pt-0";
const SECTION_CLASS =
  "scroll-mt-28 pt-10 max-md:scroll-mt-[calc(var(--header-height)+52px)] max-md:border-t-8 max-md:border-[#F3F6FB] max-md:px-5 max-md:py-6";
// print:break-after-avoid: the 訂購須知 heading never ends a page on its own.
const HEADER_ROW_CLASS = "flex flex-col gap-6 md:flex-row md:items-center md:gap-6 max-md:gap-2.5 print:break-after-avoid";
const HEADING_CLASS =
  "whitespace-nowrap font-serif text-2xl font-bold text-[#090909] max-md:text-xl max-md:leading-[1.4] max-md:text-[#0B1E3F]";
/**
 * Phones: the tabs in two equal columns (2×2 for the usual four), so every title shows in full —
 * a sideways strip cut 出入境須知 off at the screen edge. Long admin titles wrap inside their cell;
 * the 2px above and below each 40px tab make a 44px tap area without overlapping the next row.
 */
const TAB_LIST_CLASS = "flex flex-wrap items-center gap-1 max-md:grid max-md:grid-cols-2 max-md:gap-2";
const tabClass = (active: boolean) =>
  `flex min-h-10 cursor-pointer items-center justify-center rounded-[9px] px-3 py-2 text-center text-sm transition max-md:relative max-md:min-w-0 max-md:rounded-[10px] max-md:px-2 max-md:py-1.5 max-md:leading-[1.35] max-md:[word-break:keep-all] max-md:[overflow-wrap:anywhere] max-md:before:absolute max-md:before:-inset-y-0.5 max-md:before:inset-x-0 ${
    active
      ? "bg-[#ECF1FA] font-bold text-[#0053E0] max-md:bg-[#0053E0] max-md:text-white"
      : "font-medium text-[#535F71] hover:bg-slate-50 max-md:border max-md:border-[#DCE3EE] max-md:bg-white max-md:font-normal max-md:text-[#3A4557]"
  }`;
const BODY_CLASS = "flex flex-col gap-[22px] pb-[30px] pt-[22px] max-md:gap-3 max-md:pb-0 max-md:pt-3";
const PANEL_CLASS =
  "flex flex-col gap-[30px] rounded-2xl border border-[#E0E3E8] bg-white px-5 py-[22px] shadow-[0px_7px_20px_0px_rgba(5,20,41,0.04)] max-md:gap-3.5 max-md:rounded-[14px] max-md:border-[#E3E8F0] max-md:p-4 max-md:shadow-none";

export default function BookingNotice({ trip }: { trip: TripDetail }) {
  if (trip.noticeTabs) return <ApiBookingNotice tabs={trip.noticeTabs} />;
  return <MockBookingNotice trip={trip} />;
}

/** Tabs and rich-text content maintained in the admin (訂購須知). */
function ApiBookingNotice({ tabs }: { tabs: NonNullable<TripDetail["noticeTabs"]> }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const active = tabs[activeIndex] ?? tabs[0];
  // Phones: an empty 訂購須知 section is hidden.
  const hasContent = tabs.some((tab) => tab.cards.length > 0);

  // Phones: a long tab is cut off under a fade with 展開完整內容 (design「TripDetail」). The panel is
  // only height-limited below 768px, so on wider screens it never overflows and no button shows.
  const sectionRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [overflowing, setOverflowing] = useState(false);
  useEffect(() => {
    const panel = panelRef.current;
    if (!panel || expanded) return;
    // ResizeObserver also reports once right away, so this covers the first measurement.
    const observer = new ResizeObserver(() => setOverflowing(panel.scrollHeight > panel.clientHeight + 1));
    observer.observe(panel);
    return () => observer.disconnect();
  }, [expanded, activeIndex]);

  const selectTab = (index: number) => {
    setActiveIndex(index);
    setExpanded(false);
    setOverflowing(false);
  };

  const toggleExpanded = () => {
    setExpanded(!expanded);
    // Collapsing a long tab from its end would leave the reader in the footer: back to the section
    // start once the panel has shrunk (React commits the click's update before the next frame).
    if (expanded) requestAnimationFrame(() => revealTop(sectionRef.current));
  };

  return (
    // Phones: without any text the section is left out (a heading over an empty panel looks broken).
    <section
      ref={sectionRef}
      id="notice"
      className={`${SECTION_CLASS} ${hasContent ? PRINT_NEW_PAGE_CLASS : "max-md:hidden"}`}
    >
      <div className={HEADER_ROW_CLASS}>
        <h2 className={HEADING_CLASS}>訂購須知</h2>
        <div className={TAB_LIST_CLASS}>
          {tabs.map((tab, index) => (
            <button
              key={`${tab.title}-${index}`}
              type="button"
              onClick={() => selectTab(index)}
              className={tabClass(index === activeIndex)}
            >
              {tab.title}
            </button>
          ))}
        </div>
      </div>

      <div className={BODY_CLASS}>
        <div className="rounded-[10px] border border-[#E0E3E8] bg-[#ECF1FA] px-3.5 py-2.5">
          <p className="text-[13px] leading-relaxed text-[#333] max-md:text-sm">★ {NOTICE_INTRO}</p>
        </div>
        {active && active.cards.length > 0 && (
          <div className="relative">
            {/* Same layout as the built-in 行前必讀 panel: one titled block per card. */}
            <div
              ref={panelRef}
              className={`${PANEL_CLASS} ${expanded ? "" : "max-md:not-print:max-h-[480px] max-md:not-print:overflow-hidden"}`}
            >
              {active.cards.map((card, index) => (
                <div key={index} className="flex flex-col gap-1.5">
                  {card.title && (
                    <div className="flex items-center gap-2.5 border-b border-[#E0E3E8] pb-2.5">
                      <span className="h-2 w-2 rounded-sm bg-[#0053E0]" />
                      <h3 className="text-base text-[#333]">{card.title}</h3>
                    </div>
                  )}
                  <div
                    className={RICH_TEXT_CLASS}
                    dangerouslySetInnerHTML={{
                      __html: colorListMarkers(index === 0 ? markRepeatedIntro(card.bodyHtml) : card.bodyHtml),
                    }}
                  />
                </div>
              ))}
            </div>
            {overflowing && !expanded && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-px bottom-px h-16 rounded-b-[14px] bg-gradient-to-b from-white/0 to-white md:hidden print:hidden"
              />
            )}
          </div>
        )}
        {overflowing && (
          <button
            type="button"
            aria-expanded={expanded}
            onClick={toggleExpanded}
            className="flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#BCD0F5] bg-white text-sm font-medium text-[#0053E0] md:hidden print:hidden"
          >
            {expanded ? "收合內容" : "展開完整內容"}
            <svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0053E0"
              strokeWidth="2"
              strokeLinecap="round"
              className={expanded ? "rotate-180" : ""}
            >
              <path d="M6 9l6 6 6-6" />
            </svg>
          </button>
        )}
      </div>
    </section>
  );
}

function MockBookingNotice({ trip }: { trip: TripDetail }) {
  const [activeTab, setActiveTab] = useState<Tab>("行前必讀");

  return (
    <section id="notice" className={`${SECTION_CLASS} ${PRINT_NEW_PAGE_CLASS}`}>
      <div className={HEADER_ROW_CLASS}>
        <h2 className={HEADING_CLASS}>訂購須知</h2>
        <div className={TAB_LIST_CLASS}>
          {TABS.map((tab) => (
            <button key={tab} type="button" onClick={() => setActiveTab(tab)} className={tabClass(activeTab === tab)}>
              {tab}
            </button>
          ))}
        </div>
      </div>

      <div className={BODY_CLASS}>
        <div className="rounded-[10px] border border-[#E0E3E8] bg-[#ECF1FA] px-3.5 py-2.5">
          <p className="text-[13px] leading-relaxed text-[#333]">
            ★ 為確保您有一趟美好的旅行，報名前請務必詳閱以下內容
          </p>
        </div>

        {activeTab === "行前必讀" ? (
          <div className={PANEL_CLASS}>
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2.5 border-b border-[#E0E3E8] pb-2.5">
                <span className="h-2 w-2 rounded-sm bg-[#0053E0]" />
                <h3 className="text-base text-[#333]">小費說明</h3>
              </div>
              <p className="whitespace-pre-line text-sm leading-relaxed text-[#333]">{trip.tipNotice}</p>
            </div>

            <div className="flex flex-col gap-2">
              <h4 className="text-sm font-bold text-[#333]">行程提醒：</h4>
              <ol className="flex flex-col gap-2">
                {trip.reminders.map((reminder, i) => (
                  <li key={i} className="flex gap-1 text-sm text-[#333]">
                    <span>{i + 1}.</span>
                    <span>{reminder}</span>
                  </li>
                ))}
                <li className="flex gap-1 text-sm text-[#333]">
                  <span>{trip.reminders.length + 1}.</span>
                  <ul className="flex flex-col gap-2 pl-1">
                    {trip.ageReminderItems.map((item, i) => {
                      const [label, ...rest] = item.split("：");
                      const detail = rest.join("：");
                      return (
                        <li key={i} className="text-[#005EB8]">
                          <span className="font-medium">{label}</span>
                          {detail && <span className="text-[#333]">：{detail}</span>}
                        </li>
                      );
                    })}
                  </ul>
                </li>
              </ol>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E0E3E8] bg-white px-5 py-[22px] shadow-[0px_7px_20px_0px_rgba(5,20,41,0.04)] max-md:rounded-[14px] max-md:p-4 max-md:shadow-none">
            <p className="text-sm leading-relaxed text-[#333]">{PLACEHOLDER_CONTENT[activeTab]}</p>
          </div>
        )}
      </div>
    </section>
  );
}
