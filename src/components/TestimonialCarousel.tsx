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
    <div className="flex gap-1 max-md:gap-0.5">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 16 16"
          className={`h-4 w-4 max-md:h-3.5 max-md:w-3.5 ${i < rating ? "fill-[#FFB732] max-md:fill-[#E0A100]" : "fill-[#E0E3E8]"}`}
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
  /** A repeat for the wide screens' endless loop; phones (no auto-scroll) show each review once. */
  isLoopCopy: boolean;
}) {
  // Phones can't hover, so a review cut short gets a 「看全文」 button instead.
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

  // The slot keeps the 180px footprint; on wider screens the card sits on top of it, so opening it
  // overlaps what lies below instead of pushing the footer down.
  // Phones (mobile design): a 296px card, no big photo, the review cut to five lines, no hover-open;
  // cards snap into place as the row is swiped.
  return (
    <div
      aria-hidden={isLoopCopy || undefined}
      className={`relative w-[calc(100vw-48px)] max-w-[560px] shrink-0 max-md:flex max-md:w-[296px] max-md:max-w-[calc(100vw-60px)] max-md:snap-start md:h-[180px] md:w-[560px] ${
        isLoopCopy ? "max-md:hidden" : ""
      }`}
    >
      <div
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        className="group pointer-events-auto flex w-full flex-col items-start gap-4 overflow-hidden rounded-[20px] border border-[#E0E3E8] bg-white px-5 py-5 shadow-[0px_8px_24px_0px_rgba(0,35,102,0.08)] max-md:items-stretch max-md:rounded-[14px] max-md:border-[#E3E8F0] max-md:p-[18px] max-md:shadow-none md:absolute md:inset-x-0 md:top-0 md:h-[180px] md:min-h-[180px] md:flex-row md:items-center md:gap-6 md:px-8 md:py-[29px] md:hover:h-auto md:hover:items-start"
      >
        {testimonial.photo ? (
          <div className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-2xl max-md:hidden">
            <Image src={testimonial.photo} alt="" fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-2xl bg-[#F3F3F6] text-xs text-[#94969C] max-md:hidden">
            無照片
          </div>
        )}

        <div className="flex min-w-0 flex-1 flex-col gap-3 max-md:gap-2.5">
          <StarRating rating={testimonial.rating} />
          <div className="flex flex-col items-start max-md:gap-1">
            <p
              ref={quoteRef}
              className={`line-clamp-2 text-base leading-[1.4] text-[#090909] max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#3A4557] md:group-hover:line-clamp-none ${
                expanded ? "max-md:line-clamp-none" : "max-md:line-clamp-5"
              }`}
            >
              {testimonial.quote}
            </p>
            {(isCut || expanded) && (
              <button
                type="button"
                aria-expanded={expanded}
                onClick={() => setExpanded((open) => !open)}
                className="-my-2.5 flex h-11 cursor-pointer items-center text-sm font-bold text-[#0053E0] md:hidden"
              >
                {expanded ? "收合" : "看全文"}
              </button>
            )}
          </div>
          <div className="h-px w-full bg-[#E0E3E8] max-md:mt-auto max-md:bg-[#EEF1F6]" />
          {/* Phones show the reviewer's photo as a small avatar beside the name; from md up the
              wrapper is `contents`, so the name block lays out as before. */}
          <div className="flex items-center gap-2.5 md:contents">
            {testimonial.photo && (
              <div className="relative h-10 w-10 shrink-0 overflow-hidden rounded-full md:hidden">
                <Image src={testimonial.photo} alt="" fill sizes="40px" className="object-cover" />
              </div>
            )}
            <div className="flex min-w-0 flex-col max-md:gap-0.5">
              <span className="text-[15px] font-medium text-[#090909] max-md:text-sm max-md:font-bold max-md:text-[#1C2433]">
                {testimonial.name}
              </span>
              <span className="text-[13px] leading-[1.5] text-[#535F71] max-md:text-[#5B6577]">
                {testimonial.meta}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function TestimonialCarousel({ testimonials }: { testimonials: Testimonial[] }) {
  const scrollerRef = useRef<HTMLDivElement>(null);
  // Hovering a card pauses the auto-scroll (read every frame, so it's a ref, not state).
  const pausedRef = useRef(false);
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

    const step = () => {
      if (!pausedRef.current) {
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

    // Phones: no auto-scroll (text that moves while it's being read is hard to follow), so no frame
    // loop either; the row is swiped by hand, card by card. Wider screens keep auto-scrolling as
    // before: their row takes no pointer input, so it is the only way to see every card. Crossing md
    // (rotating a tablet, resizing a window) starts or stops the loop.
    const phone = window.matchMedia("(max-width: 767px)");
    const stopLoop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };
    const syncLoop = () => {
      if (phone.matches) stopLoop();
      else if (!frame) {
        position = scroller.scrollLeft;
        frame = requestAnimationFrame(step);
      }
    };
    syncLoop();
    phone.addEventListener("change", syncLoop);
    return () => {
      phone.removeEventListener("change", syncLoop);
      stopLoop();
      observer.disconnect();
    };
  }, [testimonials.length]);

  // Phones: which review the row is on, for the page marks under it.
  const [activeCard, setActiveCard] = useState(0);
  const cardAt = (index: number) => scrollerRef.current?.children[index] as HTMLElement | undefined;
  const handleScroll = () => {
    const scroller = scrollerRef.current;
    const first = cardAt(0);
    const second = cardAt(1);
    if (!scroller || !first || !second || !window.matchMedia("(max-width: 767px)").matches) return;
    const step = second.offsetLeft - first.offsetLeft;
    // At the end of the row the last card can't reach the left edge: count it as reached.
    const atEnd = scroller.scrollLeft + scroller.clientWidth >= scroller.scrollWidth - 2;
    const index = atEnd ? testimonials.length - 1 : Math.round(scroller.scrollLeft / step);
    setActiveCard(Math.min(testimonials.length - 1, Math.max(0, index)));
  };
  const goToCard = (index: number) => {
    const scroller = scrollerRef.current;
    const card = cardAt(index);
    const first = cardAt(0);
    if (!scroller || !card || !first) return;
    scroller.scrollTo({ left: card.offsetLeft - first.offsetLeft, behavior: "smooth" });
  };

  return (
    // Phones: transparent, so the page's own band shows (white on the home page, light blue on 關於我們).
    <section className="relative z-10 flex flex-col gap-8 bg-white py-12 max-md:gap-4 max-md:bg-transparent max-md:py-8 lg:py-24">
      <div className="flex flex-col gap-2 px-4 max-md:gap-1 max-md:px-5 md:px-8 lg:px-[120px]">
        <span className="text-[13px] font-bold uppercase tracking-[0.1692em] text-[#0053E0] max-md:text-xs max-md:font-semibold max-md:tracking-[0.16em]">
          Client Testimonials
        </span>
        <h2 className="font-serif text-3xl font-bold text-[#121926] max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[34px]">
          客戶肯定
        </h2>
      </div>

      {loop.length > 0 ? (
        // Full width so cards scroll out at the window's left edge. Cards keep their own height
        // (items-start); an opened card spills into the 300px bottom padding, which the matching negative
        // margin keeps out of the layout (clicks pass through it to the footer).
        // Phones: no hover-open, so no spill room; cards share one height and the row is swiped by hand,
        // snapping card by card, with page marks below. Once a review is opened (看全文) every card keeps
        // its own height, so the others don't stretch into tall empty boxes beside it.
        <div className="flex flex-col max-md:gap-1">
          <div
            ref={scrollerRef}
            onScroll={handleScroll}
            className="pointer-events-none -mb-[300px] -mt-8 flex items-start gap-8 overflow-x-hidden pb-[300px] pt-8 pl-4 [scrollbar-width:none] max-md:pointer-events-auto max-md:m-0 max-md:snap-x max-md:snap-mandatory max-md:scroll-px-5 max-md:items-stretch max-md:gap-3 max-md:overflow-x-auto max-md:py-0 max-md:pl-5 max-md:pr-5 max-md:has-[[aria-expanded=true]]:items-start md:pl-8 lg:pl-[120px] [&::-webkit-scrollbar]:hidden"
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
          {testimonials.length > 1 && (
            <div className="flex justify-center md:hidden">
              {testimonials.map((testimonial, i) => (
                <button
                  key={testimonial.id}
                  type="button"
                  aria-label={`第 ${i + 1} 則好評，共 ${testimonials.length} 則`}
                  aria-current={i === activeCard || undefined}
                  onClick={() => goToCard(i)}
                  className="flex h-11 w-11 cursor-pointer items-center justify-center"
                >
                  <span
                    className={`h-[3px] rounded-full transition-all ${
                      i === activeCard ? "w-[22px] bg-[#0053E0]" : "w-2.5 bg-[#C9D2DF]"
                    }`}
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      ) : (
        <p className="px-4 text-sm text-[#B45309] max-md:px-5 md:px-8 lg:px-[120px]">尚無客戶好評資料</p>
      )}
    </section>
  );
}
