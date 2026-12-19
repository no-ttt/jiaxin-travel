"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import DecisionInfo from "./DecisionInfo";
import FlightInfo from "./FlightInfo";
import Highlights, { hasHighlights } from "./Highlights";
import DailyArrangement from "./DailyArrangement";
import BookingNotice, { hasNotice } from "./BookingNotice";
import ServiceCta from "./ServiceCta";
import StickySideAnchor, { MobileSectionNav, MobileTripActions } from "./StickySideAnchor";
import MobileBookingBar from "./MobileBookingBar";
import type { TripDetail } from "./types";

/**
 * Trip detail page body, shared by the public trip page and the admin preview. `trip` null
 * renders the not-found / load-failed message; `previewNotice` shows a banner above the header.
 */
export default function TripDetailView({
  trip,
  failed = false,
  previewNotice = null,
}: {
  trip: TripDetail | null;
  failed?: boolean;
  previewNotice?: string | null;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Phones: section shortcuts shown in the sticky bar (only sections that have content; the
  // empty ones are left off the phone page too).
  const sectionIds = trip
    ? [
        ...(trip.flights.length > 0 ? ["flights"] : []),
        ...(hasHighlights(trip) ? ["highlights"] : []),
        ...(trip.days.length > 0 ? ["daily"] : []),
        ...(hasNotice(trip) ? ["notice"] : []),
      ]
    : [];

  return (
    // Phones: keep the page end clear of the fixed bottom bar. Only its 72px: the footer already pads
    // the home-indicator inset, which the bar also covers.
    <div
      className={`flex flex-1 flex-col bg-white print:block ${trip ? "max-md:pb-[72px] print:pb-0" : ""}`}
    >
      {previewNotice && (
        <div className="bg-[#FFF4E5] px-4 py-2 text-center text-sm font-medium text-[#B45309]">
          {previewNotice}
        </div>
      )}
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1">
        {trip ? (
          // Phones: sections run edge to edge (each sets its own padding and 8px divider).
          // Printing: plain blocks all the way down; Safari ignores page-break rules inside flex columns.
          <div className="mx-auto flex max-w-[940px] flex-col print:block py-14 md:px-8 lg:px-0 max-md:py-0">
            <DecisionInfo trip={trip} />
            <MobileSectionNav ids={sectionIds} />
            {trip.flights.length > 0 && <FlightInfo flights={trip.flights} note={trip.flightNote} />}
            <Highlights trip={trip} />
            {trip.days.length > 0 && <DailyArrangement days={trip.days} />}
            <BookingNotice trip={trip} />
            <div className="flex flex-col gap-4 pt-10 max-md:px-5 max-md:pb-8 max-md:pt-0">
              <MobileTripActions />
              <ServiceCta external={Boolean(trip.externalUrl)} />
            </div>
          </div>
        ) : (
          <div className="flex h-[480px] flex-col items-center justify-center gap-2 text-center">
            <p className="text-base font-medium text-[#090909]">
              {failed ? "行程資料載入失敗" : "找不到這個行程"}
            </p>
            <p className="text-sm text-[#535F71]">
              {failed ? "請稍後重新整理頁面。" : "行程可能已下架，或網址有誤。"}
            </p>
            {!failed && (
              // Same ways out as the site-wide 404 page.
              <div className="mt-4 flex flex-col gap-3 sm:flex-row">
                <Link
                  href="/"
                  className="flex h-[42px] items-center justify-center rounded-xl bg-[#0053E0] px-6 text-base max-md:text-[15px] font-bold text-white transition hover:bg-[#0044b8]"
                >
                  回到首頁
                </Link>
                <Link
                  href="/search"
                  className="flex h-[42px] items-center justify-center rounded-xl border border-[#E0E3E8] bg-white px-6 text-base max-md:text-[15px] font-bold text-[#002366] transition hover:bg-[#F6F6F6]"
                >
                  搜尋行程
                </Link>
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
      {/* The section anchors have nothing to jump to without a trip. */}
      {trip && <StickySideAnchor />}
      {trip && <MobileBookingBar trip={trip} />}
    </div>
  );
}
