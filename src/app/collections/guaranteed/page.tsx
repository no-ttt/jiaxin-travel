"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import Spinner from "@/components/ui/Spinner";
import LineIcon from "@/components/ui/LineIcon";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import GuaranteedHero from "@/components/guaranteed/GuaranteedHero";
import GuaranteedFilters, {
  ALL_DESTINATIONS,
  ALL_MONTHS,
  type GuaranteedFilterState,
} from "@/components/guaranteed/GuaranteedFilters";
import GuaranteedTripCard from "@/components/guaranteed/GuaranteedTripCard";
import { usePublicCollectionPages } from "@/lib/api/hooks/useCollections";
import { useFooter } from "@/lib/api/hooks/useCms";

const COLLECTION_SLUG = "guaranteed";

const SORT_PARAM: Record<string, string | undefined> = {
  依出發日期: undefined,
  價格由低到高: "price_asc",
  價格由高到低: "price_desc",
};

const INITIAL_FILTERS: GuaranteedFilterState = {
  destination: ALL_DESTINATIONS,
  departureMonth: ALL_MONTHS,
  duration: "不限",
  sort: "依出發日期",
};

/** 旅遊天數 option → the API's `duration_band` (same bands as the search page). */
const DURATION_BAND: Record<string, string> = {
  "1-5 天": "1-5",
  "6-10 天": "6-10",
  "11-15 天": "11-15",
  "15 天以上": "15+",
};

/** Phones: placeholder cards (same frame as GuaranteedTripCard) while the first page loads. */
function TripCardSkeletons() {
  return (
    <div className="mt-4 flex flex-col gap-4 px-5 md:hidden">
      <p role="status" className="sr-only">
        保證出團行程載入中
      </p>
      {[0, 1].map((i) => (
        <div key={i} aria-hidden="true" className="overflow-hidden rounded-2xl border border-[#E6EBF2] bg-white">
          <div className="h-[196px] animate-pulse bg-[#EEF2F7]" />
          <div className="flex flex-col gap-2.5 p-3.5">
            <div className="h-3.5 w-28 animate-pulse rounded bg-[#EEF2F7]" />
            <div className="h-4 w-11/12 animate-pulse rounded bg-[#EEF2F7]" />
            <div className="h-4 w-2/3 animate-pulse rounded bg-[#EEF2F7]" />
            <div className="mt-1.5 flex items-center justify-between border-t border-[#EEF1F6] pt-3">
              <div className="h-3.5 w-24 animate-pulse rounded bg-[#EEF2F7]" />
              <div className="h-6 w-24 animate-pulse rounded bg-[#EEF2F7]" />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Phones: the 「查看更多行程」 ↓ in the button's text color. */
function MoreArrow() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="md:hidden">
      <path d="M7 4V10M4.5 7.5L7 10L9.5 7.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const MOBILE_BUTTON =
  "flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[15px] font-bold transition";

/**
 * Phones: an empty list says why and what to do next instead of a dead end — nothing to show
 * (with LINE for the latest departures), nothing matching the filters (clear them), or a failed load.
 */
function MobileEmptyState({
  kind,
  lineUrl,
  onClearFilters,
  onRetry,
  isRetrying,
}: {
  kind: "none" | "filtered" | "error";
  lineUrl?: string | null;
  onClearFilters: () => void;
  onRetry: () => void;
  isRetrying: boolean;
}) {
  // One sentence per line.
  const copy = {
    none: {
      title: "目前暫無保證出團行程",
      body: [
        "出發日期一確認，就會更新在這裡。",
        lineUrl ? "想先知道最新出團消息，歡迎 LINE 詢問專人。" : "也歡迎先看看其他出發日期的行程。",
      ],
    },
    filtered: { title: "沒有符合條件的保證出團行程", body: ["試試放寬目的地、出發月份或旅遊天數。"] },
    error: { title: "行程資料載入失敗", body: ["請檢查網路連線後再試一次。"] },
  }[kind];

  return (
    <div className="mx-5 mt-4 flex flex-col items-center rounded-2xl border border-[#E6EBF2] bg-[#F7F9FC] px-5 py-8 text-center md:hidden">
      <span className="flex size-12 items-center justify-center rounded-full bg-[#E8F0FE]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#0053E0" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          {kind === "error" ? (
            <path d="M12 8v5M12 16.5v.01M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
          ) : (
            <>
              <rect x="3" y="5" width="18" height="16" rx="2" />
              <path d="M3 10h18M8 3v4M16 3v4M9 15.5l2 2 4-4" />
            </>
          )}
        </svg>
      </span>
      <p className="mt-4 text-[17px] font-bold leading-[1.45] text-[#0B1E3F]">{copy.title}</p>
      <p className="mt-2 text-balance text-sm leading-[1.75] text-[#4A5568]">
        {copy.body.map((sentence) => (
          <span key={sentence} className="block">
            {sentence}
          </span>
        ))}
      </p>
      {/* The floating LINE／回到頂部 step aside while these buttons are at the bottom of the screen. */}
      <div data-floating-avoid className="mt-5 flex w-full max-w-[400px] flex-col gap-2.5">
        {kind === "none" && (
          <>
            {lineUrl && (
              <a
                href={lineUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`${MOBILE_BUTTON} bg-[#06C755] text-white active:bg-[#05b34c]`}
              >
                <LineIcon size={24} textColor="#06C755" className="text-white" />
                LINE 詢問最新出團
              </a>
            )}
            <Link href="/search" className={`${MOBILE_BUTTON} border border-[#C9D3E3] bg-white text-[#0B1E3F] active:bg-[#F1F4F9]`}>
              看全部行程
            </Link>
          </>
        )}
        {kind === "filtered" && (
          <button
            type="button"
            onClick={onClearFilters}
            className={`${MOBILE_BUTTON} border-[1.5px] border-[#0053E0] bg-white text-[#0053E0] active:bg-[#EEF4FF]`}
          >
            清除篩選條件
          </button>
        )}
        {kind === "error" && (
          <button
            type="button"
            onClick={onRetry}
            disabled={isRetrying}
            className={`${MOBILE_BUTTON} border-[1.5px] border-[#0053E0] bg-white text-[#0053E0] active:bg-[#EEF4FF] disabled:cursor-wait disabled:opacity-60`}
          >
            {isRetrying ? <Spinner /> : "重新載入"}
          </button>
        )}
      </div>
    </div>
  );
}

export default function GuaranteedDeparturePage() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [filters, setFilters] = useState<GuaranteedFilterState>(INITIAL_FILTERS);

  const month = filters.departureMonth === ALL_MONTHS ? undefined : parseInt(filters.departureMonth, 10);

  // 目的地／出發月份／旅遊天數／排序 are all filtered and sorted by the API.
  // The picked 目的地 as a region id, resolved when it is chosen (from the list shown in the dropdown).
  const [regionId, setRegionId] = useState<number | undefined>(undefined);

  const {
    data,
    isPending,
    isError,
    isPlaceholderData,
    isFetching,
    refetch,
    hasNextPage,
    fetchNextPage,
    isFetchingNextPage,
    isFetchNextPageError,
  } = usePublicCollectionPages(COLLECTION_SLUG, {
    region_ids: regionId,
    departure_months: month,
    duration_band: DURATION_BAND[filters.duration],
    sort: SORT_PARAM[filters.sort],
  });
  const { data: footer } = useFooter();

  const collection = data?.pages[0];
  // 目的地 lists only regions that have guaranteed trips; the list ignores the current filters.
  const regions = collection?.available_regions ?? [];
  const trips = data?.pages.flatMap((page) => page.items) ?? [];
  const latestTotal = data?.pages[data.pages.length - 1]?.total ?? 0;

  // 排序 alone doesn't narrow the list.
  const isFiltered =
    filters.destination !== ALL_DESTINATIONS || filters.departureMonth !== ALL_MONTHS || filters.duration !== "不限";
  // Phones: with no guaranteed trips at all there is nothing to filter, so the filter bar and the
  // 「0 個」 heading give way to one message with what to do next. A failed first load has no count
  // to show either (the filters stay if some were picked, so they can be changed back).
  // While new filters load, the previous (placeholder) result isn't the answer yet: an empty one
  // must not read as 「no guaranteed trips at all」.
  const isEmptyCollection = !isPending && !isPlaceholderData && !isError && trips.length === 0 && !isFiltered;
  const failedEmpty = isError && trips.length === 0;
  // Phones: the filter bar and the heading only appear once the first load says there are trips, so
  // an empty collection doesn't first show the bar and then pull it away (the skeleton cards and the
  // empty message take the same place under the hero).
  const hidePhoneHeader = isPending || isEmptyCollection || failedEmpty;
  const clearFilters = () => {
    setFilters({ ...INITIAL_FILTERS, sort: filters.sort });
    setRegionId(undefined);
  };

  return (
    <div className="flex flex-1 flex-col bg-[#FAFAFA] max-md:bg-white">
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1">
        {/* Phones: full-width bands (hero, filters) with the list padded below them (mobile design). */}
        <div className="mx-auto flex w-full max-w-[1280px] flex-col pb-8 md:gap-8 md:px-8 md:pb-12 md:pt-12 lg:px-10">
          <GuaranteedHero collection={collection} />

          <GuaranteedFilters
            filters={filters}
            hidePhoneBar={isPending || isEmptyCollection || (failedEmpty && !isFiltered)}
            regionNames={regions.map((region) => region.name)}
            onChange={(next) => {
              setFilters(next);
              setRegionId(regions.find((region) => region.name === next.destination)?.id);
            }}
          />

          <div className={`flex flex-col gap-1 max-md:px-5 max-md:pt-6 ${hidePhoneHeader ? "max-md:hidden" : ""}`}>
            <h2 className="font-serif text-2xl font-bold text-[#090909] max-md:text-xl max-md:leading-[1.4] max-md:text-[#0B1E3F]">
              {isPlaceholderData ? (
                // Phones: the previous count isn't the answer while new filters load.
                <>
                  <span className="max-md:hidden">{collection?.total ?? 0}</span>
                  <span
                    aria-hidden="true"
                    className="inline-block h-5 w-7 animate-pulse rounded bg-[#E6EBF2] align-[-2px] md:hidden"
                  />
                </>
              ) : (
                (collection?.total ?? 0)
              )}{" "}
              個保證出團行程
            </h2>
            <p className="text-[13px] text-[#535F71] max-md:leading-[1.6] max-md:text-[#5B6577]">
              出發日期已確認，可依目的地與月份快速瀏覽。
            </p>
          </div>

          {isPending ? (
            <TripCardSkeletons />
          ) : trips.length > 0 ? (
            <>
              {/* Design: 1200px rows of three 360px cards spread with space-between.
                  Phones: the previous results dim while new filters load. */}
              <div
                aria-busy={isPlaceholderData}
                className={`grid w-full grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 max-md:mt-4 max-md:px-5 max-md:transition-opacity md:gap-6 lg:grid-cols-[repeat(3,minmax(0,360px))] lg:justify-between ${
                  isPlaceholderData ? "max-md:opacity-60" : ""
                }`}
              >
                {trips.map((trip) => (
                  <GuaranteedTripCard key={trip.trip_code} trip={trip} />
                ))}
              </div>
              {hasNextPage && (
                // Phones: the same full-width 48px「查看更多行程」 (count above, ↓) on every list page.
                <div className="flex flex-col items-center gap-2 max-md:mt-6 max-md:gap-2.5 max-md:px-5">
                  <span className="text-[13px] text-[#5B6577] md:hidden">
                    已顯示 {trips.length} / {latestTotal} 個行程
                  </span>
                  <button
                    type="button"
                    data-floating-avoid
                    onClick={() => fetchNextPage()}
                    disabled={isFetchingNextPage}
                    className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E0E3E8] px-[18px] text-sm font-medium text-[#002366] transition hover:bg-white disabled:cursor-wait disabled:opacity-60 max-md:h-12 max-md:w-full max-md:border-[1.5px] max-md:border-[#0053E0] max-md:bg-white max-md:text-[15px] max-md:font-bold max-md:text-[#0053E0] max-md:active:bg-[#EEF4FF]"
                  >
                    {isFetchingNextPage ? <Spinner /> : "查看更多行程"}
                    {!isFetchingNextPage && (
                      <>
                        <Image src="/images/more-trips-arrow-icon.svg" alt="" width={14} height={14} className="max-md:hidden" />
                        <MoreArrow />
                      </>
                    )}
                  </button>
                  {isFetchNextPageError && <p className="text-sm text-[#F97066]">載入失敗，請再試一次</p>}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-[#C3C6D6] bg-white py-16 text-center max-md:hidden">
                <p className="text-base font-medium text-[#090909]">
                  {isError ? "行程資料載入失敗" : "找不到符合條件的行程"}
                </p>
                <p className="text-sm text-[#535F71]">{isError ? "請稍後再試" : "請試著調整篩選條件"}</p>
              </div>
              {/* Phones: an empty previous result has nothing to dim while new filters load (e.g. just
                  after 清除篩選條件), so the cards' placeholders show until the answer arrives. */}
              {isPlaceholderData && !isError ? (
                <TripCardSkeletons />
              ) : (
                <MobileEmptyState
                  kind={isError ? "error" : isFiltered ? "filtered" : "none"}
                  lineUrl={footer?.line_url}
                  onClearFilters={clearFilters}
                  onRetry={() => refetch()}
                  isRetrying={isFetching}
                />
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
