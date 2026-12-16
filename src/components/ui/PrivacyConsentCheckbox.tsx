"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useFooter } from "@/lib/api/hooks/useCms";
import { useModalFocus } from "@/components/ui/useModalFocus";
import { useBackToClose } from "@/components/ui/useBackToClose";

/**
 * 個人資料蒐集與使用說明（個資法第 8 條告知事項）。
 * TODO: placeholder wording drafted by the dev team — replace with the text the client provides.
 */
const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "一、蒐集機關",
    body: ["嘉新旅遊股份有限公司（以下簡稱「本公司」）。"],
  },
  {
    title: "二、蒐集目的",
    body: [
      "為提供行程洽詢、客製包團規劃、報價及後續旅遊服務聯繫，本公司依個人資料保護法蒐集您的個人資料，蒐集目的包括：〇六九 契約、類似契約或其他法律關係事務；〇九〇 消費者、客戶管理與服務；一五七 調查、統計與研究分析。",
    ],
  },
  {
    title: "三、個人資料類別",
    body: ["C001 辨識個人者：姓名、聯絡電話、電子郵件、LINE ID、公司或團體名稱，以及您於表單中填寫的需求說明。"],
  },
  {
    title: "四、利用期間、地區、對象及方式",
    body: [
      "期間：自您提交表單起，至蒐集目的消失或依法令規定應保存之期限為止。",
      "地區：中華民國境內，以及因行程安排需要之旅遊目的地國家或地區。",
      "對象：本公司及因提供旅遊服務需要之合作廠商（如航空公司、飯店、當地旅行社），僅於必要範圍內提供。",
      "方式：以電話、電子郵件、LINE 或書面等方式，於前述目的範圍內聯繫與利用。",
    ],
  },
  {
    title: "五、您的權利",
    body: [
      "依個人資料保護法第 3 條，您可向本公司請求查詢、閱覽、製給複製本、補充或更正、停止蒐集處理利用或刪除您的個人資料。",
    ],
  },
  {
    title: "六、不提供個人資料的影響",
    body: ["您可自由選擇是否提供個人資料；若未提供必要欄位，本公司將無法與您聯繫或提供相關服務。"],
  },
];

/** Closing by Esc or the backdrop dismisses without consent; only 「我知道了」 acknowledges. */
function PrivacyNoticeContent({ onAcknowledge, onClose }: { onAcknowledge: () => void; onClose: () => void }) {
  const { data: footer } = useFooter();
  const phone = footer?.phone;
  const email = footer?.email;
  const contacts = [phone && `電話 ${phone}`, email && `Email ${email}`].filter(Boolean);
  // 「我知道了」 unlocks once the notice has been scrolled to the end (or fits without scrolling).
  const bodyRef = useRef<HTMLDivElement>(null);
  const [readToEnd, setReadToEnd] = useState(false);
  const checkReadToEnd = useCallback(() => {
    const el = bodyRef.current;
    if (el && el.scrollTop + el.clientHeight >= el.scrollHeight - 4) setReadToEnd(true);
  }, []);

  useEffect(() => {
    checkReadToEnd();
    window.addEventListener("resize", checkReadToEnd);
    return () => window.removeEventListener("resize", checkReadToEnd);
  }, [checkReadToEnd]);

  // Phones: 「繼續閱讀」 takes the notice to its end in one tap (smooth unless reduced motion).
  const scrollToEnd = () => {
    const el = bodyRef.current;
    if (!el) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollTo({ top: el.scrollHeight, behavior: smooth ? "smooth" : "auto" });
  };

  // Focus moves into the notice, Tab stays inside, Esc closes, and focus returns to what opened it.
  const dialogRef = useRef<HTMLDivElement>(null);
  useModalFocus(dialogRef, true, onClose);

  // data-scroll-lock: the page behind doesn't scroll while the notice is open (globals.css).
  return (
    <div
      data-scroll-lock
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(5,20,41,0.45)] px-4 py-6"
      onClick={onClose}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="privacy-notice-title"
        tabIndex={-1}
        className="flex max-h-full outline-none w-full max-w-[640px] flex-col overflow-hidden rounded-[20px] bg-white shadow-[0px_18px_46px_0px_rgba(20,41,71,0.18)]"
        onClick={(event) => event.stopPropagation()}
      >
        {/* Phones: an X to close without agreeing (Esc／tapping outside aren't obvious on a phone). */}
        <div className="border-b border-[#E0E3E8] px-6 py-4 sm:px-8 max-md:flex max-md:items-center max-md:justify-between max-md:gap-2 max-md:py-2 max-md:pl-5 max-md:pr-2">
          <h2 id="privacy-notice-title" className="text-lg font-bold text-[#090909] max-md:text-[17px] max-md:text-[#0B1E3F]">
            個人資料蒐集與使用說明
          </h2>
          <button
            type="button"
            aria-label="關閉"
            onClick={onClose}
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-[#3A4557] active:bg-[#F1F4F9] md:hidden"
          >
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true">
              <path d="M5 5L15 15M15 5L5 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Phones: legal text at the long-form reading size (15px, 1.75 line height), darker grey. */}
        <div
          ref={bodyRef}
          onScroll={checkReadToEnd}
          className="flex flex-col gap-5 overflow-y-auto px-6 py-5 text-sm leading-[1.7] text-[#535F71] sm:px-8 max-md:px-5 max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#3A4557]"
        >
          {SECTIONS.map((section) => (
            <section key={section.title} className="flex flex-col gap-1.5">
              <h3 className="font-bold text-[#090909] max-md:text-[#1C2433]">{section.title}</h3>
              {section.body.map((line) => (
                <p key={line}>{line}</p>
              ))}
            </section>
          ))}
          {contacts.length > 0 && (
            <>
              <p className="max-md:hidden">如需行使上述權利，請與本公司聯繫：{contacts.join("／")}。</p>
              {/* Phones: 「電話 03-3373577」 stays on one line and the number is tap-to-call; 「Email」
                  stays with its address (no-break space). Its own paragraph, so the larger screens'
                  line above keeps its exact text and look. */}
              <p className="md:hidden">
                如需行使上述權利，請與本公司聯繫：
                {phone && (
                  <span className="whitespace-nowrap">
                    電話{" "}
                    <a
                      href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                      className="text-[#0053E0] underline underline-offset-2"
                    >
                      {phone}
                    </a>
                  </span>
                )}
                {phone && email && "／"}
                {email && `Email\u00A0${email}`}。
              </p>
            </>
          )}
          {/* Phones: until the end is reached, a fade and 「繼續閱讀」 pinned to the bottom of the text
              say there is more (the button below stays off until then). -bottom-5／-mb-5 cancel the
              text box's 20px bottom padding (sticky offsets count from inside it). */}
          {!readToEnd && (
            <div className="pointer-events-none sticky -bottom-5 -mx-5 -mb-5 -mt-10 flex justify-center bg-linear-to-t from-white from-45% to-white/0 pb-3 pt-10 md:hidden">
              <button
                type="button"
                onClick={scrollToEnd}
                className="pointer-events-auto flex h-11 cursor-pointer items-center gap-1.5 rounded-full border border-[#C9D2DF] bg-white px-4 text-[15px] font-medium text-[#0053E0] shadow-[0_4px_12px_rgba(20,41,71,0.10)]"
              >
                繼續閱讀
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 3V12.5M4 8.5L8 12.5L12 8.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
          )}
        </div>

        <div className="border-t border-[#E0E3E8] px-6 py-4 sm:px-8 max-md:px-5 max-md:pt-3">
          {/* Phones: why 「我知道了」 is still off. */}
          {!readToEnd && (
            <p id="privacy-notice-hint" className="mb-2.5 text-center text-[13px] leading-[1.5] text-[#4A5568] md:hidden">
              閱讀至最下方後，即可按「我知道了」
            </p>
          )}
          <button
            type="button"
            onClick={onAcknowledge}
            disabled={!readToEnd}
            aria-describedby={readToEnd ? undefined : "privacy-notice-hint"}
            className="flex h-11 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0053E0] text-sm font-bold text-white hover:bg-[#0047c2] disabled:cursor-not-allowed disabled:bg-[#B4BED1] disabled:hover:bg-[#B4BED1] max-md:h-12 max-md:text-base max-md:disabled:bg-[#E3E8F0] max-md:disabled:text-[#5B6577] max-md:disabled:hover:bg-[#E3E8F0]"
          >
            我知道了
          </button>
        </div>
      </div>
    </div>
  );
}

type PrivacyConsentCheckboxProps = { checked: boolean; onChange: (checked: boolean) => void };

/**
 * 「我已閱讀並同意個人資料蒐集與使用說明」: the box can only be ticked through the notice's 「我知道了」
 * (ticking it directly opens the notice instead); unticking is always allowed.
 * The dialog is portaled out of the <label>, so clicks inside it don't reach the checkbox.
 */
export default function PrivacyConsentCheckbox({ checked, onChange }: PrivacyConsentCheckboxProps) {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  // Phones: the notice fills the screen, so Back closes it instead of leaving the half-filled form.
  // Every close (X, Esc, outside tap, 我知道了) goes through requestClose to drop that history entry.
  const requestClose = useBackToClose(open, close);
  const acknowledge = useCallback(() => {
    requestClose();
    onChange(true);
  }, [onChange, requestClose]);

  return (
    // Phones: the row is at least 44px tall; the notice link's padding makes it a 44px+ tap target
    // while the negative margin keeps the text lines where they were.
    <label className="flex cursor-pointer items-center gap-2.5 max-md:min-h-11">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => (event.target.checked ? setOpen(true) : onChange(false))}
        className="peer sr-only"
      />
      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border border-[#C7CFD9] text-white peer-checked:border-[#0053E0] peer-checked:bg-[#0053E0]">
        {checked && (
          <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
            <path d="M2.5 6.5L5 9L10.5 3.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
      <span className="text-[15px] leading-[1.45] text-[#535F71]">
        我已閱讀並同意
        <button
          type="button"
          onClick={(event) => {
            event.preventDefault();
            setOpen(true);
          }}
          className="cursor-pointer text-[#0053E0] underline underline-offset-2 hover:text-[#0047c2] max-md:-my-3 max-md:py-3"
        >
          個人資料蒐集與使用說明
        </button>
      </span>
      {open && createPortal(<PrivacyNoticeContent onAcknowledge={acknowledge} onClose={requestClose} />, document.body)}
    </label>
  );
}
