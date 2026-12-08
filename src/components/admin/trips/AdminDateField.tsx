"use client";

import DatePicker, { formatIsoDate } from "@/components/ui/DatePicker";

type AdminDateFieldProps = {
  value: string;
  onChange: (value: string) => void;
  size?: "default" | "compact";
};

export default function AdminDateField({ value, onChange, size = "default" }: AdminDateFieldProps) {
  const sizeClass =
    size === "compact"
      ? "h-9 rounded-lg px-2 text-sm"
      : "h-11 rounded-xl px-4 text-[15px]";

  return (
    <DatePicker
      mode="single"
      value={value}
      onChange={onChange}
      triggerClassName={`flex w-full min-w-0 cursor-pointer items-center border border-[#E0E3E8] bg-[#FAFAFA] text-left leading-[1.5em] outline-none data-[open]:border-[#0053E0] ${sizeClass}`}
    >
      <span className={`truncate ${value ? "text-[#0A0A0C]" : "text-[#888888]"}`}>
        {value ? formatIsoDate(value) : "選擇日期"}
      </span>
    </DatePicker>
  );
}
