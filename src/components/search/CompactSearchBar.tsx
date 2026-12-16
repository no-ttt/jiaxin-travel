import Image from "next/image";
import DatePicker, { formatIsoDate, toIsoDate } from "@/components/ui/DatePicker";
import Dropdown from "@/components/ui/Dropdown";
import { FILTER_SECTIONS } from "./filters";

const LABEL_CLASS = "text-[11px] font-medium tracking-wide text-[#475569]";
const FIELD_CLASS = "flex min-w-0 flex-1 flex-col gap-1.5";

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
    <div className={FIELD_CLASS}>
      <span className={LABEL_CLASS}>{label}</span>
      <div className="flex h-[42px] items-center gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] px-[13px] focus-within:border-[#0053E0]">
        <input
          type="text"
          value={value}
          placeholder={placeholder}
          onChange={(e) => onChange(e.target.value)}
          className="min-w-0 flex-1 bg-transparent text-sm text-[#090909] outline-none placeholder:text-[#888888]"
        />
      </div>
    </div>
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

/** Design (Figma 2892:4611): 目的地／關鍵字／日期區間／旅行天數 and 搜尋行程 in one floating row. */
export default function CompactSearchBar({
  query,
  onChange,
  onSearch,
}: {
  query: SearchQuery;
  onChange: (query: SearchQuery) => void;
  onSearch: () => void;
}) {
  return (
    <div className="relative z-10 mx-4 flex flex-col items-stretch gap-3 rounded-[20px] border border-[#DBE3ED]/95 bg-white p-4 shadow-[0px_10px_28px_-8px_rgba(5,20,41,0.08)] sm:mx-8 sm:flex-row sm:items-end sm:gap-3 sm:p-[17px_48px] lg:mx-[120px]">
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
        <span className={LABEL_CLASS}>出發日期期間</span>
        <DatePicker
          mode="range"
          from={query.startDate}
          to={query.endDate}
          min={toIsoDate(new Date())}
          onChange={({ from, to }) => onChange({ ...query, startDate: from, endDate: to })}
          triggerClassName="flex h-[42px] w-full cursor-pointer items-center gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] px-[13px] text-left data-[open]:border-[#0053E0]"
        >
          <Image src="/images/calendar-icon.svg" alt="" width={18} height={18} className="shrink-0" />
          <span className={`min-w-0 flex-1 truncate text-sm ${query.startDate ? "text-[#090909]" : "text-[#888888]"}`}>
            {query.startDate
              ? `${formatIsoDate(query.startDate)} – ${query.endDate ? formatIsoDate(query.endDate) : ""}`
              : "選擇出發日期期間"}
          </span>
        </DatePicker>
      </div>
      <div className={FIELD_CLASS}>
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
        onClick={onSearch}
        className="flex h-[42px] w-full shrink-0 cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#0053E0] px-6 text-lg font-bold uppercase text-white transition hover:bg-[#0044b8] sm:w-[200px]"
      >
        <Image src="/images/search-icon.svg" alt="" width={24} height={24} />
        搜尋行程
      </button>
    </div>
  );
}
