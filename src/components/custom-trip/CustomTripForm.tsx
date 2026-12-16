"use client";

import PrivacyConsentCheckbox from "@/components/ui/PrivacyConsentCheckbox";
import SubmittedDialog from "@/components/ui/SubmittedDialog";
import { useCallback, useId, useState, useSyncExternalStore } from "react";
import Dropdown from "@/components/ui/Dropdown";
import DatePicker, { formatIsoDate, toIsoDate } from "@/components/ui/DatePicker";
import TurnstileWidget from "@/components/ui/TurnstileWidget";
import { ApiError } from "@/lib/api/client";
import { inquiriesApi } from "@/lib/api/endpoints/inquiries";
import type { CompanionNeed } from "@/lib/api/types/inquiry";

const TRAVEL_NATURE_OPTIONS = ["家庭旅遊", "朋友聚會", "企業包團", "蜜月旅行", "其他"];
const BUDGET_OPTIONS = ["3 萬以下", "3–5 萬", "5–8 萬", "8–12 萬", "12 萬以上"];
const TIME_SLOTS = ["上午（09:00-12:00）", "下午（13:00-17:00）", "晚上（18:00-20:00）"];
const COMPANION_NEEDS: CompanionNeed[] = ["嬰幼兒", "銀髮長輩", "行動不便者", "寵物同行"];

/**
 * Phones: same field look as the inquiry form (ContactForm). Text is 16px: iOS Safari zooms the
 * page into any focused field with smaller text. The border and placeholder are dark enough to find
 * the fields at a glance (placeholder 4.6:1), and match the dropdowns.
 */
const MOBILE_FIELD_CLASS =
  "max-md:border-[#C9D2DF] max-md:bg-[#F7F9FC] max-md:text-base max-md:text-[#1C2433] max-md:placeholder:text-[#6B7588]";

/** Phones: form labels at 15px (long-form reading size), dark ink. */
const MOBILE_LABEL_CLASS = "max-md:text-[#1C2433]";

const PHONE_OR_LINE_ERROR = "聯絡電話與 Line ID 請至少填寫一項。";

const FLIGHT_OPTIONS = [
  { value: "with", label: "含機票" },
  { value: "without", label: "不含機票" },
] as const;

const PHONE_QUERY = "(max-width: 767px)";
const subscribeToPhone = (onChange: () => void) => {
  const query = window.matchMedia(PHONE_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
};
/** Phones write LINE in capitals (the brand's own spelling); md+ keeps its wording. */
function useLineIdText() {
  const isPhone = useSyncExternalStore(subscribeToPhone, () => window.matchMedia(PHONE_QUERY).matches, () => false);
  return isPhone ? "LINE ID" : "Line ID";
}

function ClipboardListIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15.9995 3.99931H17.9993C18.5297 3.99931 19.0384 4.21004 19.4134 4.58514C19.7884 4.96024 19.9991 5.46899 19.9991 5.99947V20.0006C19.9991 20.5311 19.7884 21.0398 19.4134 21.4149C19.0384 21.79 18.5297 22.0007 17.9993 22.0007H6.00053C5.47015 22.0007 4.9615 21.79 4.58646 21.4149C4.21142 21.0398 4.00073 20.5311 4.00073 20.0006V5.99947C4.00073 5.46899 4.21142 4.96024 4.58646 4.58514C4.9615 4.21004 5.47015 3.99931 6.00053 3.99931H8.00033M11.9999 10.9999H15.9995M11.9999 16.0003H15.9995M8.00033 10.9999H8.01033M8.00033 16.0003H8.01033M9.00023 1.99915H14.9996C15.5519 1.99915 15.9995 2.4469 15.9995 2.99923V4.99939C15.9995 5.55171 15.5519 5.99947 14.9996 5.99947H9.00023C8.448 5.99947 8.00033 5.55171 8.00033 4.99939V2.99923C8.00033 2.4469 8.448 1.99915 9.00023 1.99915Z"
        stroke="#002366"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function UsersIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M16.0004 21V19C16.0004 17.9391 15.5789 16.9217 14.8287 16.1716C14.0785 15.4214 13.061 15 12.0001 15H5.99959C4.93864 15 3.92114 15.4214 3.17093 16.1716C2.42073 16.9217 1.99927 17.9391 1.99927 19V21M16.0004 3.12793C16.8582 3.3503 17.6179 3.85119 18.1602 4.55199C18.7026 5.25279 18.9968 6.11382 18.9968 6.99993C18.9968 7.88604 18.7026 8.74707 18.1602 9.44787C17.6179 10.1487 16.8582 10.6496 16.0004 10.8719M22.0009 20.9999V18.9999C22.0002 18.1136 21.7052 17.2527 21.1622 16.5522C20.6191 15.8517 19.8588 15.3515 19.0006 15.1299M13.0001 7C13.0001 9.20914 11.2091 11 8.99983 11C6.79051 11 4.99951 9.20914 4.99951 7C4.99951 4.79086 6.79051 3 8.99983 3C11.2091 3 13.0001 4.79086 13.0001 7Z"
        stroke="#002366"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function PhoneIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14.492 16.6299C14.2715 16.685 14.0388 16.6633 13.8322 16.5684C11.0544 15.2051 8.80649 12.96 7.4397 10.1839C7.33848 9.97628 7.31225 9.74 7.36549 9.51522C7.41872 9.29044 7.54813 9.09101 7.73173 8.95082L8.19976 8.5998C8.44818 8.41349 8.6498 8.1719 8.78867 7.89417C8.92753 7.61643 8.99983 7.31018 8.99983 6.99967V3.99943C8.99983 3.46895 8.7891 2.9602 8.41399 2.5851C8.03889 2.21 7.53014 1.99927 6.99967 1.99927H3.99943C3.46895 1.99927 2.9602 2.21 2.5851 2.5851C2.21 2.9602 1.99927 3.46895 1.99927 3.99943C1.99927 8.77371 3.89584 13.3524 7.27177 16.7284C10.6477 20.1043 15.2264 22.0009 20.0007 22.0009C20.5312 22.0009 21.0399 21.7901 21.415 21.415C21.7901 21.0399 22.0009 20.5312 22.0009 20.0007V17.0005C22.0009 16.47 21.7901 15.9612 21.415 15.5861C21.0399 15.211 20.5312 15.0003 20.0007 15.0003H17.0005C16.69 15.0003 16.3837 15.0726 16.106 15.2115C15.8282 15.3503 15.5866 15.552 15.4003 15.8004L15.0453 16.2654C14.9076 16.4462 14.7125 16.5748 14.492 16.6299Z"
        stroke="#002366"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LightbulbIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M13.2656 11.0969C14.0312 10.2875 14.5 9.2 14.5 8C14.5 5.51562 12.4844 3.5 10 3.5C7.51562 3.5 5.5 5.51562 5.5 8C5.5 9.2 5.96875 10.2875 6.73438 11.0969C7.4 11.7969 8.1375 12.7844 8.4 14H11.6C11.8625 12.7812 12.6 11.7969 13.2656 11.0969ZM14.3531 12.1281C13.6156 12.9062 13 13.8563 13 14.9281V15.5C13 16.8813 11.8812 18 10.5 18H9.5C8.11875 18 7 16.8813 7 15.5V14.9281C7 13.8563 6.38437 12.9062 5.64687 12.1281C4.625 11.0531 4 9.6 4 8C4 4.6875 6.6875 2 10 2C13.3125 2 16 4.6875 16 8C16 9.6 15.375 11.0531 14.3531 12.1281ZM8.5 7.75C8.5 8.16563 8.16563 8.5 7.75 8.5C7.33437 8.5 7 8.16563 7 7.75C7 6.23125 8.23125 5 9.75 5C10.1656 5 10.5 5.33437 10.5 5.75C10.5 6.16563 10.1656 6.5 9.75 6.5C9.05937 6.5 8.5 7.05937 8.5 7.75Z"
        fill="#0053E0"
      />
    </svg>
  );
}

function CheckboxToggle({ checked, onChange }: { checked: boolean; onChange: () => void }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      // The wrapping label toggles on its own click; stop here so a tap／Space on the box toggles once.
      onClick={(event) => {
        event.stopPropagation();
        onChange();
      }}
      className={`flex h-5 w-5 shrink-0 cursor-pointer items-center justify-center rounded-[5px] border transition ${
        checked ? "border-[#0053E0] bg-[#0053E0]" : "border-[#E0E3E8] bg-white"
      }`}
    >
      {checked && (
        <svg width="13" height="13" viewBox="0 0 13 13" fill="none" aria-hidden="true">
          <path d="M2.5 6.5L5 9L10.5 3.5" stroke="white" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </button>
  );
}

function SectionHeading({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="flex items-start gap-4 max-md:gap-3">
      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#DBE8FF] max-md:size-9 max-md:rounded-[10px] max-md:bg-[#E8F0FE] max-md:[&>svg]:size-[18px]">
        {icon}
      </div>
      <div className="flex flex-col gap-1">
        <h2 className="text-xl font-bold text-[#090909] max-md:text-[17px] max-md:text-[#0B1E3F]">{title}</h2>
        <p className="text-sm leading-[1.55] text-[#535F71] max-md:leading-[1.7] max-md:text-[#4A5568]">
          {description}
        </p>
      </div>
    </div>
  );
}

function Field({
  label,
  required,
  className = "",
  children,
}: {
  label: React.ReactNode;
  /** `"md"`: the star only shows from md up (phones mark the group instead, see PhoneOrLineGroup). */
  required?: boolean | "md";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`flex min-w-0 flex-1 flex-col gap-2.5 max-md:gap-2 ${className}`}>
      <span className={`text-[15px] font-medium text-[#090909] max-md:leading-[1.5] ${MOBILE_LABEL_CLASS}`}>
        {label}{" "}
        {required && (
          // Phones: a red star reads as 「required」 at a glance.
          <span className={`text-[#0053E0] ${required === "md" ? "max-md:hidden" : "max-md:text-[#D14343]"}`}>＊</span>
        )}
      </span>
      {children}
    </div>
  );
}

/** Phones: 聯絡電話 + LINE ID in one tinted box titled 「聯絡電話或 LINE ID ＊ 擇一必填」. md+: no box. */
function PhoneOrLineGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="max-md:flex max-md:flex-col max-md:gap-4 max-md:rounded-2xl max-md:border max-md:border-[#E3E8F0] max-md:bg-[#F7F9FC] max-md:p-4 max-md:[&_input]:bg-white">
      <div className="flex flex-col gap-1 md:hidden">
        <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[15px] font-medium leading-[1.5] text-[#1C2433]">
          <span>
            聯絡電話或 LINE ID <span className="text-[#D14343]">＊</span>
          </span>
          <span className="rounded-full bg-[#FDECEC] px-2 py-0.5 text-xs font-bold leading-[1.4] text-[#B42318]">擇一必填</span>
        </p>
        <p className="text-sm leading-[1.6] text-[#4A5568]">建議兩項都填，方便傳送行程企劃、快速確認細節。</p>
      </div>
      {children}
    </div>
  );
}

function InfoIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true" className="mt-[3px] shrink-0">
      <circle cx="8" cy="8" r="6.5" stroke="currentColor" strokeWidth="1.3" />
      <path d="M8 7.2V11.2" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
      <circle cx="8" cy="4.9" r="0.85" fill="currentColor" />
    </svg>
  );
}

function TextInput({
  name,
  type = "text",
  placeholder,
  required,
  digitsOnly,
  maxLength,
}: {
  name: string;
  type?: string;
  placeholder: string;
  required?: boolean;
  /** Plain text box that only keeps 0-9 (no spinner, no minus sign or decimals). */
  digitsOnly?: boolean;
  maxLength?: number;
}) {
  return (
    <input
      name={name}
      type={digitsOnly ? "text" : type}
      inputMode={digitsOnly ? "numeric" : undefined}
      onChange={
        digitsOnly
          ? (event) => {
              const digits = event.currentTarget.value.replace(/\D/g, "");
              if (digits !== event.currentTarget.value) event.currentTarget.value = digits;
            }
          : undefined
      }
      maxLength={maxLength}
      placeholder={placeholder}
      required={required}
      className={`h-12 w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-sm text-[#090909] placeholder:text-[#888888] focus:border-[#0053E0] focus:outline-none ${MOBILE_FIELD_CLASS}`}
    />
  );
}

function CompanionCheckbox({
  label,
  checked,
  onToggle,
}: {
  label: string;
  checked: boolean;
  onToggle: () => void;
}) {
  return (
    <label
      className="flex cursor-pointer items-center gap-2.5 max-md:min-h-11"
      onClick={(e) => { e.preventDefault(); onToggle(); }}
    >
      <CheckboxToggle checked={checked} onChange={onToggle} />
      <span className="text-[15px] text-[#535F71] max-md:text-[#3A4557]">{label}</span>
    </label>
  );
}

export default function CustomTripForm({
  eyebrow = "BUILD YOUR JOURNEY",
  title = "客製包團需求單",
  description = "請填寫以下資訊，我們將在 24 小時內與您聯繫。",
  showHeading = true,
  kind = "custom-group",
}: {
  eyebrow?: string;
  title?: string;
  description?: string;
  showHeading?: boolean;
  /** Which public inquiry endpoint receives the submission. */
  kind?: "custom-group" | "meian";
} = {}) {
  const [companionNeeds, setCompanionNeeds] = useState<Set<CompanionNeed>>(new Set());
  const [includesFlight, setIncludesFlight] = useState<"with" | "without" | null>(null);
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const closeSubmitted = useCallback(() => setSubmitted(false), []);
  const [tripNature, setTripNature] = useState("");
  const [budget, setBudget] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [departureDate, setDepartureDate] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleToken = useCallback((token: string | null) => setTurnstileToken(token), []);
  const lineIdText = useLineIdText();
  // Unique per form, so the phone option group's aria-labelledby can't point at another copy's label.
  const flightOptionLabelId = useId();

  const toggleCompanionNeed = (need: CompanionNeed) => {
    setCompanionNeeds((prev) => {
      const next = new Set(prev);
      if (next.has(need)) next.delete(need);
      else next.add(need);
      return next;
    });
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!agreed || isSubmitting) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const count = (name: string) => (field(name) ? Number(field(name)) : null);

    setError(null);
    if (!field("phone") && !field("lineId")) {
      setError(PHONE_OR_LINE_ERROR);
      return;
    }

    setIsSubmitting(true);
    try {
      const submit = kind === "meian" ? inquiriesApi.submitMeian : inquiriesApi.submitCustomGroup;
      await submit({
        name: field("name"),
        email: field("email"),
        phone: field("phone"),
        line_id: field("lineId"),
        company: field("company"),
        preferred_contact_time: preferredTime,
        consent: agreed,
        turnstile_token: turnstileToken,
        website: field("website"),
        detail: {
          destination: field("destination"),
          travel_style: tripNature,
          days: field("days"),
          departure: field("departureDate"),
          adults: count("adults"),
          children: count("children"),
          companion_needs: [...companionNeeds],
          budget,
          flight_included: includesFlight === null ? null : includesFlight === "with",
          notes: field("requestNote"),
        },
      });
      setSubmitted(true);
      form.reset();
      setCompanionNeeds(new Set());
      setIncludesFlight(null);
      setTripNature("");
      setBudget("");
      setDepartureDate("");
      setPreferredTime("");
      setAgreed(false);
    } catch (err) {
      const message =
        err instanceof ApiError
          ? (err.detail as { error?: { message?: string } } | undefined)?.error?.message
          : undefined;
      setError(message ?? "送出失敗，請稍後再試。");
    } finally {
      setIsSubmitting(false);
      // A Turnstile token is single-use: issue a fresh challenge after each attempt.
      setTurnstileToken(null);
      setTurnstileResetKey((key) => key + 1);
    }
  };

  return (
    <section
      id="custom-trip-form"
      className={`mx-auto flex w-full max-w-[1440px] scroll-mt-24 flex-col items-stretch gap-5 px-4 pb-10 md:gap-7 md:px-8 md:pb-14 lg:px-[160px] lg:pb-[72px] ${
        showHeading ? "pt-8 lg:pt-10" : ""
      }`}
    >
      {showHeading && (
        <div className="flex w-full flex-col gap-2 max-md:gap-1 max-md:px-1">
          <span className="text-xs font-semibold tracking-[0.1833em] text-[#0053E0] max-md:tracking-[0.16em]">
            {eyebrow}
          </span>
          <h2 className="font-serif text-[28px] font-bold text-[#090909] max-md:text-[22px] max-md:leading-[1.35] max-md:text-[#0B1E3F] md:text-[34px]">
            {title}
          </h2>
          <p className="text-sm leading-[1.6] text-[#535F71] max-md:mt-0.5 max-md:leading-[1.7] max-md:text-[#4A5568]">{description}</p>
        </div>
      )}

      {/* data-floating-avoid: on phones the floating LINE／回到頂部 step aside while the form is at the
          bottom of the screen, so they never sit on a field or the submit button. */}
      <div
        data-floating-avoid
        className="w-full rounded-[28px] bg-white shadow-[0px_18px_46px_0px_rgba(20,41,71,0.12)] max-md:rounded-2xl max-md:border max-md:border-[#E3E8F0] max-md:shadow-[0_8px_24px_rgba(15,40,90,0.06)]"
      >
        <form onSubmit={handleSubmit} className="flex flex-col items-stretch gap-0 px-4 md:px-8 md:py-2">
          {/* Section 01 需求概況 */}
          <div className="flex flex-col gap-6 border-b border-[#E0E3E8] py-8 max-md:gap-4 max-md:pb-7 max-md:pt-5">
            <SectionHeading
              icon={<ClipboardListIcon />}
              title="需求概況"
              description="先告訴我們這趟旅程的基本輪廓，目的地尚未確定也可以填寫偏好的方向。"
            />

            {/* Row-major grid: md+ shows the same two columns as before; phones put destination and
                trip nature on full rows, days + date side by side. */}
            <div className="grid grid-cols-2 items-end gap-x-3 gap-y-4 md:items-stretch md:gap-x-6 md:gap-y-5">
              <Field label="目的地" required className="max-md:col-span-2">
                <TextInput name="destination" placeholder="輸入目的地（國家、地區或城市）" required />
              </Field>
              <Field label="旅遊性質" className="max-md:col-span-2">
                <Dropdown
                  name="tripNature"
                  placeholder="選擇旅遊性質"
                  options={TRAVEL_NATURE_OPTIONS}
                  value={tripNature}
                  onChange={setTripNature}
                  clearLabel="不指定"
                />
              </Field>
              <Field label="旅遊天數">
                <TextInput name="days" digitsOnly maxLength={3} placeholder="輸入旅遊天數" />
              </Field>
              <Field label="出發日期">
                <input type="hidden" name="departureDate" value={departureDate} />
                <DatePicker
                  mode="single"
                  title="選擇出發日期"
                  value={departureDate}
                  min={toIsoDate(new Date())}
                  onChange={setDepartureDate}
                  // Phones: looks like the text fields beside it (same size and colours).
                  triggerClassName={`flex h-12 w-full cursor-pointer items-center rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-left text-sm data-[open]:border-[#0053E0] ${MOBILE_FIELD_CLASS}`}
                >
                  <span
                    className={`truncate ${
                      departureDate ? "text-[#090909] max-md:text-[#1C2433]" : "text-[#888888] max-md:text-[#6B7588]"
                    }`}
                  >
                    {departureDate ? formatIsoDate(departureDate) : "選擇出發日期"}
                  </span>
                </DatePicker>
              </Field>
            </div>
          </div>

          {/* Section 02 參加成員 */}
          <div className="flex flex-col gap-6 border-b border-[#E0E3E8] py-8 max-md:gap-4 max-md:py-7">
            <SectionHeading
              icon={<UsersIcon />}
              title="參加成員"
              description="了解同行者與預算，有助於安排交通、住宿、步行強度與服務細節。"
            />

            <div className="grid grid-cols-2 items-end gap-3 md:items-stretch md:gap-6">
              <Field label="大人人數">
                <TextInput name="adults" digitsOnly maxLength={3} placeholder="輸入人數" />
              </Field>
              <Field label="小孩人數（12 歲以下）">
                <TextInput name="children" digitsOnly maxLength={3} placeholder="輸入人數" />
              </Field>
            </div>

            <div className="flex flex-col gap-3 max-md:gap-1">
              <span className={`text-[15px] font-medium text-[#090909] max-md:leading-[1.5] ${MOBILE_LABEL_CLASS}`}>
                同行成員需求
              </span>
              <div className="flex flex-wrap gap-7 max-md:grid max-md:grid-cols-2 max-md:gap-x-3 max-md:gap-y-0">
                {COMPANION_NEEDS.map((need) => (
                  <CompanionCheckbox
                    key={need}
                    label={need}
                    checked={companionNeeds.has(need)}
                    onToggle={() => toggleCompanionNeed(need)}
                  />
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              <Field label="每人預算">
                <Dropdown
                  name="budget"
                  placeholder="選擇預算"
                  options={BUDGET_OPTIONS}
                  value={budget}
                  onChange={setBudget}
                  clearLabel="不指定"
                />
              </Field>
              <div className="flex flex-1 flex-col gap-2.5 max-md:gap-2">
                <span
                  id={flightOptionLabelId}
                  className={`text-[15px] font-medium text-[#090909] max-md:leading-[1.5] ${MOBILE_LABEL_CLASS}`}
                >
                  機票包含方式
                </span>
                <div className="flex h-12 items-center gap-4 max-md:hidden">
                  <CompanionCheckbox
                    label="含機票"
                    checked={includesFlight === "with"}
                    onToggle={() => setIncludesFlight("with")}
                  />
                  <CompanionCheckbox
                    label="不含機票"
                    checked={includesFlight === "without"}
                    onToggle={() => setIncludesFlight("without")}
                  />
                </div>
                {/* Phones: one-of-two, so two toggle buttons rather than checkboxes; tapping the chosen
                    one again clears it (undecided is a valid answer). */}
                <div role="group" aria-labelledby={flightOptionLabelId} className="grid grid-cols-2 gap-3 md:hidden">
                  {FLIGHT_OPTIONS.map((option) => {
                    const selected = includesFlight === option.value;
                    return (
                      <button
                        key={option.value}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setIncludesFlight(selected ? null : option.value)}
                        className={`flex h-12 cursor-pointer items-center justify-center gap-1.5 rounded-xl border text-base transition ${
                          selected
                            ? "border-[1.5px] border-[#0053E0] bg-[#E8F0FE] font-bold text-[#0053E0]"
                            : "border-[#C9D2DF] bg-[#F7F9FC] text-[#1C2433]"
                        }`}
                      >
                        {selected && (
                          <svg width="16" height="16" viewBox="0 0 13 13" fill="none" aria-hidden="true">
                            <path d="M2.5 6.5L5 9L10.5 3.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        )}
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <Field label="需求說明">
              <textarea
                name="requestNote"
                maxLength={300}
                placeholder="其他需求說明，如：素食、五星住宿、避免紅眼班機（300 字以內）"
                rows={5}
                className={`w-full resize-none rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 py-3 text-sm text-[#090909] placeholder:text-[#888888] focus:border-[#0053E0] focus:outline-none ${MOBILE_FIELD_CLASS} max-md:leading-[1.6]`}
              />
            </Field>
          </div>

          {/* Section 03 聯絡資訊 */}
          <div className="flex flex-col gap-6 py-8 max-md:gap-4 max-md:pb-5 max-md:pt-7">
            <SectionHeading
              icon={<PhoneIcon />}
              title="聯絡資訊"
              description="留下方便聯絡的方式，顧問會先確認需求，再提供初步方向與後續建議。"
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              <Field label="姓名" required>
                <TextInput name="name" placeholder="輸入聯絡人姓名" required />
              </Field>
              <Field label="Email" required>
                <TextInput name="email" type="email" placeholder="輸入 Email" required />
              </Field>
            </div>

            {/* md+: a tip above the two fields, each marked required. */}
            <div className="flex items-center gap-1.5 rounded-lg bg-[#ECF1FA] px-3 py-2.5 max-md:hidden">
              <LightbulbIcon />
              <span className="text-[13px] text-[#535F71]">
                請至少填寫下方一項（建議皆填，方便傳送行程企劃及快速確認細節）
              </span>
            </div>

            {/* Phones: 電話 and LINE ID are one question (either will do), so they sit in one box under
                a single required title instead of two required stars. md+: just the grid. */}
            <PhoneOrLineGroup>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
                <Field label="聯絡電話" required="md">
                  <TextInput name="phone" type="tel" placeholder="輸入聯絡電話" />
                </Field>
                <Field
                  label={
                    <>
                      <span className="max-md:hidden">Line ID</span>
                      <span className="md:hidden">LINE ID</span>
                    </>
                  }
                  required="md"
                >
                  <TextInput name="lineId" placeholder={`輸入 ${lineIdText}`} />
                </Field>
              </div>
            </PhoneOrLineGroup>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:gap-6">
              <Field label="公司行號">
                <TextInput name="company" placeholder="輸入公司行號" />
              </Field>
              <Field label="方便聯絡的時段">
                <Dropdown
                  name="preferredTime"
                  placeholder="選擇時段"
                  options={TIME_SLOTS}
                  value={preferredTime}
                  onChange={setPreferredTime}
                  clearLabel="不指定"
                />
              </Field>
            </div>

            <PrivacyConsentCheckbox checked={agreed} onChange={setAgreed} />

            {/* Honeypot for bots: hidden from people, must stay empty. */}
            <input
              type="text"
              name="website"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="absolute -left-[9999px] h-0 w-0 opacity-0"
            />
            <TurnstileWidget onToken={handleToken} resetKey={turnstileResetKey} />
            {error && (
              <p className="text-sm font-medium text-[#C71A1A]">
                {error === PHONE_OR_LINE_ERROR ? (
                  <>
                    <span className="max-md:hidden">{error}</span>
                    <span className="md:hidden">請填寫聯絡電話或 LINE ID（至少一項）。</span>
                  </>
                ) : (
                  error
                )}
              </p>
            )}
            {/* Phones: the disabled button is a readable grey (not a faint blue) and says why below. */}
            <button
              type="submit"
              disabled={!agreed || isSubmitting}
              aria-describedby={agreed ? undefined : `${kind}-submit-hint`}
              className="flex h-14 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0053E0] text-[17px] font-medium text-white transition hover:bg-[#0044b8] disabled:cursor-not-allowed disabled:bg-[#B7CCF2] max-md:h-[54px] max-md:font-bold max-md:disabled:bg-[#E3E8F0] max-md:disabled:text-[#5B6577]"
            >
              {isSubmitting ? "送出中…" : "立即送出需求單"}
            </button>
            {!agreed && (
              <p
                id={`${kind}-submit-hint`}
                className="-mt-1 flex items-start justify-center gap-1.5 text-sm leading-[1.6] text-[#3A4557] md:hidden"
              >
                <InfoIcon />
                勾選上方「我已閱讀並同意」後即可送出
              </p>
            )}
          </div>
        </form>
        <SubmittedDialog open={submitted} onClose={closeSubmitted} />
      </div>
    </section>
  );
}
