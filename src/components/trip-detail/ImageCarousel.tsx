"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const SLIDE_WIDTH = 600;
const GAP = 12;
/** Horizontal finger travel (px) that counts as a swipe. */
const SWIPE_THRESHOLD = 40;
/**
 * Phones: the arrow is a small dark disc with a white chevron, matching the counter; the button
 * around it stays 44px so it is still easy to tap. Wider screens draw the disc on the button itself.
 */
const ARROW_CLASS =
  "flex items-center justify-center max-md:h-8 max-md:w-8 max-md:rounded-full max-md:bg-[rgba(6,18,42,0.62)]";

/**
 * Phones (< 768px): one full-width 3:2 slide at a time (swipe or arrows), counter at the bottom
 * right; `compact` makes it 5:3 (300×180 in the design's feature cards). Tablet / desktop keep the
 * centred 600px slide with its neighbours peeking in.
 */
export default function ImageCarousel({
  images,
  caption,
  captions,
  className = "",
  compact = false,
}: {
  images: string[];
  caption: string;
  /** Per-image captions; the active slide's caption replaces `caption` when provided. */
  captions?: string[];
  className?: string;
  compact?: boolean;
}) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const activeCaption = captions ? (captions[index] ?? "") : caption;
  const captionClass = "text-[13px] text-[#535F71] max-md:px-3.5 max-md:text-center max-md:leading-[1.6]";
  const mobileAspect = compact ? "max-md:aspect-[5/3]" : "max-md:aspect-[3/2]";

  if (images.length === 1) {
    return (
      <div className={`flex break-inside-avoid flex-col items-center gap-2.5 print:hidden max-md:items-stretch max-md:gap-2 ${className}`}>
        <div className={`relative h-[400px] w-[600px] max-w-full overflow-hidden rounded-2xl ${mobileAspect} max-md:h-auto max-md:w-full max-md:rounded-none`}>
          <Image src={images[0]} alt="" fill className="object-cover" />
        </div>
        {activeCaption && <p className={captionClass}>{activeCaption}</p>}
      </div>
    );
  }

  const goTo = (next: number) => setIndex((next + images.length) % images.length);

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.x;
    const dy = event.changedTouches[0].clientY - start.y;
    // A mostly-vertical drag is the page scrolling, not a swipe.
    if (Math.abs(dx) >= SWIPE_THRESHOLD && Math.abs(dx) > Math.abs(dy)) goTo(dx < 0 ? index + 1 : index - 1);
  };

  return (
    <div className={`flex break-inside-avoid flex-col items-center gap-2.5 print:hidden max-md:items-stretch max-md:gap-2 ${className}`}>
      <div
        className={`relative h-[400px] w-full max-w-[876px] overflow-hidden [contain:size] ${mobileAspect} max-md:h-auto`}
        onTouchStart={(event) => {
          touchStart.current = { x: event.touches[0].clientX, y: event.touches[0].clientY };
        }}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="flex h-full items-center transition-transform duration-300 ease-out [transform:var(--slide-x)] max-md:[transform:var(--slide-x-mobile)]"
          style={
            {
              gap: GAP,
              "--slide-x": `translateX(calc(50% - ${SLIDE_WIDTH / 2}px - ${index * (SLIDE_WIDTH + GAP)}px))`,
              // Phones: each slide is the track's full width.
              "--slide-x-mobile": `translateX(calc(${index} * (-100% - ${GAP}px)))`,
            } as React.CSSProperties
          }
        >
          {images.map((image, i) => {
            const isActive = i === index;
            return (
              <div
                key={image + i}
                className={`relative h-[400px] w-[600px] max-w-[80vw] shrink-0 overflow-hidden rounded-2xl transition-opacity duration-300 max-md:h-full max-md:w-full max-md:max-w-none max-md:rounded-none max-md:opacity-100 ${
                  isActive ? "opacity-100" : "opacity-50"
                }`}
              >
                <Image src={image} alt="" fill className="object-cover" />
              </div>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="上一張"
          onClick={() => goTo(index - 1)}
          className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E0E3E8] bg-white shadow-[0px_4px_14px_0px_rgba(5,20,41,0.14)] transition hover:bg-slate-50 max-md:left-1.5 max-md:border-0 max-md:bg-transparent max-md:shadow-none"
        >
          <span className={ARROW_CLASS}>
            <Image src="/images/trip-detail/gallery-arrow-left.svg" alt="" width={20} height={20} className="max-md:h-[18px] max-md:w-[18px] max-md:brightness-0 max-md:invert" />
          </span>
        </button>
        <button
          type="button"
          aria-label="下一張"
          onClick={() => goTo(index + 1)}
          className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E0E3E8] bg-white shadow-[0px_4px_14px_0px_rgba(5,20,41,0.14)] transition hover:bg-slate-50 max-md:right-1.5 max-md:border-0 max-md:bg-transparent max-md:shadow-none"
        >
          <span className={ARROW_CLASS}>
            <Image src="/images/trip-detail/gallery-arrow-right.svg" alt="" width={20} height={20} className="max-md:h-[18px] max-md:w-[18px] max-md:brightness-0 max-md:invert" />
          </span>
        </button>

        <div className="absolute right-4 top-4 flex h-[30px] items-center justify-center rounded-full bg-black/60 px-3 max-md:bottom-3 max-md:right-3 max-md:top-auto max-md:h-[26px] max-md:bg-[rgba(6,18,42,0.62)] max-md:px-2.5">
          <span className="text-[11px] font-semibold text-white max-md:text-xs">
            {index + 1} / {images.length}
          </span>
        </div>
      </div>
      {activeCaption && <p className={captionClass}>{activeCaption}</p>}
    </div>
  );
}
