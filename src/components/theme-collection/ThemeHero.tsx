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
  const tagColor = collection.button_color ?? DEFAULT_BUTTON_COLOR;
  const heroUrl = collection.hero ? (collection.hero.variants.hero ?? collection.hero.url) : null;

  return (
    <div
      className="relative flex flex-col items-start gap-[18px] overflow-hidden border-b border-[#292433] bg-cover bg-center px-5 pb-8 pt-9 md:flex-row md:items-center md:justify-between md:gap-8 md:px-[100px] md:pb-[60px] md:pt-20"
      style={{ backgroundColor: themeColor, backgroundImage: heroUrl ? `url(${heroUrl})` : undefined }}
    >
      {heroUrl && <div className="absolute inset-0 opacity-85" style={{ backgroundColor: themeColor }} />}

      <div className="relative flex max-w-[720px] flex-col gap-3 md:gap-4">
        <span className="text-[13px] font-bold tracking-[0.1538em] text-[#14D7B6] max-md:text-xs">
          主題旅遊{themeName ? `　/　${themeName}` : ""}
        </span>
        <h1 className="font-serif text-4xl font-black leading-tight text-white max-md:text-[26px] max-md:leading-[1.3] md:text-[48px] md:leading-[56px]">
          {collection.title}
        </h1>
        {/* Phones: the tag sits between the title and the subtitle (desktop: at the right, below). */}
        {collection.tag_text && (
          <div
            className="flex min-h-9 max-w-full items-center justify-center self-start rounded-[10px] px-3 py-1.5 text-center md:hidden"
            style={{ backgroundColor: tagColor }}
          >
            <span className="text-[13px] font-medium leading-[1.4em] text-white">{collection.tag_text}</span>
          </div>
        )}
        {collection.subtitle && (
          <p className="text-sm leading-[1.6] text-[#A29DB0] max-md:leading-[1.7] md:text-base md:leading-[26px]">
            {collection.subtitle}
          </p>
        )}
      </div>

      {collection.tag_text && (
        <div
          className="relative flex h-12 min-w-[184px] shrink-0 items-center justify-center rounded-xl px-5 max-md:hidden"
          style={{ backgroundColor: tagColor }}
        >
          <span className="text-[13px] font-medium leading-[1.4em] text-white">{collection.tag_text}</span>
        </div>
      )}
    </div>
  );
}
