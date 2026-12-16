"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { usePathname } from "next/navigation";
import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import Footer from "@/components/Footer";
import FloatingActions from "@/components/FloatingActions";
import TermsHero from "@/components/terms/TermsHero";
import TermsTabs from "@/components/terms/TermsTabs";
import BookingProcessContent from "@/components/terms/BookingProcessContent";
import TravelContractContent from "@/components/terms/TravelContractContent";
import SectionsContent from "@/components/terms/SectionsContent";
import ServiceReminderCta from "@/components/terms/ServiceReminderCta";
import NextArticleCard from "@/components/terms/NextArticleCard";
import {
  PAYMENT_INFO_KEY,
  TERMS_TABS,
  termsTabFromKey,
  termsTabHref,
  type TermsTabId,
} from "@/components/terms/data";

import type { ContractPage, FraudNoticePage, PolicyPage, PurchaseFlowPage } from "@/lib/api/types/cms";

/** Tab content from the API is fetched on the server; null when the API was unreachable there. */
export default function TermsView({
  purchaseFlow,
  cancellationPolicy,
  contract,
  fraudNotice,
  announcements,
}: {
  purchaseFlow: PurchaseFlowPage | null;
  cancellationPolicy: PolicyPage | null;
  contract: ContractPage | null;
  fraudNotice: FraudNoticePage | null;
  announcements: PolicyPage | null;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  // The URL is the source of truth: /pages/{key} picks the tab; switching tabs pushes a new URL
  // (Next syncs usePathname with history.pushState, so back/forward switch tabs too).
  const pathname = usePathname();
  const pathKey = decodeURIComponent(pathname.split("/").pop() ?? "");
  const activeTab = termsTabFromKey(pathKey) ?? "purchase-flow";
  const setActiveTab = (id: TermsTabId) => {
    if (id !== activeTab) window.history.pushState(null, "", termsTabHref(id));
  };

  // /pages/payment-info: glide down to 匯款資訊 once the 訂購流程 tab is on screen.
  useEffect(() => {
    if (pathKey !== PAYMENT_INFO_KEY && window.location.hash !== `#${PAYMENT_INFO_KEY}`) return;
    const target = document.getElementById(PAYMENT_INFO_KEY);
    if (!target) return;
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const frame = requestAnimationFrame(() => target.scrollIntoView({ behavior: smooth ? "smooth" : "auto" }));
    return () => cancelAnimationFrame(frame);
  }, [pathKey]);

  // 「下一篇」 sits at the bottom: after switching, start the new article from its top (just under the header).
  const contentRef = useRef<HTMLElement>(null);
  const goToNextTab = (id: TermsTabId) => {
    setActiveTab(id);
    contentRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  // 「下一篇」 steps through the tabs in order; the last one wraps back to the first (per the design).
  const nextTab = TERMS_TABS[(TERMS_TABS.findIndex((tab) => tab.id === activeTab) + 1) % TERMS_TABS.length];

  // The tab bar stays stuck under the header on phones: a tab picked further down the page
  // starts from the top of its article instead of mid-way through.
  const switchTab = (id: TermsTabId) => {
    setActiveTab(id);
    const content = contentRef.current;
    if (!content) return;
    const offset = parseFloat(getComputedStyle(content).scrollMarginTop) || 0;
    if (content.getBoundingClientRect().top < offset) content.scrollIntoView({ block: "start", behavior: "instant" });
  };

  // 其他須知 (phones): real links, so a long-press can still open a tab in a new window.
  const openOtherTab = (event: MouseEvent<HTMLAnchorElement>, id: TermsTabId) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    goToNextTab(id);
  };

  return (
    <div className="flex flex-1 flex-col bg-[#FAFAFA] max-md:bg-white">
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      <main className="flex-1">
        <TermsHero />
        <TermsTabs activeTab={activeTab} onChange={switchTab} />

        <section
          ref={contentRef}
          className="flex scroll-mt-[var(--header-height)] flex-col items-center gap-9 px-4 py-14 md:px-8 lg:px-[120px] lg:py-16 max-md:scroll-mt-[calc(var(--header-height)+53px)] max-md:gap-5 max-md:px-5 max-md:pb-8 max-md:pt-6"
        >
          {activeTab === "purchase-flow" && purchaseFlow && <BookingProcessContent page={purchaseFlow} />}
          {activeTab === "cancellation-policy" && cancellationPolicy && (
            <SectionsContent page={cancellationPolicy} />
          )}
          {activeTab === "contract" && contract && <TravelContractContent page={contract} />}
          {activeTab === "fraud-notice" && fraudNotice && <SectionsContent page={fraudNotice} />}
          {activeTab === "announcements" && announcements && <SectionsContent page={announcements} />}

          {/* Phones: the other tabs as a list (replaces the 下一篇 card, which is hidden there). */}
          <nav aria-labelledby="terms-other-tabs" className="flex w-full flex-col md:hidden">
            <h2 id="terms-other-tabs" className="mb-1 text-[15px] font-bold text-[#0B1E3F]">
              其他須知
            </h2>
            {TERMS_TABS.filter((tab) => tab.id !== activeTab).map((tab) => (
              <a
                key={tab.id}
                href={termsTabHref(tab.id)}
                onClick={(event) => openOtherTab(event, tab.id)}
                className="flex h-[57px] items-center justify-between gap-3 border-b border-[#E6EBF2] text-[15px] text-[#1C2433]"
              >
                {tab.label}
                <svg
                  aria-hidden="true"
                  width="18"
                  height="18"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="#5B6577"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0"
                >
                  <path d="M9 6l6 6-6 6" />
                </svg>
              </a>
            ))}
          </nav>

          <div className="flex w-full max-w-[1200px] flex-col items-stretch gap-6 md:flex-row">
            <ServiceReminderCta />
            <NextArticleCard label={nextTab.label} onClick={() => goToNextTab(nextTab.id)} />
          </div>
        </section>
      </main>

      <Footer />
      <FloatingActions />
    </div>
  );
}
