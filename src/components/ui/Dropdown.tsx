"use client";

import { useEffect, useRef, useState } from "react";

export default function Dropdown({
  name,
  placeholder,
  options,
  value,
  onChange,
  disabled = false,
  label,
  compact = false,
  clearLabel,
}: {
  name?: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  /** Filter-bar style (white, 52px tall): this label sits above the selected value. */
  label?: string;
  /** Compact search-bar style (42px tall, 10px corners), as in the search page's floating search. */
  compact?: boolean;
  /** Phones only: a first option (e.g. 「不限」) that clears the value back to the placeholder. */
  clearLabel?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Phones: a field low on the screen opens its list below the fold; bring the list into view.
  useEffect(() => {
    if (isOpen && window.matchMedia("(max-width: 767px)").matches) {
      listRef.current?.scrollIntoView({ block: "nearest" });
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  return (
    <div ref={containerRef} className="relative">
      {name && <input type="hidden" name={name} value={value} />}
      {/* Phones (form／search fields): 16px text like the text boxes beside them; the placeholder is
          the same 14px light grey as theirs (#6B7588) and a chosen value is dark, so an empty dropdown
          doesn't read as already filled in. Form dropdowns also share the text boxes' tint and border. */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen((open) => !open)}
        className={`flex w-full cursor-pointer items-center justify-between gap-2 border text-left text-sm transition disabled:cursor-not-allowed disabled:opacity-60 ${
          label
            ? "h-[52px] rounded-xl bg-white pl-3.5 pr-3"
            : compact
              ? "h-[42px] rounded-[10px] bg-[#FAFAFA] px-[13px] max-md:text-base"
              : "h-12 max-md:h-11 rounded-xl bg-[#FAFAFA] px-4 max-md:bg-[#F7F9FC] max-md:text-base"
        } ${
          isOpen
            ? "border-[1.5px] border-[#0053E0]"
            : `border-[#E0E3E8] focus-visible:border-[#0053E0] ${label || compact ? "" : "max-md:border-[#C9D2DF]"}`
        }`}
      >
        {label ? (
          // Filter-bar field (design): small label above the selected value.
          <span className="flex min-w-0 flex-col gap-0.5 leading-[1.4]">
            <span className="truncate text-xs text-[#535F71]">{label}</span>
            <span className="truncate font-medium text-[#090909]">{value || placeholder}</span>
          </span>
        ) : (
          <span
            className={`truncate ${
              value
                ? "text-[#0A0A0C] max-md:text-[#1C2433]"
                : `${compact ? "text-[#888888]" : "text-[#535F71]"} max-md:text-sm max-md:text-[#6B7588]`
            }`}
          >
            {value || placeholder}
          </span>
        )}
        {label ? (
          <svg
            width="14"
            height="14"
            viewBox="0 0 14 14"
            fill="none"
            className={`shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`}
            aria-hidden="true"
          >
            <path
              d="M3.5 5.25L7 8.75L10.5 5.25"
              stroke={isOpen ? "#0053E0" : "#535F71"}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : (
          <svg
            width="10"
            height="10"
            viewBox="0 0 10 10"
            fill="none"
            className={`shrink-0 transition-transform ${isOpen ? "" : "rotate-180"}`}
            aria-hidden="true"
          >
            <path
              d="M1 6.5L5 2.5L9 6.5"
              stroke={isOpen ? "#0053E0" : "#002366"}
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        )}
      </button>

      {isOpen && (
        // data-dropdown-list: on phones the floating 回到頂部 button steps aside while this is open (globals.css).
        <div
          ref={listRef}
          data-dropdown-list
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-20 flex max-h-80 flex-col gap-0.5 overflow-y-auto rounded-xl border border-[#E0E3E8] bg-white p-2 max-md:p-1.5 shadow-[0px_8px_24px_-4px_rgba(13,20,38,0.12)]"
        >
          {clearLabel && (
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className={`flex h-10 w-full shrink-0 cursor-pointer items-center rounded-lg px-3 text-left text-[15px] transition md:hidden ${
                value ? "text-[#0A0A0C] hover:bg-[#F5F6F8]" : "bg-[#ECF1FA] text-[#0053E0]"
              }`}
            >
              {clearLabel}
            </button>
          )}
          {options.map((option) => {
            const isSelected = option === value;
            return (
              <button
                key={option}
                type="button"
                onClick={() => {
                  onChange(option);
                  setIsOpen(false);
                }}
                // Phones: 40px rows, 15px text.
                className={`flex h-11 w-full shrink-0 cursor-pointer items-center rounded-lg px-4 text-left text-sm transition max-md:h-10 max-md:px-3 max-md:text-[15px] ${
                  isSelected ? "bg-[#ECF1FA] text-[#0053E0]" : "text-[#0A0A0C] hover:bg-[#F5F6F8]"
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
