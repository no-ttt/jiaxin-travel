"use client";

import { useState } from "react";
import Image from "next/image";
import Spinner from "@/components/ui/Spinner";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { useCollectionPages } from "@/components/theme-collection/useCollectionPages";
import type { PublicCollection } from "@/lib/api/types/collection";
import MeianHero from "./MeianHero";
import MeianTripCard from "./MeianTripCard";
import MeianInquirySection from "./MeianInquirySection";

const DEFAULT_BUTTON_COLOR = "#52B2A6";

/**
 * 美安專區 page body. `collection` is the server-rendered first page (null when the API failed);
 * 「查看更多行程」 loads the following pages in the browser and hides once everything is shown. Loaded
 * pages are kept when the visitor opens a trip and comes Back (useCollectionPages).
 */
export default function MeianView({
  collection,
  pageSize,
}: {
  collection: PublicCollection | null;
  pageSize: number;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { trips, total, hasMore, loadMore, isLoadingMore, loadMoreFailed } = useCollectionPages(collection, pageSize);
  const hasTrips = trips.length > 0 || hasMore;

  return (
    <div className="flex flex-1 flex-col bg-[#FAFAFA] max-md:bg-[#FAFBFD]">
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1">
        <MeianHero collection={collection} />

        {/* Phones (mobile design): trip count above the list. */}
        {hasTrips && (
          <p className="border-b border-[#EEF1F6] px-5 py-3.5 text-[13px] text-[#5B6577] md:hidden">
            共 <b className="font-bold text-[#1C2433]">{total}</b> 個行程
          </p>
        )}

        {/* No trips: drop the empty list block so the inquiry sits one section gap (40/60px) below the hero. */}
        {hasTrips && (
          <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-6 px-4 pb-8 pt-5 md:gap-12 md:px-8 md:pb-[60px] md:pt-[60px] lg:px-[100px]">
            {/* Design: 1200px rows of three 360px cards spread with space-between. */}
            {trips.length > 0 && (
              <div className="mx-auto grid w-full max-w-[1200px] grid-cols-1 justify-items-center gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-[repeat(3,minmax(0,360px))] lg:justify-between">
                {trips.map((trip) => (
                  <MeianTripCard key={trip.trip_code} trip={trip} />
                ))}
              </div>
            )}

            {hasMore && (
              // Phones: the same full-width 48px「查看更多行程」 (count above, ↓ — the list grows here,
              // it doesn't go to another page) on every list page.
              <div className="flex flex-col items-center gap-2 max-md:gap-2.5">
                <span className="text-[13px] text-[#5B6577] md:hidden">
                  已顯示 {trips.length} / {total} 個行程
                </span>
                <button
                  type="button"
                  data-floating-avoid
                  onClick={loadMore}
                  disabled={isLoadingMore}
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E0E3E8] px-[18px] text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60 max-md:h-12 max-md:w-full max-md:border-0 max-md:px-[22px] max-md:text-[15px] max-md:font-bold"
                  style={{ backgroundColor: collection?.button_color ?? DEFAULT_BUTTON_COLOR }}
                >
                  {isLoadingMore ? <Spinner /> : "查看更多行程"}
                  {!isLoadingMore && (
                    <>
                      <Image src="/images/more-arrow-icon.svg" alt="" width={14} height={14} className="max-md:hidden" />
                      <Image src="/images/more-arrow-down-icon.svg" alt="" width={14} height={14} className="md:hidden" />
                    </>
                  )}
                </button>
                {loadMoreFailed && <p className="text-sm text-[#F97066]">載入失敗，請再試一次</p>}
              </div>
            )}
          </div>
        )}

        {/* With trips the form starts folded below them; without, it is the page's only content. */}
        <MeianInquirySection defaultOpen={!hasTrips} className={hasTrips ? "" : "pt-4 md:pt-9"} />
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
