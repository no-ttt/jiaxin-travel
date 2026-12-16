"use client";

import { useEffect, useState } from "react";

type IconProps = { className?: string };

function FlightIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M13.3643 9.52749L14.7993 16.0649C14.879 16.4636 14.7196 16.7825 14.4007 17.0216L14.0021 17.1811C13.6034 17.3406 13.2048 17.2608 12.9656 16.9419L10.1753 12.7165L7.78351 14.311V16.7027L6.98625 17.5L5.39175 15.1082L3 13.5137L3.79725 12.7165H6.189L7.78351 10.3247L3.55808 7.53436C3.23918 7.29519 3.15945 6.89656 3.3189 6.49794L3.55808 6.09931C3.71753 5.78041 4.03643 5.62096 4.43505 5.70069L10.9725 7.13574L13.7629 4.34536C14.9588 3.14948 16.5533 2.75086 17.3505 3.14948C17.7491 3.94674 17.3505 5.54124 16.1546 6.73711L13.3643 9.52749Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HighlightsIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 2.5L11.8 7.2L16.5 9L11.8 10.8L10 15.5L8.2 10.8L3.5 9L8.2 7.2L10 2.5Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DailyIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5.2 5.2C6.4 5.2 7.4 4.2 7.4 3C7.4 1.8 6.4 1 5.2 1C4 1 3 1.8 3 3C3 4.2 4 5.2 5.2 5.2ZM14.8 19C16 19 17 18 17 16.8C17 15.6 16 14.6 14.8 14.6C13.6 14.6 12.6 15.6 12.6 16.8C12.6 18 13.6 19 14.8 19Z"
        stroke="currentColor"
        strokeWidth="1.4"
      />
      <path
        d="M5 5.5C6 9 13.5951 4.69015 15.5 8.5C17.4049 12.3098 8.5 13 8 15C7.5 17 9.5 18 12.5 17.5"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeDasharray="2.5 2.5"
      />
    </svg>
  );
}

function NoticeIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M10 17C13.866 17 17 13.866 17 10C17 6.13401 13.866 3 10 3C6.13401 3 3 6.13401 3 10C3 13.866 6.13401 17 10 17Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M10 8.4998V13.9998M10 5.7998H10.01"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShareIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M7 10.5L14.5 5M7 9.5L14.5 15" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M5 12C6.10457 12 7 11.1046 7 10C7 8.89543 6.10457 8 5 8C3.89543 8 3 8.89543 3 10C3 11.1046 3.89543 12 5 12Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M15.5 6.5C16.6046 6.5 17.5 5.60457 17.5 4.5C17.5 3.39543 16.6046 2.5 15.5 2.5C14.3954 2.5 13.5 3.39543 13.5 4.5C13.5 5.60457 14.3954 6.5 15.5 6.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M15.5 17.5C16.6046 17.5 17.5 16.6046 17.5 15.5C17.5 14.3954 16.6046 13.5 15.5 13.5C14.3954 13.5 13.5 14.3954 13.5 15.5C13.5 16.6046 14.3954 17.5 15.5 17.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
      />
    </svg>
  );
}

function PrintIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path d="M5 2.5H11.5L15.5 6.5V17.5H5V2.5Z" stroke="currentColor" strokeWidth="1.5" />
      <path
        d="M11.5 2.5V6.5H15.5M7.5 11H13M7.5 14H12"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function TopIcon({ className }: IconProps) {
  return (
    <svg viewBox="0 0 20 20" fill="none" aria-hidden="true" className={className}>
      <path
        d="M5 12L10 7L15 12"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/** Images below the fold are lazy-loaded; switch them to eager so they're fetched before printing. */
function loadAllImages(): HTMLImageElement[] {
  const images = Array.from(document.images);
  images.forEach((img) => {
    if (img.loading === "lazy") img.loading = "eager";
  });
  return images;
}

/** 列印 PDF: wait (up to 10s) until every photo has loaded, so none comes out blank. */
async function printWithAllImages() {
  const pending = loadAllImages()
    .filter((img) => !img.complete)
    .map(
      (img) =>
        new Promise<void>((resolve) => {
          img.addEventListener("load", () => resolve(), { once: true });
          img.addEventListener("error", () => resolve(), { once: true });
        }),
    );
  await Promise.race([Promise.all(pending), new Promise((resolve) => setTimeout(resolve, 10_000))]);
  window.print();
}

/** `phoneLabel`: the phone section bar uses each section's own heading (the flights one is 航程資訊). */
const ANCHORS = [
  { id: "flights", label: "航班資訊", phoneLabel: "航程資訊", Icon: FlightIcon },
  { id: "highlights", label: "行程特色", phoneLabel: "行程特色", Icon: HighlightsIcon },
  { id: "daily", label: "每日安排", phoneLabel: "每日安排", Icon: DailyIcon },
  { id: "notice", label: "訂購須知", phoneLabel: "訂購須知", Icon: NoticeIcon },
] as const;

function AnchorButton({
  Icon,
  label,
  onClick,
  roundedClass = "",
}: {
  Icon: (props: IconProps) => React.ReactElement;
  label: string;
  onClick: () => void;
  roundedClass?: string;
}) {
  return (
    <div className="group relative flex justify-end">
      {/* Visual hover tooltip only; the button itself carries the name for screen readers. */}
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute right-full top-1/2 z-20 -mr-px flex h-[50px] -translate-y-1/2 items-center whitespace-nowrap rounded-l-[10px] bg-[#086BD1] px-4 text-[13px] font-medium text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100`}
      >
        {label}
      </span>
      <button
        type="button"
        onClick={onClick}
        aria-label={label === "TOP" ? "回到頂部" : label}
        className={`relative z-10 flex h-[50px] w-14 shrink-0 cursor-pointer items-center justify-center text-[#535F71] transition-colors group-hover:rounded-none group-hover:bg-[#0053E0] group-hover:text-white ${roundedClass}`}
      >
        <Icon className="h-5 w-5" />
      </button>
    </div>
  );
}

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
};

const handleShare = async () => {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({ title: document.title, url: window.location.href });
      return;
    } catch {
      // user cancelled or share failed, fall back to clipboard
    }
  }
  if (typeof navigator !== "undefined" && navigator.clipboard) {
    await navigator.clipboard.writeText(window.location.href);
    window.alert("行程連結已複製");
  }
};

/**
 * Phones (< 768px): the side rail's section shortcuts as a bar that sticks under the header.
 * The section currently in view is highlighted. `ids` lists the sections the trip actually has.
 */
export function MobileSectionNav({ ids }: { ids: string[] }) {
  const anchors = ANCHORS.filter((anchor) => ids.includes(anchor.id));
  const [activeId, setActiveId] = useState<string | null>(null);
  // Stable dependency: the parent passes a new array on every render.
  const idsKey = ids.join(",");

  useEffect(() => {
    const sectionIds = idsKey.split(",");
    let frame = 0;
    const update = () => {
      frame = 0;
      // A section counts as current once its top passes just under the header + this bar.
      const line =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-height") || "0") + 64;
      let current: string | null = null;
      for (const id of sectionIds) {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        if (top !== undefined && top <= line) current = id;
      }
      setActiveId(current);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const stop = () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
    };
    // The bar only shows below 768px (md:hidden): track the scroll only while it can be seen.
    const phone = window.matchMedia("(max-width: 767.98px)");
    const sync = () => {
      if (!phone.matches) return stop();
      window.addEventListener("scroll", onScroll, { passive: true });
      onScroll(); // the page may open already scrolled (back navigation, #hash)
    };
    sync();
    phone.addEventListener("change", sync);
    return () => {
      phone.removeEventListener("change", sync);
      stop();
    };
  }, [idsKey]);

  if (anchors.length === 0) return null;
  return (
    <nav
      aria-label="行程內容"
      className="sticky top-[var(--header-height)] z-30 flex border-y border-[#E3E8F0] bg-white px-2 md:hidden print:hidden"
    >
      {anchors.map((anchor) => {
        const active = anchor.id === activeId;
        return (
          <button
            key={anchor.id}
            type="button"
            onClick={() => scrollToSection(anchor.id)}
            aria-current={active ? "location" : undefined}
            className={`relative flex h-12 min-w-0 flex-1 cursor-pointer items-center justify-center whitespace-nowrap px-1 text-sm transition-colors ${
              active ? "font-bold text-[#0053E0]" : "font-medium text-[#3A4557]"
            }`}
          >
            {anchor.phoneLabel}
            <span
              aria-hidden="true"
              className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full ${active ? "bg-[#0053E0]" : "bg-transparent"}`}
            />
          </button>
        );
      })}
    </nav>
  );
}

/** Phones (< 768px): 分享行程 and 列印 PDF from the side rail, as two buttons above the service box. */
export function MobileTripActions() {
  const buttonClass =
    "flex h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] border border-[#DCE3EE] bg-white text-sm text-[#1C2433] transition hover:bg-slate-50";
  return (
    <div className="grid grid-cols-2 gap-2.5 md:hidden print:hidden">
      <button type="button" onClick={handleShare} className={buttonClass}>
        <ShareIcon className="h-[18px] w-[18px]" />
        分享行程
      </button>
      <button type="button" onClick={printWithAllImages} className={buttonClass}>
        <PrintIcon className="h-[18px] w-[18px]" />
        列印 PDF
      </button>
    </div>
  );
}

export default function StickySideAnchor() {
  // Ctrl/⌘+P skips the button: at least start loading the lazy photos (the browser won't wait for them).
  useEffect(() => {
    window.addEventListener("beforeprint", loadAllImages);
    return () => window.removeEventListener("beforeprint", loadAllImages);
  }, []);

  return (
    <div className="fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 print:!hidden flex-col rounded-l-[18px] border border-r-0 border-[#E0E3E8] bg-[#FAFAFA] shadow-[0px_10px_28px_0px_rgba(5,20,41,0.08)] lg:flex">
      {ANCHORS.map((anchor, index) => (
        <AnchorButton
          key={anchor.id}
          Icon={anchor.Icon}
          label={anchor.label}
          onClick={() => scrollToSection(anchor.id)}
          roundedClass={index === 0 ? "rounded-tl-[18px]" : undefined}
        />
      ))}
      <AnchorButton Icon={ShareIcon} label="分享行程" onClick={handleShare} />
      <AnchorButton Icon={PrintIcon} label="列印 PDF" onClick={printWithAllImages} />
      <AnchorButton
        Icon={TopIcon}
        label="TOP"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        roundedClass="rounded-bl-[18px]"
      />
    </div>
  );
}
