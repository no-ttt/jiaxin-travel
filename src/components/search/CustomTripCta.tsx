import Link from "next/link";

const CTA_PHRASES = ["告訴我們期待的日期、", "預算與旅行方式，", "從路線、住宿到餐食，", "打造更貼近您的旅程。"];

export default function CustomTripCta() {
  return (
    <div className="flex flex-col items-start justify-between gap-6 rounded-[20px] border border-[#E0E3E8] bg-gradient-to-r from-[#EDF5FF] to-[#FBF9F2] px-6 py-6 md:flex-row md:items-center md:px-9 max-md:items-stretch max-md:gap-4 max-md:rounded-2xl max-md:border-0 max-md:bg-none max-md:bg-[#EEF4FF] max-md:p-5">
      <div className="flex max-w-[760px] flex-col gap-2 max-md:gap-2.5">
        {/* Phones: break after the question so neither line ends on a stray 「讓」 or 「。」. */}
        <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-lg max-md:leading-[1.5] max-md:text-[#0B1E3F]">
          <span className="max-md:hidden">還沒找到理想行程？讓專屬顧問為您規劃。</span>
          <span className="md:hidden">
            還沒找到理想行程？
            <br />
            讓專屬顧問為您規劃。
          </span>
        </h2>
        <p className="text-sm leading-relaxed text-[#535F71] max-md:leading-[1.75] max-md:text-[#4A5568]">
          <span className="max-md:hidden">告訴我們期待的日期、預算與旅行方式，從路線、住宿到餐食，打造更貼近您的旅程。</span>
          {/* Phones: lines break between phrases, never inside a word (e.g. 「路／線」 at 360px). */}
          <span className="md:hidden">
            {CTA_PHRASES.map((phrase) => (
              <span key={phrase} className="inline-block">
                {phrase}
              </span>
            ))}
          </span>
        </p>
      </div>
      {/* data-floating-avoid: on phones the floating 回到頂部 button steps aside instead of covering this. */}
      <Link
        href="/custom-group"
        data-floating-avoid
        className="flex h-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-[11px] bg-[#0053E0] px-6 text-[13px] font-bold text-white md:w-[168px] max-md:rounded-xl max-md:text-[15px]"
      >
        開始客製行程
      </Link>
    </div>
  );
}
