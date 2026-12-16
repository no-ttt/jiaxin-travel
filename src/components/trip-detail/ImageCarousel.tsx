"use client";

import Image from "next/image";
import { useRef, useState } from "react";

const SLIDE_WIDTH = 600;
const GAP = 12;
/** Horizontal finger travel (px) that counts as a swipe. */
const SWIPE_THRESHOLD = 40;

/**
 * True when a row the carousel sits in scrolls sideways itself (the phone 行程特色 cards): a
 * horizontal swipe then moves that row, not the photos (the arrows still do).
 */
function insideSideScroller(element: HTMLElement) {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowX } = getComputedStyle(node);
    if ((overflowX === "auto" || overflowX === "scroll") && node.scrollWidth > node.clientWidth) return true;
  }
  return false;
}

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
  const touchStartX = useRef<number | null>(null);
  const activeCaption = captions ? (captions[index] ?? "") : caption;
  const captionClass = "text-[13px] text-[#535F71] max-md:px-3.5 max-md:text-center max-md:text-xs max-md:leading-[1.6]";
  const mobileAspect = compact ? "max-md:aspect-[5/3]" : "max-md:aspect-[3/2]";

  if (images.length === 1) {
    return (
      <div className={`flex flex-col items-center gap-2.5 max-md:items-stretch max-md:gap-2 ${className}`}>
        <div className={`relative h-[400px] w-[600px] max-w-full overflow-hidden rounded-2xl ${mobileAspect} max-md:h-auto max-md:w-full max-md:rounded-none`}>
          <Image src={images[0]} alt="" fill className="object-cover" />
        </div>
        {activeCaption && <p className={captionClass}>{activeCaption}</p>}
      </div>
    );
  }

  const goTo = (next: number) => setIndex((next + images.length) % images.length);

  const onTouchEnd = (event: React.TouchEvent) => {
    const startX = touchStartX.current;
    touchStartX.current = null;
    if (startX === null || insideSideScroller(event.currentTarget as HTMLElement)) return;
    const dx = event.changedTouches[0].clientX - startX;
    if (Math.abs(dx) >= SWIPE_THRESHOLD) goTo(dx < 0 ? index + 1 : index - 1);
  };

  return (
    <div className={`flex flex-col items-center gap-2.5 max-md:items-stretch max-md:gap-2 ${className}`}>
      <div
        className={`relative h-[400px] w-full max-w-[876px] overflow-hidden [contain:size] ${mobileAspect} max-md:h-auto`}
        onTouchStart={(event) => {
          touchStartX.current = event.touches[0].clientX;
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
          className="absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E0E3E8] bg-white shadow-[0px_4px_14px_0px_rgba(5,20,41,0.14)] transition hover:bg-slate-50 max-md:left-3 max-md:border-0 max-md:bg-white/90"
        >
          <Image src="/images/trip-detail/gallery-arrow-left.svg" alt="" width={20} height={20} />
        </button>
        <button
          type="button"
          aria-label="下一張"
          onClick={() => goTo(index + 1)}
          className="absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-[#E0E3E8] bg-white shadow-[0px_4px_14px_0px_rgba(5,20,41,0.14)] transition hover:bg-slate-50 max-md:right-3 max-md:border-0 max-md:bg-white/90"
        >
          <Image src="/images/trip-detail/gallery-arrow-right.svg" alt="" width={20} height={20} />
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
