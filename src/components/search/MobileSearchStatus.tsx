"use client";

import Link from "next/link";
import LineIcon from "@/components/ui/LineIcon";
import { useFooter } from "@/lib/api/hooks/useCms";

/**
 * Phones only (md:hidden): what the result list shows before the first results arrive, and when
 * a search finds nothing. Desktop／tablet keep the dashed box (search page).
 */

/** Two grey cards shaped like TripResultCard's phone layout, so the list doesn't jump when results land. */
export function MobileResultSkeleton() {
  return (
    <div role="status" aria-label="搜尋中" className="flex flex-col gap-4 md:hidden">
      {[0, 1].map((i) => (
        <div
          key={i}
          aria-hidden="true"
          className="overflow-hidden rounded-2xl border border-[#E6EBF2] bg-white motion-safe:animate-pulse"
        >
          <div className="aspect-video w-full bg-[#EEF1F6]" />
          <div className="flex flex-col gap-2 p-3.5">
            <div className="h-4 w-11/12 rounded bg-[#E6EBF2]" />
            <div className="h-4 w-2/3 rounded bg-[#E6EBF2]" />
            <div className="mt-1 h-3.5 w-full rounded bg-[#EEF1F6]" />
            <div className="mt-2 flex items-center justify-between border-t border-[#EEF1F6] pt-3">
              <div className="h-4 w-32 rounded bg-[#EEF1F6]" />
              <div className="h-6 w-24 rounded bg-[#E6EBF2]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

const BUTTON = "flex h-12 w-full min-w-0 cursor-pointer items-center justify-center gap-2 rounded-xl px-3 text-[15px] font-bold";
const PRIMARY = `${BUTTON} bg-[#0053E0] text-white`;
const SECONDARY = `${BUTTON} border border-[#DCE3EE] bg-white text-[#1C2433]`;

/**
 * A search with no results: says why in plain words and offers a way on — drop the narrowing
 * conditions (dates／篩選) or the category, see every trip, or ask on LINE.
 */
export function MobileEmptyState({
  text,
  scopeLabel,
  hasDates,
  hasFilters,
  canShowAll,
  onClearNarrowing,
  onClearScope,
}: {
  /** What was typed (目的地・關鍵字), or "" when nothing was. */
  text: string;
  /** The category the search is limited to (e.g. 嘉新主推), or "". */
  scopeLabel: string;
  hasDates: boolean;
  hasFilters: boolean;
  /** The search has something besides dates／篩選 (text or a category), so 看全部行程 shows more. */
  canShowAll: boolean;
  /** Drops the dates and 篩選 (天數／預算／季節), keeping the rest. */
  onClearNarrowing: () => void;
  /** Drops the category, keeping the rest. */
  onClearScope: () => void;
}) {
  const { data: footer } = useFooter();
  const lineUrl = footer?.line_url;
  const narrowed = hasDates || hasFilters;
  // Nothing in the category matches what was typed: offer the same search over every trip.
  const scopeMiss = !narrowed && Boolean(scopeLabel && text);
  const where = text ? `「${text}」` : scopeLabel ? `「${scopeLabel}」` : "";

  // The body is a list of phrases that each stay on one line, so lines break between phrases
  // rather than inside a word (e.g. not 「行／程」).
  let title: string;
  let body: string[];
  if (narrowed) {
    const what = hasDates && hasFilters ? "出發日期與篩選條件" : hasDates ? "出發日期" : "篩選條件";
    title = `${where}沒有符合條件的行程`;
    body = [`試著放寬${what}，`, "或請專人幫您找。"];
  } else if (scopeMiss) {
    title = `「${scopeLabel}」沒有「${text}」的行程`;
    body = ["改從全部行程中搜尋，", "或請專人幫您找。"];
  } else if (text) {
    title = `找不到「${text}」的行程`;
    body = ["檢查一下有沒有錯字，", "或換個目的地、關鍵字試試；", "也可以直接問專人。"];
  } else {
    title = scopeLabel ? `「${scopeLabel}」目前沒有行程` : "目前沒有行程";
    body = ["先看看其他行程，", "或用 LINE 詢問最新出團消息。"];
  }
  const clearLabel = hasDates && hasFilters ? "清除日期與篩選" : hasDates ? "清除日期條件" : "清除篩選條件";

  return (
    <div className="flex w-full flex-col items-center gap-4 md:hidden">
      <span aria-hidden="true" className="flex h-14 w-14 items-center justify-center rounded-full bg-[#EEF4FF]">
        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="#0053E0" strokeWidth="1.8" strokeLinecap="round">
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-3.5-3.5M8.5 8.5l5 5M13.5 8.5l-5 5" />
        </svg>
      </span>
      <div className="flex flex-col gap-1.5">
        <h2 className="text-[17px] font-bold leading-[1.5] text-[#1C2433] [overflow-wrap:anywhere] [text-wrap:balance]">
          {title}
        </h2>
        <p className="text-sm leading-[1.75] text-[#5B6577] [overflow-wrap:anywhere]">
          {body.map((phrase) => (
            <span key={phrase} className="inline-block">
              {phrase}
            </span>
          ))}
        </p>
      </div>
      {/* data-floating-avoid: the floating LINE button steps aside instead of sitting on these. */}
      <div data-floating-avoid className="flex w-full flex-col gap-2.5 pt-1">
        {narrowed ? (
          <>
            <button type="button" onClick={onClearNarrowing} className={PRIMARY}>
              {clearLabel}
            </button>
            {canShowAll && (
              <Link href="/search" className={SECONDARY}>
                看全部行程
              </Link>
            )}
          </>
        ) : scopeMiss ? (
          <button type="button" onClick={onClearScope} className={PRIMARY}>
            從全部行程中搜尋
          </button>
        ) : (
          canShowAll && (
            <Link href="/search" className={PRIMARY}>
              看全部行程
            </Link>
          )
        )}
        {lineUrl && (
          <a href={lineUrl} target="_blank" rel="noopener noreferrer" className={`${BUTTON} bg-[#06C755] text-white`}>
            <LineIcon size={24} textColor="#06C755" className="text-white" />
            LINE 問專人
          </a>
        )}
      </div>
    </div>
  );
}
