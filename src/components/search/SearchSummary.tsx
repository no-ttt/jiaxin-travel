"use client";

import { useState } from "react";

export type SortOption = "popular" | "newest" | "departure-date" | "price-desc" | "price-asc";

const SORT_LABELS: Record<SortOption, string> = {
  popular: "熱門程度",
  newest: "最新上架",
  "departure-date": "出發日期",
  "price-desc": "價格由高到低",
  "price-asc": "價格由低到高",
};

export default function SearchSummary({
  destination,
  resultCount,
  mobileCountStatus,
  hideToolsOnMobile = false,
  activeFilters,
  onRemoveFilter,
  onClearFilters,
  sort,
  onSortChange,
  filterButton,
}: {
  destination: string;
  resultCount: number;
  /**
   * Phones: the list is still loading (say 搜尋中… rather than 「共找到 0 個」) or failed (no count).
   * Desktop／tablet keep showing the count.
   */
  mobileCountStatus?: "loading" | "error";
  /** Phones: hide 排序／篩選 (e.g. nothing found and no 篩選 to loosen). */
  hideToolsOnMobile?: boolean;
  activeFilters: string[];
  onRemoveFilter: (filter: string) => void;
  /** Phones: 「清除全部」 after the chips (desktop clears from the side panel). */
  onClearFilters: () => void;
  sort: SortOption;
  onSortChange: (sort: SortOption) => void;
  /** Phones: the 篩選 button opening the filter sheet, beside 排序. */
  filterButton?: React.ReactNode;
}) {
  const [sortOpen, setSortOpen] = useState(false);

  return (
    <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center max-md:items-stretch max-md:gap-3">
      <div className="flex flex-col gap-1.5 max-md:gap-1">
        <h1 className="text-[28px] font-bold text-[#090909] max-md:font-serif max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F]">
          搜尋結果：{destination}
        </h1>
        <p
          className={`text-sm text-[#535F71] max-md:text-[13px] max-md:text-[#5B6577]${
            mobileCountStatus ? " max-md:hidden" : ""
          }`}
        >
          {/* Phones: with thousands separators, as on the filter sheet's 顯示 N 筆結果 (desktop unchanged). */}
          共找到{" "}
          <span className="max-md:font-semibold max-md:text-[#1C2433]">
            <span className="md:hidden">{resultCount.toLocaleString()}</span>
            <span className="max-md:hidden">{resultCount}</span>
          </span>{" "}
          個符合條件的行程
        </p>
        {mobileCountStatus === "loading" && (
          <p className="text-[13px] text-[#5B6577] md:hidden">正在搜尋行程…</p>
        )}
      </div>

      <div className="flex flex-col items-end gap-3 max-md:items-stretch">
        {activeFilters.length > 0 && (
          <div className="flex flex-wrap items-center justify-end gap-2 max-md:justify-start">
            {activeFilters.map((filter) => (
              // Phones: the whole chip removes the filter (the button's ::after covers it, 44px tall).
              <div
                key={filter}
                className="flex h-[30px] items-center gap-2 rounded-full border border-[#E0E3E8] bg-[#ECF1FA] px-3 max-md:relative max-md:h-8 max-md:gap-1.5 max-md:border-0 max-md:bg-[#E8F0FE] max-md:pl-3 max-md:pr-2.5"
              >
                <span className="text-xs font-medium text-[#002366] max-md:text-[13px] max-md:text-[#0B3FA8]">{filter}</span>
                <button
                  type="button"
                  aria-label={`移除 ${filter}`}
                  onClick={() => onRemoveFilter(filter)}
                  className="cursor-pointer text-sm text-[#535F71] hover:text-[#0053E0] max-md:text-base max-md:leading-none max-md:text-[#0B3FA8] max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-1.5 max-md:after:content-['']"
                >
                  ×
                </button>
              </div>
            ))}
            <button
              type="button"
              onClick={onClearFilters}
              className="-my-1.5 h-11 cursor-pointer px-1.5 text-[13px] text-[#5B6577] underline md:hidden"
            >
              清除全部
            </button>
          </div>
        )}

        {/* Phones: 排序 and 篩選 share a row; from md the wrapper drops out of the layout. */}
        <div className={`flex gap-2.5 md:contents${hideToolsOnMobile ? " max-md:hidden" : ""}`}>
          <div
            onKeyDown={(event) => {
              if (event.key === "Escape") setSortOpen(false);
            }}
            className="relative flex h-10 items-center gap-2 max-md:h-11 max-md:min-w-0 max-md:flex-1 max-md:rounded-[10px] max-md:border max-md:border-[#DCE3EE] max-md:bg-white max-md:pl-3">
            <span className="text-[13px] font-medium text-[#535F71] max-md:shrink-0 max-md:font-normal max-md:text-[#5B6577]">排序</span>
            <button
              type="button"
              onClick={() => setSortOpen((open) => !open)}
              aria-expanded={sortOpen}
              className="flex h-10 w-36 cursor-pointer items-center justify-between rounded-[10px] border border-[#E0E3E8] bg-white px-[13px] text-sm text-[#090909] max-md:h-full max-md:w-auto max-md:min-w-0 max-md:flex-1 max-md:border-0 max-md:bg-transparent max-md:pl-0 max-md:pr-3 max-md:font-medium max-md:text-[#1C2433] max-md:after:absolute max-md:after:inset-0 max-md:after:content-['']"
            >
              <span className="max-md:truncate">{SORT_LABELS[sort]}</span>
              <span className="text-[#535F71] max-md:hidden">⌄</span>
              <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1C2433" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 md:hidden">
                <path d="M6 9l6 6 6-6" />
              </svg>
            </button>

            {sortOpen && (
              <>
                <button
                  type="button"
                  aria-hidden
                  tabIndex={-1}
                  className="fixed inset-0 z-10 cursor-default"
                  onClick={() => setSortOpen(false)}
                />
                <div className="absolute right-0 top-11 z-20 w-36 overflow-hidden rounded-[10px] border border-[#E0E3E8] bg-white shadow-[0px_8px_24px_0px_rgba(5,20,41,0.08)] max-md:-left-px max-md:-right-px max-md:top-[calc(100%+4px)] max-md:w-auto">
                  {(Object.keys(SORT_LABELS) as SortOption[]).map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        onSortChange(option);
                        setSortOpen(false);
                      }}
                      className={`flex w-full cursor-pointer items-center px-3 py-2.5 text-left text-sm hover:bg-[#F3F3F6] max-md:min-h-11 ${
                        option === sort ? "text-[#0053E0]" : "text-[#090909]"
                      }`}
                    >
                      {SORT_LABELS[option]}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          {filterButton}
        </div>
      </div>
    </div>
  );
}
