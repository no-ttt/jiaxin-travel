"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { priceAffixes } from "@/lib/currency";
import { CARD_SHADOW, DepartureDate, TripCardLink } from "@/components/trip-card/TripCardParts";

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
};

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

function TourCard({
  tour,
  width,
}: {
  tour: Tour;
  width: string;
}) {
  const { prefix, suffix } = priceAffixes(tour.currency);
  // Phones show the departure date as one small line (design) instead of DepartureDate:
  // 「2027/04/21 出發」.
  const meta = tour.departureDate ? `${slashDate(tour.departureDate)} 出發` : "";
  const mobileDate = meta ? (
    <span className="text-[13px] leading-[1.5] text-[#3A4557] md:hidden">{meta}</span>
  ) : null;
  return (
    <TripCardLink
      tripCode={tour.id}
      externalUrl={tour.externalUrl}
      className={`flex w-(--card-width) min-w-0 shrink-0 cursor-pointer flex-col overflow-hidden rounded-2xl bg-white ${CARD_SHADOW} max-md:snap-start max-md:rounded-[14px] max-md:w-[272px] max-md:shadow-[0_2px_12px_rgba(15,40,90,0.08)]`}
      style={{ "--card-width": width } as React.CSSProperties}
    >
      <div className="relative h-[180px] w-full max-md:h-[168px] md:h-[256px]">
        {tour.image ? (
          <Image
            src={tour.image}
            alt={tour.title}
            fill
            sizes="(max-width: 767px) 272px, (min-width: 1024px) 33vw, 50vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-[#E0E3E8] text-sm text-[#94969C]">
            無圖片
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 px-5 py-5 max-md:gap-2 max-md:p-3.5">
        {mobileDate}
        <h3
          className="text-lg font-medium leading-6 text-[#1A1C1E] max-md:line-clamp-2 max-md:h-[45px] max-md:text-[15px] max-md:font-bold max-md:leading-[1.5] max-md:text-[#1C2433]"
        >
          {tour.title}
        </h3>
        {/* Phones leave the blurb out (mobile design); the trip page has it. */}
        <p className="flex-1 text-sm leading-[1.6] text-[#5B6574] max-md:hidden">{tour.description}</p>
        <div className="flex items-center justify-between gap-3 border-t border-[#C3C6D6] pt-3 max-md:border-[#EEF1F6] max-md:pt-2.5">
          <div className="contents max-md:hidden">
            <DepartureDate date={tour.departureDate} />
          </div>
          <div className="flex items-baseline gap-1 max-md:ml-auto max-md:gap-0.5">
            <span className="text-[13px] leading-6 text-[#002366] max-md:hidden">{prefix} </span>
            <span className="text-[25px] font-semibold leading-8 text-[#0053E0] max-md:text-xl max-md:font-bold max-md:leading-[1.3]">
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
}: {
  eyebrow: string;
  title: string;
  tours: Tour[];
  moreHref?: string;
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
  const rootClass = "flex flex-col items-center gap-6 max-md:items-stretch max-md:gap-4 max-md:py-7";
  const headingText = (
    <div className="flex flex-1 flex-col gap-2 max-md:gap-1">
      <span className="text-sm font-bold uppercase tracking-[0.15em] text-[#0053E0] max-md:text-xs max-md:font-semibold max-md:tracking-[0.16em]">
        {eyebrow}
      </span>
      <h2 className="font-serif text-3xl font-bold text-[#1A1C1E] max-md:text-xl max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[32px]">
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
        {moreHref && (
          <Link
            href={moreHref}
            // Phones: the same button, 36px tall; an invisible ::after keeps the tap area at 44px.
            className="flex h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E0E3E8] px-[18px] text-sm font-medium text-[#002366] transition hover:bg-slate-50 max-md:relative max-md:h-9 max-md:gap-1.5 max-md:rounded-[10px] max-md:px-3 max-md:text-[13px] max-md:after:absolute max-md:after:-inset-1 max-md:after:content-['']"
          >
            查看更多
            <Image src="/images/arrow-right-icon.svg" alt="" width={14} height={14} className="max-md:h-3 max-md:w-3" />
          </Link>
        )}
      </div>

      <div className="relative w-full">
        {/* Phones: the page wrappers become `contents`, so every card sits straight in the
            row; the page arrows and dots are desktop-only. From md up the row reaches 16px past both
            sides (-mx-4 px-4): room for the cards' shadow, with the cards in line with the heading. */}
        <div
          ref={scrollerRef}
          onScroll={handleScroll}
          className="-mx-4 -mb-6 -mt-2 flex snap-x snap-mandatory overflow-x-auto scroll-smooth px-4 pb-14 pt-4 [scrollbar-width:none] [scroll-padding-left:1rem] max-md:mx-0 max-md:-mb-4 max-md:-mt-1 max-md:gap-3 max-md:px-5 max-md:pb-4 max-md:pt-1 max-md:[scroll-padding-left:1.25rem] [&::-webkit-scrollbar]:hidden"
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
            className="absolute left-0 top-[calc(50%-16px)] z-10 hidden h-12 w-12 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C3C6D6] bg-white shadow-[0px_4px_12px_0px_rgba(8,28,58,0.07)] transition hover:shadow-[0px_6px_16px_0px_rgba(8,28,58,0.15)] md:flex"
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
            className="absolute right-0 top-[calc(50%-16px)] hidden h-12 w-12 -translate-y-1/2 translate-x-1/2 cursor-pointer items-center justify-center rounded-full border border-[#C3C6D6] bg-white shadow-[0px_4px_12px_0px_rgba(8,28,58,0.07)] transition hover:shadow-[0px_6px_16px_0px_rgba(8,28,58,0.15)] md:flex"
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
