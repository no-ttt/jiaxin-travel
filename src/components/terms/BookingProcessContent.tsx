import type { PurchaseFlowPage } from "@/lib/api/types/cms";
import { isBlankHtml } from "@/lib/html";
import { BODY_HTML_CLASS, PHONE_LINK_CLASS, REMINDER_HTML_CLASS, formatContentHtml } from "./contentHtml";
import CopyAccountButton from "./CopyAccountButton";
import { CONTENT_CARD_CLASS, PAGE_INTRO_CLASS, PAGE_TITLE_CLASS, SECTION_TITLE_CLASS } from "./styles";

export default function BookingProcessContent({ page }: { page: PurchaseFlowPage }) {
  // The public API already drops hidden steps; empty ones are skipped too (as the admin note says).
  const steps = page.steps.filter((step) => step.visible !== false && !isBlankHtml(step.body_html));
  const { payment } = page;

  return (
    <div className="flex w-full max-w-[1200px] flex-col gap-6 max-md:gap-5">
      <div className="flex flex-col gap-2.5 max-md:gap-1.5">
        <h2 className={PAGE_TITLE_CLASS}>訂購流程</h2>
        <p className={PAGE_INTRO_CLASS}>
          在預訂與出發前，請先了解以下重要事項。清楚的資訊能保障您的權益，也讓整趟旅程更安心。
        </p>
      </div>

      <div className={CONTENT_CARD_CLASS}>
        {steps.length > 0 && (
          // Phones show the steps as a numbered timeline (STEP 1…); larger screens keep the divided list.
          <ol className="flex flex-col gap-9 max-md:gap-0">
            {steps.map((step, index) => {
              const isLast = index === steps.length - 1;
              return (
                <li key={index} className="flex flex-col gap-3.5 max-md:flex-row">
                  {index > 0 && <div className="-mt-3.5 mb-3.5 h-px w-full bg-[#E0E3E8] max-md:hidden" />}
                  <div aria-hidden="true" className="flex w-8 shrink-0 flex-col items-center md:hidden">
                    <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#0053E0] text-sm font-bold text-white">
                      {index + 1}
                    </span>
                    {!isLast && <span className="mt-1.5 w-0.5 flex-1 bg-[#D6E2F7]" />}
                  </div>
                  <div className={`flex min-w-0 flex-1 flex-col gap-1.5 md:contents ${isLast ? "" : "max-md:pb-6"}`}>
                    <span className="text-xs font-semibold tracking-[0.12em] text-[#0053E0] md:hidden">
                      STEP {index + 1}
                    </span>
                    <h3 className={SECTION_TITLE_CLASS}>{step.title}</h3>
                    <div
                      className={BODY_HTML_CLASS}
                      dangerouslySetInnerHTML={{ __html: formatContentHtml(step.body_html) }}
                    />
                  </div>
                </li>
              );
            })}
          </ol>
        )}

        {payment.visible && (
          // Anchor for the footer's 匯款資訊 link (/pages/payment-info); scroll-mt clears the sticky header.
          // data-floating-avoid: the phone's floating LINE button steps aside while this card (with 複製帳號 on
          // its right edge) passes the bottom of the screen.
          <div
            id="payment-info"
            data-floating-avoid
            className="flex scroll-mt-28 flex-col gap-4 rounded-[20px] bg-[#EDF5FF]/60 px-5 py-5 md:px-6 max-md:scroll-mt-[calc(var(--header-height)+65px)] max-md:gap-3 max-md:rounded-[14px] max-md:bg-[#F3F6FB] max-md:p-4"
          >
            <h3 className="text-2xl font-medium text-[#090909] max-md:text-[17px] max-md:font-bold max-md:leading-[1.5] max-md:text-[#0B1E3F]">
              匯款資訊
            </h3>
            <div className="flex flex-col gap-2.5 max-md:gap-2 max-md:text-sm">
              <div className="flex items-center gap-3 max-md:items-start max-md:gap-2">
                <span className={PAYMENT_LABEL_CLASS}>戶名：</span>
                <span className={PAYMENT_TEXT_CLASS}>{payment.account_name}</span>
              </div>
              <div className="flex items-center gap-3 max-md:items-start max-md:gap-2">
                <span className={PAYMENT_LABEL_CLASS}>銀行：</span>
                <span className={PAYMENT_TEXT_CLASS}>{payment.bank_name}</span>
              </div>
              <div className="flex items-center gap-3 max-md:gap-2">
                <span className={PAYMENT_LABEL_CLASS}>代碼：</span>
                <span className="text-xl font-bold text-[#0053E0] max-md:text-sm">{payment.bank_code}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 max-md:gap-x-2 max-md:gap-y-1">
                <span className={PAYMENT_LABEL_CLASS}>帳號：</span>
                <span className="text-xl font-bold text-[#0053E0] max-md:text-[15px]">{payment.account_number}</span>
                <CopyAccountButton accountNumber={payment.account_number} />
              </div>
            </div>
            {!isBlankHtml(payment.note_html) && (
              <div
                className={`flex flex-col gap-1 text-[13px] leading-[1.65] text-[#535F71] [&_a]:text-[#0053E0] [&_a]:underline max-md:text-sm max-md:leading-[1.7] max-md:text-[#5B6577] ${PHONE_LINK_CLASS}`}
                dangerouslySetInnerHTML={{ __html: formatContentHtml(payment.note_html) }}
              />
            )}
          </div>
        )}

        {!isBlankHtml(page.reminder_html) && (
          <div className="flex flex-col gap-3 rounded-[20px] bg-[#FFF7E3] px-5 py-5 md:px-6 max-md:gap-2 max-md:rounded-[14px] max-md:border max-md:border-[#F3DDAA] max-md:bg-[#FFF7E6] max-md:p-4">
            <div className="flex items-center gap-2.5 max-md:gap-2">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#FFEBB2] text-[22px] max-md:hidden">
                💡
              </span>
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#B26B00"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="shrink-0 md:hidden"
              >
                <path d="M9 18h6M10 22h4" />
                <path d="M12 2a7 7 0 0 0-4 12.7V16h8v-1.3A7 7 0 0 0 12 2z" />
              </svg>
              <h3 className="text-2xl font-medium text-[#090909] max-md:text-[17px] max-md:font-bold max-md:leading-[1.5] max-md:text-[#7A4B00]">
                溫馨提醒
              </h3>
            </div>
            <div
              className={REMINDER_HTML_CLASS}
              dangerouslySetInnerHTML={{ __html: formatContentHtml(page.reminder_html) }}
            />
          </div>
        )}
      </div>
    </div>
  );
}

const PAYMENT_LABEL_CLASS = "w-14 shrink-0 text-sm text-[#535F71] max-md:w-11 max-md:text-[#5B6577]";
const PAYMENT_TEXT_CLASS = "text-[15px] text-[#090909] max-md:text-sm max-md:font-medium max-md:text-[#1C2433]";
