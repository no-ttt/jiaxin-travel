"use client";

import { useFooter } from "@/lib/api/hooks/useCms";
import LineIcon from "@/components/ui/LineIcon";

const SERVICE_TEXT = "自營行程不需要在線上獨自完成所有流程，您可以直接透過 LINE 或電話確認名額、訂金與需要準備的資料。";

/** `external`: on phones the box sits under 「此為合作行程…」, so it doesn't call the trip 自營. */
export default function ServiceCta({ external = false }: { external?: boolean }) {
  // Phone / LINE are maintained in 網站頁尾設定 (same source as the header buttons).
  const { data: footer } = useFooter();
  const telHref = footer?.phone ? `tel:${footer.phone.replace(/[^\d+]/g, "")}` : undefined;

  return (
    // Phones (design「TripDetail」): flat light-blue box, the two buttons side by side.
    <div className="flex break-inside-avoid flex-col items-start justify-between gap-6 rounded-[20px] border border-[#E0E3E8] bg-gradient-to-r from-[#EDF5FF] to-[#FBF9F2] px-6 py-6 md:flex-row md:items-center md:px-9 md:py-6 max-md:gap-4 max-md:rounded-2xl max-md:border-0 max-md:bg-none max-md:bg-[#EEF4FF] max-md:p-5">
      <div className="flex max-w-[652px] flex-col gap-2">
        {/* Phones leave out the small English eyebrow. */}
        <span className="text-[11px] font-semibold tracking-[0.1364em] text-[#0053E0] max-md:hidden">SERVICE FIRST</span>
        {/* Phones wrap only at the <wbr> points and punctuation (keep-all), never inside a word
            (「協／助」). Larger screens keep the plain text, so their lines are exactly as before. */}
        <h2 className="font-serif text-xl font-bold text-[#090909] md:text-2xl max-md:text-lg max-md:leading-[1.45] max-md:text-[#0B1E3F] max-md:[word-break:keep-all] max-md:[overflow-wrap:anywhere]">
          <span className="md:hidden">準備好了嗎？由嘉新專員<wbr />協助您<wbr />確認團位<wbr />與報名資料。</span>
          <span className="max-md:hidden">準備好了嗎？由嘉新專員協助您確認團位與報名資料。</span>
        </h2>
        <p className="text-[13px] leading-relaxed text-[#535F71] max-md:text-sm max-md:leading-[1.7] max-md:text-[#3A4557]">
          {external ? (
            <>
              <span className="max-md:hidden">{SERVICE_TEXT}</span>
              <span className="md:hidden">合作行程一樣可以直接透過 LINE 或電話，請專員協助確認名額、訂金與需要準備的資料。</span>
            </>
          ) : (
            SERVICE_TEXT
          )}
        </p>
      </div>
      {/* Phones: each button carries its icon; LINE is LINE green with LINE's mark, as everywhere on the site. */}
      <div className="flex w-full gap-2.5 md:w-auto">
        <a
          href={telHref}
          className="flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-[11px] border border-[#C3C6D6] bg-white px-4 text-[13px] font-bold text-[#002366] transition hover:bg-slate-50 md:flex-none md:px-6 max-md:h-12 max-md:gap-1.5 max-md:rounded-[10px] max-md:border-[#0053E0] max-md:px-2 max-md:text-[15px] max-md:text-[#0053E0]"
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 md:hidden">
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" />
          </svg>
          電話諮詢
        </a>
        <a
          href={footer?.line_url ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LINE 詢問行程"
          className="flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-[11px] bg-[#0053E0] px-4 text-[13px] font-bold text-white transition hover:bg-[#0044b8] md:flex-none md:px-6 max-md:h-12 max-md:gap-1.5 max-md:rounded-[10px] max-md:bg-[#06C755] max-md:px-2 max-md:text-[15px] max-md:hover:bg-[#05b34c]"
        >
          {/* Phones: LINE's mark already says LINE (and two half-width buttons have no room for both). */}
          <LineIcon size={26} className="shrink-0 md:hidden" />
          <span className="max-md:hidden">LINE 詢問行程</span>
          <span className="md:hidden">詢問行程</span>
        </a>
      </div>
    </div>
  );
}
