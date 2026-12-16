"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { priceAffixes } from "@/lib/currency";
import { CARD_SHADOW, DepartureDate, ExternalTripBadge, TripCardLink } from "@/components/trip-card/TripCardParts";

export type Tour = {
  id: string;
  image: string | null;
  title: string;
  description: string;
  price: string;
  /** Trip currency from the API (e.g. "TWD"); drives the price prefix/suffix. */
  currency?: string | null;
  /** External-link trips open the partner site in a new tab instead of the detail page. */
  externalUrl?: string | null;
  /** Next departure (YYYY-MM-DD), shown as 「出發」. */
  departureDate?: string | null;
  /** Trip length in days; phones show it beside the departure date. */
  durationDays?: number | null;
};

/**
 * Phone layout (< md, mobile design): "scroll" is a sideways row of 272px cards (嘉新主推),
 * "list" stacks compact rows with a square photo (保證出團).
 */
export type MobileLayout = "scroll" | "list";

/** "2027-04-21" → "2027/04/21". */
const slashDate = (iso: string) => iso.slice(0, 10).replaceAll("-", "/");

/** Gap between cards in a page (Tailwind gap-6). */
const CARD_GAP_REM = 1.5;

/**
 * A card is as wide as in a full page of `cardsPerPage`, so a section with only one or two trips
 * (or a short last page) keeps the same card size instead of stretching them across the row.
 */
const cardWidth = (cardsPerPage: number) =>
  `calc((100% - ${(cardsPerPage - 1) * CARD_GAP_REM}rem) / ${cardsPerPage})`;

/** Phone-only class sets per layout (all `max-md:`, so md and up keep the desktop card). */
const MOBILE_CARD: Record<
  MobileLayout,
  {
    card: string;
    image: string;
    sizes: string;
    body: string;
    title: string;
    footer: string;
    priceBox: string;
    price: string;
  }
> = {
  scroll: {
    card: "max-md:w-[272px] max-md:snap-start max-md:rounded-[14px] max-md:shadow-[0_2px_12px_rgba(15,40,90,0.08)]",
    image: "max-md:h-[168px]",
    sizes: "272px",
    body: "max-md:gap-2 max-md:p-3.5",
    title: "max-md:h-[45px] max-md:text-[15px]",
    footer: "max-md:flex-wrap max-md:justify-end max-md:gap-x-2 max-md:gap-y-1.5 max-md:border-[#EEF1F6] max-md:pt-2.5",
    priceBox: "max-md:ml-auto",
    price: "max-md:text-xl",
  },
  list: {
    card: "max-md:w-full max-md:flex-row max-md:gap-3 max-md:rounded-[14px] max-md:border max-md:border-[#E6EBF2] max-md:shadow-none",
    image: "max-md:h-auto max-md:min-h-28 max-md:w-28 max-md:shrink-0",
    sizes: "112px",
    body: "max-md:min-w-0 max-md:justify-between max-md:gap-1.5 max-md:py-2.5 max-md:pl-0 max-md:pr-3",
    title: "max-md:text-sm",
    footer: "max-md:flex-wrap max-md:gap-x-2 max-md:gap-y-0 max-md:border-t-0 max-md:pt-0",
    priceBox: "max-md:ml-auto",
    price: "max-md:text-[17px]",
  },
};

function TourCard({
  tour,
  width,
  mobileLayout,
  fullWidthOnMobile = false,
}: {
  tour: Tour;
  width: string;
  mobileLayout: MobileLayout;
  /** Phones: a lone card in a sideways row takes the full width instead of 272px. */
  fullWidthOnMobile?: boolean;
}) {
  const { prefix, suffix } = priceAffixes(tour.currency);
  const m = MOBILE_CARD[mobileLayout];
  const wide = fullWidthOnMobile && mobileLayout === "scroll";
  // Phones show the departure date and length as one small line (design) instead of DepartureDate:
  // 「2027/04/21 出發・9 天」. The list layout gives it a row of its own above the price.
  const meta = [
    tour.departureDate ? `${slashDate(tour.departureDate)} 出發` : "",
    tour.durationDays ? `${tour.durationDays} 天` : "",
  ]
    .filter(Boolean)
    .join("・");
  const mobileDate = meta ? (
    <span className={`text-[13px] leading-[1.5] text-[#3A4557] md:hidden ${mobileLayout === "list" ? "basis-full" : ""}`}>
      {meta}
    </span>
  ) : null;
  return (
    <TripCardLink
      tripCode={tour.id}
      externalUrl={tour.externalUrl}
      className={`flex w-(--card-width) min-w-0 shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl bg-white ${CARD_SHADOW} ${m.card} ${
        wide ? "max-md:w-full" : ""
      }`}
      style={{ "--card-width": width } as React.CSSProperties}
    >
      <div className={`relative h-[180px] w-full md:h-[256px] ${m.image}`}>
        {tour.image ? (
          <Image
            src={tour.image}
            alt={tour.title}
            fill
            sizes={`(max-width: 767px) ${wide ? "100vw" : m.sizes}, (min-width: 1024px) 33vw, 50vw`}
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#E0E3E8] text-sm text-[#94969C]">
            無圖片
          </div>
        )}
      </div>
      <div className={`flex flex-1 flex-col gap-3 px-5 py-5 ${m.body}`}>
        {mobileLayout === "scroll" && mobileDate}
        <h3
          className={`text-lg font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:font-bold max-md:leading-[1.5] max-md:text-[#1C2433] ${m.title}`}
        >
          {tour.title}
        </h3>
        {/* Phones leave the blurb out (mobile design); the trip page has it. */}
        <p className="flex-1 text-sm leading-[1.6] text-[#5B6574] max-md:hidden">{tour.description}</p>
        <div className={`flex items-center justify-between gap-3 border-t border-[#C3C6D6] pt-3 ${m.footer}`}>
          <div className="contents max-md:hidden">
            <DepartureDate date={tour.departureDate} />
          </div>
          {mobileLayout === "list" && mobileDate}
          {/* Phones: a partner-site trip says so before the tap opens another website. */}
          {tour.externalUrl && <ExternalTripBadge />}
          {/* data-floating-keep-clear: the phone's floating LINE button never comes to rest on the price. */}
          <div data-floating-keep-clear className={`flex items-baseline gap-1 max-md:gap-0.5 ${m.priceBox}`}>
            <span className="text-[13px] leading-6 text-[#002366] max-md:hidden">{prefix} </span>
            <span className={`text-[25px] font-semibold leading-8 text-[#0053E0] max-md:font-bold max-md:leading-[1.3] ${m.price}`}>
              {tour.price}
            </span>
            <span className="text-[13px] leading-6 text-[#002366] max-md:text-xs max-md:text-[#5B6577]">{suffix}</span>
          </div>
        </div>
      </div>
    </TripCardLink>
  );
}

function useCardsPerPage() {
  const [cardsPerPage, setCardsPerPage] = useState(3);

  useEffect(() => {
    const mdQuery = window.matchMedia("(min-width: 640px)");
    const lgQuery = window.matchMedia("(min-width: 1024px)");

    const update = () => {
      setCardsPerPage(lgQuery.matches ? 3 : mdQuery.matches ? 2 : 1);
    };

    update();
    mdQuery.addEventListener("change", update);
    lgQuery.addEventListener("change", update);
    return () => {
      mdQuery.removeEventListener("change", update);
      lgQuery.removeEventListener("change", update);
    };
  }, []);

  return cardsPerPage;
}

function chunk<T>(items: T[], size: number): T[][] {
  const pages: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    pages.push(items.slice(i, i + size));
  }
  return pages;
}

export default function TourCarousel({
  eyebrow,
  title,
  tours,
  moreHref,
  mobileMoreHref,
  mobileLayout = "scroll",
  className = "",
}: {
  eyebrow: string;
  title: string;
  tours: Tour[];
  moreHref?: string;
  /** Phones only: a 「查看更多」 link where the desktop design has none (ignored when `moreHref` is set). */
  mobileMoreHref?: string;
  /** How the cards lay out on phones (< md). */
  mobileLayout?: MobileLayout;
  /** Extra classes on the root, e.g. a phone-only section background. */
  className?: string;
}) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  const [activePage, setActivePage] = useState(0);
  const cardsPerPage = useCardsPerPage();
  const pages = chunk(tours, cardsPerPage);
  const pageCount = pages.length;
  const isEmpty = tours.length === 0;

  // Back to the first page whenever the layout changes: reset state during render,
  // and only sync the scroll position (a DOM side effect) in the effect.
  const [prevCardsPerPage, setPrevCardsPerPage] = useState(cardsPerPage);
  if (cardsPerPage !== prevCardsPerPage) {
    setPrevCardsPerPage(cardsPerPage);
    setActivePage(0);
  }

  useEffect(() => {
    if (isEmpty) return;
    scrollerRef.current?.scrollTo({ left: 0 });
  }, [cardsPerPage, isEmpty]);

  // Phones (mobile design): 20px side padding, smaller eyebrow and serif title.
  const rootClass = `flex flex-col items-center gap-6 max-md:items-stretch max-md:gap-4 max-md:py-7 ${className}`;
  const headingText = (
    <div className="flex flex-1 flex-col gap-2 max-md:gap-1">
      <span className="text-sm font-bold uppercase tracking-[0.15em] text-[#0053E0] max-md:text-xs max-md:font-semibold max-md:tracking-[0.16em]">
        {eyebrow}
      </span>
      <h2 className="font-serif text-3xl font-bold text-[#1A1C1E] max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[32px]">
        {title}
      </h2>
    </div>
  );

  if (isEmpty) {
    return (
      <div className={rootClass}>
        <div className="flex w-full items-end gap-2 max-md:px-5">{headingText}</div>
        <p className="w-full rounded-2xl border border-dashed border-[#C3C6D6] py-12 text-center text-sm text-[#B45309] max-md:mx-5 max-md:w-auto">
          尚無行程資料
        </p>
      </div>
    );
  }

  const getPageEl = (scroller: HTMLDivElement, index: number) =>
    scroller.querySelector<HTMLElement>(`[data-page="${index}"]`);

  const scrollToPage = (direction: 1 | -1) => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const target = Math.min(pageCount - 1, Math.max(0, activePage + direction));
    const pageEl = getPageEl(scroller, target);
    if (!pageEl) return;
    scroller.scrollTo({ left: pageEl.offsetLeft, behavior: "smooth" });
  };

  const handleScroll = () => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let closest = 0;
    let closestDistance = Infinity;
    for (let i = 0; i < pageCount; i++) {
      const pageEl = getPageEl(scroller, i);
      if (!pageEl) continue;
      const distance = Math.abs(pageEl.offsetLeft - scroller.scrollLeft);
      if (distance < closestDistance) {
        closestDistance = distance;
        closest = i;
      }
    }
    setActivePage(Math.min(pageCount - 1, closest));
  };

  return (
    <div className={rootClass}>
      <div className="flex w-full items-end gap-2 max-md:px-5">
        {headingText}
        {/* 查看更多 sits at the right edge, where the phone's floating LINE button rests: data-floating-keep-clear
            keeps the button off it. */}
        {moreHref ? (
          <Link
            href={moreHref}
            data-floating-keep-clear
            // mr-4 matches the carousel's px-4 inset so the button lines up with the cards' right edge.
            // Phones: a plain blue text link (design), still a 44px tap target.
            className="mr-4 hidden h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E0E3E8] px-[18px] text-sm font-medium text-[#002366] transition hover:bg-slate-50 max-md:mr-0 max-md:flex max-md:gap-1 max-md:border-0 max-md:px-0 max-md:text-[#0053E0] max-md:hover:bg-transparent sm:flex"
          >
            查看更多
            <Image src="/images/arrow-right-icon.svg" alt="" width={14} height={14} className="max-md:hidden" />
            <span aria-hidden="true" className="md:hidden">
              →
            </span>
          </Link>
        ) : (
          mobileMoreHref && (
            <Link
              href={mobileMoreHref}
              data-floating-keep-clear
              className="flex h-11 shrink-0 cursor-pointer items-center gap-1 text-sm font-medium text-[#0053E0] md:hidden"
            >
              查看更多
              <span aria-hidden="true">→</span>
            </Link>
          )
        )}
      </div>

      <div className="relative w-full">
        {/* Phones: the page wrappers become `contents`, so every card sits straight in the row
            (scroll) or column (list); the page arrows and dots are desktop-only. */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className={`flex w-full snap-x snap-mandatory overflow-x-auto scroll-smooth -mb-6 -mt-2 px-4 pb-14 pt-4 [scrollbar-width:none] [scroll-padding-left:1rem] [&::-webkit-scrollbar]:hidden ${
            mobileLayout === "list"
              ? "max-md:m-0 max-md:snap-none max-md:flex-col max-md:gap-3 max-md:overflow-visible max-md:px-5 max-md:py-0"
              : "max-md:-mb-4 max-md:-mt-1 max-md:gap-3 max-md:px-5 max-md:pb-4 max-md:pt-1 max-md:[scroll-padding-left:1.25rem]"
          }`}
        >
          {pages.map((page, i) => (
            <div
              key={i}
              data-page={i}
              className="flex w-full shrink-0 snap-start gap-6 max-md:contents"
              style={i > 0 ? { marginLeft: "3rem" } : undefined}
            >
              {page.map((tour) => (
                <TourCard
                  key={tour.id}
                  tour={tour}
                  width={cardWidth(cardsPerPage)}
                  mobileLayout={mobileLayout}
                  fullWidthOnMobile={tours.length === 1}
                />
              ))}
            </div>
          ))}
        </div>

        {activePage > 0 && (
          <button
            type="button"
            onClick={() => scrollToPage(-1)}
            aria-label="上一頁"
            className="absolute left-4 top-[calc(50%-16px)] z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C3C6D6] bg-white shadow-[0px_4px_12px_0px_rgba(8,28,58,0.07)] transition hover:shadow-[0px_6px_16px_0px_rgba(8,28,58,0.15)] md:flex"
          >
            <Image
              src="/images/chevron-right-icon.svg"
              alt=""
              width={20}
              height={20}
              className="rotate-180"
            />
          </button>
        )}

        {activePage < pageCount - 1 && (
          <button
            type="button"
            onClick={() => scrollToPage(1)}
            aria-label="下一頁"
            className="absolute right-4 top-[calc(50%-16px)] hidden h-12 w-12 -translate-y-1/2 translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C3C6D6] bg-white shadow-[0px_4px_12px_0px_rgba(8,28,58,0.07)] transition hover:shadow-[0px_6px_16px_0px_rgba(8,28,58,0.15)] md:flex"
          >
            <Image src="/images/chevron-right-icon.svg" alt="" width={20} height={20} />
          </button>
        )}
      </div>

      {pageCount > 1 && (
        <div className="flex items-center justify-center gap-2 max-md:hidden">
          {pages.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`前往第 ${i + 1} 頁`}
              onClick={() => {
                const scroller = scrollerRef.current;
                if (!scroller) return;
                const pageEl = getPageEl(scroller, i);
                if (!pageEl) return;
                scroller.scrollTo({ left: pageEl.offsetLeft, behavior: "smooth" });
              }}
              className={`h-2 w-2 cursor-pointer rounded-full transition-colors ${
                i === activePage ? "bg-[#0053E0]" : "bg-[#C3C6D6]"
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
