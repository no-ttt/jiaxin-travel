"use client";

import { useEffect, useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import HomeLogoLink from "@/components/HomeLogoLink";
import { FloatingBackToTop, FloatingLineButton } from "@/components/FloatingActions";
import { useFooter } from "@/lib/api/hooks/useCms";

export const NAV_ITEMS = [{ label: "關於我們", href: "/about" }];

/** id of <Sidebar />'s menu, for the toggle buttons' aria-controls. */
export const SITE_MENU_ID = "site-menu";

/** Phones: keyboard focus ring for the header's icon buttons (the base styles drop the outline). */
const MOBILE_FOCUS =
  "max-md:rounded-lg max-md:focus-visible:outline-2 max-md:focus-visible:-outline-offset-2 max-md:focus-visible:outline-[#0053E0]";

/** Search entry (header magnifier, mobile menu): the search page opens its search bar with 目的地 focused. */
export const SEARCH_ENTRY_HREF = "/search?focus=1";

/**
 * Click handler for the search entry links. On the search page itself it keeps the current search
 * (conditions, filters, sort) and only reopens the bar at the top of the page, instead of starting
 * over at SEARCH_ENTRY_HREF. Modified clicks (new tab etc.) are left to the browser.
 */
export function useSearchEntryClick() {
  const router = useRouter();
  const pathname = usePathname();
  return (event: MouseEvent<HTMLAnchorElement>) => {
    if (pathname !== "/search" || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    const params = new URLSearchParams(window.location.search);
    params.set("focus", "1");
    window.scrollTo({ top: 0, behavior: "instant" });
    router.replace(`/search?${params}`, { scroll: false });
  };
}

/** `tel:` link for the phone number from 網站頁尾設定 (digits and + only). */
export const toTelHref = (phone: string | null | undefined) =>
  phone ? `tel:${phone.replace(/[^\d+]/g, "")}` : undefined;

export default function Header({
  isSidebarOpen,
  onToggleSidebar,
}: {
  isSidebarOpen: boolean;
  onToggleSidebar: () => void;
}) {
  const headerRef = useRef<HTMLElement>(null);
  // Contact info is maintained in 網站頁尾設定 (shared cache with <Footer />, no extra request).
  const { data: footer } = useFooter();
  const telHref = toTelHref(footer?.phone);
  const lineHref = footer?.line_url ?? undefined;
  const onSearchEntryClick = useSearchEntryClick();

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const setHeaderHeightVar = () => {
      document.documentElement.style.setProperty("--header-height", `${header.offsetHeight}px`);
    };

    setHeaderHeightVar();
    const observer = new ResizeObserver(setHeaderHeightVar);
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <header
        ref={headerRef}
        // Phones (design「Main」): 60px bar, logo left; phone, search and menu on the right.
        className="sticky top-0 z-50 flex print:static print:shadow-none items-center justify-between gap-4 bg-white px-4 py-3 shadow-[4px_4px_12px_0px_rgba(0,0,0,0.15)] md:gap-8 md:px-8 max-md:h-[60px] max-md:gap-2 max-md:border-b max-md:border-[#E6EBF2] max-md:py-0 max-md:pl-4 max-md:pr-2 max-md:shadow-none"
      >
        <div className="flex min-w-0 items-center gap-2 md:gap-4">
          <button
            type="button"
            aria-label="開啟選單"
            aria-expanded={isSidebarOpen}
            aria-controls={SITE_MENU_ID}
            onClick={onToggleSidebar}
            data-sidebar-toggle
            className="flex h-8 w-8 shrink-0 cursor-pointer items-center justify-center md:h-10 md:w-10 max-md:hidden"
          >
            <Image src="/images/nav-left-icon.svg" alt="" width={40} height={40} className="h-full w-full" />
          </button>

          <HomeLogoLink className={`flex min-w-0 shrink cursor-pointer items-center gap-1 px-1 py-1.5 md:px-3 max-md:h-11 max-md:p-0 ${MOBILE_FOCUS}`}>
            <span className="relative h-10 w-[57px] shrink-0 md:h-16 md:w-[91px] max-md:h-[34px] max-md:w-[49px]">
              <Image
                src="/images/logo-mark.png"
                alt=""
                fill
                className="object-contain"
                priority
              />
            </span>
            <span className="relative h-8 w-20 shrink-0 md:h-[53px] md:w-[132px] max-md:h-[30px] max-md:w-[74px]">
              <Image
                src="/images/logo-text.png"
                alt="嘉新旅行社 Chia Hsin Travel"
                fill
                className="object-contain"
                priority
              />
            </span>
          </HomeLogoLink>
        </div>

        <nav className="hidden md:flex md:flex-1 md:items-stretch md:justify-end">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl px-6">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="cursor-pointer px-2 text-base leading-8 text-[#3D3D3D] hover:text-black"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="flex shrink-0 items-center gap-3 md:gap-6 max-md:gap-0">
          <a
            href={telHref}
            aria-label="撥打電話"
            className={`flex h-8 w-8 cursor-pointer items-center justify-center md:h-10 md:w-10 max-md:h-11 max-md:w-11 ${MOBILE_FOCUS}`}
          >
            <Image src="/images/phone-call.svg" alt="" width={40} height={40} className="h-full w-full max-md:hidden" />
            <PhoneIcon className="md:hidden" />
          </a>
          <a
            href={lineHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LINE 聯絡我們"
            className="hidden h-10 w-10 cursor-pointer items-center justify-center md:flex"
          >
            <Image src="/images/nav-circle-icon.svg" alt="" width={40} height={40} />
          </a>
          {/* Phones: search and the menu button sit on the right (the LINE link becomes the floating button). */}
          <Link
            href={SEARCH_ENTRY_HREF}
            onClick={onSearchEntryClick}
            aria-label="搜尋行程"
            className={`flex h-11 w-11 cursor-pointer items-center justify-center md:hidden ${MOBILE_FOCUS}`}
          >
            <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#1C2433" strokeWidth="1.8" strokeLinecap="round">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
          </Link>
          <button
            type="button"
            aria-label="開啟選單"
            aria-expanded={isSidebarOpen}
            aria-controls={SITE_MENU_ID}
            onClick={onToggleSidebar}
            data-sidebar-toggle
            className={`flex h-11 w-11 cursor-pointer items-center justify-center md:hidden ${MOBILE_FOCUS}`}
          >
            <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1C2433" strokeWidth="1.8" strokeLinecap="round">
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          </button>
        </div>
      </header>
      <FloatingLineButton href={lineHref} />
      <FloatingBackToTop />
    </>
  );
}

export function PhoneIcon({
  className,
  size = 22,
  stroke = "#1C2433",
}: {
  className?: string;
  size?: number;
  stroke?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
    </svg>
  );
}
