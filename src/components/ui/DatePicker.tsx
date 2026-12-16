"use client";

import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
  type TouchEvent,
} from "react";
import { createPortal } from "react-dom";
import { useBackToClose } from "@/components/ui/useBackToClose";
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
 * classes override the popover position set below), with 44px tap targets, laid out like the search
 * page's filter sheet: handle, title, a hint for the next step and ✕ on top; 清除 and a full-width
 * 確認 that names the dates it will apply at the bottom (disabled until a day is picked).
 * Closing on phones:
 * - 確認／清除 apply (as on desktop).
 * - ✕, Esc and the phone's Back are the explicit "cancel": nothing is applied.
 * - A tap on the dimmed page or a swipe down is a dismiss, not a cancel: it keeps what was picked
 *   (same as 確認), so a choice is never dropped without the visitor asking for that, and the field
 *   shows right away what was kept (清除 is one tap away).
 * Every close goes through useBackToClose, which steps back over the history entry the sheet added.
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
const PHONE_QUERY = "(max-width: 767px)";
/** Phones: pulling the sheet down by its handle／title further than this dismisses it. */
const SWIPE_CLOSE_PX = 80;
/**
 * Phones: how long the closed sheet stays on screen sliding away (200ms) while its backdrop still
 * catches taps, so the second tap of a double tap on 確認／✕ can't land on what was underneath
 * (on the homepage, 「搜尋行程」 sits right under 確認).
 */
const SHEET_EXIT_MS = 300;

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

/** `YYYY-MM-DD` → `MM/DD`. */
const monthDay = (iso: string) => iso.slice(5).replace("-", "/");

/** Phones: the dates 確認 will apply, shown on it (「12/19–12/24」「12/26 起」「12/26」). */
function draftSummary(mode: "range" | "single", { from, to }: Range): string {
  if (!from) return "";
  if (mode === "single" || to === from) return monthDay(from);
  return to ? `${monthDay(from)}–${monthDay(to)}` : `${monthDay(from)} 起`;
}

/** Phones: the next step of a range, under the sheet's title. */
function rangeHint({ from, to }: Range): string {
  if (!from) return "點選最早出發日";
  if (!to) return "可再點選最晚出發日，或直接確認";
  return "已選好區間，點其他日期可重新選擇";
}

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
  /** Phones: the bottom sheet's title (default 「選擇出發日期」 for a range, 「選擇日期」 for one day). */
  title?: string;
} & (
  | { mode: "range"; from: string; to: string; onChange: (range: Range) => void }
  | { mode: "single"; value: string; onChange: (value: string) => void }
);

export default function DatePicker(props: DatePickerProps) {
  const { triggerClassName, children, min, max, align = "left", disabled = false } = props;
  const title = props.title ?? (props.mode === "range" ? "選擇出發日期" : "選擇日期");
  const titleId = useId();
  const applied: Range =
    props.mode === "range" ? { from: props.from, to: props.to } : { from: props.value, to: "" };

  const [isOpen, setIsOpen] = useState(false);
  const [draft, setDraft] = useState<Range>(applied);
  const [month, setMonth] = useState(() => firstOfMonth(applied.from));
  const [view, setView] = useState<"days" | "months">("days");
  const [hovered, setHovered] = useState("");
  const [panelStyle, setPanelStyle] = useState<CSSProperties>({ visibility: "hidden" });
  // Phones only (the sheet): 確認 is disabled until a day is picked. Desktop keeps its old behaviour.
  const [isPhone, setIsPhone] = useState(false);
  // Swipe-down drag on the sheet's handle／title: the ref drives the logic, the state moves the sheet.
  const drag = useRef<{ startY: number; dy: number } | null>(null);
  const [dragY, setDragY] = useState(0);
  // Phones: the sheet has closed and is sliding away (see SHEET_EXIT_MS).
  const [isClosing, setIsClosing] = useState(false);
  const closingTimer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const monthButtonRef = useRef<HTMLButtonElement>(null);
  // What to apply once the panel has closed (null: nothing). On phones the close lands a moment later
  // (useBackToClose steps back over the sheet's history entry first), so the change reaches the page
  // after that entry is gone, never while it is still on top.
  const pendingApply = useRef<Range | null>(null);

  const apply = (range: Range) => {
    if (props.mode === "range") props.onChange(range);
    else props.onChange(range.from);
  };

  // The one place the panel closes: X, Esc, outside／backdrop, 確認, 清除, swipe and the phone's Back
  // all end up here (Back directly, the rest through requestClose).
  const finishClose = () => {
    const range = pendingApply.current;
    pendingApply.current = null;
    setIsOpen(false);
    if (isPhone) {
      setIsClosing(true);
      clearTimeout(closingTimer.current);
      closingTimer.current = setTimeout(() => setIsClosing(false), SHEET_EXIT_MS);
    }
    if (range) apply(range);
  };
  const requestClose = useBackToClose(isOpen, finishClose);
  /** Close the panel, then apply `range` (null: close without applying). */
  const closeWith = (range: Range | null) => {
    pendingApply.current = range;
    requestClose();
  };
  const isChanged = draft.from !== applied.from || draft.to !== applied.to;
  /** Phones: a tap on the dimmed page or a swipe down keeps what was picked (see the comment on top). */
  const dismiss = () => closeWith(draft.from && isChanged ? draft : null);

  useModalFocus(panelRef, isOpen, () => closeWith(null), monthButtonRef);

  useEffect(() => {
    if (!isOpen) return;
    // Turning the phone (e.g. to a landscape width ≥ 768px) switches between sheet and popover.
    const phone = window.matchMedia(PHONE_QUERY);
    const sync = () => setIsPhone(phone.matches);
    phone.addEventListener("change", sync);
    return () => phone.removeEventListener("change", sync);
  }, [isOpen]);

  useEffect(() => () => clearTimeout(closingTimer.current), []);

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

  const closeOnOutside = useEffectEvent(() => closeWith(null));
  useEffect(() => {
    if (!isOpen) return;
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      // The panel and backdrop are portaled out of the container. A tap on the backdrop closes the
      // sheet on click instead, so the click can't land on whatever is under it once it's gone.
      if ([containerRef, panelRef, backdropRef].some((ref) => ref.current?.contains(target))) return;
      closeOnOutside();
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
    setIsPhone(window.matchMedia(PHONE_QUERY).matches);
    pendingApply.current = null;
    drag.current = null;
    setDragY(0);
    clearTimeout(closingTimer.current);
    setIsClosing(false);
    setIsOpen(true);
  };

  // Phones: swipe down on the handle／title to dismiss (as the filter sheet).
  const onTouchStart = (event: TouchEvent) => {
    if (!(event.target as Element).closest("[data-sheet-grab]")) return;
    drag.current = { startY: event.touches[0].clientY, dy: 0 };
  };
  const onTouchMove = (event: TouchEvent) => {
    if (!drag.current) return;
    drag.current.dy = Math.max(0, event.touches[0].clientY - drag.current.startY);
    setDragY(drag.current.dy);
  };
  const onTouchEnd = () => {
    if (!drag.current) return;
    const { dy } = drag.current;
    drag.current = null;
    // Pulled far enough: the sheet stays where the finger left it and slides away from there.
    if (dy > SWIPE_CLOSE_PX) dismiss();
    else setDragY(0);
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
        onClick={() => (isOpen ? closeWith(null) : open())}
        className={`${triggerClassName} focus-visible:border-[#0053E0]`}
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        data-open={isOpen || undefined}
      >
        {children}
      </button>

      {(isOpen || isClosing) &&
        createPortal(
          <div
            ref={backdropRef}
            aria-hidden="true"
            onClick={isOpen ? dismiss : undefined}
            // While it fades out, a tap on it must not pull focus off the field it just returned to.
            onMouseDown={isOpen ? undefined : (e) => e.preventDefault()}
            className={`fixed inset-0 z-[69] bg-[rgba(11,30,63,0.45)] transition-opacity duration-200 starting:opacity-0 motion-reduce:transition-none md:hidden ${
              isOpen ? "" : "opacity-0"
            }`}
          />,
          document.body,
        )}

      {(isOpen || isClosing) &&
        createPortal(
          // Phones: header, scrolling calendar and the 清除／確認 bar stack in the sheet; the wrappers
          // around them are `display: contents` from md up, so the desktop popover is laid out as before.
          <div
            ref={panelRef}
            style={dragY > 0 && isOpen ? { ...panelStyle, translate: `0 ${dragY}px`, transition: "none" } : panelStyle}
            role="dialog"
            aria-modal="true"
            // Phones: named by the sheet's visible title.
            aria-label={isPhone ? undefined : props.mode === "range" ? "選擇出發日期區間" : "選擇日期"}
            aria-labelledby={isPhone ? titleId : undefined}
            tabIndex={-1}
            inert={!isOpen}
            data-date-picker-panel
            onTouchStart={onTouchStart}
            onTouchMove={onTouchMove}
            onTouchEnd={onTouchEnd}
            onTouchCancel={onTouchEnd}
            className={`fixed z-40 flex flex-col gap-3 rounded-xl border border-[#E0E3E8] bg-white p-4 shadow-[0px_8px_24px_-4px_rgba(13,20,38,0.12)] outline-none max-md:inset-x-0! max-md:top-auto! max-md:bottom-0 max-md:z-[70] max-md:max-h-[calc(100dvh-var(--header-height)-8px)] max-md:w-auto! max-md:gap-0 max-md:overflow-hidden max-md:rounded-none max-md:rounded-t-2xl max-md:border-0 max-md:py-0 max-md:pl-[env(safe-area-inset-left)] max-md:pr-[env(safe-area-inset-right)] max-md:shadow-[0_-8px_24px_rgba(13,20,38,0.16)] max-md:transition-[translate] max-md:duration-200 max-md:starting:translate-y-full max-md:motion-reduce:transition-none ${
              isOpen ? "" : "max-md:translate-y-full"
            }`}
          >
            {/* Phones: handle, title with the next step, and ✕ (dragging them down dismisses the sheet). */}
            <div data-sheet-grab aria-hidden="true" className="flex shrink-0 touch-none justify-center pt-2.5 md:hidden">
              <span className="h-1 w-10 rounded-sm bg-[#D5DCE7]" />
            </div>
            <div
              data-sheet-grab
              className="shrink-0 touch-none border-b border-[#EEF1F6] pb-3 pl-5 pr-2 pt-0.5 md:hidden"
            >
              <div className="flex items-center justify-between gap-2">
                <h2 id={titleId} className="min-w-0 text-[17px] font-bold leading-[1.4] text-[#1C2433]">{title}</h2>
                <button
                  type="button"
                  aria-label="關閉"
                  onClick={() => closeWith(null)}
                  className={`flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full active:bg-[#F1F4F9] ${FOCUS_RING}`}
                >
                  <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1C2433" strokeWidth="1.8" strokeLinecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>
              {props.mode === "range" && (
                <p aria-live="polite" className="-mt-1 pr-3 text-sm leading-[1.5] text-[#5B6577]">
                  {rangeHint(draft)}
                </p>
              )}
            </div>

            <div className="max-md:flex max-md:min-h-0 max-md:flex-1 max-md:flex-col max-md:gap-1 max-md:overflow-y-auto max-md:overscroll-contain max-md:px-5 max-md:pb-2 max-md:pt-2 md:contents">
              <div className="flex items-center justify-between">
                <button
                  ref={monthButtonRef}
                  type="button"
                  onClick={() => setView((current) => (current === "days" ? "months" : "days"))}
                  className={`flex cursor-pointer items-center gap-2 rounded-md text-base font-bold leading-[1.45] text-[#090909] max-md:min-h-11 max-md:text-[#1C2433] ${FOCUS_RING}`}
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
                // Phones: as tall as the weekday row plus six weeks, so the sheet doesn't jump between views.
                <div className="grid grid-cols-3 gap-2 py-2 max-md:min-h-[299px] max-md:content-evenly">
                  {Array.from({ length: 12 }, (_, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        setMonth(new Date(year, i, 1));
                        setView("days");
                      }}
                      className={`h-10 cursor-pointer rounded-lg text-sm transition max-md:h-11 max-md:text-[15px] ${FOCUS_RING} ${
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
                          className={`group relative flex h-9 cursor-pointer items-center justify-center text-sm disabled:cursor-not-allowed max-md:h-11 max-md:text-[15px] ${FOCUS_RING}`}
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
            </div>

            {/* Phones: two 48px buttons in a bar along the bottom (above the home indicator); 確認 names
                what it will apply and waits for a picked day (the hint above says what to do). */}
            <div className="flex items-center justify-between pt-1 max-md:shrink-0 max-md:gap-2.5 max-md:border-t max-md:border-[#EEF1F6] max-md:px-4 max-md:pb-[max(24px,env(safe-area-inset-bottom))] max-md:pt-3">
              <button
                type="button"
                onClick={() => closeWith({ from: "", to: "" })}
                className={`cursor-pointer rounded-md text-sm leading-[1.45] text-[#535F71] hover:text-[#090909] max-md:flex max-md:h-12 max-md:min-w-0 max-md:flex-1 max-md:items-center max-md:justify-center max-md:rounded-xl max-md:border max-md:border-[#DCE3EE] max-md:text-[15px] max-md:font-medium max-md:text-[#1C2433] max-md:active:bg-[#F1F4F9] ${FOCUS_RING}`}
              >
                清除
              </button>
              <button
                type="button"
                disabled={isPhone && !draft.from}
                onClick={() => closeWith(draft)}
                className={`cursor-pointer rounded-md text-sm font-bold leading-[1.45] text-[#0053E0] hover:text-[#0044b8] max-md:flex max-md:h-12 max-md:min-w-0 max-md:flex-[2] max-md:items-center max-md:justify-center max-md:rounded-xl max-md:bg-[#0053E0] max-md:px-3 max-md:text-[15px] max-md:text-white max-md:hover:text-white max-md:focus-visible:outline-offset-2 max-md:active:bg-[#0044b8] max-md:disabled:cursor-not-allowed max-md:disabled:bg-[#E3E8F0] max-md:disabled:text-[#5B6577] ${FOCUS_RING}`}
              >
                確認
                {draft.from ? (
                  <span className="ml-1.5 whitespace-nowrap tabular-nums md:hidden">{draftSummary(props.mode, draft)}</span>
                ) : null}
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
