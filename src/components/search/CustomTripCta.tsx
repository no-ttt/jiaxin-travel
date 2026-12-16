import Link from "next/link";

export default function CustomTripCta() {
  return (
    <div className="flex flex-col items-start justify-between gap-6 rounded-[20px] border border-[#E0E3E8] bg-gradient-to-r from-[#EDF5FF] to-[#FBF9F2] px-6 py-6 md:flex-row md:items-center md:px-9 max-md:items-stretch max-md:gap-4 max-md:rounded-2xl max-md:border-0 max-md:bg-none max-md:bg-[#EEF4FF] max-md:p-5">
      <div className="flex max-w-[760px] flex-col gap-2 max-md:gap-2.5">
        <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-lg max-md:leading-[1.5] max-md:text-[#0B1E3F] max-md:text-balance">
          還沒找到理想行程？讓專屬顧問為您規劃。
        </h2>
        <p className="text-sm leading-relaxed text-[#535F71] max-md:text-[13px] max-md:leading-[1.7] max-md:text-[#4A5568]">
          告訴我們期待的日期、預算與旅行方式，從路線、住宿到餐食，打造更貼近您的旅程。
        </p>
      </div>
      <Link
        href="/custom-group"
        className="flex h-11 w-full shrink-0 cursor-pointer items-center justify-center rounded-[11px] bg-[#0053E0] px-6 text-[13px] font-bold text-white md:w-[168px] max-md:rounded-xl max-md:text-[15px]"
      >
        開始客製行程
      </Link>
    </div>
  );
}
