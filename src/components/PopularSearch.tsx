import Image from "next/image";
import Link from "next/link";
import { buildSearchHref } from "@/components/search/searchUrl";

export default function PopularSearch({ keywords }: { keywords: string[] }) {
  return (
    // Phones (mobile design): no card or photo, just the heading over wrapping pill links, moved up
    // (order-first in the home page's column) to sit right under the search card.
    <div className="flex items-stretch gap-6 overflow-hidden rounded-3xl bg-white pl-8 shadow-[4px_4px_40px_0px_rgba(24,72,150,0.15)] max-md:order-first max-md:rounded-none max-md:bg-transparent max-md:px-5 max-md:pb-1 max-md:pt-7 max-md:shadow-none">
      <div className="flex w-full max-w-[652px] flex-col gap-5 py-6 max-md:max-w-none max-md:gap-3 max-md:py-0">
        <div className="flex items-center gap-2 max-md:gap-1.5">
          <Image src="/images/bolt-icon.svg" alt="" width={24} height={24} className="max-md:h-[18px] max-md:w-[18px]" />
          <h2 className="text-lg font-medium uppercase text-black max-md:text-[15px] max-md:font-bold max-md:text-[#1C2433]">熱門快搜</h2>
        </div>

        {keywords.length > 0 ? (
          // Design (Figma 270:3212): four equal columns, so keywords line up; phones wrap pills.
          // A pill is 34px tall; its invisible ::after stretches the tap area to 44px.
          // data-floating-keep-clear: the phone's floating LINE button never comes to rest on a pill.
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 max-md:flex max-md:flex-wrap max-md:gap-2 sm:grid-cols-4">
            {keywords.map((label, i) => (
              <Link
                key={`${label}-${i}`}
                href={buildSearchHref({ destination: label })}
                data-floating-keep-clear
                className="min-w-0 cursor-pointer justify-self-start rounded-2xl px-3 py-1 text-base uppercase text-black transition hover:bg-slate-100 max-md:relative max-md:flex max-md:h-[34px] max-md:items-center max-md:rounded-full max-md:border max-md:border-[#DCE3EE] max-md:px-3.5 max-md:py-0 max-md:text-[13px] max-md:text-[#3A4557] max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-[5px] max-md:after:content-['']"
              >
                {label}
              </Link>
            ))}
          </div>
        ) : (
          <span className="text-sm text-[#94969C]">尚無熱門搜尋關鍵字</span>
        )}
      </div>

      <div className="relative hidden min-h-[260px] flex-1 md:block">
        <Image
          src="/images/popular-search.png"
          alt=""
          fill
          sizes="(min-width: 768px) 40vw, 0px"
          className="object-cover"
        />
      </div>
    </div>
  );
}
