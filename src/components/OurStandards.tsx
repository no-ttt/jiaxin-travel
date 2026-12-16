import Image from "next/image";

export type Standard = {
  id: string;
  icon: string | null;
  title: string;
  description: string;
};

function StandardCard({ standard }: { standard: Standard }) {
  return (
    // Phones (mobile design): a white row card, 44px icon on the left, text left-aligned.
    <div className="flex flex-1 flex-col items-stretch rounded-[20px] border border-[#E0E3E8] bg-white px-6 pb-8 pt-6 shadow-[0px_6px_20px_0px_rgba(0,35,102,0.06)] max-md:rounded-[14px] max-md:border-0 max-md:p-4 max-md:shadow-none">
      <div className="flex flex-col items-center gap-5 max-md:flex-row max-md:items-start max-md:gap-3.5">
        {/* The uploaded icon is the design's whole 52×52 badge (circle included), so it fills the box. */}
        <div className="relative h-[52px] w-[52px] shrink-0 overflow-hidden rounded-full bg-[#DBE8FF] max-md:h-11 max-md:w-11">
          {standard.icon && <Image src={standard.icon} alt="" fill className="object-contain" />}
        </div>
        <div className="flex flex-col items-center gap-2 text-center max-md:min-w-0 max-md:items-start max-md:gap-1 max-md:text-left">
          <h3 className="text-xl font-medium text-[#090909] max-md:text-base max-md:font-bold max-md:text-[#1C2433]">
            {standard.title}
          </h3>
          <p className="text-base leading-relaxed text-[#535F71] max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#4A5568]">
            {standard.description}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function OurStandards({ standards }: { standards: Standard[] }) {
  return (
    <section className="bg-[#F3F3F6] px-4 py-12 max-md:bg-[#F3F6FB] max-md:px-5 max-md:py-8 md:px-8 lg:px-[120px]">
      <div className="flex flex-col items-stretch gap-16 max-md:gap-4">
        <div className="flex flex-col items-center gap-4 max-md:items-start max-md:gap-1">
          {/* Phones: an English eyebrow like every other home section (the desktop design has the bar instead). */}
          <span className="text-xs font-semibold tracking-[0.16em] text-[#0053E0] md:hidden">OUR PROMISE</span>
          <h2 className="font-serif text-3xl font-bold text-[#1A1C1E] max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[32px]">
            嘉新旅遊的堅持
          </h2>
          <div className="h-1 w-12 rounded-[20px] bg-[#0053E0] max-md:hidden" />
        </div>
        {standards.length > 0 ? (
          <div className="flex flex-col gap-6 max-md:gap-4 md:flex-row md:justify-center">
            {standards.map((standard) => (
              <StandardCard key={standard.id} standard={standard} />
            ))}
          </div>
        ) : (
          <p className="text-center text-sm text-[#B45309]">尚無品牌特色資料</p>
        )}
      </div>
    </section>
  );
}
