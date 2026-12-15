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
    <div className="flex gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <svg
          key={i}
          viewBox="0 0 16 16"
          className={`h-4 w-4 ${i < rating ? "fill-[#FFB732]" : "fill-[#E0E3E8]"}`}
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
}: {
  testimonial: Testimonial;
  onHoverChange: (hovered: boolean) => void;
}) {
  // The slot keeps the 180px footprint; on wider screens the card sits on top of it, so opening it
  // overlaps what lies below instead of pushing the footer down.
  return (
    <div className="relative w-[calc(100vw-48px)] max-w-[560px] shrink-0 sm:h-[180px] sm:w-[560px]">
      <div
        onMouseEnter={() => onHoverChange(true)}
        onMouseLeave={() => onHoverChange(false)}
        className="group pointer-events-auto flex w-full flex-col items-start gap-4 overflow-hidden rounded-[20px] border border-[#E0E3E8] bg-white px-5 py-5 shadow-[0px_8px_24px_0px_rgba(0,35,102,0.08)] sm:h-[180px] sm:min-h-[180px] sm:absolute sm:inset-x-0 sm:top-0 sm:flex-row sm:items-center sm:gap-6 sm:px-8 sm:py-[29px] sm:hover:h-auto sm:hover:items-start"
      >
        {testimonial.photo ? (
          <div className="relative h-[120px] w-[120px] shrink-0 overflow-hidden rounded-2xl">
            <Image src={testimonial.photo} alt="" fill className="object-cover" />
          </div>
        ) : (
          <div className="flex h-[120px] w-[120px] shrink-0 items-center justify-center rounded-2xl bg-[#F3F3F6] text-xs text-[#94969C]">
            無照片
          </div>
        )}
  
        <div className="flex min-w-0 flex-1 flex-col gap-3">
          <StarRating rating={testimonial.rating} />
          <p className="line-clamp-2 text-base leading-[1.4] text-[#090909] group-hover:line-clamp-none">
            {testimonial.quote}
          </p>
          <div className="h-px w-full bg-[#E0E3E8]" />
          <div className="flex flex-col">
            <span className="text-[15px] font-medium text-[#090909]">{testimonial.name}</span>
            <span className="text-[13px] leading-[1.5] text-[#535F71]">{testimonial.meta}</span>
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

    let frame: number;
    const speed = 0.5;
    // Tracked here because the browser may round scrollLeft, swallowing sub-pixel steps.
    let position = scroller.scrollLeft;

    const step = () => {
      if (!pausedRef.current) {
        const width = setWidth();
        position += speed;
        // Wrap by one set only past the leading space, so the jump lands on an identical frame.
        if (width > 0 && position >= leadingSpace() + width) position -= width;
        scroller.scrollLeft = position;
      }
      frame = requestAnimationFrame(step);
    };

    frame = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [testimonials.length]);

  return (
    <section className="relative z-10 flex flex-col gap-8 bg-white py-12 lg:py-24">
      <div className="flex flex-col gap-2 px-4 sm:px-8 lg:px-[120px]">
        <span className="text-[13px] font-bold uppercase tracking-[0.1692em] text-[#0053E0]">
          Client Testimonials
        </span>
        <h2 className="font-serif text-3xl font-bold text-[#121926] sm:text-[34px]">客戶肯定</h2>
      </div>

      {loop.length > 0 ? (
        // Full width so cards scroll out at the window's left edge. Cards keep their own height
        // (items-start); an opened card spills into the 300px bottom padding, which the matching negative
        // margin keeps out of the layout (clicks pass through it to the footer).
        <div
          ref={scrollerRef}
          className="pointer-events-none -mb-[300px] -mt-8 flex items-start gap-8 overflow-x-hidden pb-[300px] pt-8 pl-4 [scrollbar-width:none] sm:pl-8 lg:pl-[120px] [&::-webkit-scrollbar]:hidden"
        >
          {loop.map((testimonial, i) => (
            <TestimonialCard
              key={`${testimonial.id}-${i}`}
              testimonial={testimonial}
              onHoverChange={(hovered) => {
                pausedRef.current = hovered;
              }}
            />
          ))}
        </div>
      ) : (
        <p className="px-4 text-sm text-[#B45309] sm:px-8 lg:px-[120px]">尚無客戶好評資料</p>
      )}
    </section>
  );
}
