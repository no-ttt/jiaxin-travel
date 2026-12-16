import type { PublicCollection } from "@/lib/api/types/collection";

/** Title / subtitle come from the 美安專區 collection (後台文案); the design copy is the fallback. */
export default function MeianHero({ collection }: { collection: PublicCollection | null }) {
  const title = collection?.title || "美安專區";
  const subtitle = collection?.subtitle || "美安會員專屬精選旅遊";
  const tag = collection?.tag_text;

  return (
    <div className="relative flex items-center overflow-hidden bg-[#E8F2FF] px-5 pb-7 pt-8 md:h-[180px] md:px-20 md:pb-0 md:pt-0">
      {/* Phones: two soft circles stand in for the desktop accent shapes. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -right-[60px] -top-[30px] h-[190px] w-[190px] rounded-full border-[26px] border-[rgba(43,179,163,0.16)] md:hidden"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-[70px] -right-5 h-[150px] w-[150px] rounded-full bg-[rgba(27,42,107,0.08)] md:hidden"
      />
      {/* eslint-disable @next/next/no-img-element */}
      <img
        src="/images/meian-accent-gray.svg"
        alt=""
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[620px] md:block"
      />
      <img
        src="/images/meian-accent-teal.svg"
        alt=""
        className="pointer-events-none absolute inset-y-0 right-[150px] hidden h-full w-[470px] md:block"
      />
      <img
        src="/images/meian-accent-navy.svg"
        alt=""
        className="pointer-events-none absolute inset-y-0 right-0 hidden h-full w-[475px] md:block"
      />
      {/* eslint-enable @next/next/no-img-element */}

      {/* Text stays inside the 1440 design's content width (80px gutters), centered on wide screens. */}
      <div className="relative mx-auto flex w-full max-w-[1280px] flex-col items-start gap-2.5 md:items-stretch md:gap-4">
        {tag && (
          <span className="flex h-[26px] items-center rounded-full bg-white px-3 text-xs font-bold text-[#0053E0] md:hidden">
            {tag}
          </span>
        )}
        <h1 className="font-serif text-3xl font-bold text-[#090909] max-md:leading-[1.4] max-md:text-[#0B1E3F] md:text-[48px]">
          {title}
        </h1>
        <p className="text-sm text-[#A29DB0] max-md:leading-[1.6] max-md:text-[#4A5568] md:text-base">{subtitle}</p>
      </div>
    </div>
  );
}
