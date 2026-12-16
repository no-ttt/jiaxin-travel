"use client";

import Image from "next/image";
import { preload } from "react-dom";
import LineIcon from "@/components/ui/LineIcon";
import { useFooter } from "@/lib/api/hooks/useCms";

const HERO_BLOBS = "/images/custom-trip-hero-blobs.svg";
/** The blobs only show from md up; phones get a flat tint and never download them. */
const MD_UP = "(min-width: 768px)";
const EMPTY_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/**
 * Phones: a second way in for visitors who'd rather not fill in the long form — ask on LINE
 * (the 網站頁尾設定 LINE link, same as the header and menu). Hidden when no LINE link is set.
 */
function AskOnLine() {
  const { data: footer } = useFooter();
  const href = footer?.line_url;
  if (!href) return null;
  return (
    <div className="flex items-center justify-center gap-2.5 md:hidden">
      <span className="text-sm text-[#4A5568]">不想填表？</span>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        // Flat (no shadow) so it stays secondary to 立即填寫需求單 above.
        className="flex h-11 items-center gap-1.5 rounded-full bg-[#06C755] pl-2.5 pr-4 text-[15px] font-bold text-white transition active:bg-[#05b34c]"
      >
        <LineIcon size={24} textColor="#06C755" className="text-white" />
        用 LINE 直接問
      </a>
    </div>
  );
}

export default function CustomTripHero({ onCtaClick }: { onCtaClick: () => void }) {
  // Replaces next/image's priority preload, limited to md+.
  preload(HERO_BLOBS, { as: "image", media: MD_UP });

  return (
    <section className="relative isolate max-md:overflow-hidden max-md:bg-[#EEF4FC]">
      <picture className="contents">
        <source media={MD_UP} srcSet={HERO_BLOBS} />
        {/* Plain <img>: next/image can't give the source a media condition. */}
        <img
          src={EMPTY_GIF}
          alt=""
          width={1440}
          height={650}
          decoding="async"
          style={{ color: "transparent" }}
          // Tablets: a background behind the text; from lg the text sits over the full image.
          // Phones use a flat tint with two outline icons instead.
          className="pointer-events-none absolute inset-0 -z-10 h-full w-full object-cover max-md:hidden lg:static lg:z-auto lg:block lg:h-auto"
        />
      </picture>
      <svg
        aria-hidden="true"
        width="40"
        height="40"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#B7C6DE"
        strokeWidth="1.2"
        strokeLinejoin="round"
        // Sits a little higher than the design: there is no eyebrow line above the heading here.
        className="pointer-events-none absolute left-2.5 top-2 -z-10 md:hidden"
      >
        <path d="M22 2L11 13" />
        <path d="M22 2l-7 20-4-9-9-4z" />
      </svg>
      <svg
        aria-hidden="true"
        width="46"
        height="46"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#B7C6DE"
        strokeWidth="1.2"
        strokeLinejoin="round"
        className="pointer-events-none absolute bottom-5 right-3.5 -z-10 md:hidden"
      >
        <rect x="4" y="7" width="16" height="13" rx="2" />
        <path d="M9 7V4h6v3M9 11v5M15 11v5" />
      </svg>

      <div className="mx-auto flex w-full max-w-[900px] flex-col items-center gap-6 px-4 pb-16 pt-12 text-center max-md:gap-3 max-md:px-5 max-md:pb-9 max-md:pt-10 lg:absolute lg:left-1/2 lg:top-1/3 lg:-translate-x-1/2 lg:-translate-y-1/2 lg:gap-8 lg:p-0 lg:px-4">
        <h1 className="font-serif text-3xl font-bold leading-[1.45] text-[#090909] max-md:text-[28px] max-md:text-[#0B1E3F] md:text-[44px]">
          規劃一趟專屬您的旅程
        </h1>
        <p className="max-w-[760px] text-sm leading-[1.65] text-[#535F71] max-md:leading-[1.7] max-md:text-[#4A5568] md:text-base md:text-[17px]">
          適合家庭、朋友聚會、企業包團與小型私人旅程，由專屬顧問依照成員、預算與期待進行規劃。
        </p>
        <button
          type="button"
          onClick={onCtaClick}
          className="flex h-14 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0053E0] px-8 text-lg font-bold text-white shadow-[0px_9px_22px_0px_rgba(5,26,56,0.08)] transition hover:bg-[#0044b8] max-md:mt-3 max-md:h-[52px] max-md:gap-2 max-md:px-7 max-md:text-base max-md:shadow-[0_8px_20px_rgba(0,83,224,0.22)]"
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
        <AskOnLine />
      </div>
    </section>
  );
}
