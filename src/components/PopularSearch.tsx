import Image from "next/image";
import Link from "next/link";
import { buildSearchHref } from "@/components/search/searchUrl";

export default function PopularSearch({ keywords }: { keywords: string[] }) {
  return (
    <div className="flex items-stretch gap-6 overflow-hidden rounded-3xl bg-white pl-8 shadow-[4px_4px_40px_0px_rgba(24,72,150,0.15)]">
      <div className="flex w-full max-w-[652px] flex-col gap-5 py-6">
        <div className="flex items-center gap-2">
          <Image src="/images/bolt-icon.svg" alt="" width={24} height={24} />
          <h2 className="text-lg font-medium uppercase text-black">熱門快搜</h2>
        </div>

        {keywords.length > 0 ? (
          // Design (Figma 270:3212): four equal columns (two on phones), so keywords line up.
          <div className="grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-4">
            {keywords.map((label, i) => (
              <Link
                key={`${label}-${i}`}
                href={buildSearchHref({ destination: label })}
                className="min-w-0 cursor-pointer justify-self-start rounded-2xl px-3 py-1 text-base uppercase text-black transition hover:bg-slate-100"
              >
                {label}
              </Link>
            ))}
          </div>
        ) : (
          <span className="text-sm text-[#94969C]">尚無熱門搜尋關鍵字</span>
        )}
      </div>

      <div className="relative hidden min-h-[260px] flex-1 sm:block">
        <Image
          src="/images/popular-search.png"
          alt=""
          fill
          sizes="(min-width: 640px) 40vw, 0px"
          className="object-cover"
        />
      </div>
    </div>
  );
}
