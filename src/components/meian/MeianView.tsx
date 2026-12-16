"use client";

import { useState } from "react";
import Image from "next/image";
import Spinner from "@/components/ui/Spinner";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import { collectionsApi } from "@/lib/api/endpoints/collections";
import type { PublicCollection } from "@/lib/api/types/collection";
import type { PublicTripCard } from "@/lib/api/types/trip";
import MeianHero from "./MeianHero";
import MeianTripCard from "./MeianTripCard";
import MeianInquirySection from "./MeianInquirySection";

const DEFAULT_BUTTON_COLOR = "#52B2A6";

/**
 * 美安專區 page body. `collection` is the server-rendered first page (null when the API failed);
 * 「查看更多行程」 loads the following pages in the browser and hides once everything is shown.
 */
export default function MeianView({
  collection,
  pageSize,
}: {
  collection: PublicCollection | null;
  pageSize: number;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [trips, setTrips] = useState<PublicTripCard[]>(collection?.items ?? []);
  const [page, setPage] = useState(collection?.page ?? 1);
  const [total, setTotal] = useState(collection?.total ?? 0);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [loadMoreFailed, setLoadMoreFailed] = useState(false);

  const hasMore = collection !== null && trips.length < total;
  const hasTrips = trips.length > 0 || hasMore;

  const loadMore = async () => {
    if (!collection) return;
    setIsLoadingMore(true);
    setLoadMoreFailed(false);
    try {
      const next = await collectionsApi.publicGet(collection.slug, { page: page + 1, limit: pageSize });
      setTrips((prev) => {
        const seen = new Set(prev.map((trip) => trip.trip_code));
        return [...prev, ...next.items.filter((trip) => !seen.has(trip.trip_code))];
      });
      setPage(next.page);
      // An empty page means nothing is left, whatever the total says.
      setTotal(next.items.length === 0 ? trips.length : next.total);
    } catch {
      setLoadMoreFailed(true);
    } finally {
      setIsLoadingMore(false);
    }
  };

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
              <div className="flex flex-col items-center gap-2 max-md:gap-2.5">
                <span className="text-[13px] text-[#5B6577] md:hidden">
                  已顯示 {trips.length} / {total} 個行程
                </span>
                <button
                  type="button"
                  onClick={loadMore}
                  disabled={isLoadingMore}
                  className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E0E3E8] px-[18px] text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60 max-md:border-0 max-md:px-[22px] max-md:font-bold"
                  style={{ backgroundColor: collection?.button_color ?? DEFAULT_BUTTON_COLOR }}
                >
                  {isLoadingMore ? <Spinner /> : "查看更多行程"}
                  {!isLoadingMore && <Image src="/images/more-arrow-icon.svg" alt="" width={14} height={14} />}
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
