"use client";

import Dropdown from "@/components/ui/Dropdown";

export type SortOption = "依出發日期" | "價格由低到高" | "價格由高到低";

export type GuaranteedFilterState = {
  destination: string;
  departureMonth: string;
  duration: string;
  sort: SortOption;
};

export const ALL_DESTINATIONS = "全部地區";
export const ALL_MONTHS = "全部月份";
const MONTH_OPTIONS = [ALL_MONTHS, ...Array.from({ length: 12 }, (_, i) => `${i + 1} 月`)];
const DURATION_OPTIONS = ["不限", "1-5 天", "6-10 天", "11-15 天", "15 天以上"];
const SORT_OPTIONS: SortOption[] = ["依出發日期", "價格由低到高", "價格由高到低"];

/**
 * Phone filter field (mobile design): label over the value, with the native select laid invisibly
 * on top so tapping opens the phone's own picker. Tight 8px padding so the longest values
 * (「15 天以上」「價格由低到高」) stay on one line at 360px; narrower screens or larger system text
 * wrap the value (the field grows) instead of cutting it off.
 */
function MobileSelect({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="relative flex min-h-[52px] min-w-0 items-center justify-between gap-0.5 rounded-[10px] border border-[#DCE3EE] bg-[#F7F9FC] px-2 py-1.5 focus-within:border-[#0053E0]">
      <span className="flex min-w-0 flex-col gap-0.5 leading-[1.4]">
        <span className="text-xs text-[#5B6577]">{label}</span>
        <span className="text-[13px] font-bold text-[#1C2433]">{value}</span>
      </span>
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#5B6577"
        strokeWidth="2"
        strokeLinecap="round"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M6 9l6 6 6-6" />
      </svg>
      {/* 16px keeps iOS from zooming in when the select takes focus. */}
      <select
        aria-label={label}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
      >
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
    </label>
  );
}

export default function GuaranteedFilters({
  filters,
  regionNames,
  onChange,
  hidePhoneBar = false,
}: {
  filters: GuaranteedFilterState;
  /** 產品分類設定 region names (navigation API). */
  regionNames: string[];
  onChange: (filters: GuaranteedFilterState) => void;
  /** Phones: leave the bar out (e.g. nothing in the collection to filter). Desktop always shows its bar. */
  hidePhoneBar?: boolean;
}) {
  return (
    <>
      {/* Phones (mobile design): 目的地 as scrolling chips, the other three as a row of pickers. */}
      {!hidePhoneBar && (
        <div className="flex flex-col gap-2 border-b border-[#E6EBF2] bg-white pb-4 pt-3 md:hidden">
          <div
            role="group"
            aria-label="目的地"
            className="flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {[ALL_DESTINATIONS, ...regionNames].map((name) => {
              const isActive = name === filters.destination;
              return (
                <button
                  key={name}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => onChange({ ...filters, destination: name })}
                  // 40px chip; the ::before strip widens the tap target to 44px (inside the row's 4px padding).
                  className={`relative flex h-10 shrink-0 cursor-pointer items-center whitespace-nowrap rounded-full px-4 text-sm before:absolute before:inset-x-0 before:-inset-y-0.5 before:content-[''] ${
                    isActive
                      ? "bg-[#0053E0] font-bold text-white"
                      : "border border-[#DCE3EE] bg-white text-[#3A4557]"
                  }`}
                >
                  {name}
                </button>
              );
            })}
          </div>
          <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.25fr)] gap-2 px-5">
            <MobileSelect
              label="出發月份"
              options={MONTH_OPTIONS}
              value={filters.departureMonth}
              onChange={(value) => onChange({ ...filters, departureMonth: value })}
            />
            <MobileSelect
              label="旅遊天數"
              options={DURATION_OPTIONS}
              value={filters.duration}
              onChange={(value) => onChange({ ...filters, duration: value })}
            />
            <MobileSelect
              label="排序"
              options={SORT_OPTIONS}
              value={filters.sort}
              onChange={(value) => onChange({ ...filters, sort: value as SortOption })}
            />
          </div>
        </div>
      )}

      <div className="flex w-full flex-wrap items-center gap-3 rounded-2xl bg-[#FAFAFA] p-4 max-md:hidden">
        <div className="min-w-[180px] flex-1 lg:w-[270px] lg:flex-none">
          <Dropdown
            label="目的地"
            placeholder="全部地區"
            options={[ALL_DESTINATIONS, ...regionNames]}
            value={filters.destination}
            onChange={(value) => onChange({ ...filters, destination: value })}
          />
        </div>
        <div className="min-w-[180px] flex-1 lg:w-[270px] lg:flex-none">
          <Dropdown
            label="出發月份"
            placeholder="全部月份"
            options={MONTH_OPTIONS}
            value={filters.departureMonth}
            onChange={(value) => onChange({ ...filters, departureMonth: value })}
          />
        </div>
        <div className="min-w-[180px] flex-1 lg:w-[270px] lg:flex-none">
          <Dropdown
            label="旅遊天數"
            placeholder="不限"
            options={DURATION_OPTIONS}
            value={filters.duration}
            onChange={(value) => onChange({ ...filters, duration: value })}
          />
        </div>
        <div className="min-w-[180px] flex-1 lg:w-[270px] lg:flex-none">
          <Dropdown
            label="排序"
            placeholder="依出發日期"
            options={SORT_OPTIONS}
            value={filters.sort}
            onChange={(value) => onChange({ ...filters, sort: value as SortOption })}
          />
        </div>
      </div>
    </>
  );
}
