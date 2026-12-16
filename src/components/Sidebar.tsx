"use client";

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  buildSearchHref,
  themeCollectionHref,
} from "@/components/search/searchUrl";
import HomeLogoLink from "@/components/HomeLogoLink";
import LineIcon from "@/components/ui/LineIcon";
import {
  NAV_ITEMS,
  PhoneIcon,
  SEARCH_ENTRY_HREF,
  SITE_MENU_ID,
  toTelHref,
  useSearchEntryClick,
} from "@/components/Header";
import { useFooter, useNavigation } from "@/lib/api/hooks/useCms";
import type { Navigation, NavCategoryPublic } from "@/lib/api/types/cms";

const CLOSE_DELAY_MS = 200;

function flyoutOptionsFor(
  categoryKey: string,
  navigation: Navigation,
): { label: string; href: string }[] {
  if (categoryKey === "overseas_group") {
    // The search page turns a destination that names a region into a region filter.
    return navigation.regions.map((region) => ({
      label: region.name,
      href: buildSearchHref({
        destination: region.name,
        zone: "overseas_group",
      }),
    }));
  }
  if (categoryKey === "theme_travel") {
    return navigation.themes.map((theme) => ({
      label: theme.name,
      href: themeCollectionHref(theme.id),
    }));
  }
  if (categoryKey === "premium") {
    // The name goes into the search box as the keyword; the search page turns a keyword that
    // names a subcategory into that subcategory's filter.
    return (navigation.premium_subcategories ?? []).map((sub) => ({
      label: sub.name,
      href: buildSearchHref({ keyword: sub.name, zone: "premium" }),
    }));
  }
  return [];
}

/** Mobile menu: heading above a category's submenu options. */
const SUBMENU_HEADINGS: Record<string, string> = {
  overseas_group: "依地區瀏覽",
  theme_travel: "依主題瀏覽",
  premium: "依分類瀏覽",
};

/** External 導向網址 (e.g. the flight partner) open in a new tab. */
const isExternalHref = (href: string | null) =>
  Boolean(href && /^https?:\/\//i.test(href));

/** Rendered and visible (not display:none / collapsed), i.e. reachable with Tab. */
const isShown = (el: HTMLElement) => el.getClientRects().length > 0;

/**
 * The site menu. Tablet / desktop: a drawer under the header, with hover flyouts for submenus.
 * Phones (< 768px, design「Menu」): a full-screen menu over the header with its own close button;
 * submenus open in place. Esc closes it; while open on a phone the page behind doesn't scroll
 * (globals.css) and Tab stays inside the menu.
 */
export default function Sidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose?: () => void;
}) {
  const { data: navigation, isLoading } = useNavigation();
  const [hoveredKey, setHoveredKey] = useState<string | null>(null);
  const [expandedKey, setExpandedKey] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const itemRefs = useRef(new Map<string, HTMLDivElement>());
  // The flyout hangs off the nav (not its item) so the scrolling list doesn't clip it.
  const [flyoutTop, setFlyoutTop] = useState(0);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  // Clear hover/expanded state when the sidebar closes (adjusted during render, not in an effect).
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (!isOpen) {
      setHoveredKey(null);
      setExpandedKey(null);
    }
  }

  useEffect(() => {
    if (!isOpen || !onClose) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (navRef.current?.contains(target)) return;
      if ((target as HTMLElement).closest?.("[data-sidebar-toggle]")) return;
      onClose();
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen, onClose]);

  // Closing from inside the menu (Esc, 關閉) hands focus back to the menu button.
  const closeAndRefocus = () => {
    if (navRef.current?.contains(document.activeElement)) {
      const toggles = document.querySelectorAll<HTMLElement>("[data-sidebar-toggle]");
      Array.from(toggles).find(isShown)?.focus();
    }
    onClose?.();
  };

  // Esc closes the menu; the full-screen phone menu also keeps Tab inside itself.
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (event.key === "Escape") {
      closeAndRefocus();
      return;
    }
    const nav = navRef.current;
    const closeButton = closeButtonRef.current;
    if (event.key !== "Tab" || !nav || !closeButton || !isShown(closeButton)) return;
    const focusables = Array.from(
      nav.querySelectorAll<HTMLElement>("a[href], button:not([disabled])"),
    ).filter(isShown);
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (!nav.contains(document.activeElement)) {
      event.preventDefault();
      first?.focus();
    } else if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last?.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first?.focus();
    }
  });
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => handleKeyDown(event);
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  // Phones: opening moves focus into the full-screen menu (the close button only shows there).
  useEffect(() => {
    const closeButton = closeButtonRef.current;
    if (isOpen && closeButton && isShown(closeButton)) closeButton.focus({ preventScroll: true });
  }, [isOpen]);

  const updateFlyoutTop = (key: string | null) => {
    const nav = navRef.current;
    const item = key ? itemRefs.current.get(key) : null;
    if (!nav || !item) return;
    setFlyoutTop(
      item.getBoundingClientRect().top -
        nav.getBoundingClientRect().top -
        nav.clientTop,
    );
  };

  const cancelClose = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const scheduleClose = (key: string) => {
    cancelClose();
    closeTimerRef.current = setTimeout(() => {
      setHoveredKey((current) => (current === key ? null : current));
    }, CLOSE_DELAY_MS);
  };

  // Spans from under the header to the bottom of the viewport on every screen size.
  // Phones: covers the whole screen (header included) and slides in from the right.
  // The safe-area padding keeps the content clear of the notch in landscape (env() is 0 elsewhere).
  const navClassName = `print:hidden fixed bottom-0 left-0 top-[var(--header-height)] z-40 w-[85vw] pl-[env(safe-area-inset-left)] max-md:pr-[env(safe-area-inset-right)] max-w-[280px] border border-l-0 border-slate-200 bg-white shadow-[0px_2px_10px_0px_rgba(0,0,0,0.04),0px_10px_24px_-10px_rgba(0,0,0,0.03)] transition-transform duration-300 md:w-[280px] max-md:top-0 max-md:z-[60] max-md:flex max-md:w-full max-md:max-w-none max-md:flex-col max-md:border-0 max-md:shadow-none max-md:motion-reduce:transition-none ${
    // visibility only waits for the slide when closing, so the menu is focusable as soon as it opens.
    isOpen
      ? "translate-x-0 max-md:transition-[translate]"
      : "-translate-x-full max-md:invisible max-md:translate-x-full max-md:transition-[translate,visibility]"
  }`;
  // Scrolls when the categories outgrow the viewport.
  const listClassName = "flex h-full flex-col gap-1 overflow-y-auto p-3";
  const statusClassName = `${listClassName} max-md:h-auto max-md:min-h-0 max-md:flex-1 max-md:px-5`;

  const mobileTopBar = (
    <div className="flex h-[60px] shrink-0 items-center justify-between border-b border-[#E6EBF2] pl-4 pr-2 md:hidden">
      <HomeLogoLink onClick={onClose} className={`flex h-11 items-center gap-1 rounded-lg ${FOCUS_RING}`}>
        <span className="relative h-[34px] w-[49px] shrink-0">
          <Image src="/images/logo-mark.png" alt="" fill className="object-contain" />
        </span>
        <span className="relative h-[30px] w-[74px] shrink-0">
          <Image src="/images/logo-text.png" alt="嘉新旅行社 Chia Hsin Travel" fill className="object-contain" />
        </span>
      </HomeLogoLink>
      <button
        ref={closeButtonRef}
        type="button"
        aria-label="關閉選單"
        onClick={closeAndRefocus}
        className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-lg ${FOCUS_RING}`}
      >
        <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#1C2433" strokeWidth="1.8" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18" />
        </svg>
      </button>
    </div>
  );

  const navProps = {
    id: SITE_MENU_ID,
    ref: navRef,
    "aria-label": "主選單",
    "aria-hidden": !isOpen,
    // Closed (slid off screen): nothing inside can take focus, on every screen size.
    inert: !isOpen,
    "data-open": isOpen || undefined,
    className: navClassName,
  };

  if (isLoading) {
    return (
      <nav {...navProps}>
        {mobileTopBar}
        <div className={statusClassName}>
          <span className="px-4 py-3 text-sm text-[#94969C]">
            載入導覽選單中…
          </span>
        </div>
      </nav>
    );
  }

  if (!navigation || navigation.categories.length === 0) {
    return (
      <nav {...navProps}>
        {mobileTopBar}
        <div className={statusClassName}>
          <span className="px-4 py-3 text-sm text-[#B45309]">
            導覽選單資料缺少（API 無回應）
          </span>
        </div>
      </nav>
    );
  }

  return (
    <nav {...navProps}>
      {mobileTopBar}
      <div
        className={`${listClassName} max-md:hidden`}
        onScroll={() => updateFlyoutTop(hoveredKey)}
      >
        {navigation.categories.map((category: NavCategoryPublic) => {
          const isHovered = hoveredKey === category.key;
          const isExpanded = expandedKey === category.key;
          const isActive = isHovered || isExpanded;
          const options = category.submenu_enabled
            ? flyoutOptionsFor(category.key, navigation)
            : [];
          // A submenu with nothing in it isn't shown; the item then works like one without a submenu.
          const hasSubmenu = options.length > 0;

          return (
            <div
              key={category.key}
              ref={(el) => {
                if (el) itemRefs.current.set(category.key, el);
                else itemRefs.current.delete(category.key);
              }}
              onMouseEnter={() => {
                cancelClose();
                setHoveredKey(category.key);
                updateFlyoutTop(category.key);
              }}
              onMouseLeave={() => scheduleClose(category.key)}
              // Desktop: items share the menu's height (80px each at most, 48px at least), so the
              // menu fits the screen without scrolling; it only scrolls below that.
              className="md:flex md:max-h-20 md:min-h-12 md:flex-1 md:basis-0 md:flex-col"
            >
              {/* In-site 導向網址 use <Link> (client-side page change, no full reload); 子選單 items only expand. */}
              {!hasSubmenu && category.redirect_url?.startsWith("/") ? (
                <Link
                  href={category.redirect_url}
                  onClick={onClose}
                  className={`flex h-20 cursor-pointer items-stretch gap-3 rounded-xl px-4 py-3 text-base md:h-auto md:flex-1 md:py-2 font-medium transition-colors ${
                    isActive
                      ? "bg-[#ECF1FA] text-[#090909]"
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`w-1 shrink-0 self-stretch rounded-[20px] bg-[#0053E0] transition-opacity ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span className="flex items-center">
                    {category.display_name}
                  </span>
                </Link>
              ) : (
                <a
                  // 子選單 only decides whether the item expands; otherwise it goes to 後台「導向網址」.
                  href={hasSubmenu ? undefined : category.redirect_url || "#"}
                  {...(!hasSubmenu && isExternalHref(category.redirect_url)
                    ? { target: "_blank", rel: "noopener noreferrer" }
                    : {})}
                  onClick={(event) => {
                    if (!hasSubmenu) return;
                    event.preventDefault();
                    setExpandedKey((current) =>
                      current === category.key ? null : category.key,
                    );
                  }}
                  className={`flex h-20 cursor-pointer items-stretch gap-3 rounded-xl px-4 py-3 text-base md:h-auto md:flex-1 md:py-2 font-medium transition-colors ${
                    isActive
                      ? "bg-[#ECF1FA] text-[#090909]"
                      : "text-slate-500 hover:bg-slate-50"
                  }`}
                >
                  <span
                    className={`w-1 shrink-0 self-stretch rounded-[20px] bg-[#0053E0] transition-opacity ${
                      isActive ? "opacity-100" : "opacity-0"
                    }`}
                  />
                  <span className="flex items-center">
                    {category.display_name}
                  </span>
                </a>
              )}

              {hasSubmenu && isHovered && (
                <div
                  style={{ top: flyoutTop }}
                  className="absolute left-full z-20 ml-3 hidden w-max rounded-[18px] border border-slate-200 bg-white p-8 shadow-[0px_12px_34px_-6px_rgba(5,18,36,0.12)] md:block"
                >
                  <h3 className="mb-6 text-xl font-bold text-[#090909]">
                    {category.display_name}
                  </h3>
                  <div className="grid grid-cols-4 gap-x-16 gap-y-6">
                    {options.map((option) => (
                      <Link
                        key={option.label}
                        href={option.href}
                        onClick={onClose}
                        className="flex cursor-pointer items-center rounded-lg border border-transparent px-3 py-2.5 text-base text-[#090909] transition-colors duration-150 hover:border-slate-200 hover:bg-slate-50 hover:text-[#0053E0]"
                      >
                        {option.label}
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      <MobileMenuBody navigation={navigation} isOpen={isOpen} onClose={onClose} />
    </nav>
  );
}

/** Keyboard focus ring (the base styles drop the browser's outline). */
const FOCUS_RING = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0053E0]";

const ROW_CLASS =
  "flex min-h-14 w-full cursor-pointer items-center justify-between gap-3 border-b border-[#EEF1F6] bg-white px-5 py-3 text-left focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#0053E0]";

/**
 * Phones: the body of the full-screen menu: a scrolling list (search entry, categories, 關於我們)
 * over a contact bar (電話, LINE) that stays in view however short the screen is.
 */
function MobileMenuBody({
  navigation,
  isOpen,
  onClose,
}: {
  navigation: Navigation;
  isOpen: boolean;
  onClose?: () => void;
}) {
  const { data: footer } = useFooter();
  const telHref = toTelHref(footer?.phone);
  const lineHref = footer?.line_url ?? undefined;
  const onSearchEntryClick = useSearchEntryClick();

  // Each opening starts with every submenu folded (like the desktop sidebar), so all categories show at once.
  const [openKey, setOpenKey] = useState<string | null>(null);
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) setOpenKey(null);
  }

  // ...and at the top of the list, wherever it was scrolled to last time.
  const listRef = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (isOpen && listRef.current) listRef.current.scrollTop = 0;
  }, [isOpen]);

  // Opening or folding a category keeps the tapped row under the finger (a submenu folding above it
  // would otherwise pull it up, off the screen), then scrolls its opened submenu into view as far as
  // that goes without pushing the row off the top.
  const rowRefs = useRef(new Map<string, HTMLButtonElement>());
  const tapRef = useRef<{ key: string; top: number } | null>(null);
  const toggleCategory = (key: string) => {
    const row = rowRefs.current.get(key);
    tapRef.current = row ? { key, top: row.getBoundingClientRect().top } : null;
    setOpenKey((current) => (current === key ? null : key));
  };
  useLayoutEffect(() => {
    const tap = tapRef.current;
    tapRef.current = null;
    const list = listRef.current;
    const row = tap && rowRefs.current.get(tap.key);
    if (!tap || !list || !row) return;
    list.scrollTop += row.getBoundingClientRect().top - tap.top;
    const panel = row.nextElementSibling;
    if (openKey !== tap.key || !panel) return;
    const listBox = list.getBoundingClientRect();
    const hiddenBelow = panel.getBoundingClientRect().bottom - listBox.bottom;
    const roomAbove = row.getBoundingClientRect().top - listBox.top;
    if (hiddenBelow > 0 && roomAbove > 0) {
      list.scrollBy({
        top: Math.min(hiddenBelow, roomAbove),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    }
  }, [openKey]);

  const hasContact = Boolean(telHref || lineHref);

  return (
    <div className="flex min-h-0 flex-1 flex-col md:hidden">
      {/* overflow-anchor: none: the rows are kept in place by hand above, not by the browser. */}
      <div ref={listRef} className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain [overflow-anchor:none]">
        <div className="px-5 pb-2 pt-4">
          <Link
            href={SEARCH_ENTRY_HREF}
            onClick={(event) => {
              onSearchEntryClick(event);
              onClose?.();
            }}
            className={`flex h-11 items-center gap-2 rounded-[10px] border border-[#DCE3EE] bg-[#F7F9FC] px-3 text-sm text-[#5B6577] ${FOCUS_RING}`}
          >
            <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6577" strokeWidth="1.8" strokeLinecap="round" className="shrink-0">
              <circle cx="11" cy="11" r="7" />
              <path d="M20 20l-3.5-3.5" />
            </svg>
            搜尋目的地或關鍵字
          </Link>
        </div>

        <ul className="flex flex-col text-base font-medium text-[#1C2433]">
          {navigation.categories.map((category) => {
            const options = category.submenu_enabled ? flyoutOptionsFor(category.key, navigation) : [];
            const href = category.redirect_url;

            if (options.length > 0) {
              const isExpanded = openKey === category.key;
              const panelId = `${SITE_MENU_ID}-${category.key}`;
              return (
                <li key={category.key}>
                  <button
                    ref={(el) => {
                      if (el) rowRefs.current.set(category.key, el);
                      else rowRefs.current.delete(category.key);
                    }}
                    type="button"
                    aria-expanded={isExpanded}
                    aria-controls={panelId}
                    onClick={() => toggleCategory(category.key)}
                    className={`${ROW_CLASS} ${isExpanded ? "font-bold text-[#0053E0]" : ""}`}
                  >
                    {category.display_name}
                    <Chevron direction={isExpanded ? "up" : "down"} active={isExpanded} />
                  </button>
                  <div
                    id={panelId}
                    hidden={!isExpanded}
                    className="flex flex-col gap-2.5 border-b border-[#EEF1F6] bg-[#F3F6FB] px-5 pb-[18px] pt-3.5"
                  >
                    {SUBMENU_HEADINGS[category.key] && (
                      <span className="text-xs font-medium text-[#5B6577]">{SUBMENU_HEADINGS[category.key]}</span>
                    )}
                    <ul className="grid grid-cols-2 gap-2 text-sm font-normal">
                      {options.map((option) => (
                        <li key={option.label} className="min-w-0">
                          <Link
                            href={option.href}
                            onClick={onClose}
                            className={`flex min-h-11 items-center rounded-[10px] border border-[#E3E8F0] bg-white px-3 py-2 leading-snug hover:text-[#0053E0] ${FOCUS_RING}`}
                          >
                            {option.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                    {href?.startsWith("/") && (
                      <Link
                        href={href}
                        onClick={onClose}
                        className={`flex min-h-11 items-center self-start rounded text-sm font-medium text-[#0053E0] ${FOCUS_RING}`}
                      >
                        查看全部{category.display_name} →
                      </Link>
                    )}
                  </div>
                </li>
              );
            }

            if (href && isExternalHref(href)) {
              return (
                <li key={category.key}>
                  <a href={href} target="_blank" rel="noopener noreferrer" onClick={onClose} className={ROW_CLASS}>
                    {category.display_name}
                    <span className="flex shrink-0 items-center gap-1.5 text-xs font-normal text-[#5B6577]">
                      另開網站
                      <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#8A94A6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
                      </svg>
                    </span>
                  </a>
                </li>
              );
            }

            return (
              <li key={category.key}>
                {href?.startsWith("/") ? (
                  <Link href={href} onClick={onClose} className={ROW_CLASS}>
                    {category.display_name}
                    <Chevron direction="right" />
                  </Link>
                ) : (
                  <a href={href || "#"} onClick={onClose} className={ROW_CLASS}>
                    {category.display_name}
                    <Chevron direction="right" />
                  </a>
                )}
              </li>
            );
          })}
        </ul>

        <div
          className={`flex grow flex-col gap-4 bg-[#F3F6FB] px-5 pt-3 ${
            hasContact ? "pb-4" : "pb-[calc(28px+env(safe-area-inset-bottom))]"
          }`}
        >
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={onClose}
              className={`flex min-h-11 items-center justify-between rounded text-[15px] font-medium text-[#1C2433] ${FOCUS_RING}`}
            >
              {item.label}
              <Chevron direction="right" />
            </Link>
          ))}
        </div>
      </div>
      {hasContact && (
        <div
          className={`grid shrink-0 gap-2.5 border-t border-[#E6EBF2] bg-white px-5 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 ${
            telHref && lineHref ? "grid-cols-2" : "grid-cols-1"
          }`}
        >
          {telHref && (
            <a
              href={telHref}
              className={`flex h-12 items-center justify-center gap-1.5 rounded-xl border border-[#0053E0] bg-white px-2 text-sm font-bold text-[#0053E0] ${FOCUS_RING}`}
            >
              <PhoneIcon size={16} stroke="#0053E0" className="shrink-0" />
              {footer?.phone}
            </a>
          )}
          {lineHref && (
            <a
              href={lineHref}
              target="_blank"
              rel="noopener noreferrer"
              className={`flex h-12 items-center justify-center gap-1.5 rounded-xl bg-[#06C755] px-2 text-sm font-bold text-white ${FOCUS_RING}`}
            >
              <LineIcon size={24} className="shrink-0 text-white" />
              <span className="sr-only">LINE </span>
              線上諮詢
            </a>
          )}
        </div>
      )}
    </div>
  );
}

function Chevron({ direction, active = false }: { direction: "up" | "down" | "right"; active?: boolean }) {
  const path = { up: "M6 15l6-6 6 6", down: "M6 9l6 6 6-6", right: "M9 6l6 6-6 6" }[direction];
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={active ? "#0053E0" : "#8A94A6"}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0"
    >
      <path d={path} />
    </svg>
  );
}
