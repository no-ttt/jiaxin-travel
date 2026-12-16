"use client";

import PrivacyConsentCheckbox from "@/components/ui/PrivacyConsentCheckbox";
import SubmittedDialog from "@/components/ui/SubmittedDialog";
import { useCallback, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import TurnstileWidget from "@/components/ui/TurnstileWidget";
import { ApiError } from "@/lib/api/client";
import { inquiriesApi } from "@/lib/api/endpoints/inquiries";
import { priceAffixes } from "@/lib/currency";
import type { TripDetail } from "@/components/trip-detail/types";
import Dropdown from "@/components/ui/Dropdown";
import AskOnLine from "@/components/ui/AskOnLine";
import { usePublicTrip } from "@/lib/api/hooks/useTrips";

const TIME_SLOTS = ["上午（09:00-12:00）", "下午（13:00-17:00）", "晚上（18:00-20:00）"];

/**
 * Phones (design「Inquiry」) field look. Text is 16px rather than the design's 15px: iOS Safari
 * zooms the page into any focused field with smaller text. The border and placeholder are dark
 * enough to find the fields at a glance (placeholder 4.6:1), and match the dropdowns.
 */
const MOBILE_FIELD_CLASS =
  "max-md:border-[#C9D2DF] max-md:bg-[#F7F9FC] max-md:text-base max-md:text-[#1C2433] max-md:placeholder:text-[#6B7588]";

const PHONE_OR_LINE_ERROR = "聯絡電話與 Line ID 請至少填寫一項。";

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

function PhoneIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M8.5 4.5C7.8 4.5 7.1 4.8 6.6 5.3L5.2 6.7C4.5 7.4 4.3 8.5 4.7 9.5C6.4 13.7 9.8 17.1 14 18.8C15 19.2 16.1 19 16.8 18.3L18.2 16.9C18.7 16.4 19 15.7 19 15C19 14.3 18.7 13.6 18.2 13.1L16.3 11.2C15.5 10.4 14.2 10.4 13.4 11.2L12.7 11.9C11.2 11 9.9 9.7 9 8.2L9.7 7.5C10.5 6.7 10.5 5.4 9.7 4.6L8.5 4.5Z"
        stroke="#0053E0"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LightbulbIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true">
      <path
        d="M10 2.5C7.1 2.5 4.8 4.8 4.8 7.7C4.8 9.5 5.7 11 7 11.9C7.4 12.2 7.6 12.6 7.6 13.1V13.8H12.4V13.1C12.4 12.6 12.6 12.2 13 11.9C14.3 11 15.2 9.5 15.2 7.7C15.2 4.8 12.9 2.5 10 2.5Z"
        stroke="#6696E6"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
      <path d="M7.8 16H12.2M8.3 17.5H11.7" stroke="#6696E6" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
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

/**
 * Phones: stands in for the trip card while the trip is still loading, at the card's size, so the
 * form below doesn't jump down when the card arrives (e.g. while typing a name).
 */
function TripCardSkeleton() {
  return (
    <div
      role="status"
      className="flex flex-col gap-3 rounded-[14px] bg-white p-4 shadow-[0_12px_32px_rgba(20,41,71,0.10)] md:hidden"
    >
      <span className="sr-only">正在載入行程資料…</span>
      <div aria-hidden="true" className="flex flex-col gap-3 motion-safe:animate-pulse">
        <div className="h-[120px] rounded-[10px] bg-[#EDF1F6]" />
        <div className="flex flex-col">
          <div className="my-0.5 h-3 w-20 rounded bg-[#EDF1F6]" />
          <div className="mt-[9px] h-[17px] w-[92%] rounded bg-[#E3E8F0]" />
          <div className="mt-[7px] h-[17px] w-[64%] rounded bg-[#E3E8F0]" />
          <div className="mt-[13px] h-[13px] w-[70%] rounded bg-[#EDF1F6]" />
          <div className="mt-[11px] h-[17px] w-28 rounded bg-[#E3E8F0]" />
          <div className="h-1" />
        </div>
      </div>
    </div>
  );
}

export default function ContactForm({ trip }: { trip: TripDetail | null }) {
  // The page loads the trip (?tripId=…); this reads the same query to know it is still on its way.
  const tripCode = useSearchParams().get("tripId");
  const { isLoading: isTripLoading } = usePublicTrip(tripCode);
  const lineIdText = useLineIdText();
  const [agreed, setAgreed] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const closeSubmitted = useCallback(() => setSubmitted(false), []);
  const [preferredTime, setPreferredTime] = useState("");
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const handleToken = useCallback((token: string | null) => setTurnstileToken(token), []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!agreed || isSubmitting) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const field = (name: string) => String(data.get(name) ?? "").trim();

    setError(null);
    if (!trip) {
      setError("請從行程頁面點選「立即洽詢」進行行程洽詢。");
      return;
    }
    if (!field("phone") && !field("lineId")) {
      setError(PHONE_OR_LINE_ERROR);
      return;
    }

    setIsSubmitting(true);
    try {
      await inquiriesApi.submitTrip({
        trip_code: trip.groupCode,
        name: field("name"),
        email: field("email"),
        phone: field("phone"),
        line_id: field("lineId"),
        company: field("company"),
        preferred_contact_time: preferredTime,
        message: field("note"),
        consent: agreed,
        turnstile_token: turnstileToken,
        website: field("website"),
      });
      setSubmitted(true);
      form.reset();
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
    // Phones (design「Inquiry」): one column, cards on a light background.
    <div
      className="flex flex-col gap-7 px-4 py-14 md:px-8 lg:px-[160px] lg:py-[72px] max-md:gap-5 max-md:pb-10 max-md:pt-7"
      style={{
        background:
          "linear-gradient(90deg, rgba(237, 250, 251, 0.5) 0%, rgba(252, 251, 249, 0.5) 52%, rgba(244, 249, 255, 0.5) 100%), #FAFAFA",
      }}
    >
      <div className="flex flex-col gap-2 max-md:px-1">
        <span className="text-xs font-semibold tracking-[0.1833em] text-[#0053E0]">CONTACT US</span>
        <h1 className="font-serif text-[34px] font-bold text-[#090909] max-md:text-[28px] max-md:leading-[1.3] max-md:text-[#0B1E3F]">立即洽詢</h1>
        {/* Phones: breaks at the comma, never leaving 「諮詢。」 alone. */}
        <p className="text-[15px] leading-[1.6] text-[#535F71] max-md:text-[#4A5568] max-md:[word-break:keep-all] max-md:[overflow-wrap:anywhere]">
          請留下您的聯絡方式，我們將盡快為您安排行程諮詢。
        </p>
        {/* Phones: the floating LINE steps aside for the whole form, so offer LINE here instead. */}
        <AskOnLine className="pt-1" />
      </div>

      {!trip && isTripLoading && <TripCardSkeleton />}

      {trip && (
        // data-floating-avoid: on phones the floating LINE／回到頂部 step aside while this is at the
        // bottom of the screen (it would cover 查看行程).
        <div
          data-floating-avoid
          className="flex flex-col items-stretch gap-4 rounded-xl bg-white p-4 shadow-[0px_18px_46px_0px_rgba(20,41,71,0.12)] md:flex-row md:items-center max-md:gap-3 max-md:rounded-[14px] max-md:shadow-[0_12px_32px_rgba(20,41,71,0.10)]"
        >
          <div className="relative h-[120px] w-full shrink-0 overflow-hidden rounded-[10px] md:h-[120px] md:w-[170px]">
            {/* First-screen image (the page's LCP): fetch it right away. */}
            <Image
              src={trip.heroImage}
              alt={trip.title}
              fill
              loading="eager"
              fetchPriority="high"
              className="object-cover"
            />
          </div>
          <div className="flex flex-1 flex-col gap-1">
            <div className="flex items-center justify-between gap-3">
              <span className="text-xs font-medium text-[#535F71]">您諮詢的行程</span>
              {/* Phones: back to the trip to check its details (in-app browsers may have no Back button).
                  The ::after makes the tap target 44px tall without moving the line. */}
              <Link
                href={`/trips/${encodeURIComponent(trip.id)}`}
                className="relative flex shrink-0 items-center gap-0.5 text-sm font-medium leading-4 text-[#0053E0] after:absolute after:-inset-x-2 after:-inset-y-3.5 after:content-[''] md:hidden"
              >
                查看行程
                <svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
            <span className="font-serif text-lg font-semibold leading-[1.4] text-[#090909] max-md:text-[17px] max-md:text-[#0B1E3F]">
              {trip.title}
            </span>
            <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[13px] text-[#535F71] max-md:gap-x-2 max-md:gap-y-0.5 max-md:leading-[1.7] max-md:text-[#4A5568]">
              <span>
                {trip.startDate}
                <span className="md:hidden">{" "}</span>出發
              </span>
              <span className="text-[#E0E3E8]">｜</span>
              <span>團號 {trip.groupCode}</span>
              {/* Phones: the price gets its own line, so no separator is left dangling at a line end. */}
              <span className="text-[#E0E3E8] max-md:hidden">｜</span>
              <span className="text-[15px] font-bold text-[#0053E0] max-md:basis-full">
                {/* Phones: no TWD before the price, as on the trip page's bar and the cards. */}
                <span className="max-md:hidden">{priceAffixes(trip.currency).prefix} </span>
                {trip.price} {priceAffixes(trip.currency).suffix}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* data-floating-avoid: on phones the floating LINE／回到頂部 step aside while the form is at the
          bottom of the screen, so they never sit on a field or the submit button. */}
      <div
        data-floating-avoid
        className="rounded-[28px] bg-white shadow-[0px_18px_46px_0px_rgba(20,41,71,0.12)] max-md:rounded-[22px] max-md:shadow-[0_12px_32px_rgba(20,41,71,0.10)]"
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-6 px-6 py-8 md:px-8 max-md:gap-[22px] max-md:px-5 max-md:py-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[14px] bg-[#DBE8FF]">
              <PhoneIcon />
            </div>
            <div className="flex flex-col gap-1">
              <h2 className="text-xl font-bold text-[#090909] max-md:leading-[1.4] max-md:text-[#0B1E3F]">聯絡資訊</h2>
              <p className="text-sm leading-[1.55] text-[#535F71] max-md:text-[#4A5568]">
                留下方便聯絡的方式，顧問會先確認需求，再提供初步方向與後續建議。
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-md:gap-[22px]">
            <Field label="姓名" required>
              <TextInput name="name" placeholder="輸入聯絡人姓名" required />
            </Field>
            <Field label="Email" required>
              <TextInput name="email" type="email" placeholder="輸入 Email" required />
            </Field>
          </div>

          {/* md+: a tip above the two fields, each marked required. */}
          <div className="flex items-center gap-1.5 rounded-lg bg-[#ECF1FA] px-3 py-2.5 max-md:hidden">
            <span className="flex shrink-0">
              <LightbulbIcon />
            </span>
            <span className="text-[13px] text-[#535F71]">
              請至少填寫下方一項（建議皆填，方便傳送行程企劃及快速確認細節）
            </span>
          </div>

          {/* Phones: 電話 and LINE ID are one question (either will do), so they sit in one box under a
              single required title instead of two required stars. md+: just the grid. */}
          <PhoneOrLineGroup>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-md:gap-4">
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

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 max-md:gap-[22px]">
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

          <Field label="備註">
            <textarea
              name="note"
              maxLength={300}
              placeholder="其他備註（300 字以內）"
              rows={5}
              className={`w-full resize-none rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 py-3 text-sm text-[#090909] placeholder:text-[#888888] focus:border-[#0053E0] focus:outline-none ${MOBILE_FIELD_CLASS} max-md:leading-[1.6]`}
            />
          </Field>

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
            aria-describedby={agreed ? undefined : "contact-submit-hint"}
            className="flex h-14 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0053E0] text-[17px] font-medium text-white transition hover:bg-[#0044b8] disabled:cursor-not-allowed disabled:bg-[#B7CCF2] max-md:font-bold max-md:disabled:bg-[#E3E8F0] max-md:disabled:text-[#5B6577]"
          >
            {isSubmitting ? (
              "送出中…"
            ) : (
              <>
                <span className="max-md:hidden">提交</span>
                <span className="md:hidden">送出洽詢</span>
              </>
            )}
          </button>
          {!agreed && (
            <p
              id="contact-submit-hint"
              className="-mt-3 flex items-start justify-center gap-1.5 text-sm leading-[1.6] text-[#3A4557] md:hidden"
            >
              <InfoIcon />
              勾選上方「我已閱讀並同意」後即可送出
            </p>
          )}
        </form>
        <SubmittedDialog open={submitted} onClose={closeSubmitted} />
      </div>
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

function Field({
  label,
  required,
  children,
}: {
  label: React.ReactNode;
  /** `"md"`: the star only shows from md up (phones mark the group instead, see PhoneOrLineGroup). */
  required?: boolean | "md";
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 flex-col gap-2.5">
      <span className="text-[15px] font-medium text-[#090909] max-md:text-[#1C2433]">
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

function TextInput({
  name,
  type = "text",
  placeholder,
  required,
}: {
  name: string;
  type?: string;
  placeholder: string;
  required?: boolean;
}) {
  return (
    <input
      name={name}
      type={type}
      placeholder={placeholder}
      required={required}
      className={`h-12 w-full rounded-xl border border-[#E0E3E8] bg-[#FAFAFA] px-4 text-sm text-[#090909] placeholder:text-[#888888] focus:border-[#0053E0] focus:outline-none ${MOBILE_FIELD_CLASS}`}
    />
  );
}
