"use client";

import Image from "next/image";
import { preload } from "react-dom";

const HERO_BLOBS = "/images/custom-trip-hero-blobs.svg";
/** Same blobs and travel icons, recomposed for a narrow screen. */
const HERO_BLOBS_MOBILE = "/images/custom-trip-hero-blobs-mobile.svg";
/** From 600px the wide artwork fits; the narrow one would scale up into the cards below. */
const WIDE = "(min-width: 600px)";
const NARROW = "(max-width: 599px)";

export default function CustomTripHero({ onCtaClick }: { onCtaClick: () => void }) {
  // Replaces next/image's priority preload; each screen size only downloads its own image.
  preload(HERO_BLOBS, { as: "image", media: WIDE });
  preload(HERO_BLOBS_MOBILE, { as: "image", media: NARROW });

  return (
    <section className="relative isolate">
      <picture className="contents">
        <source media={WIDE} srcSet={HERO_BLOBS} />
        {/* Plain <img>: next/image can't give the source a media condition. */}
        <img
          src={HERO_BLOBS_MOBILE}
          alt=""
          width={1440}
          height={650}
          decoding="async"
          style={{ color: "transparent" }}
          // Tablets: a background behind the text; from lg the text sits over the full image.
          // Narrow phones: full width at its own height, fading out behind the next section's heading.
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover max-[600px]:bottom-auto max-[600px]:h-auto lg:static lg:z-auto lg:block lg:h-auto"
        />
      </picture>

      <div className="mx-auto flex w-full max-w-[900px] flex-col items-center gap-6 px-4 pb-16 pt-12 text-center max-md:gap-3 max-md:px-5 max-md:pb-24 max-md:pt-16 lg:absolute lg:left-1/2 lg:top-1/3 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:gap-8 lg:p-0 lg:px-4">
        <h1 className="font-serif text-3xl font-bold leading-[1.45] text-[#090909] max-md:text-[26px] max-md:text-[#0B1E3F] md:text-[44px]">
          規劃一趟專屬您的旅程
        </h1>
        <p className="max-w-[760px] text-sm leading-[1.65] text-[#535F71] max-md:leading-[1.7] max-md:text-[#4A5568] md:text-base md:text-[17px]">
          適合家庭、朋友聚會、企業包團與小型私人旅程，由專屬顧問依照成員、預算與期待進行規劃。
        </p>
        <button
          type="button"
          onClick={onCtaClick}
          className="flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0053E0] px-8 text-lg font-bold text-white shadow-[0px_9px_22px_0px_rgba(5,26,56,0.08)] transition hover:bg-[#0044b8] max-md:mt-3 max-md:h-11 max-md:gap-2 max-md:px-6 max-md:text-[15px] max-md:shadow-[0_8px_20px_rgba(0,83,224,0.22)]"
        >
          立即填寫需求單
          <Image
            src="/images/custom-trip-cta-arrow.svg"
            alt=""
            width={24}
            height={24}
            className="max-md:size-[18px]"
          />
        </button>
      </div>
    </section>
  );
}
