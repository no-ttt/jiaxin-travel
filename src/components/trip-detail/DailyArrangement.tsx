"use client";

import Image from "next/image";
import { Fragment, useRef, useState } from "react";
import { revealTop } from "./revealTop";
import type { DayPlan, StopType } from "./types";

const LEGEND: { type: StopType; label: string; icon: string }[] = [
  { type: "visit", label: "入內參觀", icon: "/images/trip-detail/legend-visit.svg" },
  { type: "photo", label: "下車拍照", icon: "/images/trip-detail/legend-photo.svg" },
  { type: "pass", label: "行車經過", icon: "/images/trip-detail/legend-pass.svg" },
];

const legendFor = (type: StopType | undefined) => LEGEND.find((legend) => legend.type === type);

/**
 * Phones: names wrap only at spaces and punctuation (・、（ …), never inside a word — 「懸崖棧道」
 * not 「懸崖棧／道」. A run too long for the line still breaks rather than overflowing.
 */
const KEEP_WORDS_CLASS = "max-md:[word-break:keep-all] max-md:[overflow-wrap:anywhere]";

/** The design's 「›」 between stops (Figma 270:2467). */
const STOP_CHEVRON =
  "M1.116 13c-.166 0-.31-.029-.433-.085a1.4 1.4 0 0 1-.355-.256A1.08 1.08 0 0 1 0 11.877c0-.302.11-.562.328-.781L4.924 6.5.328 1.904A1.07 1.07 0 0 1 0 1.123C0 .82.11.56.328.341.556.114.819 0 1.116 0s.56.114.788.341l5.384 5.371c.219.228.328.49.328.788s-.11.56-.328.788L1.904 12.659a1.2 1.2 0 0 1-.394.256c-.149.057-.28.085-.394.085";

/** Design (Figma 2683:6091): 76px badge; date 13px medium, DAY 19px bold, weekday 13px medium gray. Phones: 64px. */
function DayBadge({ day }: { day: DayPlan }) {
  return (
    <span className="flex h-[76px] w-[76px] shrink-0 flex-col items-stretch justify-center gap-1 rounded-[14px] bg-[rgba(0,83,224,0.1)] text-center font-['TASA_Orbiter'] max-md:h-16 max-md:w-16 max-md:rounded-xl">
      <span className="text-[13px] font-medium leading-none text-[#002366] max-md:text-xs max-md:leading-none">{day.date}</span>
      <span className="text-[19px] font-bold leading-none text-[#002366] max-md:text-base max-md:leading-none">DAY {day.day}</span>
      <span className="text-[13px] font-medium leading-none text-[#535F71] max-md:text-xs max-md:leading-none">{day.weekday}</span>
    </span>
  );
}

/** Design: 16px label in a white chip (2px 4px padding, 48px text box) — shared by 餐食 and 住宿. Phones: 14px. */
function InfoLabel({ children }: { children: string }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-[10px] border border-[#E0E3E8] bg-white px-1 py-0.5">
      <span className="w-12 text-center text-base leading-[1.5] tracking-[-0.011em] text-[#535F71] max-md:text-sm max-md:leading-[1.6]">
        {children}
      </span>
    </span>
  );
}

/** Text beside an InfoLabel; on phones a long one wraps in its own column, level with the chip's text. */
const INFO_TEXT_CLASS =
  "text-base leading-[1.5] tracking-[-0.011em] text-[#1A1C1E] max-md:text-sm max-md:leading-[1.6]";

function MealRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 max-md:items-start">
      <InfoLabel>{label}</InfoLabel>
      <span className={`${INFO_TEXT_CLASS} max-md:min-w-0 max-md:flex-1 max-md:py-[3px] ${KEEP_WORDS_CLASS}`}>{value}</span>
    </div>
  );
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      aria-hidden="true"
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      className={`shrink-0 ${open ? "rotate-180" : ""}`}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/**
 * One day. Tablet / desktop always show everything; on phones the day is an accordion (header
 * button toggles the details), as in the design.
 */
function DayCard({ day, open, onToggle }: { day: DayPlan; open: boolean; onToggle: () => void }) {
  const cardRef = useRef<HTMLDivElement>(null);
  // Fields left blank in the admin are left out (no empty「早餐」label); a row with nothing hides.
  const meals = [
    { label: "早餐", value: day.meals.breakfast },
    { label: "午餐", value: day.meals.lunch },
    { label: "晚餐", value: day.meals.dinner },
  ].filter((meal) => meal.value.trim());
  const hotels = day.hotelOptions.filter((hotel) => hotel.trim());
  const detailsId = `day-${day.day}-details`;

  // Closing a day from deep inside it: bring its header back under the section bar once it has
  // shrunk, instead of leaving the reader somewhere in the following days.
  const toggle = () => {
    onToggle();
    if (open) requestAnimationFrame(() => revealTop(cardRef.current, 8));
  };

  return (
    <div
      ref={cardRef}
      id={`day-${day.day}`}
      className="flex scroll-mt-28 flex-col items-stretch bg-white print:block max-md:scroll-mt-[calc(var(--header-height)+60px)]"
    >
      {/* Phones: the desktop DAY bar as an accordion header. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={toggle}
        className="flex w-full cursor-pointer items-center gap-3 rounded-2xl bg-[#ECF1FA] p-3 text-left md:hidden"
      >
        <DayBadge day={day} />
        <span className={`min-w-0 flex-1 text-[15px] leading-[1.6] text-black ${KEEP_WORDS_CLASS}`}>
          {day.stops.map((stop, i) => (
            <Fragment key={i}>
              {stop.name}
              {/* The word joiner keeps 「›」 on the line of the stop before it. */}
              {i < day.stops.length - 1 && (
                <>
                  {"\u2060"}
                  <svg viewBox="0 0 8 13" className="ml-2 mr-1 inline-block h-2.5 w-1.5 fill-[#535F71] align-baseline" aria-hidden="true">
                    <path d={STOP_CHEVRON} />
                  </svg>{" "}
                </>
              )}
            </Fragment>
          ))}
        </span>
        <span className="shrink-0 text-[#535F71]">
          <ChevronIcon open={open} />
        </span>
      </button>

      {/* Printing: the DAY bar never ends a page on its own. Chrome ignores break-after-avoid here, so the
          wrapper reserves 120px (about the 餐食／住宿 rows) below the bar as unbreakable space, and the
          matching negative margin lets that content move up into it. */}
      <div className="print:-mb-[120px] print:break-inside-avoid print:pb-[120px]">
      <div className="flex flex-col gap-3 rounded-[20px] bg-[#ECF1FA] p-5 sm:flex-row max-md:hidden">
        <DayBadge day={day} />
        <div className="flex flex-1 flex-wrap items-center gap-x-1 gap-y-2 py-3">
          {day.stops.map((stop, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && (
                <span className="flex h-4 w-4 shrink-0 items-center justify-center px-[3px]">
                  <svg viewBox="0 0 8 13" className="h-[12.57px] w-[7.36px] fill-[#535F71]" aria-hidden="true">
                    <path d={STOP_CHEVRON} />
                  </svg>
                </span>
              )}
              {/* Design: each stop chip has 12px horizontal padding around the separators. */}
              <span className="px-3 text-lg leading-[1.6] text-black">{stop.name}</span>
            </span>
          ))}
        </div>
      </div>
      </div>

      {/* Design: a 1px line runs down the left of the day's details, from the header to the end.
          Phones: meals and lodging first, then 行程點, as on desktop; hidden while the day is
          collapsed, except when printing (a narrow print page still gets every day). */}
      <div
        id={detailsId}
        className={`relative max-md:flex max-md:flex-col max-md:gap-5 max-md:pb-2 max-md:pl-8 max-md:pt-5 ${
          open ? "" : "max-md:not-print:hidden!"
        }`}
      >
        <span aria-hidden="true" className="absolute inset-y-0 left-4 w-px bg-[#002366]" />
        <div className="flex break-inside-avoid flex-col gap-5 px-6 py-6 md:px-10 max-md:gap-3.5 max-md:p-0 max-md:empty:hidden">
          {meals.length > 0 && (
            <div className="flex items-center gap-3 max-md:items-start max-md:gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] max-md:h-[30px] max-md:w-[30px]">
                <Image src="/images/trip-detail/meal-icon.svg" alt="" width={26} height={26} className="max-md:h-[22px] max-md:w-[22px]" />
              </div>
              {/* Phones: one meal per line. */}
              <div className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-2 max-md:min-w-0 max-md:flex-col max-md:flex-nowrap max-md:items-stretch">
                {meals.map((meal) => (
                  <MealRow key={meal.label} label={meal.label} value={meal.value} />
                ))}
              </div>
            </div>
          )}

          {hotels.length > 0 && (
            <div className="flex items-center gap-3 max-md:items-start max-md:gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] max-md:h-[30px] max-md:w-[30px]">
                <Image src="/images/trip-detail/hotel-icon.svg" alt="" width={30} height={30} className="max-md:h-[26px] max-md:w-[26px]" />
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-3 max-md:min-w-0 max-md:flex-nowrap max-md:items-start">
                <InfoLabel>住宿</InfoLabel>
                <div className="contents max-md:flex max-md:min-w-0 max-md:flex-1 max-md:flex-wrap max-md:gap-x-1.5 max-md:py-[3px]">
                  {hotels.map((hotel, i) => (
                    <span key={hotel} className="flex items-center gap-3 max-md:items-start max-md:gap-1.5">
                      {i > 0 && <span className={`${INFO_TEXT_CLASS} shrink-0`}>或</span>}
                      <span className={INFO_TEXT_CLASS}>{hotel}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {day.points.length > 0 && (
          // Design (Figma 2683:6085): one row per 行程點 — name and 景點介紹 left, its photo right.
          // Phones: name, text and photo stacked, each as wide as the space beside the line.
          // Printing: the last day drops its bottom padding (see the section), so the blue line can't
          // spill onto a page of its own before 訂購須知.
          <div data-day-points className="flex flex-col gap-7 py-5 pl-4 pr-4 md:pl-8 print:block print:space-y-7 max-md:gap-6 max-md:p-0">
            {day.points.map((point, i) => (
              <div
                key={`${point.name}-${i}`}
                // Printing: a day may run across pages, but one 行程點 (text + photo) stays on one page.
                className="flex break-inside-avoid flex-col-reverse gap-5 md:flex-row md:items-center md:gap-7 max-md:flex-col max-md:gap-2.5"
              >
                <div className="flex flex-1 flex-col gap-2 px-3 py-2 max-md:gap-1.5 max-md:p-0">
                  <h3 className={`text-lg font-bold leading-[1.5] text-black max-md:text-base ${KEEP_WORDS_CLASS}`}>
                    {point.name}
                    {legendFor(point.type) && <span className="sr-only">（{legendFor(point.type)?.label}）</span>}
                  </h3>
                  {point.description && (
                    <p className="whitespace-pre-line text-justify text-base leading-[1.6] text-[#4A5058] max-md:text-sm max-md:leading-[1.75] max-md:[text-wrap-style:auto]">{point.description}</p>
                  )}
                </div>
                {point.image && (
                  <figure className="flex w-full shrink-0 flex-col gap-2 md:w-[280px] max-md:gap-1.5">
                    <div className="relative h-[187px] w-full overflow-hidden rounded-[10px] max-md:aspect-[16/9] max-md:h-auto">
                      <Image src={point.image} alt={point.caption || point.name} fill className="object-cover" />
                    </div>
                    {/* 圖片註解: same style as the 行程特色 photo captions. */}
                    {point.caption && (
                      <figcaption className="text-center text-[13px] leading-[1.5] text-[#535F71]">{point.caption}</figcaption>
                    )}
                  </figure>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DailyArrangement({ days }: { days: DayPlan[] }) {
  const [showAllStops, setShowAllStops] = useState(false);
  // Phones only: which days are expanded. All start closed, so the day headers (date and stops)
  // read as an overview of the whole trip; tablet / desktop always show every day and ignore this.
  const [openDays, setOpenDays] = useState<Set<number>>(() => new Set());

  const toggleDay = (dayNumber: number) =>
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayNumber)) next.delete(dayNumber);
      else next.add(dayNumber);
      return next;
    });

  const scrollToDay = (day: number) => {
    setOpenDays((prev) => new Set(prev).add(day));
    document.getElementById(`day-${day}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <section
      id="daily"
      className="flex scroll-mt-28 flex-col gap-[18px] pb-11 pt-10 print:block print:break-before-page print:pt-0 print:pb-0 print:space-y-[18px] print:[&>*:last-child_[data-day-points]]:pb-0 max-md:scroll-mt-[calc(var(--header-height)+52px)] max-md:gap-3 max-md:border-t-8 max-md:border-[#F3F6FB] max-md:px-5 max-md:py-6"
    >
      {/* Printing: the heading never ends a page on its own (DAY 1 may still continue onto the next page).
          Block layout (print:block) in print: Chrome ignores break-after-avoid inside flex columns. */}
      <div className="flex flex-col gap-[18px] max-md:gap-3 print:block print:space-y-[18px] print:[&>*:first-child]:break-after-avoid">
        <div className="flex flex-col gap-2 px-2.5 max-md:gap-3 max-md:px-0">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-serif text-2xl font-bold leading-[1.35] text-[#090909] max-md:text-xl max-md:leading-[1.4]">每日安排</h2>
            {/* Phones: 全部景點介紹 sits beside the heading (36px tall, with a 44px tap area). */}
            <button
              type="button"
              aria-expanded={showAllStops}
              onClick={() => setShowAllStops((v) => !v)}
              className="relative flex h-9 shrink-0 cursor-pointer items-center rounded-xl border border-[#0053E0] px-3 text-[13px] font-medium text-[#0053E0] before:absolute before:-inset-y-1 before:inset-x-0 md:hidden"
            >
              全部景點介紹
            </button>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-5 max-md:gap-x-4 max-md:gap-y-1">
              {LEGEND.map((legend) => (
                <span key={legend.type} className="flex items-center gap-1.5">
                  <Image src={legend.icon} alt="" width={18} height={18} />
                  <span className="text-xs font-medium text-[#535F71] max-md:text-[13px]">{legend.label}</span>
                </span>
              ))}
            </div>

            {/* Phones use the day accordions (each header lists the day's stops) instead. */}
            <div className="flex items-center gap-1.5 max-md:hidden">
              {days.map((day) => (
                <button
                  key={day.day}
                  type="button"
                  onClick={() => scrollToDay(day.day)}
                  aria-label={`前往 DAY ${day.day}`}
                  className="flex h-[30px] w-9 cursor-pointer items-center justify-center rounded-[15px] border border-[#E0E3E8] bg-[#FAFAFA] font-['TASA_Orbiter'] text-[13px] font-semibold leading-[1.4] text-[#535F71] transition hover:border-[#0053E0] hover:text-[#0053E0]"
                >
                  {day.day}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowAllStops((v) => !v)}
                className="flex h-9 w-[118px] cursor-pointer items-center justify-center rounded-xl border border-[#0053E0] text-[13px] font-medium text-[#0053E0] transition hover:bg-[#ECF1FA]"
              >
                全部景點介紹
              </button>
            </div>
          </div>
        </div>

        {showAllStops && (
          // Phones: two columns (DAY labels at the left; the stops beside them, filling to the right edge).
          <div className="mx-2.5 flex flex-col gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] px-[18px] py-3 max-md:mx-0 max-md:grid max-md:grid-cols-[auto_minmax(0,1fr)] max-md:gap-x-0 max-md:px-3.5">
            {days.map((day) => (
              <p key={day.day} className="text-[13px] leading-relaxed text-[#535F71] max-md:contents">
                <span className="font-medium text-[#0053E0]">DAY {day.day}：</span>
                <span className="max-md:text-justify max-md:[text-wrap-style:auto]">
                  {day.stops.map((s) => s.name).join("、")}
                </span>
              </p>
            ))}
          </div>
        )}

        <div className="flex h-[46px] items-center rounded-[10px] bg-[#FAFAFA] px-[18px] max-md:h-auto max-md:px-3.5 max-md:py-2.5">
          <p className="text-[13px] leading-[1.5] text-[#535F71] max-md:leading-[1.6]">
            此處行程順序為理想安排；若遇當地交通、天候或特殊狀況，將以行程順暢與安全為原則彈性調整。
          </p>
        </div>

        {/* Design: day cards sit directly in the section, 18px apart (no outer frame). */}
        {days[0] && <DayCard day={days[0]} open={openDays.has(days[0].day)} onToggle={() => toggleDay(days[0].day)} />}
      </div>
      {days.slice(1).map((day) => (
        <DayCard key={day.day} day={day} open={openDays.has(day.day)} onToggle={() => toggleDay(day.day)} />
      ))}
    </section>
  );
}
