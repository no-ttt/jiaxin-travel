import { useId } from "react";
import Image from "next/image";
import type { JourneyLayout, JourneyStory } from "./data";

const ASPECT_BY_LAYOUT: Record<JourneyLayout, string> = {
  hero: "aspect-[760/420]",
  tall: "aspect-[416/420]",
  small: "aspect-[376/320]",
  wide: "aspect-[800/320]",
};

/** Hover content inset and type sizes per card size (Figma: Journey Share Card, State=Hover). */
const HOVER_BY_LAYOUT: Record<JourneyLayout, { inset: string; title: string; quote: string }> = {
  hero: { inset: "inset-x-7 bottom-5", title: "text-[19px]", quote: "text-sm" },
  tall: { inset: "inset-x-6 bottom-[22px]", title: "text-lg", quote: "text-[13px]" },
  small: { inset: "inset-x-[22px] bottom-[22px]", title: "text-[17px]", quote: "text-[13px]" },
  wide: { inset: "inset-x-[26px] bottom-[22px]", title: "text-lg", quote: "text-[13px]" },
};

/**
 * md+: the photo fills the card and the text shows on hover.
 * Phones (no hover): a fixed-height photo with the title／rating／quote always shown below it;
 * "hero" cards span the full width, the rest sit two per row (see JourneyGallery).
 */
export default function JourneyCard({ story, onOpen }: { story: JourneyStory; onOpen: () => void }) {
  const hover = HOVER_BY_LAYOUT[story.layout];
  const isHero = story.layout === "hero";
  const cover = story.cover;
  const mediaClass =
    "object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]";
  const quoteId = useId();

  return (
    <button
      type="button"
      onClick={onOpen}
      aria-label={`開啟 ${story.title} 相簿`}
      aria-describedby={story.quote ? quoteId : undefined}
      className={`group relative w-full cursor-pointer overflow-hidden rounded-3xl border border-white text-left shadow-[0px_8px_20px_0px_rgba(5,18,36,0.08)] transition-shadow duration-300 hover:shadow-[0px_14px_28px_0px_rgba(5,18,36,0.18)] ${ASPECT_BY_LAYOUT[story.layout]} max-md:flex max-md:aspect-auto max-md:flex-col max-md:rounded-none max-md:border-0 max-md:shadow-none lg:aspect-auto lg:h-full ${
        isHero ? "max-md:gap-2.5" : "max-md:gap-1.5"
      }`}
    >
      {/* Phones: the photo box; md+: dissolves so the media fills the whole card as before. */}
      <div
        className={`relative w-full shrink-0 overflow-hidden md:contents ${
          isHero ? "h-[220px] rounded-2xl" : "mb-1 h-[210px] rounded-[14px]"
        }`}
      >
        {cover?.imageUrl ? (
          <Image
            src={cover.imageUrl}
            alt={story.title}
            fill
            // Phones show non-hero cards two per row.
            sizes={isHero ? "(min-width: 1024px) 50vw, 100vw" : "(min-width: 1024px) 50vw, (min-width: 768px) 100vw, 50vw"}
            className={mediaClass}
          />
        ) : cover?.videoUrl ? (
          <video
            src={cover.videoUrl}
            muted
            playsInline
            preload="metadata"
            className={`absolute inset-0 h-full w-full ${mediaClass}`}
          />
        ) : null}

        <div className="absolute inset-0 bg-gradient-to-b from-[rgba(3,8,15,0.05)] via-[rgba(3,8,15,0.08)] via-52% to-[rgba(3,8,15,0.78)] opacity-0 transition-opacity duration-300 group-hover:opacity-100 max-md:hidden" />

        {cover?.isVideo && (
          <div
            className={`absolute left-5 top-5 flex h-10 w-10 items-center justify-center rounded-full border border-white/80 bg-white max-md:left-2.5 max-md:top-2.5 max-md:size-[30px] max-md:border-0 max-md:bg-white/95 ${
              isHero ? "max-md:hidden" : ""
            }`}
          >
            <Image
              src="/images/journey-play-badge.svg"
              alt=""
              width={18}
              height={18}
              className="max-md:size-[14px]"
            />
          </div>
        )}
        {/* Phones: the hero card labels its video with a "影片" pill instead of the round badge. */}
        {isHero && cover?.isVideo && (
          <span className="absolute left-3 top-3 flex h-[30px] items-center gap-1.5 rounded-full bg-white/[0.94] pl-1 pr-2.5 text-xs font-bold text-[#0B1E3F] md:hidden">
            <span className="flex size-[22px] items-center justify-center rounded-full bg-[#0053E0]">
              <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M7 4v16l13-8z" />
              </svg>
            </span>
            影片
          </span>
        )}

        {isHero && (
          <span className="absolute bottom-3 right-3 flex h-7 items-center rounded-full bg-[rgba(6,18,42,0.72)] px-2.5 text-xs font-medium text-white md:hidden">
            開啟旅程相簿 →
          </span>
        )}
      </div>

      <div
        className={`absolute ${hover.inset} flex translate-y-1 flex-col gap-2 text-white opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 max-md:hidden`}
      >
        <span className={`truncate font-bold leading-[1.45em] ${hover.title}`}>{story.title}</span>
        {story.quote && <p className={`line-clamp-2 leading-[1.45em] ${hover.quote}`}>{story.quote}</p>}
        <div className="flex items-center justify-between gap-4 pt-5 text-[13px] leading-[1.45em] tracking-[0.1231em]">
          <span className="font-semibold">{story.rating}</span>
          <span className="shrink-0 font-medium">開啟旅程相簿 →</span>
        </div>
      </div>

      {/* Phones: text under the photo. */}
      {isHero ? (
        <span className="flex items-start justify-between gap-3 md:hidden">
          <span className="min-w-0 text-[15px] font-bold leading-[1.45] text-[#1C2433]">{story.title}</span>
          {story.rating && (
            <span className="shrink-0 text-[13px] leading-[1.6] tracking-[1px] text-[#C98F00]">{story.rating}</span>
          )}
        </span>
      ) : (
        <>
          <span className="text-sm font-bold leading-[1.45] text-[#1C2433] md:hidden">{story.title}</span>
          {story.rating && (
            <span className="text-[13px] tracking-[1px] text-[#C98F00] md:hidden">{story.rating}</span>
          )}
        </>
      )}
      {story.quote && (
        // Also the button's description (read even where this copy is hidden on md+).
        <span
          id={quoteId}
          className={`line-clamp-2 text-sm leading-[1.6] text-[#4A5568] md:hidden ${isHero ? "-mt-1" : ""}`}
        >
          {story.quote}
        </span>
      )}
    </button>
  );
}
