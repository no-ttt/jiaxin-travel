import type { PublicCollection } from "@/lib/api/types/collection";
import { DEFAULT_BUTTON_COLOR, DEFAULT_THEME_COLOR } from "./colors";

/** Hero per the 主題集合頁 design: theme color as an 85% overlay on the hero image (or solid without one). */
export default function ThemeHero({
  collection,
  themeName,
}: {
  collection: PublicCollection;
  themeName: string | null;
}) {
  const themeColor = collection.theme_color ?? DEFAULT_THEME_COLOR;
  const heroUrl = collection.hero ? (collection.hero.variants.hero ?? collection.hero.url) : null;

  return (
    <div
      className="relative flex flex-col items-start gap-[18px] overflow-hidden border-b border-[#292433] bg-cover bg-center px-5 pb-8 pt-9 md:flex-row md:items-center md:justify-between md:gap-8 md:px-[100px] md:pb-[60px] md:pt-20"
      style={{ backgroundColor: themeColor, backgroundImage: heroUrl ? `url(${heroUrl})` : undefined }}
    >
      {heroUrl && <div className="absolute inset-0 opacity-85" style={{ backgroundColor: themeColor }} />}

      <div className="relative flex max-w-[720px] flex-col gap-3 md:gap-4">
        <span className="text-[13px] font-bold tracking-[0.1538em] text-[#14D7B6] max-md:text-xs max-md:tracking-[0.15em]">
          主題旅遊{themeName ? `　/　${themeName}` : ""}
        </span>
        <h1 className="font-serif text-4xl font-black leading-tight text-white max-md:text-[30px] max-md:font-bold max-md:leading-[1.3] md:text-[48px] md:leading-[56px]">
          {collection.title}
        </h1>
        {collection.subtitle && (
          <p className="text-sm leading-[1.6] text-[#A29DB0] max-md:leading-[1.7] max-md:text-[#C4BFD0] md:text-base md:leading-[26px]">
            {collection.subtitle}
          </p>
        )}
      </div>

      {collection.tag_text && (
        <>
          <div
            className="relative flex h-12 min-w-[184px] shrink-0 items-center justify-center rounded-xl px-5 max-md:hidden"
            style={{ backgroundColor: collection.button_color ?? DEFAULT_BUTTON_COLOR }}
          >
            <span className="text-[13px] font-medium leading-[1.4em] text-white">{collection.tag_text}</span>
          </div>
          {/* Phones: a solid button-colored block above the list reads as a button (and does nothing
              when tapped), so the selling point is an outlined label here instead. */}
          <p className="relative flex min-h-8 items-center gap-1.5 rounded-full border border-white/35 bg-white/10 px-3 py-1 text-[13px] font-medium leading-[1.4] text-white md:hidden">
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#14D7B6"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="shrink-0"
            >
              <path d="M5 12.5l4.5 4.5L19 7.5" />
            </svg>
            {collection.tag_text}
          </p>
        </>
      )}
    </div>
  );
}
