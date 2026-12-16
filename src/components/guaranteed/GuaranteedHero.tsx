import Image from "next/image";
import type { PublicCollection } from "@/lib/api/types/collection";

/** Title / subtitle / tag / hero image come from the 保證出團 collection; the design copy is the fallback. */
export default function GuaranteedHero({ collection }: { collection?: PublicCollection | null }) {
  const title = collection?.title || "保證出團";
  const subtitle = collection?.subtitle || "出發日期已確認，少一點等待，多一點期待。精選可安心安排假期的行程。";
  const tag = collection ? collection.tag_text : "日期確認 × 安心出發";
  const heroImage = collection?.hero ? (collection.hero.variants.hero ?? collection.hero.url) : null;

  return (
    // Phones: a full-width band (mobile design); from md up the rounded card beside the photo.
    <div className="flex flex-col items-start gap-4 bg-[#F3F6FB] px-5 py-6 md:flex-row md:items-center md:justify-between md:gap-6 md:rounded-3xl md:bg-[#FAFAFA] md:px-10 md:py-10">
      <div className="flex max-w-[600px] flex-col gap-2 md:gap-3.5">
        <span className="text-sm font-semibold uppercase tracking-[0.0857em] text-[#0053E0] max-md:text-xs max-md:tracking-[0.16em]">
          GUARANTEED DEPARTURE ／ 保證出團
        </span>
        <h1 className="font-serif text-3xl font-bold leading-[1.3] tracking-[-0.005em] text-[#090909] max-md:text-[28px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[40px]">
          {title}
        </h1>
        <p className="text-[15px] leading-[1.75] text-[#535F71] max-md:text-sm max-md:leading-[1.7] max-md:text-[#4A5568] md:text-base">
          {subtitle}
        </p>
        {tag && (
          <div className="flex min-h-[34px] w-fit max-w-full items-center justify-center rounded-full bg-[#ECF1FA] px-4 py-1 max-md:min-h-7 max-md:gap-1.5 max-md:bg-[#E8F0FE] max-md:px-3">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#0046BE"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0 md:hidden"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            <span className="text-[13px] font-medium text-[#002366] max-md:text-xs max-md:font-bold max-md:text-[#0046BE]">{tag}</span>
          </div>
        )}
      </div>
      {/* Phones: a short banner strip, so the list (the reason for the page) starts on the first screen. */}
      <div className="relative h-[200px] w-full shrink-0 overflow-hidden rounded-2xl max-md:h-[112px] max-md:rounded-xl md:h-[320px] md:w-[500px]">
        {heroImage ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={heroImage} alt="" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <Image src="/images/guaranteed-hero.png" alt="" fill sizes="500px" className="object-cover" />
        )}
      </div>
    </div>
  );
}
