"use client";

import { useEffect, useRef, useState, type Ref } from "react";
import Image from "next/image";
import DatePicker, { formatIsoDate, toIsoDate } from "@/components/ui/DatePicker";
import Dropdown from "@/components/ui/Dropdown";
import { FILTER_SECTIONS } from "./filters";

const LABEL_CLASS = "text-[11px] font-medium tracking-wide text-[#475569] max-md:text-xs";
const FIELD_CLASS = "flex min-w-0 flex-1 flex-col gap-1.5";
const SEARCH_FORM_ID = "search-bar-form";

/** Same 天數 options as the side-panel filter (and the homepage search). */
const DURATION_OPTIONS = FILTER_SECTIONS.find((section) => section.id === "duration")?.options ?? [];

function TextField({
  label,
  placeholder,
  value,
  onChange,
  inputRef,
}: {
  label: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
  inputRef?: Ref<HTMLInputElement>;
}) {
  return (
    <label className={FIELD_CLASS}>
      <span className={LABEL_CLASS}>{label}</span>
      <div className="flex h-[42px] items-center gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] px-[13px] focus-within:border-[#0053E0] max-md:h-11">
        <input
          ref={inputRef}
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#090909] outline-none placeholder:text-[#888888] max-md:text-base"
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

/** Phones: the two summary lines on the collapsed bar (mobile design 03). */
function summaryLines(query: SearchQuery): [string, string] {
  const dates = query.startDate
    ? `${formatIsoDate(query.startDate)} – ${query.endDate ? formatIsoDate(query.endDate) : ""}`
    : "日期不限";
  return [
    [query.destination.trim() || "全部目的地", query.duration].filter(Boolean).join("・"),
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
  focusDestination = false,
}: {
  query: SearchQuery;
  /** The search the results are for, summarised on the phone bar (defaults to `query`). */
  applied?: SearchQuery;
  onChange: (query: SearchQuery) => void;
  onSearch: () => void;
  /** Phones: open the bar with 目的地 focused (the header／menu search links, `?focus=1`). */
  focusDestination?: boolean;
}) {
  const [mobileOpen, setMobileOpen] = useState(focusDestination);
  // Arriving at ?focus=1 while already on the page (e.g. the menu's search link) opens it too.
  const [prevFocusDestination, setPrevFocusDestination] = useState(focusDestination);
  if (focusDestination !== prevFocusDestination) {
    setPrevFocusDestination(focusDestination);
    if (focusDestination) setMobileOpen(true);
  }
  const destinationRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!focusDestination) return;
    // Phones only: the desktop bar is always open and keeps its focus as it was.
    if (window.matchMedia("(max-width: 767px)").matches) destinationRef.current?.focus();
    // Drop ?focus=1 once applied, so the next tap on the header／menu search link changes the URL
    // and opens the bar again (same-URL links do nothing). Next syncs useSearchParams with it.
    const url = new URL(window.location.href);
    url.searchParams.delete("focus");
    window.history.replaceState(null, "", url);
  }, [focusDestination]);
  const [line1, line2] = summaryLines(applied ?? query);

  return (
    <div className="max-md:px-4">
      <button
        type="button"
        aria-expanded={mobileOpen}
        aria-controls={SEARCH_FORM_ID}
        aria-label={`修改搜尋條件：${line1}，${line2}`}
        onClick={() => setMobileOpen((open) => !open)}
        className="flex h-[60px] w-full cursor-pointer items-center gap-3 rounded-xl border border-[#DCE3EE] bg-white px-3.5 text-left text-[#1C2433] md:hidden"
      >
        <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0053E0" strokeWidth="2" strokeLinecap="round" className="shrink-0">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5" />
        </svg>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          <span className="truncate text-sm font-bold">{line1}</span>
          <span className="truncate text-xs text-[#5B6577]">{line2}</span>
        </span>
        <span className="shrink-0 text-[13px] font-bold text-[#0053E0]">{mobileOpen ? "收合" : "修改"}</span>
      </button>

      <div
        id={SEARCH_FORM_ID}
        className={`relative z-10 mx-4 flex flex-col items-stretch gap-3 rounded-[20px] border border-[#DBE3ED]/95 bg-white p-4 shadow-[0px_10px_28px_-8px_rgba(5,20,41,0.08)] md:mx-8 md:flex-row md:items-end md:gap-3 md:p-[17px_48px] lg:mx-[120px] max-md:mx-0 max-md:mt-3 max-md:rounded-xl max-md:border-[#DCE3EE] max-md:shadow-none ${
          mobileOpen ? "" : "max-md:hidden"
        }`}
      >
        <TextField
          label="目的地"
          placeholder="輸入國家、地區或城市"
          inputRef={destinationRef}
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
            <span className={`min-w-0 flex-1 truncate text-sm ${query.startDate ? "text-[#090909]" : "text-[#888888]"}`}>
              {query.startDate
                ? `${formatIsoDate(query.startDate)} – ${query.endDate ? formatIsoDate(query.endDate) : ""}`
                : "選擇出發日期區間"}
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
          />
        </div>
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            onSearch();
          }}
          className="flex h-[42px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#0053E0] px-6 text-lg font-bold uppercase text-white transition hover:bg-[#0044b8] md:w-[200px] max-md:mt-1 max-md:h-12 max-md:text-base"
        >
          <Image src="/images/search-icon.svg" alt="" width={24} height={24} />
          搜尋行程
        </button>
      </div>
    </div>
  );
}
