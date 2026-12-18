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
 * Phones: a 行程點's type as a round badge — the legend's icon in brand blue (the legend's gray
 * #AAA is too faint to pick out on a phone). The legend uses the same badge, so the two match.
 * A type this page doesn't know (e.g. one added in the admin later) gets the plain 景點 pin, the
 * same default the day's stop list uses, so the timeline never loses a node.
 */
function StopTypeIcon({ type, className = "" }: { type: StopType; className?: string }) {
  const icon = (legendFor(type) ?? LEGEND[0]).icon;
  return (
    <span aria-hidden="true" className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#E8F0FE] ${className}`}>
      <span
        className="h-4 w-4 bg-[#0053E0]"
        style={{
          WebkitMaskImage: `url(${icon})`,
          maskImage: `url(${icon})`,
          WebkitMaskSize: "contain",
          maskSize: "contain",
          WebkitMaskRepeat: "no-repeat",
          maskRepeat: "no-repeat",
          WebkitMaskPosition: "center",
          maskPosition: "center",
        }}
      />
    </span>
  );
}

/**
 * Phones: names wrap only at spaces and punctuation (・、（ …), never inside a word — 「懸崖棧道」
 * not 「懸崖棧／道」. A run too long for the line still breaks rather than overflowing.
 */
const KEEP_WORDS_CLASS = "max-md:[word-break:keep-all] max-md:[overflow-wrap:anywhere]";

/**
 * Common endings of a meal name, where a name with no punctuation may wrap on phones (with
 * KEEP_WORDS_CLASS it otherwise could only break where it runs out of room: 「船上中西式自／助」).
 */
const MEAL_WORD = /(?=自助餐|自助|風味餐|料理|套餐|便當|餐盒|合菜|火鍋|[早午晚]餐)/;

/** The meal's name with a break point (<wbr>) before each common ending: 船上中西式／自助. */
function MealName({ text }: { text: string }) {
  return text.split(MEAL_WORD).map((part, i) => (
    <Fragment key={i}>
      {i > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}

/** DayPlan.weekday is "Mon"…; phones show the date as 04/21（三）(design「TripDetail」). */
const ZH_WEEKDAY: Record<string, string> = { Sun: "日", Mon: "一", Tue: "二", Wed: "三", Thu: "四", Fri: "五", Sat: "六" };

/**
 * Design: 16px label in a white chip (2px 4px padding, 48px text box) — shared by 餐食 and 住宿.
 * Phones drop the chip: `mobileTextClass` styles the bare label.
 */
function InfoLabel({ children, mobileTextClass }: { children: string; mobileTextClass: string }) {
  return (
    <span className="flex shrink-0 items-center justify-center rounded-[10px] border border-[#E0E3E8] bg-white px-1 py-0.5 max-md:justify-start max-md:border-0 max-md:bg-transparent max-md:p-0">
      <span className={`w-12 text-center text-base leading-[1.5] tracking-[-0.011em] text-[#535F71] max-md:w-auto max-md:text-left max-md:tracking-normal ${mobileTextClass}`}>
        {children}
      </span>
    </span>
  );
}

/** Phones: label above the value, three meals in a row (design「TripDetail」). */
function MealRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 max-md:min-w-0 max-md:flex-col max-md:items-start max-md:gap-0.5">
      <InfoLabel mobileTextClass="max-md:text-xs">{label}</InfoLabel>
      {/* The break points are for phones only: larger screens keep the plain text, whose glyphs
          would otherwise shift by a fraction of a pixel. */}
      <span className={`text-base leading-[1.5] tracking-[-0.011em] text-[#1A1C1E] max-md:text-sm max-md:font-medium max-md:tracking-normal max-md:text-[#1C2433] ${KEEP_WORDS_CLASS}`}>
        <span className="md:hidden">
          <MealName text={value} />
        </span>
        <span className="max-md:hidden">{value}</span>
      </span>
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
      stroke={open ? "#0053E0" : "#5B6577"}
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
 * button toggles the details), as in the design. An open day's header sticks under the section
 * bar while its details scroll past, so the reader always sees which day this is and can close it
 * from anywhere; a 收合 button also ends the details.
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
  const zhWeekday = ZH_WEEKDAY[day.weekday];

  // Closing a day from deep inside it: bring its header back under the section bar once it has
  // shrunk, instead of leaving the reader somewhere in the following days.
  const toggle = () => {
    onToggle();
    if (open) requestAnimationFrame(() => revealTop(cardRef.current, 8));
  };

  return (
    // Phones: `overflow-clip` (not hidden) rounds the corners without breaking the sticky header.
    <div
      ref={cardRef}
      id={`day-${day.day}`}
      className={`flex scroll-mt-28 flex-col items-stretch bg-white print:block max-md:scroll-mt-[calc(var(--header-height)+60px)] max-md:overflow-clip max-md:rounded-[14px] max-md:border ${
        open ? "max-md:border-[#C9D9F5]" : "max-md:border-[#E3E8F0]"
      }`}
    >
      {/* Phones: accordion header; sticks under the header and section bar (50px) while open. */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls={detailsId}
        onClick={toggle}
        className={`flex w-full cursor-pointer items-center gap-3 p-3 text-left text-[#1C2433] md:hidden ${
          open
            ? "sticky top-[calc(var(--header-height)+50px)] z-10 border-b border-[#E3EBF8] bg-[#F5F8FE] print:static"
            : "bg-white"
        }`}
      >
        <span
          className={`flex h-[52px] w-[52px] shrink-0 flex-col items-center justify-center gap-0.5 rounded-[10px] ${
            open ? "bg-[#0053E0] text-white" : "bg-[#E8F0FE] text-[#0053E0]"
          }`}
        >
          <span className="text-xs font-semibold leading-none tracking-[0.08em]">DAY</span>
          <span className="text-xl font-bold leading-none">{day.day}</span>
        </span>
        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
          {day.date && (
            <span className="text-[13px] text-[#5B6577]">
              {day.date}
              {zhWeekday ? `（${zhWeekday}）` : day.weekday && ` ${day.weekday}`}
            </span>
          )}
          {/* Open, the stops are listed below: one line keeps the stuck header short. */}
          <span className={`text-sm font-bold leading-[1.5] ${KEEP_WORDS_CLASS} ${open ? "line-clamp-1" : "line-clamp-2"}`}>
            {day.stops.map((stop) => stop.name).join("・")}
          </span>
        </span>
        <ChevronIcon open={open} />
      </button>

      {/* Printing: the DAY bar never ends a page on its own. Chrome ignores break-after-avoid here, so the
          wrapper reserves 120px (about the 餐食／住宿 rows) below the bar as unbreakable space, and the
          matching negative margin lets that content move up into it. */}
      <div className="print:-mb-[120px] print:break-inside-avoid print:pb-[120px]">
      <div className="flex flex-col gap-3 rounded-[20px] bg-[#ECF1FA] p-5 sm:flex-row max-md:hidden">
        {/* Design (Figma 2683:6091): 76px badge; date 13px medium, DAY 19px bold, weekday 13px medium gray. */}
        <div className="flex h-[76px] w-[76px] shrink-0 flex-col items-stretch justify-center gap-1 rounded-[14px] bg-[rgba(0,83,224,0.1)] text-center font-['TASA_Orbiter']">
          <span className="text-[13px] font-medium leading-none text-[#002366]">{day.date}</span>
          <span className="text-[19px] font-bold leading-none text-[#002366]">DAY {day.day}</span>
          <span className="text-[13px] font-medium leading-none text-[#535F71]">{day.weekday}</span>
        </div>
        <div className="flex flex-1 flex-wrap items-center gap-x-1 gap-y-2 py-3">
          {day.stops.map((stop, i) => (
            <span key={i} className="flex items-center gap-1">
              {i > 0 && (
                <span className="flex h-4 w-4 shrink-0 items-center justify-center px-[3px]">
                  {/* Design chevron (Figma 270:2467). */}
                  <svg viewBox="0 0 8 13" className="h-[12.57px] w-[7.36px] fill-[#535F71]" aria-hidden="true">
                    <path d="M1.116 13c-.166 0-.31-.029-.433-.085a1.4 1.4 0 0 1-.355-.256A1.08 1.08 0 0 1 0 11.877c0-.302.11-.562.328-.781L4.924 6.5.328 1.904A1.07 1.07 0 0 1 0 1.123C0 .82.11.56.328.341.556.114.819 0 1.116 0s.56.114.788.341l5.384 5.371c.219.228.328.49.328.788s-.11.56-.328.788L1.904 12.659a1.2 1.2 0 0 1-.394.256c-.149.057-.28.085-.394.085" />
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
          Phones: 行程點 first (dot timeline), then meals and lodging; hidden while the day is
          collapsed, except when printing (a narrow print page still gets every day). */}
      <div
        id={detailsId}
        className={`relative max-md:flex max-md:flex-col max-md:gap-3.5 max-md:p-4 ${
          open ? "" : "max-md:border-t max-md:border-[#E3EBF8] max-md:not-print:hidden!"
        }`}
      >
        <span aria-hidden="true" className="absolute inset-y-0 left-4 w-px bg-[#002366] max-md:hidden" />
        <div className="flex break-inside-avoid flex-col gap-5 px-6 py-6 md:px-10 max-md:order-last max-md:gap-3.5 max-md:p-0">
          {meals.length > 0 && (
            <div className="flex items-center gap-3 max-md:rounded-[10px] max-md:bg-[#F7F9FC] max-md:px-3 max-md:py-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] max-md:hidden">
                <Image src="/images/trip-detail/meal-icon.svg" alt="" width={26} height={26} />
              </div>
              {/* Phones: three columns sized by their names (a short 飯店內 leaves room for a long
                  船上中西式自助餐), so most days fit each meal on one line. */}
              <div className="flex flex-1 flex-wrap items-center gap-x-8 gap-y-2 max-md:grid max-md:grid-cols-[repeat(3,minmax(0,auto))] max-md:items-start max-md:gap-2">
                {meals.map((meal) => (
                  <MealRow key={meal.label} label={meal.label} value={meal.value} />
                ))}
              </div>
            </div>
          )}

          {hotels.length > 0 && (
            <div className="flex items-center gap-3 max-md:items-start max-md:gap-2.5">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-[9px] max-md:mt-0.5 max-md:h-[18px] max-md:w-[18px]">
                <Image src="/images/trip-detail/hotel-icon.svg" alt="" width={30} height={30} className="max-md:h-[18px] max-md:w-[18px]" />
              </div>
              <div className="flex flex-1 flex-wrap items-center gap-3 max-md:gap-x-1.5 max-md:gap-y-0.5">
                <InfoLabel mobileTextClass="max-md:text-sm max-md:leading-[1.6] max-md:pr-1.5">住宿</InfoLabel>
                {hotels.map((hotel, i) => (
                  <span key={hotel} className="flex items-center gap-3 text-[#1A1C1E] max-md:gap-1.5 max-md:text-[#1C2433]">
                    {i > 0 && <span className="text-base leading-[1.5] tracking-[-0.011em] max-md:text-sm max-md:leading-[1.6]">或</span>}
                    <span className="text-base leading-[1.5] tracking-[-0.011em] max-md:text-sm max-md:leading-[1.6] max-md:tracking-normal">{hotel}</span>
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        {day.points.length > 0 && (
          // Design (Figma 2683:6085): one row per 行程點 — name and 景點介紹 left, its photo right.
          // Phones: a timeline; each stop's node is its type badge (入內參觀／下車拍照／行車經過, as in
          // the legend above), or a plain dot when the type is unknown.
          // Printing: the last day drops its bottom padding (see the section), so the blue line can't
          // spill onto a page of its own before 訂購須知.
          <div data-day-points className="flex flex-col gap-7 py-5 pl-4 pr-4 md:pl-8 print:block print:space-y-7 max-md:gap-0 max-md:p-0 max-md:pl-2.5">
            {day.points.map((point, i) => (
              <div
                key={`${point.name}-${i}`}
                // Printing: a day may run across pages, but one 行程點 (text + photo) stays on one page.
                className={`flex break-inside-avoid flex-col-reverse gap-5 md:flex-row md:items-center md:gap-7 max-md:relative max-md:flex-col max-md:gap-1.5 max-md:border-l-2 max-md:border-[#D6E2F7] max-md:pb-6 max-md:pl-5 max-md:last:border-l-transparent max-md:last:pb-0 ${
                  point.type
                    ? ""
                    : "max-md:before:absolute max-md:before:-left-1.5 max-md:before:top-[7px] max-md:before:h-2.5 max-md:before:w-2.5 max-md:before:rounded-full max-md:before:bg-[#0053E0]"
                }`}
              >
                {point.type && <StopTypeIcon type={point.type} className="absolute -left-[13px] top-0 md:hidden" />}
                <div className="flex flex-1 flex-col gap-2 px-3 py-2 max-md:gap-1.5 max-md:p-0">
                  <h3 className={`text-lg font-bold leading-[1.5] text-black max-md:text-base max-md:text-[#1C2433] ${KEEP_WORDS_CLASS}`}>
                    {point.name}
                    {legendFor(point.type) && <span className="sr-only">（{legendFor(point.type)?.label}）</span>}
                  </h3>
                  {point.description && (
                    <p className="whitespace-pre-line text-justify text-base leading-[1.6] text-[#4A5058] max-md:text-left max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#3A4557]">{point.description}</p>
                  )}
                </div>
                {point.image && (
                  <figure className="flex w-full shrink-0 flex-col gap-2 md:w-[280px] max-md:gap-1.5 max-md:pt-1">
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

        {/* Phones: close the day from its end (meals and lodging come last, so this goes after them). */}
        <button
          type="button"
          aria-controls={detailsId}
          onClick={toggle}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-[10px] border border-[#BCD0F5] bg-white text-sm font-medium text-[#0053E0] md:hidden print:hidden max-md:order-last"
        >
          收合 DAY {day.day}
          <ChevronIcon open />
        </button>
      </div>
    </div>
  );
}

export default function DailyArrangement({ days }: { days: DayPlan[] }) {
  const [showAllStops, setShowAllStops] = useState(false);
  // Phones only: which days are expanded. All start closed, so the day headers (date and stops)
  // read as an overview of the whole trip; tablet / desktop always show every day and ignore this.
  const [openDays, setOpenDays] = useState<Set<number>>(() => new Set());
  const allOpen = days.every((day) => openDays.has(day.day));

  const toggleDay = (dayNumber: number) =>
    setOpenDays((prev) => {
      const next = new Set(prev);
      if (next.has(dayNumber)) next.delete(dayNumber);
      else next.add(dayNumber);
      return next;
    });

  const toggleAll = () => setOpenDays(allOpen ? new Set() : new Set(days.map((day) => day.day)));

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
            <h2 className="font-serif text-2xl font-bold leading-[1.35] text-[#090909] max-md:text-xl max-md:leading-[1.4] max-md:text-[#0B1E3F]">每日安排</h2>
            {/* Phones: open / close every day at once (the visible 9px of padding keeps a 44px tap area). */}
            <button
              type="button"
              onClick={toggleAll}
              className="relative flex h-9 shrink-0 cursor-pointer items-center rounded-full border border-[#BCD0F5] bg-white px-3 text-[13px] font-medium text-[#0053E0] before:absolute before:-inset-y-1 before:inset-x-0 md:hidden"
            >
              {allOpen ? "全部收合" : "全部展開"}
            </button>
          </div>

          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-wrap items-center gap-5 max-md:gap-x-4 max-md:gap-y-1">
              {LEGEND.map((legend) => (
                <span key={legend.type} className="flex items-center gap-1.5">
                  <Image src={legend.icon} alt="" width={18} height={18} className="max-md:hidden" />
                  {/* Phones: the same badge the stops below carry. */}
                  <StopTypeIcon type={legend.type} className="md:hidden" />
                  <span className="text-xs font-medium text-[#535F71] max-md:text-[13px] max-md:text-[#3A4557]">{legend.label}</span>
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
          <div className="mx-2.5 flex flex-col gap-2 rounded-[10px] border border-[#E0E3E8] bg-[#FAFAFA] px-[18px] py-3 max-md:hidden">
            {days.map((day) => (
              <p key={day.day} className="text-[13px] leading-relaxed text-[#535F71]">
                <span className="font-medium text-[#0053E0]">DAY {day.day}：</span>
                {day.stops.map((s) => s.name).join("、")}
              </p>
            ))}
          </div>
        )}

        <div className="flex h-[46px] items-center rounded-[10px] bg-[#FAFAFA] px-[18px] max-md:h-auto max-md:bg-[#F7F9FC] max-md:px-3.5 max-md:py-2.5">
          <p className="text-[13px] leading-[1.5] text-[#535F71] max-md:leading-[1.6] max-md:text-[#5B6577]">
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
