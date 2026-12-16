"use client";

import { useEffect, useRef } from "react";
import { TERMS_TABS, type TermsTabId } from "./data";

type TermsTabsProps = {
  activeTab: TermsTabId;
  onChange: (tab: TermsTabId) => void;
};

export default function TermsTabs({ activeTab, onChange }: TermsTabsProps) {
  // Tablets scroll the tab strip sideways: keep the active tab in view (e.g. after 下一篇 picks a later tab).
  // Phones lay the five tabs out as equal columns with short labels, so nothing is cut off there.
  const stripRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = stripRef.current;
    const active = strip?.querySelector<HTMLElement>('[aria-current="page"]');
    if (!strip || !active) return;
    const tabBox = active.getBoundingClientRect();
    const stripBox = strip.getBoundingClientRect();
    if (tabBox.left < stripBox.left || tabBox.right > stripBox.right) {
      strip.scrollBy({ left: tabBox.left - stripBox.left - 12 });
    }
  }, [activeTab]);

  return (
    <div className="sticky top-0 z-30 flex w-full justify-center border-y border-[#E0E3E8] bg-white shadow-[0px_8px_24px_0px_rgba(5,20,41,0.08)] max-md:top-[var(--header-height)] max-md:border-t-0 max-md:border-[#E6EBF2] max-md:shadow-[0_4px_10px_rgba(15,40,90,0.05)]">
      <div
        ref={stripRef}
        className="flex w-full max-w-[1200px] gap-2 overflow-x-auto px-4 md:px-8 lg:gap-0 lg:overflow-visible lg:px-0 max-md:grid max-md:grid-cols-5 max-md:gap-0 max-md:px-2 max-md:[scrollbar-width:none] max-md:[&::-webkit-scrollbar]:hidden"
      >
        {TERMS_TABS.map((tab) => {
          const isActive = tab.id === activeTab;
          const className = `flex shrink-0 cursor-pointer flex-col items-center gap-2 whitespace-nowrap px-4 py-6 text-[15px] transition-colors md:px-5 max-md:h-[52px] max-md:min-w-0 max-md:justify-center max-md:gap-0 max-md:border-b-2 max-md:px-0 max-md:py-0 max-md:text-sm ${
            isActive
              ? "font-bold text-[#0053E0] max-md:border-[#0053E0]"
              : "font-medium text-[#535F71] hover:text-[#0053E0] max-md:border-transparent max-md:font-normal max-md:text-[#4A5568]"
          }`;
          const underline = (
            <span
              className={`h-[3px] w-16 rounded-full transition-colors max-md:hidden ${
                isActive ? "bg-[#0053E0]" : "bg-transparent"
              }`}
            />
          );
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChange(tab.id)}
              aria-current={isActive ? "page" : undefined}
              className={className}
            >
              <span className="max-md:hidden">{tab.label}</span>
              <span className="md:hidden">{tab.shortLabel}</span>
              {underline}
            </button>
          );
        })}
      </div>
    </div>
  );
}
