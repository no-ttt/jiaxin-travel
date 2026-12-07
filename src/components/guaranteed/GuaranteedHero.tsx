import Image from "next/image";
import type { PublicCollection } from "@/lib/api/types/collection";

/** Title / subtitle / tag / hero image come from the 保證出團 collection; the design copy is the fallback. */
export default function GuaranteedHero({ collection }: { collection?: PublicCollection | null }) {
  const title = collection?.title || "保證出團";
  const subtitle = collection?.subtitle || "出發日期已確認，少一點等待，多一點期待。精選可安心安排假期的行程。";
  const tag = collection ? collection.tag_text : "日期確認 × 安心出發";
  const heroImage = collection?.hero ? (collection.hero.variants.hero ?? collection.hero.url) : null;

  return (
    <div className="flex flex-col items-start gap-6 rounded-3xl bg-[#FAFAFA] p-6 sm:flex-row sm:items-center sm:justify-between sm:p-10">
      <div className="flex max-w-[600px] flex-col gap-3.5">
        <span className="text-sm font-semibold uppercase tracking-[0.0857em] text-[#0053E0]">
          GUARANTEED DEPARTURE ／ 保證出團
        </span>
        <h1 className="font-serif text-3xl font-bold leading-[1.3] tracking-[-0.005em] text-[#090909] sm:text-[40px]">
          {title}
        </h1>
        <p className="text-[15px] leading-[1.75] text-[#535F71] sm:text-base">{subtitle}</p>
        {tag && (
          <div className="flex min-h-[34px] w-fit max-w-full items-center justify-center rounded-full bg-[#ECF1FA] px-4 py-1">
            <span className="text-[13px] font-medium text-[#002366]">{tag}</span>
          </div>
        )}
      </div>
      <div className="relative h-[220px] w-full shrink-0 overflow-hidden rounded-2xl sm:h-[320px] sm:w-[500px]">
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
