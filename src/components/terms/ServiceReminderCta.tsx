"use client";

import Image from "next/image";
import Link from "next/link";
import { useFooter } from "@/lib/api/hooks/useCms";
import LineIcon from "@/components/ui/LineIcon";

const buttonClass =
  "flex h-11 w-[118px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-[#0053E0] text-sm font-bold text-white hover:bg-[#0047c2] max-md:w-auto max-md:rounded-xl max-md:px-5";

/** Phones: the button says it opens LINE, in LINE's green with its bubble (as on every LINE button there). */
const lineButtonClass = `${buttonClass} max-md:ml-auto max-md:gap-1.5 max-md:bg-[#06C755] max-md:hover:bg-[#05B04B]`;

/** The phone number and LINE link are the ones set in 網站頁尾設定 (same as the footer). */
export default function ServiceReminderCta() {
  const { data: footer } = useFooter();
  const phone = footer?.phone;
  const lineUrl = footer?.line_url;
  return (
    // data-floating-avoid: the phone's floating LINE button would sit on this card's own LINE button.
    <div
      data-floating-avoid
      className="flex w-full flex-1 flex-col items-start justify-between gap-6 rounded-[20px] bg-[linear-gradient(90deg,rgba(232,242,255,1)_0%,rgba(250,245,232,1)_100%)] px-6 py-5 md:flex-row md:items-center md:px-8 max-md:items-stretch max-md:gap-3 max-md:rounded-[14px] max-md:bg-[#E8F0FE] max-md:bg-none max-md:p-4"
    >
      <div className="flex items-center gap-4 max-md:items-start max-md:gap-3">
        <span className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-[18px] bg-white max-md:h-10 max-md:w-10 max-md:rounded-full">
          <Image src="/images/phone-call.svg" alt="" width={24} height={24} className="max-md:hidden" />
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#0053E0"
            strokeWidth="1.8"
            className="md:hidden"
          >
            <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
          </svg>
        </span>
        <div className="flex flex-col gap-1">
          <h3 className="font-serif text-xl font-bold text-[#090909] max-md:font-sans max-md:text-base max-md:text-[#0B1E3F]">
            需要進一步協助？
          </h3>
          <p className="text-sm leading-[1.6] text-[#535F71] max-md:leading-[1.7] max-md:text-[#3A4557]">
            如需現場諮詢，建議提前電話預約，由專人為您安排服務時間。
          </p>
        </div>
      </div>
      <div className="flex w-full items-center justify-end gap-4 md:w-auto max-md:justify-between max-md:gap-3">
        {phone && (
          <a
            href={`tel:${phone}`}
            className="text-[15px] font-semibold tracking-wide text-[#002366] max-md:flex max-md:min-h-11 max-md:items-center max-md:text-[17px] max-md:font-bold max-md:tracking-normal max-md:text-[#0B1E3F]"
          >
            {phone}
          </a>
        )}
        {/* /contact only takes trip inquiries, so a general contact goes to LINE (or the 客製包團需求單). */}
        {lineUrl ? (
          <a href={lineUrl} target="_blank" rel="noopener noreferrer" className={lineButtonClass}>
            <LineIcon size={22} textColor="#06C755" className="shrink-0 text-white md:hidden" />
            <span className="md:hidden">LINE 聯絡我們</span>
            <span className="max-md:hidden">聯絡我們</span>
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
