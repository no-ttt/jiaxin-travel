"use client";

import { useFooter } from "@/lib/api/hooks/useCms";

const SERVICE_TEXT = "自營行程不需要在線上獨自完成所有流程，您可以直接透過 LINE 或電話確認名額、訂金與需要準備的資料。";

/** `external`: on phones the text doesn't call a partner trip 自營. */
export default function ServiceCta({ external = false }: { external?: boolean }) {
  // Phone / LINE are maintained in 網站頁尾設定 (same source as the header buttons).
  const { data: footer } = useFooter();
  const telHref = footer?.phone ? `tel:${footer.phone.replace(/[^\d+]/g, "")}` : undefined;

  return (
    // Phones: the desktop box (gradient, colours, buttons), stacked, with the two buttons side by side.
    <div className="flex break-inside-avoid flex-col items-start justify-between gap-6 rounded-[20px] border border-[#E0E3E8] bg-gradient-to-r from-[#EDF5FF] to-[#FBF9F2] px-6 py-6 md:flex-row md:items-center md:px-9 md:py-6 max-md:gap-5 max-md:p-5">
      <div className="flex max-w-[652px] flex-col gap-2">
        <span className="text-[11px] font-semibold tracking-[0.1364em] text-[#0053E0]">SERVICE FIRST</span>
        {/* Phones wrap only at the <wbr> points and punctuation (keep-all), never inside a word
            (「協／助」). Larger screens keep the plain text, so their lines are exactly as before. */}
        <h2 className="font-serif text-xl font-bold text-[#090909] md:text-2xl max-md:text-lg max-md:leading-[1.45] max-md:[word-break:keep-all] max-md:[overflow-wrap:anywhere]">
          <span className="md:hidden">準備好了嗎？由嘉新專員<wbr />協助您<wbr />確認團位<wbr />與報名資料。</span>
          <span className="max-md:hidden">準備好了嗎？由嘉新專員協助您確認團位與報名資料。</span>
        </h2>
        <p className="text-[13px] leading-relaxed text-[#535F71] max-md:text-sm max-md:leading-[1.7] max-md:text-justify max-md:[text-wrap-style:auto]">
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
      <div className="flex w-full gap-2.5 md:w-auto">
        <a
          href={telHref}
          className="flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-[11px] border border-[#C3C6D6] bg-white px-4 text-[13px] font-bold text-[#002366] transition hover:bg-slate-50 md:flex-none md:px-6 max-md:px-1 max-md:text-sm"
        >
          電話諮詢
        </a>
        <a
          href={footer?.line_url ?? undefined}
          target="_blank"
          rel="noopener noreferrer"
          className="flex h-[46px] flex-1 cursor-pointer items-center justify-center rounded-[11px] bg-[#0053E0] px-4 text-[13px] font-bold text-white transition hover:bg-[#0044b8] md:flex-none md:px-6 max-md:whitespace-nowrap max-md:px-1 max-md:text-sm"
        >
          LINE 詢問行程
        </a>
      </div>
    </div>
  );
}
