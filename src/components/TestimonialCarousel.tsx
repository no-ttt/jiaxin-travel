"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";

export type Testimonial = {
  id: string;
  quote: string;
  name: string;
  meta: string;
  rating: number;
  photo: string | null;
};

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex gap-1 max-md:gap-[3px]">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 16 16"
          className={`h-4 w-4 max-md:h-3 max-md:w-3 ${i < rating ? "fill-[#FFB732]" : "fill-[#E0E3E8]"}`}
        >
          <path d="M8 0.5l2.163 4.382 4.837.703-3.5 3.412.826 4.815L8 11.5l-4.326 2.312.826-4.815-3.5-3.412 4.837-.703z" />
        </svg>
      ))}
    </div>
  );
}

/**
 * Design (Figma 1003:4744): a fixed 180px card with the review cut to two lines; hovering opens it
 * to the full text (the carousel pauses meanwhile), leaving restores the height.
 */
function TestimonialCard({
  testimonial,
  onHoverChange,
  isLoopCopy,
}: {
  testimonial: Testimonial;
  onHoverChange: (hovered: boolean) => void;
  /** A repeat for the endless loop: hidden from screen readers and the tab order. */
  isLoopCopy: boolean;
}) {
  // Phones can't hover, so tapping a card whose review is cut short opens and closes it.
  const quoteRef = useRef<HTMLParagraphElement>(null);
  const [expanded, setExpanded] = useState(false);
  const [isCut, setIsCut] = useState(false);
  useEffect(() => {
    const quote = quoteRef.current;
    if (!quote || expanded) return;
    const observer = new ResizeObserver(() => setIsCut(quote.scrollHeight > quote.clientHeight + 1));
    observer.observe(quote);
    return () => observer.disconnect();
  }, [expanded]);

  const canOpen = isCut || expanded;

  // The slot keeps the 180px footprint; on wider screens the card sits on top of it, so opening it
  // overlaps what lies below instead of pushing the footer down.
  // Phones: the same card, 168px tall and nearly the screen's width, with type kept at a readable size
  // and the review cut to three lines; an opened card grows in the row.
  return (
    <div
      aria-hidden={isLoopCopy || undefined}
      className="relative w-[calc(100vw-48px)] max-w-[560px] shrink-0 md:h-[180px] md:w-[560px]"
    >
      <div
        // Mouse only: a tap also "enters", with nothing to end it.
        onPointerEnter={(e) => e.pointerType === "mouse" && onHoverChange(true)}
        onPointerLeave={(e) => e.pointerType === "mouse" && onHoverChange(false)}
        onClick={canOpen ? () => setExpanded((open) => !open) : undefined}
        className={`group pointer-events-auto flex w-full flex-col items-start gap-4 overflow-hidden rounded-[20px] border border-[#E0E3E8] bg-white px-5 py-5 shadow-[0px_8px_24px_0px_rgba(0,35,102,0.08)] max-md:flex-row max-md:gap-3 max-md:rounded-2xl max-md:p-4 md:absolute md:inset-x-0 md:top-0 md:h-[180px] md:min-h-[180px] md:flex-row md:items-center md:gap-6 md:px-8 md:py-[29px] md:hover:h-auto md:hover:items-start ${
          expanded ? "max-md:min-h-[168px]" : "max-md:h-[168px] max-md:items-center"
        }`}
      >
        {testimonial.photo ? (
          <div className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-2xl max-md:h-[72px] max-md:w-[72px] max-md:rounded-xl">
            <Image src={testimonial.photo} alt="" fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-2xl bg-[#F3F3F6] text-xs text-[#94969C] max-md:h-[72px] max-md:w-[72px] max-md:rounded-xl">
            無照片
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-3 max-md:gap-2">
          <StarRating rating={testimonial.rating} />
          <p
            ref={quoteRef}
            className={`line-clamp-2 text-base leading-[1.4] text-[#090909] max-md:text-sm max-md:leading-[1.4] max-md:[text-wrap-style:auto] md:group-hover:line-clamp-none ${
              expanded ? "max-md:line-clamp-none" : "max-md:line-clamp-3"
            }`}
          >
            {testimonial.quote}
          </p>
          {/* Screen readers on phones: the tap above as a button (its click bubbles to the card). */}
          {canOpen && (
            <button
              type="button"
              aria-expanded={expanded}
              tabIndex={isLoopCopy ? -1 : undefined}
              className="sr-only md:hidden"
            >
              {expanded ? "收合" : "看全文"}
            </button>
          )}
          <div className="h-px w-full bg-[#E0E3E8]" />
          <div className="flex min-w-0 flex-col">
            <span className="text-[15px] font-medium text-[#090909] max-md:text-[13px] max-md:leading-[1.4]">
              {testimonial.name}
            </span>
            <span className="text-[13px] leading-[1.5] text-[#535F71] max-md:text-xs">{testimonial.meta}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

/** How long after a swipe settles the auto-scroll carries on. */
const SWIPE_RESUME_MS = 1500;

export default function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Hovering a card pauses the auto-scroll (read every frame, so it's a ref, not state).
  const pausedRef = useRef(false);
  // Phones: a swipe holds the auto-scroll until the row has been still for a moment.
  const swipeRef = useRef<{ held: boolean; touching: boolean; timer?: ReturnType<typeof setTimeout> }>({
    held: false,
    touching: false,
  });
  const resumeSoon = () => {
    const swipe = swipeRef.current;
    clearTimeout(swipe.timer);
    swipe.timer = setTimeout(() => {
      swipe.held = false;
    }, SWIPE_RESUME_MS);
  };
  // How many copies of the list are rendered: enough to cover the scroller plus spare sets,
  // so the auto-scroll can always wrap seamlessly however wide the screen is.
  const [copies, setCopies] = useState(2);
  const loop = testimonials.length > 0 ? Array.from({ length: copies }, () => testimonials).flat() : [];

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller || testimonials.length === 0) return;

    // Distance from the first card to the first card of the second copy (includes the gap).
    const setWidth = () => {
      const first = scroller.children[0] as HTMLElement | undefined;
      const nextSet = scroller.children[testimonials.length] as HTMLElement | undefined;
      return first && nextSet ? nextSet.offsetLeft - first.offsetLeft : 0;
    };
    // The left padding lines the first card up with the heading; once scrolled past it the cards
    // run to the window's left edge.
    const leadingSpace = () => parseFloat(getComputedStyle(scroller).paddingLeft) || 0;

    const fit = () => {
      const width = setWidth();
      if (width <= 0) return;
      setCopies(Math.max(2, Math.ceil((scroller.clientWidth + leadingSpace()) / width) + 1));
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(scroller);

    let frame = 0;
    const speed = 0.5;
    // Tracked here because the browser may round scrollLeft, swallowing sub-pixel steps.
    let position = scroller.scrollLeft;

    const phone = window.matchMedia("(max-width: 767px)");
    // Phones: also hold still while a review is open (tapped).
    const isHeld = () =>
      pausedRef.current ||
      swipeRef.current.held ||
      (phone.matches && scroller.querySelector('[aria-expanded="true"]') !== null);

    const step = () => {
      if (!isHeld()) {
        const width = setWidth();
        // Someone else moved the row (a swipe): carry on from there.
        if (Math.abs(scroller.scrollLeft - position) > 2) position = scroller.scrollLeft;
        position += speed;
        // Wrap by one set only past the leading space, so the jump lands on an identical frame.
        if (width > 0 && position >= leadingSpace() + width) position -= width;
        scroller.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    const swipe = swipeRef.current;
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(swipe.timer);
      observer.disconnect();
    };
  }, [testimonials.length]);

  return (
    // Phones: transparent, so the page's own band shows (white on the home page, light blue on 關於我們).
    <section className="relative z-10 flex flex-col gap-8 bg-white py-12 max-md:gap-4 max-md:bg-transparent max-md:py-8 lg:py-24">
      <div className="flex flex-col gap-2 px-4 max-md:gap-1 max-md:px-5 md:px-8 lg:px-[120px]">
        <span className="text-[13px] font-bold uppercase tracking-[0.1692em] text-[#0053E0] max-md:text-xs max-md:font-semibold max-md:tracking-[0.16em]">
          Client Testimonials
        </span>
        <h2 className="font-serif text-3xl font-bold text-[#121926] max-md:text-xl max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[34px]">
          客戶肯定
        </h2>
      </div>

      {loop.length > 0 ? (
        // Full width so cards scroll out at the window's left edge. Cards keep their own height
        // (items-start); an opened card spills into the 300px bottom padding, which the matching negative
        // margin keeps out of the layout (clicks pass through it to the footer).
          // Phones: the auto-scrolling row can also be swiped by hand, and a tapped card grows in place; the
        // padding with matching negative margins leaves room for the cards' shadow.
        <div
          ref={scrollerRef}
          onTouchStart={() => {
            clearTimeout(swipeRef.current.timer);
            swipeRef.current.held = true;
            swipeRef.current.touching = true;
          }}
          onTouchEnd={() => {
            swipeRef.current.touching = false;
            resumeSoon();
          }}
          onTouchCancel={() => {
            swipeRef.current.touching = false;
            resumeSoon();
          }}
          // The row keeps gliding after the finger lifts: wait for that to finish too.
          onScroll={() => {
            if (swipeRef.current.held && !swipeRef.current.touching) resumeSoon();
          }}
          className="pointer-events-none -mb-[300px] -mt-8 flex items-start gap-8 overflow-x-hidden pb-[300px] pt-8 pl-4 [scrollbar-width:none] max-md:pointer-events-auto max-md:-mb-8 max-md:-mt-4 max-md:gap-4 max-md:overflow-x-auto max-md:pb-8 max-md:pt-4 max-md:pl-5 max-md:pr-5 md:pl-8 lg:pl-[120px] [&::-webkit-scrollbar]:hidden"
        >
          {loop.map((testimonial, i) => (
            <TestimonialCard
              key={`${testimonial.id}-${i}`}
              testimonial={testimonial}
              isLoopCopy={i >= testimonials.length}
              onHoverChange={(hovered) => {
                pausedRef.current = hovered;
              }}
            />
          ))}
        </div>
      ) : (
        <p className="px-4 text-sm text-[#B45309] max-md:px-5 md:px-8 lg:px-[120px]">尚無客戶好評資料</p>
      )}
    </section>
  );
}
