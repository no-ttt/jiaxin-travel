"use client";

import { useCallback, useEffect, useId, useMemo, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { buildSearchHref, type SearchUrlState } from "@/components/search/searchUrl";
import { useNavigation } from "@/lib/api/hooks/useCms";
import type { TripZone } from "@/lib/api/types/trip";
import Dropdown from "@/components/ui/Dropdown";
import DatePicker, { formatIsoDate, toIsoDate } from "@/components/ui/DatePicker";
import { FILTER_SECTIONS, labelsToCodes } from "@/components/search/filters";

export type BannerSlide = {
  id: string;
  image: string | null;
  title: string;
  subtitle: string;
  linkUrl: string | null;
};

const AUTOPLAY_INTERVAL = 6000;
const TAB_TRANSITION_DURATION = 400;
/** Horizontal travel (px) that counts as a swipe on the hero (phones have no arrow buttons). */
const SWIPE_THRESHOLD = 40;

/** 1 → "01" for the phone hero's 「01 / 04」 counter. */
const pad2 = (n: number) => String(n).padStart(2, "0");

type SearchTab = {
  id: string;
  label: string;
  kind: "search" | "service";
};

const TABS: SearchTab[] = [
  { id: "group", label: "國外團體", kind: "search" },
  { id: "boutique", label: "嘉新主推", kind: "search" },
  { id: "theme", label: "主題旅遊", kind: "search" },
  { id: "custom", label: "客製包團", kind: "service" },
  { id: "flight", label: "機票", kind: "service" },
  { id: "visa", label: "簽證", kind: "service" },
];

/** Search tab → API zone. */
const TAB_ZONES: Record<string, TripZone> = {
  group: "overseas_group",
  boutique: "premium",
  theme: "theme_travel",
};

const SERVICE_CONTENT: Record<
  string,
  { icon: string; title: string; description: string; cta: string; href: string }
> = {
  custom: {
    icon: "/images/service-custom-icon.png",
    title: "專屬量身打造，不限人數、彈性成行！",
    description: "提供專屬行程規劃服務，由旅遊顧問協助安排交通、住宿與行程。",
    cta: "前往客製包團與需求填寫 →",
    href: "/custom-group",
  },
  flight: {
    icon: "/images/service-flight-icon.png",
    title: "即時查詢全球航班與優惠票價",
    description: "即將前往合作機票預訂系統，可查詢即時航班與票價資訊。",
    cta: "立即查詢全球機票 ↗",
    // Partner flight booking (Trip.com), link provided by Justin on 2026-10-07.
    href: "https://www.trip.com/t/8uGP2jIMeW2",
  },
  visa: {
    icon: "/images/service-visa-icon.png",
    title: "護照及簽證代辦服務",
    description: "提供各國簽證與護照代辦說明、所需準備文件、辦理流程及費用查詢。",
    cta: "查看護照與簽證代辦服務 →",
    href: "/visa-services",
  },
};

/** What the search tabs have filled in; 目的地／日期／天數 are shared by the three search tabs. */
type SearchDraft = {
  destination: string;
  keyword: string;
  themeId: number | null;
  dateFrom: string;
  dateTo: string;
  duration: string;
};

const EMPTY_DRAFT: SearchDraft = {
  destination: "",
  keyword: "",
  themeId: null,
  dateFrom: "",
  dateTo: "",
  duration: "",
};

/**
 * The search card's tab and fields are kept in sessionStorage as they change, so coming back to the
 * home page (e.g. 返回 from the results) shows the search as it was left. Per browser tab only.
 */
const DRAFT_STORAGE_KEY = "chtravels:home-search";

type StoredSearch = { tabId: string; draft: SearchDraft };

const readStoredSearch = () => {
  try {
    return window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
  } catch {
    return null;
  }
};

const writeStoredSearch = (value: StoredSearch) => {
  try {
    window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(value));
  } catch {
    // Storage full or blocked (private mode): the card simply starts empty next time.
  }
};

/** Nothing to subscribe to: the stored value is only read once, before the first edit. */
const subscribeToNothing = () => () => {};

/** The stored search, with anything stale or unknown dropped (past dates, removed options). */
function parseStoredSearch(raw: string | null): StoredSearch | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as Partial<StoredSearch> | null;
    const d: Partial<SearchDraft> = value?.draft ?? {};
    const today = toIsoDate(new Date());
    const str = (v: unknown) => (typeof v === "string" ? v : "");
    const dateFrom = str(d.dateFrom) >= today ? str(d.dateFrom) : "";
    const dateTo = dateFrom && str(d.dateTo) >= dateFrom ? str(d.dateTo) : "";
    const tab = TABS.find((t) => t.id === value?.tabId && t.kind === "search");
    return {
      tabId: tab?.id ?? TABS[0].id,
      draft: {
        destination: str(d.destination),
        keyword: str(d.keyword),
        themeId: typeof d.themeId === "number" ? d.themeId : null,
        dateFrom,
        dateTo,
        duration: DURATION_OPTIONS.includes(str(d.duration)) ? str(d.duration) : "",
      },
    };
  } catch {
    return null;
  }
}

/** "2026-12-19" → "12/19". */
const monthDay = (iso: string) => iso.slice(5).replace("-", "/");

/**
 * Phones: the date field is half a row wide, so a range leaves out a year that goes without saying:
 * this year's on the start, the start's on the end (「12/19 – 12/24」, 「12/26 – 2027/01/05」,
 * 「2027/01/05 – 01/10」). A start date alone reads 「2026/12/26 起」 (departing from that day on).
 */
function mobileDateLabel(from: string, to: string): string {
  if (!to) return `${formatIsoDate(from)} 起`;
  const thisYear = String(new Date().getFullYear());
  const start = from.startsWith(thisYear) ? monthDay(from) : formatIsoDate(from);
  const end = to.slice(0, 4) === from.slice(0, 4) ? monthDay(to) : formatIsoDate(to);
  return `${start} – ${end}`;
}

export default function Banner({ slides }: { slides: BannerSlide[] }) {
  const router = useRouter();
  const [activeIndex, setActiveIndex] = useState(0);
  // null until the visitor picks a tab or edits a field; until then the stored search (if any) shows.
  const [search, setSearch] = useState<StoredSearch | null>(null);
  const [pendingTabId, setPendingTabId] = useState<string | null>(null);

  // Read after hydration (the server has no sessionStorage, so its HTML is the empty card).
  const storedRaw = useSyncExternalStore(subscribeToNothing, readStoredSearch, () => null);
  const stored = useMemo(() => parseStoredSearch(storedRaw), [storedRaw]);
  const activeTabId = search?.tabId ?? stored?.tabId ?? TABS[0].id;
  const draft = search?.draft ?? stored?.draft ?? EMPTY_DRAFT;

  const updateDraft = (patch: Partial<SearchDraft>) => {
    const next = { tabId: activeTabId, draft: { ...draft, ...patch } };
    setSearch(next);
    writeStoredSearch(next);
  };

  // Every tab always shows, as in the design (嘉新主推 included, whatever its submenu toggle).
  const tabs = TABS;

  const activeTab = tabs.find((tab) => tab.id === activeTabId) ?? tabs[0];
  const pendingTab = pendingTabId ? tabs.find((tab) => tab.id === pendingTabId) : null;
  const isKindChange = pendingTab ? pendingTab.kind !== activeTab.kind : false;

  const handleTabClick = useCallback(
    (tabId: string) => {
      if (tabId === activeTabId || pendingTabId) return;
      // From here on the card runs on local state (the stored search is only the starting point).
      setSearch({ tabId: activeTabId, draft });
      setPendingTabId(tabId);
      // Remember the search tab (a service tab isn't a search to come back to).
      if (TABS.find((tab) => tab.id === tabId)?.kind === "search") writeStoredSearch({ tabId, draft });
      setTimeout(() => {
        setSearch((current) => ({ tabId, draft: current?.draft ?? draft }));
        setPendingTabId(null);
      }, TAB_TRANSITION_DURATION);
    },
    [activeTabId, pendingTabId, draft]
  );

  const goToPrev = useCallback(() => {
    setActiveIndex((index) => (index - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToNext = useCallback(() => {
    setActiveIndex((index) => (slides.length === 0 ? 0 : (index + 1) % slides.length));
  }, [slides.length]);

  useEffect(() => {
    if (slides.length === 0) return;
    // 「減少動態效果」: no autoplay; the arrows, dots and swipe still change slides.
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = setInterval(() => {
      if (!reducedMotion.matches) goToNext();
    }, AUTOPLAY_INTERVAL);
    return () => clearInterval(timer);
  }, [goToNext, activeIndex, slides.length]);

  // Touch swipe (phones hide the arrows); a mostly vertical drag is left to page scrolling.
  // The hero takes `touch-action: pan-y pinch-zoom`, so a sideways swipe isn't the browser's back gesture.
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const handleTouchStart = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || slides.length < 2) return;
    const touch = e.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goToNext();
    else goToPrev();
  };

  return (
    <section className="relative">
      {/* Phones: the photo gives way to the search card on shorter screens, so 「搜尋行程」 shows on the
          first screen (svh: the height with the browser's toolbars showing); at most 420px. It is a size
          container: under 300px tall the title keeps to two lines and the subtitle to one, so the text
          still fits above the card. */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-[520px] w-full overflow-hidden max-md:h-[clamp(240px,calc(100svh-436px),420px)] max-md:[container-type:size] max-md:touch-pan-y max-md:touch-pinch-zoom md:h-[560px] lg:h-[640px]"
      >
        {slides.length === 0 && (
          <div className="absolute inset-0 flex items-center justify-center bg-[#E0E3E8] text-sm text-[#94969C]">
            尚無 Banner 資料
          </div>
        )}
        {slides.map((slide, index) => (
          <div
            key={slide.id}
            aria-hidden={index !== activeIndex}
            className={`absolute inset-0 transition-opacity duration-700 ${
              index === activeIndex ? "opacity-100" : "pointer-events-none opacity-0"
            }`}
          >
            {slide.image ? (
              <Image
                src={slide.image}
                alt=""
                fill
                priority={index === 0}
                className="object-cover"
              />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center bg-[#0F1C36] text-sm text-white/60">
                無 Banner 圖片
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-tr from-[rgba(15,28,54,0.55)] via-[rgba(15,28,54,0.25)] to-transparent max-md:bg-[linear-gradient(0deg,rgba(6,18,42,0.74)_0px,rgba(6,18,42,0)_294px)]" />
            {/* Phones: the scrim is measured from the bottom (it fades out 294px up, as on the 420px photo),
                so a shorter photo keeps the same shade behind the text. */}
            <div
              className={`absolute inset-x-0 bottom-32 px-6 max-md:px-5 max-md:[text-shadow:0_1px_10px_rgba(6,18,42,0.35)] md:bottom-28 md:px-12 lg:bottom-36 lg:px-[170px] ${
                slide.linkUrl ? "max-md:bottom-[84px]" : "max-md:bottom-[70px]"
              }`}
            >
              <div className="max-w-[840px]">
                {slides.length > 1 && (
                  <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-white md:hidden">
                    {pad2(index + 1)} / {pad2(slides.length)}
                  </p>
                )}
                <h1 className="font-serif text-2xl font-bold leading-[1.45] tracking-[-0.023em] text-white max-md:line-clamp-3 max-md:break-keep max-md:text-[26px] max-md:leading-[1.35] max-md:tracking-normal max-md:[text-wrap:balance] max-md:[@container(max-height:299px)]:line-clamp-2 md:text-4xl lg:text-[52px]">
                  {slide.title}
                </h1>
                {/* Phones: when the subtitle runs to two lines it breaks between phrases (keep-all: at
                    punctuation and spaces only) into balanced lines, never leaving 「回憶。」 alone on the
                    second; break-word still wraps a phrase too long for a line. Cut to one line (short
                    photo), it keeps breaking anywhere, so that line holds as much as fits. */}
                <p className="mt-3 max-w-[620px] text-sm text-white/95 max-md:mt-2 max-md:line-clamp-2 max-md:leading-[1.6] max-md:text-white max-md:[overflow-wrap:break-word] max-md:[text-wrap:balance] max-md:[@container(min-height:300px)]:[word-break:keep-all] max-md:[@container(max-height:299px)]:line-clamp-1 md:text-base lg:text-lg">
                  {slide.subtitle}
                </p>
              </div>
            </div>
            {slide.linkUrl && (
              <>
                <Link
                  href={slide.linkUrl}
                  aria-label={slide.title || `Banner ${index + 1}`}
                  tabIndex={index === activeIndex ? undefined : -1}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="absolute inset-0 max-md:hidden"
                />
                {/* Phones: a site page (「/…」) opens in the same tab (a new tab on a phone has no way
                    back); the 「查看行程」 pill shows the photo can be tapped. */}
                <Link
                  href={slide.linkUrl}
                  aria-label={`查看行程：${slide.title || `Banner ${index + 1}`}`}
                  tabIndex={index === activeIndex ? undefined : -1}
                  {...(slide.linkUrl.startsWith("/")
                    ? {}
                    : { target: "_blank", rel: "noopener noreferrer" })}
                  className="absolute inset-0 md:hidden"
                >
                  <span
                    aria-hidden="true"
                    className="absolute bottom-11 right-5 flex h-8 items-center gap-1 rounded-full bg-white/95 px-3.5 text-[13px] font-bold text-[#0B1E3F] shadow-[0_4px_12px_rgba(6,18,42,0.25)]"
                  >
                    查看行程
                    <span className="text-[#0053E0]">→</span>
                  </span>
                </Link>
              </>
            )}
          </div>
        ))}

        {slides.length > 1 && (
          <>
            <button
              type="button"
              onClick={goToPrev}
              aria-label="上一張"
              className="absolute left-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm transition hover:bg-white max-md:hidden sm:left-8"
            >
              <svg width="24" height="24" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <path d="M22 14L16 20L22 26" stroke="#042B7B" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
            <button
              type="button"
              onClick={goToNext}
              aria-label="下一張"
              className="absolute right-4 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full bg-white/90 shadow-md backdrop-blur-sm transition hover:bg-white max-md:hidden sm:right-8"
            >
              <svg width="24" height="24" viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <path d="M18 14L24 20L18 26" stroke="#042B7B" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>

            {/* Phones: thin bars at the bottom left (design: left 20, bottom 54). Each button is a
                transparent 44×44 tap area ending just above the search card (which overlaps the
                hero's last 40px), its bar 14px up from the button's bottom edge. */}
            <div className="absolute bottom-6 left-1/2 z-10 flex -translate-x-1/2 gap-2 max-md:bottom-10 max-md:left-5 max-md:translate-x-0 max-md:gap-0">
              {slides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  aria-label={`前往第 ${index + 1} 張輪播圖`}
                  onClick={() => setActiveIndex(index)}
                  className={`h-2 cursor-pointer rounded-full transition-all max-md:flex max-md:h-11 max-md:w-11 max-md:items-end max-md:rounded-none max-md:bg-transparent max-md:pb-3.5 ${
                    index === activeIndex ? "w-6 bg-white" : "w-2 bg-white/50"
                  }`}
                >
                  <span
                    className={`h-[3px] rounded-full transition-all md:hidden ${
                      index === activeIndex ? "w-[22px] bg-white" : "w-2.5 bg-white/50"
                    }`}
                  />
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Phones: z-20 keeps the card's popups (天數 list, date sheet) above the video section's z-10
          「查看行程」 links below it; still under the header (z-50). data-floating-avoid: the floating
          LINE／回到頂部 buttons step aside while the card is at the bottom of the screen. */}
      <div
        data-floating-avoid
        className="relative z-10 mx-4 -mt-8 rounded-3xl bg-white shadow-[0px_12px_40px_-12px_rgba(24,72,150,0.1)] max-md:z-20 max-md:-mt-10 max-md:flex max-md:flex-col max-md:gap-3 max-md:rounded-2xl max-md:p-4 max-md:shadow-[0_10px_30px_rgba(15,40,90,0.14)] md:mx-8 md:-mt-14 lg:mx-[120px] lg:-mt-14"
      >
        {/* Tabs share the row evenly (all 6 in one row from md). Phones: two rows of three pills, so
            every tab shows; the 10px row gap leaves room for each pill's 44px tap area. */}
        <div className="grid grid-cols-3 overflow-hidden rounded-t-3xl border-b border-slate-200 bg-slate-50 max-md:gap-x-2 max-md:gap-y-2.5 max-md:overflow-visible max-md:rounded-none max-md:border-b-0 max-md:bg-transparent md:grid-cols-6">
          {tabs.map((tab) => {
            const isActive = tab.id === activeTab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => handleTabClick(tab.id)}
                aria-pressed={isActive}
                className={`min-w-0 cursor-pointer whitespace-nowrap px-2 py-3 text-center text-sm font-medium tracking-[0.0938em] max-md:relative max-md:h-[34px] max-md:rounded-full max-md:px-1 max-md:py-0 max-md:text-sm max-md:tracking-normal max-md:after:absolute max-md:after:inset-x-0 max-md:after:-inset-y-[5px] max-md:after:content-[''] md:py-4 md:text-base ${
                  isActive
                    ? "border-b-[3px] border-[#0053E0] bg-[#ECF1FA] font-bold text-[#002366] max-md:border-0 max-md:bg-[#0053E0] max-md:text-white"
                    : "text-slate-500 hover:text-slate-700 max-md:border max-md:border-[#DCE3EE] max-md:bg-white max-md:font-normal max-md:text-[#3A4557]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div
          className={`transition-opacity duration-[400ms] ease-in-out ${
            isKindChange ? "opacity-0" : "opacity-100"
          }`}
        >
          {activeTab.kind === "search" ? (
            // One panel for the three search tabs: what's filled in stays when switching between them.
            <SearchPanel
              keywordVariant={activeTab.id}
              isKeywordFading={Boolean(pendingTab) && !isKindChange}
              draft={draft}
              onDraftChange={updateDraft}
              onSearch={(state) => router.push(buildSearchHref({ ...state, zone: TAB_ZONES[activeTab.id] }))}
            />
          ) : (
            <ServicePanel {...SERVICE_CONTENT[activeTab.id]} />
          )}
        </div>
      </div>
    </section>
  );
}

function SearchPanel({
  keywordVariant,
  isKeywordFading,
  draft,
  onDraftChange,
  onSearch,
}: {
  keywordVariant: string;
  isKeywordFading: boolean;
  draft: SearchDraft;
  onDraftChange: (patch: Partial<SearchDraft>) => void;
  onSearch: (state: Partial<SearchUrlState>) => void;
}) {
  const { destination, keyword, themeId, dateFrom, dateTo, duration } = draft;

  const handleSearch = () =>
    onSearch({
      destination,
      // 嘉新主推 has a fixed (disabled) keyword; 主題旅遊 picks a theme instead of typing.
      keyword: keywordVariant === "group" ? keyword : "",
      themeId: keywordVariant === "theme" ? themeId : null,
      dateFrom,
      dateTo,
      // Same 天數 options as the search page's filter, so it shows there as a ticked box.
      filters: labelsToCodes(new Set(duration ? [duration] : [])),
    });

  return (
    <div className="flex flex-col gap-8 rounded-b-3xl px-6 py-8 max-md:gap-3 max-md:rounded-none max-md:p-0 md:px-12">
      <div className="grid grid-cols-1 gap-8 max-md:gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-4 max-md:gap-3">
          <SearchField
            label="地區／目的地"
            placeholder="輸入目的地（國家、地區或城市）"
            value={destination}
            onChange={(value) => onDraftChange({ destination: value })}
          />
          <div
            className={`transition-opacity duration-[400ms] ease-in-out ${
              isKeywordFading ? "opacity-0" : "opacity-100"
            }`}
          >
            {keywordVariant === "theme" ? (
              <ThemeDropdownField value={themeId} onChange={(id) => onDraftChange({ themeId: id })} />
            ) : keywordVariant === "boutique" ? (
              <>
                <SearchField label="關鍵字" placeholder="嘉新主推" value="" disabled className="max-md:hidden" />
                {/* Phones: say what this tab searches instead of showing a greyed-out field. */}
                <p className="flex items-center gap-2 rounded-[10px] bg-[#F3F6FB] px-3 py-2.5 text-[13px] leading-[1.5] text-[#3A4557] md:hidden">
                  <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="#0053E0" className="shrink-0">
                    <path d="M12 2.5l2.8 6 6.5.7-4.9 4.4 1.4 6.4L12 16.8 6.2 20l1.4-6.4L2.7 9.2l6.5-.7z" />
                  </svg>
                  只搜尋嘉新精選主推行程
                </p>
              </>
            ) : (
              <SearchField
                label="關鍵字"
                placeholder="輸入關鍵字（例如：溫泉、賞楓）"
                value={keyword}
                onChange={(value) => onDraftChange({ keyword: value })}
              />
            )}
          </div>
        </div>
        {/* Phones: 日期 and 天數 share a row, keeping the card short enough for 「搜尋行程」 to show on
            the first screen. */}
        <div className="flex flex-col gap-4 max-md:grid max-md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] max-md:gap-2.5">
          <div className={SEARCH_ROW_CLASS}>
            <span className={SEARCH_LABEL_CLASS}>出發日期區間</span>
            <DatePicker
              mode="range"
              from={dateFrom}
              to={dateTo}
              min={toIsoDate(new Date())}
              align="right"
              onChange={({ from, to }) => onDraftChange({ dateFrom: from, dateTo: to })}
              triggerClassName="flex w-full cursor-pointer items-center rounded-[10px] border border-slate-200 bg-slate-50 px-4 py-3 text-left text-sm max-md:h-11 max-md:border-[#C9D2DF] max-md:bg-[#F7F9FC] max-md:px-3 max-md:py-0 max-md:text-base data-[open]:border-[#0053E0]"
            >
              <span
                className={`truncate ${
                  dateFrom ? "text-slate-700 max-md:text-[#1C2433]" : "text-[#888888] max-md:text-[#6B7588]"
                }`}
              >
                {dateFrom ? (
                  <>
                    <span className="max-md:hidden">
                      {`${formatIsoDate(dateFrom)} – ${dateTo ? formatIsoDate(dateTo) : ""}`}
                    </span>
                    <span className="md:hidden">{mobileDateLabel(dateFrom, dateTo)}</span>
                  </>
                ) : (
                  <>
                    <span className="max-md:hidden">選擇出發日期區間</span>
                    <span className="md:hidden">選擇日期</span>
                  </>
                )}
              </span>
            </DatePicker>
          </div>
          <div className={SEARCH_ROW_CLASS}>
            <span className={SEARCH_LABEL_CLASS}>旅行天數</span>
            <div className={`${DROPDOWN_BOX_CLASS} ${DROPDOWN_LIST_RIGHT_CLASS}`}>
              <Dropdown
                placeholder="選擇天數"
                options={DURATION_OPTIONS}
                value={duration}
                onChange={(value) => onDraftChange({ duration: value })}
                clearLabel="不限"
              />
            </div>
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={handleSearch}
        className="flex h-12 cursor-pointer items-center justify-center gap-3 rounded-xl bg-[#0053E0] text-lg font-bold uppercase tracking-wide text-white transition hover:bg-[#0044b8] max-md:gap-2 max-md:text-base max-md:tracking-normal"
      >
        <Image src="/images/search-icon.svg" alt="" width={24} height={24} className="max-md:h-[18px] max-md:w-[18px]" />
        搜尋行程
      </button>
    </div>
  );
}

function ServicePanel({
  icon,
  title,
  description,
  cta,
  href,
}: {
  icon: string;
  title: string;
  description: string;
  cta: string;
  href: string;
}) {
  const router = useRouter();
  // External services (e.g. the flight booking partner) open in a new tab.
  const handleClick = () =>
    /^https?:\/\//.test(href) ? window.open(href, "_blank", "noopener,noreferrer") : router.push(href);

  return (
    <div className="flex flex-col items-center justify-center gap-6 rounded-b-3xl px-6 py-8 max-md:gap-4 max-md:rounded-none max-md:px-0 max-md:pb-0 max-md:pt-1 md:px-12">
      <div className="flex w-full items-center justify-center gap-4 sm:gap-6">
        <Image
          src={icon}
          alt=""
          width={80}
          height={80}
          className="h-16 w-16 shrink-0 sm:h-20 sm:w-20"
        />
        <div className="flex flex-col gap-2">
          <p className="text-base font-bold leading-snug text-[#002366] sm:text-lg">{title}</p>
          <p className="text-sm leading-relaxed text-slate-600">{description}</p>
        </div>
      </div>

      <button
        type="button"
        onClick={handleClick}
        className="flex h-12 w-full cursor-pointer items-center justify-center rounded-xl bg-[#0053E0] px-6 text-base font-bold text-white transition hover:bg-[#0044b8]"
      >
        {cta}
      </button>
    </div>
  );
}

/** Label beside its field; phones stack the label above the field (design). */
const SEARCH_ROW_CLASS = "flex items-center gap-4 max-md:flex-col max-md:items-stretch max-md:gap-1.5";

const SEARCH_LABEL_CLASS =
  "w-24 shrink-0 text-sm font-medium uppercase tracking-wide text-slate-600 max-md:w-auto max-md:text-[13px] max-md:leading-[18px] max-md:tracking-normal max-md:text-[#4A5568] md:w-28";

/** Wraps a Dropdown; on phones its button matches the 44px, 16px-text fields. */
const DROPDOWN_BOX_CLASS =
  "min-w-0 flex-1 max-md:[&>div>button]:h-11 max-md:[&>div>button]:rounded-[10px] max-md:[&>div>button]:bg-[#F7F9FC] max-md:[&>div>button]:px-3 max-md:[&>div>button]:text-base";

/** Phones: the 天數 field is half a row, so its list lines up with the right edge, at least 160px wide. */
const DROPDOWN_LIST_RIGHT_CLASS =
  "max-md:[&_[data-dropdown-list]]:left-auto max-md:[&_[data-dropdown-list]]:w-[max(100%,160px)]";

const DURATION_OPTIONS = FILTER_SECTIONS.find((section) => section.id === "duration")?.options ?? [];

function ThemeDropdownField({
  value,
  onChange,
}: {
  value: number | null;
  onChange: (themeId: number | null) => void;
}) {
  // Visible themes from 產品分類設定 (public navigation API).
  const { data: navigation } = useNavigation();
  const themes = navigation?.themes ?? [];
  const category = themes.find((theme) => theme.id === value)?.name ?? "";

  return (
    <div className={SEARCH_ROW_CLASS}>
      {/* Phones name what the list holds; the desktop design keeps 關鍵字. */}
      <span className={SEARCH_LABEL_CLASS}>
        <span className="max-md:hidden">關鍵字</span>
        <span className="md:hidden">旅遊主題</span>
      </span>
      <div className={DROPDOWN_BOX_CLASS}>
        <Dropdown
          placeholder="選擇主題分類"
          options={themes.map((theme) => theme.name)}
          value={category}
          onChange={(name) => onChange(themes.find((theme) => theme.name === name)?.id ?? null)}
          clearLabel="不限"
        />
      </div>
    </div>
  );
}

function SearchField({
  label,
  placeholder,
  disabled = false,
  value,
  onChange,
  className = "",
}: {
  label: string;
  placeholder: string;
  disabled?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  /** Extra classes on the row (e.g. to hide it at one breakpoint). */
  className?: string;
}) {
  const id = useId();
  return (
    <div className={`${SEARCH_ROW_CLASS} ${className}`}>
      <label htmlFor={id} className={SEARCH_LABEL_CLASS}>
        {label}
      </label>
      <input
        id={id}
        type="text"
        placeholder={placeholder}
        disabled={disabled}
        value={value}
        onChange={onChange ? (e) => onChange(e.target.value) : undefined}
        // Phones: 44px tall; 16px text so iOS Safari doesn't zoom in on focus.
        className={`min-w-0 flex-1 rounded-[10px] border px-4 py-3 text-sm focus:outline-none max-md:h-11 max-md:flex-none max-md:px-3 max-md:py-0 max-md:text-base ${
          disabled
            ? "cursor-not-allowed border-[#D9DADD] bg-[#EAEBED] text-[#94969C] placeholder:text-[#94969C]"
            : "border-slate-200 bg-slate-50 text-slate-700 placeholder:text-[#888888] focus:border-[#0053E0] max-md:border-[#C9D2DF] max-md:bg-[#F7F9FC] max-md:text-[#1C2433] max-md:placeholder:text-[#6B7588]"
        }`}
      />
    </div>
  );
}
