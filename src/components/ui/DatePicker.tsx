"use client";

import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useModalFocus } from "@/components/ui/useModalFocus";

/**
 * Site-wide date picker (Figma「Date Range Picker / 日期區間」): a calendar popover with 清除／確認.
 * `mode="range"` picks a start then an end; `mode="single"` picks one day. The choice is a draft
 * until 確認; clicking outside or Esc closes it without applying.
 *
 * The trigger is the caller's (each page styles its own field); pass its content as `children` and
 * its classes as `triggerClassName`.
 *
 * Phones (< 768px): the calendar opens as a bottom sheet over a dimmed page instead (the `max-md:`
 * classes override the popover position set below), with 44px tap targets.
 *
 * The panel (and the phone backdrop) render into <body>, so a parent's stacking context (e.g. a
 * `relative z-10` search card) can't put later page content on top of them. It is a dialog: focus
 * moves in on open, Tab stays inside, Esc closes and focus returns to the trigger.
 */

const WEEKDAYS = ["日", "一", "二", "三", "四", "五", "六"];
/** Keyboard focus ring inside the panel (the base styles drop the browser's outline). */
const FOCUS_RING = "focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0053E0]";
const PANEL_WIDTH = 316;
const PANEL_GAP = 8;
const VIEWPORT_MARGIN = 16;

/** Local date → `YYYY-MM-DD`. */
export function toIsoDate(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${m}-${d}`;
}

/** `YYYY-MM-DD` → `YYYY/MM/DD` for display. */
export const formatIsoDate = (iso: string) => iso.replaceAll("-", "/");

const firstOfMonth = (iso: string) => {
  const base = iso ? new Date(`${iso}T00:00:00`) : new Date();
  return new Date(base.getFullYear(), base.getMonth(), 1);
};

type Range = { from: string; to: string };

type DatePickerProps = {
  /** Classes for the trigger button (the field look). */
  triggerClassName: string;
  /** What the trigger shows (value or placeholder, icons). */
  children: ReactNode;
  /** Earliest pickable day (`YYYY-MM-DD`); earlier days are greyed out. */
  min?: string;
  /** Latest pickable day. */
  max?: string;
  /** Which edge of the trigger the popover lines up with. */
  align?: "left" | "right";
  disabled?: boolean;
} & (
  | { mode: "range"; from: string; to: string; onChange: (range: Range) => void }
  | { mode: "single"; value: string; onChange: (value: string) => void }
);

export default function DatePicker(props: DatePickerProps) {
  const { triggerClassName, children, min, max, align = "left", disabled = false } = props;
  const applied: Range =
    props.mode === "range" ? { from: props.from, to: props.to } : { from: props.value, to: "" };

  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Range>(applied);
  const [month, setMonth] = useState(() => firstOfMonth(applied.from));
  const [view, setView] = useState<"days" | "months">("days");
  const [hovered, setHovered] = useState("");
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({ visibility: "hidden" });
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const monthButtonRef = useRef<HTMLButtonElement>(null);

  useModalFocus(panelRef, isOpen, () => setIsOpen(false), monthButtonRef);

  // The panel is `fixed` so table cells / cards with overflow-hidden don't clip it: line it up with
  // the trigger, keep it on screen, and open upwards when there's no room below.
  useLayoutEffect(() => {
    if (!isOpen) return;
    const place = () => {
      const trigger = triggerRef.current?.getBoundingClientRect();
      const panel = panelRef.current;
      if (!trigger || !panel) return;
      const width = Math.min(PANEL_WIDTH, window.innerWidth - VIEWPORT_MARGIN * 2);
      const preferredLeft = align === "right" ? trigger.right - width : trigger.left;
      const left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(preferredLeft, window.innerWidth - VIEWPORT_MARGIN - width),
      );
      const height = panel.offsetHeight;
      const fitsBelow = trigger.bottom + PANEL_GAP + height <= window.innerHeight - VIEWPORT_MARGIN;
      const top =
        fitsBelow || trigger.top - PANEL_GAP - height < VIEWPORT_MARGIN
          ? trigger.bottom + PANEL_GAP
          : trigger.top - PANEL_GAP - height;
      setPanelStyle({ top, left, width });
    };
    place();
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [isOpen, align, view]);

  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // The panel and backdrop are portaled out of the container. A tap on the backdrop closes the
      // sheet on click instead, so the click can't land on whatever is under it once it's gone.
      if ([containerRef, panelRef, backdropRef].some((ref) => ref.current?.contains(target))) return;
      setIsOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const open = () => {
    // Each opening starts from what's applied, on the month of the chosen start (or today).
    setDraft(applied);
    setMonth(firstOfMonth(applied.from || (min && min > toIsoDate(new Date()) ? min : "")));
    setView("days");
    setHovered("");
    setPanelStyle({ visibility: "hidden" });
    setIsOpen(true);
  };

  const apply = (range: Range) => {
    if (props.mode === "range") props.onChange(range);
    else props.onChange(range.from);
  };

  const isOutOfBounds = (day: string) => Boolean((min && day < min) || (max && day > max));

  const pick = (day: string) => {
    if (props.mode === "single") {
      setDraft({ from: day, to: "" });
    } else if (!draft.from || draft.to || day < draft.from) {
      setDraft({ from: day, to: "" });
    } else {
      setDraft({ from: draft.from, to: day });
    }
    // A day from the neighbouring month (greyed) also turns the page to it.
    const picked = new Date(`${day}T00:00:00`);
    if (picked.getMonth() !== month.getMonth()) setMonth(firstOfMonth(day));
  };

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  // Always six weeks, starting on the Sunday on/before the 1st (as in the design).
  const gridStart = new Date(year, monthIndex, 1 - new Date(year, monthIndex, 1).getDay());
  const cells = Array.from({ length: 42 }, (_, i) => {
    const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i);
    return { iso: toIsoDate(date), day: date.getDate(), inMonth: date.getMonth() === monthIndex };
  });

  // While only the start is picked, hovering previews the range up to the hovered day.
  const rangeEnd =
    props.mode === "range" ? draft.to || (draft.from && hovered > draft.from ? hovered : "") : "";

  return (
    <div ref={containerRef} className="relative min-w-0 flex-1">
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        onClick={() => (isOpen ? setIsOpen(false) : open())}
        className={`${triggerClassName} focus-visible:border-[#0053E0]`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        data-open={isOpen || undefined}
      >
        {children}
      </button>

      {isOpen &&
        createPortal(
          <div
            ref={backdropRef}
            aria-hidden="true"
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 z-[69] bg-[rgba(11,30,63,0.45)] md:hidden"
          />,
          document.body,
        )}

      {isOpen &&
        createPortal(
          <div
            ref={panelRef}
            style={panelStyle}
            role="dialog"
            aria-modal="true"
            aria-label={props.mode === "range" ? "選擇出發日期區間" : "選擇日期"}
            tabIndex={-1}
            data-date-picker-panel
            className="fixed z-40 flex flex-col gap-3 rounded-xl border border-[#E0E3E8] bg-white p-4 shadow-[0px_8px_24px_-4px_rgba(13,20,38,0.12)] outline-none max-md:inset-x-0! max-md:top-auto! max-md:bottom-0 max-md:z-[70] max-md:max-h-[calc(100dvh-var(--header-height)-8px)] max-md:w-auto! max-md:overflow-y-auto max-md:rounded-none max-md:rounded-t-2xl max-md:border-0 max-md:pl-[max(20px,env(safe-area-inset-left))] max-md:pr-[max(20px,env(safe-area-inset-right))] max-md:pb-[calc(16px+env(safe-area-inset-bottom))] max-md:shadow-[0_-8px_24px_rgba(13,20,38,0.16)]"
          >
            <div className="flex items-center justify-between">
              <button
                ref={monthButtonRef}
                type="button"
                onClick={() => setView((current) => (current === "days" ? "months" : "days"))}
                className={`flex cursor-pointer items-center gap-2 rounded-md text-base font-bold leading-[1.45] text-[#090909] max-md:min-h-11 ${FOCUS_RING}`}
                aria-label="選擇年月"
              >
                {view === "days" ? `${year}年${monthIndex + 1}月` : `${year}年`}
                <Chevron direction={view === "days" ? "down" : "up"} />
              </button>
              <div className="flex items-center gap-1">
                <NavButton
                  label={view === "days" ? "上個月" : "上一年"}
                  direction="left"
                  onClick={() => setMonth(new Date(year, view === "days" ? monthIndex - 1 : monthIndex - 12, 1))}
                />
                <NavButton
                  label={view === "days" ? "下個月" : "下一年"}
                  direction="right"
                  onClick={() => setMonth(new Date(year, view === "days" ? monthIndex + 1 : monthIndex + 12, 1))}
                />
              </div>
            </div>

            {view === "months" ? (
              <div className="grid grid-cols-3 gap-2 py-2">
                {Array.from({ length: 12 }, (_, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setMonth(new Date(year, i, 1));
                      setView("days");
                    }}
                    className={`h-10 cursor-pointer rounded-lg text-sm transition max-md:h-11 ${FOCUS_RING} ${
                      i === monthIndex ? "bg-[#0053E0] font-bold text-white" : "text-[#0A0A0C] hover:bg-[#F5F6F8]"
                    }`}
                  >
                    {i + 1}月
                  </button>
                ))}
              </div>
            ) : (
              <div className="flex flex-col">
                <div className="grid grid-cols-7 text-center text-[13px] leading-[1.45] text-[#535F71]">
                  {WEEKDAYS.map((weekday) => (
                    <span key={weekday} className="py-2">
                      {weekday}
                    </span>
                  ))}
                </div>
                <div className="grid grid-cols-7" onMouseLeave={() => setHovered("")}>
                  {cells.map(({ iso, day, inMonth }) => {
                    const isStart = iso === draft.from;
                    const isEnd = Boolean(rangeEnd) && iso === rangeEnd;
                    const isSelected = isStart || isEnd;
                    const hasBand = Boolean(draft.from && rangeEnd && rangeEnd > draft.from);
                    const isBetween = hasBand && iso > draft.from && iso < rangeEnd;
                    const isBlocked = isOutOfBounds(iso);
                    return (
                      <button
                        key={iso}
                        type="button"
                        disabled={isBlocked}
                        onClick={() => pick(iso)}
                        onMouseEnter={() => setHovered(iso)}
                        className={`group relative flex h-9 cursor-pointer items-center justify-center text-sm disabled:cursor-not-allowed max-md:h-11 ${FOCUS_RING}`}
                      >
                        {/* Range band: full width between the ends, half width under each end. */}
                        {hasBand && (isBetween || isSelected) && (
                          <span
                            aria-hidden="true"
                            className={`absolute inset-y-0.5 bg-[#ECF1FA] ${
                              isBetween ? "inset-x-0" : isStart ? "left-1/2 right-0" : "left-0 right-1/2"
                            }`}
                          />
                        )}
                        <span
                          className={`relative flex h-8 w-8 items-center justify-center rounded-full transition max-md:h-10 max-md:w-10 ${
                            isSelected
                              ? "bg-[#0053E0] font-medium text-white"
                              : isBetween
                                ? "text-[#0053E0]"
                                : isBlocked || !inMonth
                                  ? "text-[#B0B5BD]"
                                  : "text-[#0A0A0C] group-hover:bg-[#F5F6F8]"
                          }`}
                        >
                          {day}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                onClick={() => {
                  setDraft({ from: "", to: "" });
                  apply({ from: "", to: "" });
                  setIsOpen(false);
                }}
                className={`cursor-pointer rounded-md text-sm leading-[1.45] text-[#535F71] hover:text-[#090909] max-md:-ml-3 max-md:min-h-11 max-md:px-3 ${FOCUS_RING}`}
              >
                清除
              </button>
              <button
                type="button"
                onClick={() => {
                  apply(draft);
                  setIsOpen(false);
                }}
                className={`cursor-pointer rounded-md text-sm font-bold leading-[1.45] text-[#0053E0] hover:text-[#0044b8] max-md:-mr-3 max-md:min-h-11 max-md:px-3 ${FOCUS_RING}`}
              >
                確認
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function NavButton({
  label,
  direction,
  onClick,
}: {
  label: string;
  direction: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`flex h-7 w-7 cursor-pointer items-center justify-center rounded-md hover:bg-[#F5F6F8] max-md:h-11 max-md:w-11 ${FOCUS_RING}`}
    >
      <Chevron direction={direction} />
    </button>
  );
}

function Chevron({ direction }: { direction: "left" | "right" | "up" | "down" }) {
  const rotate = { left: "rotate-90", right: "-rotate-90", up: "rotate-180", down: "" }[direction];
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={rotate} aria-hidden="true">
      <path
        d="M3 4.5L6 7.5L9 4.5"
        stroke="#002366"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
