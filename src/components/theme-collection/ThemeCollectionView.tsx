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
import { useFooter } from "@/lib/api/hooks/useCms";
import type { PublicCollection } from "@/lib/api/types/collection";
import ThemeHero from "./ThemeHero";
import ThemeTripCard from "./ThemeTripCard";
import { DEFAULT_BUTTON_COLOR } from "./colors";
import { useCollectionPages } from "./useCollectionPages";

const MOBILE_BUTTON =
  "flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-xl text-[15px] font-bold text-white transition active:opacity-90";

/**
 * Phones: a theme without trips says what to do next instead of ending there — every trip (in the
 * theme's button color, like its 「查看更多行程」), or LINE for upcoming departures. Same wording as
 * the search page's empty category.
 */
function MobileEmptyState({ buttonColor }: { buttonColor: string }) {
  const { data: footer } = useFooter();
  const lineUrl = footer?.line_url;
  return (
    <div className="flex flex-col items-center rounded-2xl border border-[#292433] bg-[#14111A] px-5 py-8 text-center md:hidden">
      <span aria-hidden="true" className="flex size-12 items-center justify-center rounded-full bg-white/[0.08]">
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#14D7B6" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path d="M3 10h18M8 3v4M16 3v4" />
        </svg>
      </span>
      <p className="mt-4 text-[17px] font-bold leading-[1.45] text-white">此主題目前尚無行程</p>
      {/* Each phrase stays on one line, so the lines break between phrases. */}
      <p className="mt-2 text-sm leading-[1.75] text-[#A29DB0]">
        {(lineUrl
          ? ["先看看其他行程，", "或用 LINE 詢問最新出團消息。"]
          : ["新行程上架後會更新在這裡，", "先看看其他行程吧。"]
        ).map((phrase) => (
          <span key={phrase} className="inline-block">
            {phrase}
          </span>
        ))}
      </p>
      {/* The floating LINE／回到頂部 step aside while these buttons are at the bottom of the screen. */}
      <div data-floating-avoid className="mt-5 flex w-full flex-col gap-2.5">
        <Link href="/search" className={MOBILE_BUTTON} style={{ backgroundColor: buttonColor }}>
          看全部行程
        </Link>
        {lineUrl && (
          <a href={lineUrl} target="_blank" rel="noopener noreferrer" className={`${MOBILE_BUTTON} bg-[#06C755]`}>
            <LineIcon size={24} textColor="#06C755" className="text-white" />
            LINE 詢問最新出團
          </a>
        )}
      </div>
    </div>
  );
}

/**
 * Theme collection page body. `collection` is the server-rendered first page; null renders the
 * not-found / load-failed message. 「查看更多行程」 loads the following pages in the browser; they are
 * kept when the visitor opens a trip and comes Back (useCollectionPages).
 */
export default function ThemeCollectionView({
  collection,
  themeName = null,
  failed = false,
}: {
  collection: PublicCollection | null;
  /** 產品分類設定 theme name, shown in the hero label (主題旅遊 / 賽車). */
  themeName?: string | null;
  failed?: boolean;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { trips, total, hasMore, loadMore, isLoadingMore, loadMoreFailed } = useCollectionPages(collection);

  return (
    <div className="flex flex-1 flex-col bg-[#0B090F]">
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1">
        {collection ? (
          <>
            <ThemeHero collection={collection} themeName={themeName} />

            {/* Phones (mobile design): trip count above the list. */}
            {trips.length > 0 && (
              <p className="px-5 pt-4 text-[13px] text-[#A29DB0] md:hidden">
                共 <b className="font-bold text-white">{total}</b> 個行程
              </p>
            )}

            <div className="flex flex-col gap-7 px-4 pb-10 pt-5 md:gap-12 md:px-8 md:pb-12 md:pt-12 lg:px-[100px] lg:pb-20 lg:pt-20">
              {trips.length > 0 ? (
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:gap-8 lg:grid-cols-3">
                  {trips.map((trip) => (
                    <ThemeTripCard key={trip.trip_code} trip={trip} />
                  ))}
                </div>
              ) : (
                <>
                  <p className="py-16 text-center text-base text-[#A29DB0] max-md:hidden">此主題目前尚無行程，敬請期待。</p>
                  <MobileEmptyState buttonColor={collection.button_color ?? DEFAULT_BUTTON_COLOR} />
                </>
              )}

              {hasMore && (
                // Phones: the same full-width 48px「查看更多行程」 (count above, ↓) on every list page.
                <div className="flex flex-col items-center gap-2 max-md:gap-2.5">
                  <span className="text-[13px] text-[#A29DB0] md:hidden">
                    已顯示 {trips.length} / {total} 個行程
                  </span>
                  <button
                    type="button"
                    data-floating-avoid
                    onClick={loadMore}
                    disabled={isLoadingMore}
                    className="flex h-11 min-w-[132px] cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-xl px-[18px] text-sm font-medium text-white transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60 max-md:h-12 max-md:w-full max-md:px-[22px] max-md:text-[15px] max-md:font-bold"
                    style={{ backgroundColor: collection.button_color ?? DEFAULT_BUTTON_COLOR }}
                  >
                    {isLoadingMore ? <Spinner /> : "查看更多行程"}
                    {!isLoadingMore && <Image src="/images/more-arrow-down-icon.svg" alt="" width={14} height={14} />}
                  </button>
                  {loadMoreFailed && <p className="text-sm text-[#F97066]">載入失敗，請再試一次</p>}
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex h-[480px] flex-col items-center justify-center gap-2 text-center">
            <p className="text-base font-medium text-white">{failed ? "主題資料載入失敗" : "找不到這個主題"}</p>
            <p className="text-sm text-[#A29DB0]">
              {failed ? "請稍後再試" : "此主題可能已下架或暫不開放，請從選單選擇其他主題"}
            </p>
          </div>
        )}
      </main>

      <Footer variant="dark" />
      <FloatingActions />
    </div>
  );
}
