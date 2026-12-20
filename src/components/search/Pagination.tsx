"use client";

import { getPageItems, type PageItem } from "@/lib/pagination";

/**
 * Phones get a shorter row: three pages in a row around the current one, then the last page
 * (1 2 3 … 435, 217 218 219 … 435); at the end, page 1 and the last three (1 … 433 434 435).
 */
function getMobilePageItems(current: number, pageCount: number): PageItem[] {
  if (pageCount <= 5) return Array.from({ length: pageCount }, (_, i) => i + 1);
  if (current <= 3) return [1, 2, 3, "ellipsis-end", pageCount];
  if (current >= pageCount - 2) return [1, "ellipsis-start", pageCount - 2, pageCount - 1, pageCount];
  return [current - 1, current, current + 1, "ellipsis-end", pageCount];
}

/** Desktop and phone rows merged in page order; each item says which rows show it. */
function mergePageItems(current: number, pageCount: number) {
  const desktop = getPageItems(current, pageCount);
  const mobile = getMobilePageItems(current, pageCount);
  const order = (item: PageItem) =>
    item === "ellipsis-start" ? 1.5 : item === "ellipsis-end" ? pageCount - 0.5 : item;
  return [...new Set([...desktop, ...mobile])]
    .sort((a, b) => order(a) - order(b))
    .map((item) => ({
      item,
      visibility: !mobile.includes(item) ? " max-md:hidden" : !desktop.includes(item) ? " md:hidden" : "",
    }));
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="md:hidden">
      <path d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

export default function Pagination({
  page,
  pageCount,
  onPageChange,
}: {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}) {
  const setPage = (next: number | ((prev: number) => number)) =>
    onPageChange(typeof next === "function" ? next(page) : next);

  // Phones: buttons are 44px tall and up to 44px wide, narrowing
  // together so the row fits one line; #E3E8F0 borders, chevron icons.
  const mobileBox = "max-md:h-11 max-md:min-w-0 max-md:max-w-11 max-md:flex-1 max-md:rounded-[10px] max-md:border-[#E3E8F0] max-md:bg-white";

  return (
    // Phones drop a single-page row (‹ 1 › with both arrows disabled does nothing); desktop keeps it.
    <nav
      aria-label="分頁"
      className={`flex items-center justify-center gap-2 py-4 max-md:gap-1 max-md:py-2${
        pageCount <= 1 ? " max-md:hidden" : ""
      }`}
    >
      <button
        type="button"
        aria-label="上一頁"
        disabled={page === 1}
        onClick={() => setPage((p) => Math.max(1, p - 1))}
        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[#E5E5EB] text-sm text-[#CCCFD6] disabled:cursor-not-allowed ${mobileBox} max-md:text-[#1C2433] max-md:disabled:text-[#B4BED1]`}
      >
        <span className="max-md:hidden">‹</span>
        <Chevron direction="left" />
      </button>
      {mergePageItems(page, pageCount).map(({ item: num, visibility }) => {
        if (typeof num !== "number") {
          return (
            <span
              key={num}
              aria-hidden="true"
              className={`flex h-9 w-9 items-center justify-center text-sm text-[#535F71] max-md:h-11 max-md:w-4 max-md:shrink-0 max-md:text-[#5B6577]${visibility}`}
            >
              …
            </span>
          );
        }
        const isActive = num === page;
        return (
          <button
            key={num}
            type="button"
            aria-current={isActive ? "page" : undefined}
            onClick={() => setPage(num)}
            className={`flex h-9 min-w-9 cursor-pointer items-center justify-center rounded-[9px] border px-2 text-sm ${
              isActive
                ? "border-[#0053E0] bg-[#0053E0] text-white"
                : "border-[#C3C6D6] bg-white text-[#535F71] max-md:border-[#E3E8F0] max-md:text-[#1C2433]"
            } max-md:h-11 max-md:min-w-fit max-md:max-w-11 max-md:flex-1 max-md:rounded-[10px] max-md:px-0.5${visibility}`}
          >
            {num}
          </button>
        );
      })}
      <button
        type="button"
        aria-label="下一頁"
        disabled={page === pageCount}
        onClick={() => setPage((p) => Math.min(pageCount, p + 1))}
        className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-[9px] border border-[#C3C6D6] bg-white text-sm text-[#535F71] disabled:cursor-not-allowed ${mobileBox} max-md:text-[#1C2433] max-md:disabled:text-[#B4BED1]`}
      >
        <span className="max-md:hidden">›</span>
        <Chevron direction="right" />
      </button>
    </nav>
  );
}
