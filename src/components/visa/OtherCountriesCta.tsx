"use client";

import Image from "next/image";
import { useFooter } from "@/lib/api/hooks/useCms";
import LineIcon from "@/components/ui/LineIcon";

export default function OtherCountriesCta() {
  const { data: footer } = useFooter();

  return (
    // data-floating-avoid: on phones the floating 回到頂部 button would sit on this card's own LINE button.
    <div
      data-floating-avoid
      className="flex w-full flex-col items-start gap-6 rounded-[22px] bg-[linear-gradient(90deg,rgba(235,245,255,1)_0%,rgba(251,246,235,1)_100%)] px-6 py-8 md:flex-row md:items-center md:justify-between md:px-10 md:py-[30px] max-md:mt-2 max-md:items-stretch max-md:gap-[18px] max-md:rounded-[20px] max-md:bg-[#EEF4FC] max-md:bg-none max-md:px-5 max-md:py-6"
    >
      <div className="flex max-w-[760px] flex-col gap-2.5 max-md:gap-3">
        <h3 className="font-serif text-xl font-bold text-[#090909] md:text-[23px] max-md:text-[18px] max-md:leading-[1.5] max-md:text-[#0B1E3F]">
          {/* Phones: a narrow screen breaks after 簽證, never leaving 「辦？」 or 「？」 alone. */}
          需要其他國家簽證<wbr />或特殊證件代辦？
        </h3>
        <p className="text-sm leading-[1.65] text-[#535F71] max-md:text-[#4A5568]">
          我們亦提供歐洲、非洲、中南美洲等全球多國簽證諮詢與代辦服務。由專員依您的目的地、身分與出發日期確認最新規範與報價。
        </p>
      </div>
      <a
        href={footer?.line_url || "#"}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-[52px] max-md:h-11 w-full shrink-0 cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[#0053E0] px-6 text-sm font-bold text-white hover:bg-[#0047c2] md:w-[260px] max-md:gap-2 max-md:bg-[#06C755] max-md:text-[15px] max-md:hover:bg-[#05B04B]"
      >
        <Image src="/images/visa-chat-icon.svg" alt="" width={20} height={20} className="max-md:hidden" />
        {/* Phones: say it opens LINE, in LINE's green with its bubble (as on every LINE button there). */}
        <LineIcon size={24} textColor="#06C755" className="shrink-0 text-white md:hidden" />
        <span className="md:hidden">LINE 專人諮詢</span>
        <span className="max-md:hidden">線上專人諮詢</span>
      </a>
    </div>
  );
}
