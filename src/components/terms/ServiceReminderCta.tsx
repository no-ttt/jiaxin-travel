"use client";

import Image from "next/image";
import Link from "next/link";
import { useFooter } from "@/lib/api/hooks/useCms";

const buttonClass =
  "flex h-11 w-[118px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0053E0] text-sm font-bold text-white hover:bg-[#0047c2]";

/** The phone number and LINE link are the ones set in 網站頁尾設定 (same as the footer). */
export default function ServiceReminderCta() {
  const { data: footer } = useFooter();
  const phone = footer?.phone;
  const lineUrl = footer?.line_url;
  return (
    // data-floating-avoid: the phone's floating 回到頂部 button would sit on this card's own button.
    <div
      data-floating-avoid
      className="flex w-full flex-1 flex-col items-start justify-between gap-6 rounded-[20px] bg-[linear-gradient(90deg,rgba(232,242,255,1)_0%,rgba(250,245,232,1)_100%)] px-6 py-5 md:flex-row md:items-center md:px-8 max-md:items-stretch max-md:gap-4 max-md:px-4"
    >
      <div className="flex items-center gap-4 max-md:items-start max-md:gap-3">
        <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[18px] bg-white max-md:h-11 max-md:w-11 max-md:rounded-2xl">
          <Image src="/images/phone-call.svg" alt="" width={24} height={24} />
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xl font-bold text-[#090909] max-md:text-lg">需要進一步協助？</h3>
          <p className="text-sm leading-[1.6] text-[#535F71] max-md:leading-[1.7]">
            如需現場諮詢，建議提前電話預約，由專人為您安排服務時間。
          </p>
        </div>
      </div>
      {/* Phones: indented by the icon (44px) + gap (12px), so the number lines up with the title. */}
      <div className="flex w-full items-center justify-end gap-4 md:w-auto max-md:justify-between max-md:pl-14">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="text-[15px] font-semibold tracking-wide text-[#002366] max-md:flex max-md:min-h-11 max-md:items-center"
          >
            {phone}
          </a>
        )}
        {/* /contact only takes trip inquiries, so a general contact goes to LINE (or the 客製包團需求單). */}
        {lineUrl ? (
          <a href={lineUrl} target="_blank" rel="noopener noreferrer" className={`${buttonClass} max-md:ml-auto`}>
            聯絡我們
          </a>
        ) : (
          <Link href="/custom-group" className={`${buttonClass} max-md:ml-auto`}>
            聯絡我們
          </Link>
        )}
      </div>
    </div>
  );
}
