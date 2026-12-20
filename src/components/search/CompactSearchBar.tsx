"use client";

import { useState } from "react";
import Image from "next/image";
import DatePicker, { formatIsoDate, toIsoDate } from "@/components/ui/DatePicker";
import Dropdown from "@/components/ui/Dropdown";
import { FILTER_SECTIONS } from "./filters";

const LABEL_CLASS = "text-[11px] font-medium tracking-wide text-[#475569] max-md:text-[13px]";
const FIELD_CLASS = "flex min-w-0 flex-1 flex-col gap-1.5";
const SEARCH_FORM_ID = "search-bar-form";

/** Same 天數 options as the side-panel filter (and the homepage search). */
const DURATION_OPTIONS = FILTER_SECTIONS.find((section) => section.id === "duration")?.options ?? [];

function TextField({
  label,
  placeholder,
  value,
  onChange,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className={FIELD_CLASS}>
      <span className={LABEL_CLASS}>{label}</span>
      <div className="flex h-[42px] items-center gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] focus-within:border-[#0053E0] max-md:h-11">
        {/* Fills the whole box, so a tap anywhere in it lands on the input. */}
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="h-full min-w-0 flex-1 rounded-[10px] bg-transparent px-[13px] text-sm text-[#090909] outline-none placeholder:text-[#888888] max-md:text-base max-md:text-[#1C2433] max-md:placeholder:text-sm max-md:placeholder:text-[#6B7588]"
        />
      </div>
    </label>
  );
}

export type SearchQuery = {
  destination: string;
  keyword: string;
  startDate: string;
  endDate: string;
  /** One 旅行天數 option label, or "" for any. */
  duration: string;
};

/**
 * Phones: the two summary lines on the collapsed bar (mobile design 03). A start date alone reads
 * 「2026/12/26 起」 (departing from that day on); the category the results are limited to comes first.
 */
function summaryLines(query: SearchQuery, scopeLabel: string): [string, string] {
  const dates = query.startDate
    ? query.endDate
      ? `${formatIsoDate(query.startDate)} – ${formatIsoDate(query.endDate)}`
      : `${formatIsoDate(query.startDate)} 起`
    : "日期不限";
  return [
    [scopeLabel, query.destination.trim() || "全部目的地", query.duration].filter(Boolean).join("・"),
    `${dates}・${query.keyword.trim() || "關鍵字不限"}`,
  ];
}

/**
 * Design (Figma 2892:4611): 目的地／關鍵字／日期區間／旅行天數 and 搜尋行程 in one floating row.
 * Phones (mobile design 03): collapsed to a summary button; 修改 opens the same fields below it.
 */
export default function CompactSearchBar({
  query,
  applied,
  onChange,
  onSearch,
  scopeLabel = "",
}: {
  query: SearchQuery;
  /** The search the results are for, summarised on the phone bar (defaults to `query`). */
  applied?: SearchQuery;
  onChange: (query: SearchQuery) => void;
  /** `keepScope`: phones only — keep the category (`scopeLabel`) unless its chip was removed. */
  onSearch: (options: { keepScope: boolean }) => void;
  /**
   * The category the results are limited to (e.g. 嘉新主推), or "". Phones show it on the summary and
   * as a removable chip above the fields; desktop doesn't (its search drops the category).
   */
  scopeLabel?: string;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  // Phones: the 範圍 chip was removed (×) in the open bar; the next search then covers every trip.
  // Collapsing the bar without searching, or a new applied category, brings it back.
  const [scopeRemoved, setScopeRemoved] = useState(false);
  const [prevScopeLabel, setPrevScopeLabel] = useState(scopeLabel);
  if (scopeLabel !== prevScopeLabel) {
    setPrevScopeLabel(scopeLabel);
    setScopeRemoved(false);
  }
  const toggleMobile = () => {
    if (mobileOpen) setScopeRemoved(false);
    setMobileOpen(!mobileOpen);
  };
  const [line1, line2] = summaryLines(applied ?? query, scopeLabel);

  return (
    <div className="max-md:px-4">
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={SEARCH_FORM_ID}
        aria-label={`修改搜尋條件：${line1}，${line2}`}
        onClick={toggleMobile}
        className="flex h-[60px] w-full cursor-pointer items-center gap-3 rounded-xl border border-[#DCE3EE] bg-white px-3.5 text-left text-[#1C2433] md:hidden"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0053E0" strokeWidth="2" strokeLinecap="round" className="shrink-0">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-base font-bold">{line1}</span>
          <span className="truncate text-sm text-[#5B6577]">{line2}</span>
        </span>
        <span className="shrink-0 text-[15px] font-bold text-[#0053E0]">{mobileOpen ? "收合" : "修改"}</span>
      </button>

      {/* Phones: the opened form hangs from the sticky bar over the results, so opening it moves nothing;
          the page behind doesn't scroll (globals.css, data-mobile-search-open). Taller than the screen, it
          scrolls inside itself, and it grows while the 天數 list is open so the list isn't cut off. */}
      <div
        data-mobile-search-open={mobileOpen || undefined}
        className={`md:contents max-md:absolute max-md:inset-x-0 max-md:top-full max-md:max-h-[calc(100dvh-var(--header-height)-85px)] max-md:overflow-y-auto max-md:overscroll-contain max-md:border-b max-md:border-[#E6EBF2] max-md:bg-[#F3F6FB] max-md:px-4 max-md:pb-3 max-md:has-[[data-dropdown-list]]:pb-[200px] ${
          mobileOpen ? "" : "max-md:hidden"
        }`}
      >
        <div
          id={SEARCH_FORM_ID}
          className="relative z-10 mx-4 flex flex-col items-stretch gap-3 rounded-[20px] border border-[#DBE3ED]/95 bg-white p-4 shadow-[0px_10px_28px_-8px_rgba(5,20,41,0.08)] md:mx-8 md:flex-row md:items-end md:gap-3 md:p-[17px_48px] lg:mx-[120px] max-md:mx-0 max-md:rounded-xl max-md:border-[#DCE3EE] max-md:shadow-none"
        >
          {/* Phones: the category the results are limited to, removable before searching again. */}
          {scopeLabel && (
            <div className="flex min-h-11 items-center gap-2.5 border-b border-[#EEF1F6] pb-3 md:hidden">
              <span className="shrink-0 text-[13px] font-medium text-[#475569]">搜尋範圍</span>
              {scopeRemoved ? (
                <>
                  <span className="min-w-0 flex-1 truncate text-sm font-medium text-[#1C2433]">全部行程</span>
                  <button
                    type="button"
                    onClick={() => setScopeRemoved(false)}
                    className="-my-1.5 h-11 shrink-0 cursor-pointer px-1.5 text-[13px] font-bold text-[#0053E0]"
                  >
                    {`復原「${scopeLabel}」`}
                  </button>
                </>
              ) : (
                <span className="relative flex h-8 min-w-0 items-center gap-1.5 rounded-full bg-[#E8F0FE] pl-3 pr-2.5">
                  <span className="truncate text-[13px] font-medium text-[#0B3FA8]">{scopeLabel}</span>
                  <button
                    type="button"
                    aria-label={`移除搜尋範圍 ${scopeLabel}`}
                    onClick={() => setScopeRemoved(true)}
                    className="cursor-pointer text-base leading-none text-[#0B3FA8] after:absolute after:inset-x-0 after:-inset-y-1.5 after:content-['']"
                  >
                    ×
                  </button>
                </span>
              )}
            </div>
          )}
          <TextField
            label="目的地"
            placeholder="輸入國家、地區或城市"
            value={query.destination}
            onChange={(destination) => onChange({ ...query, destination })}
          />
          <TextField
            label="關鍵字"
            placeholder="輸入關鍵字（溫泉、賞楓）"
            value={query.keyword}
            onChange={(keyword) => onChange({ ...query, keyword })}
          />
          <div className={FIELD_CLASS}>
            <span className={LABEL_CLASS}>出發日期區間</span>
            <DatePicker
              mode="range"
              from={query.startDate}
              to={query.endDate}
              min={toIsoDate(new Date())}
              onChange={({ from, to }) => onChange({ ...query, startDate: from, endDate: to })}
              triggerClassName="flex h-[42px] w-full cursor-pointer items-center gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] px-[13px] text-left data-[open]:border-[#0053E0] max-md:h-11"
            >
              <Image src="/images/calendar-icon.svg" alt="" width={18} height={18} className="shrink-0" />
              {/* Phones: 16px once picked (placeholder 14px) like the text boxes and 天數 beside it, and the homepage's 「選擇日期」. */}
              <span
                className={`min-w-0 flex-1 truncate text-sm ${
                  query.startDate ? "text-[#090909] max-md:text-base max-md:text-[#1C2433]" : "text-[#888888] max-md:text-[#6B7588]"
                }`}
              >
                {query.startDate ? (
                  query.endDate ? (
                    `${formatIsoDate(query.startDate)} – ${formatIsoDate(query.endDate)}`
                  ) : (
                    // A start date alone: phones read 「2026/12/26 起」 rather than a dangling dash.
                    <>
                      {formatIsoDate(query.startDate)}
                      <span className="max-md:hidden">{" – "}</span>
                      <span className="md:hidden"> 起</span>
                    </>
                  )
                ) : (
                  <>
                    <span className="max-md:hidden">選擇出發日期區間</span>
                    <span className="md:hidden">選擇日期</span>
                  </>
                )}
              </span>
            </DatePicker>
          </div>
          {/* Phones: the 天數 trigger is 44px tall like the other fields. */}
          <div className={`${FIELD_CLASS} max-md:[&>div>button]:h-11`}>
            <span className={LABEL_CLASS}>旅行天數</span>
            <Dropdown
              compact
              placeholder="選擇天數"
              options={DURATION_OPTIONS}
              value={query.duration}
              onChange={(duration) => onChange({ ...query, duration })}
              clearLabel="不限"
            />
          </div>
          <button
            type="button"
            onClick={() => {
              // Keeping the category is a phone-only behaviour (only phones show its chip).
              const isPhone = window.matchMedia("(max-width: 767px)").matches;
              onSearch({ keepScope: isPhone && Boolean(scopeLabel) && !scopeRemoved });
              setMobileOpen(false);
              setScopeRemoved(false);
            }}
            className="flex h-[42px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#0053E0] px-6 text-lg font-bold uppercase text-white transition hover:bg-[#0044b8] md:w-[200px] max-md:mt-1 max-md:h-11 max-md:text-[15px]"
          >
            <Image src="/images/search-icon.svg" alt="" width={24} height={24} />
            搜尋行程
          </button>
        </div>
      </div>
    </div>
  );
}
