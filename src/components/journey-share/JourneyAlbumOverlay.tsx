"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { usePublicJourneyAlbum } from "@/lib/api/hooks/useJourneys";
import { useBackToClose } from "@/components/ui/useBackToClose";
import { useModalFocus } from "@/components/ui/useModalFocus";
import { toAlbumPhotos, type JourneyAlbumPhoto, type JourneyStory } from "./data";

function getOffset(index: number, activeIndex: number, length: number) {
  let offset = index - activeIndex;
  if (offset > length / 2) offset -= length;
  if (offset < -length / 2) offset += length;
  return offset;
}

function slideStyle(offset: number): React.CSSProperties {
  if (offset === 0) {
    return {
      transform: "translateX(-50%) translateY(-50%) scale(1)",
      opacity: 1,
      zIndex: 3,
    };
  }
  if (Math.abs(offset) === 1) {
    const sign = Math.sign(offset);
    return {
      transform: `translateX(calc(-50% + ${sign * 604}px)) translateY(-50%) scale(0.75)`,
      opacity: 0.45,
      zIndex: 2,
    };
  }
  const sign = Math.sign(offset);
  return {
    transform: `translateX(calc(-50% + ${sign * 900}px)) translateY(-50%) scale(0.6)`,
    opacity: 0,
    zIndex: 1,
  };
}

function Chevron({ direction }: { direction: "left" | "right" }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#0B1E3F"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="md:hidden"
    >
      <path d={direction === "left" ? "M15 6l-6 6 6 6" : "M9 6l6 6-6 6"} />
    </svg>
  );
}

/** Horizontal swipe shorter than this (px) counts as a tap. */
const SWIPE_THRESHOLD = 40;

/** The centered video plays with controls; side slides only show its poster or first frame. */
function AlbumMedia({ photo, isCenter, alt }: { photo: JourneyAlbumPhoto; isCenter: boolean; alt: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  // Sliding away keeps the element mounted as a side slide, so stop it playing.
  useEffect(() => {
    if (!isCenter) videoRef.current?.pause();
  }, [isCenter]);

  if (photo.isVideo && photo.videoUrl && (isCenter || !photo.imageUrl)) {
    return (
      <video
        ref={videoRef}
        src={photo.videoUrl}
        poster={photo.imageUrl ?? undefined}
        controls={isCenter}
        muted={!isCenter}
        playsInline
        preload="metadata"
        className="absolute inset-0 h-full w-full bg-black object-cover"
      />
    );
  }
  if (!photo.imageUrl) return null;
  return <Image src={photo.imageUrl} alt={alt} fill priority={isCenter} className="object-cover" />;
}

export default function JourneyAlbumOverlay({
  story,
  onClose,
}: {
  story: JourneyStory | null;
  onClose: () => void;
}) {
  /** The photo the visitor moved to; null = still on the one the album opened at. */
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const { data: albumData } = usePublicJourneyAlbum(story?.id ?? null);
  const photos = toAlbumPhotos(albumData);
  // Until the album loads (or when it is empty) the cover stands in as the only photo.
  const coverPhoto: JourneyAlbumPhoto[] = story?.cover
    ? [{ ...story.cover, key: "cover", caption: "", thumbUrl: story.cover.imageUrl }]
    : [];
  const isOpen = story !== null;

  // Start over whenever a different story opens.
  const [prevStory, setPrevStory] = useState(story);
  const [opensOnCoverVideo, setOpensOnCoverVideo] = useState(false);
  if (story !== prevStory) {
    setPrevStory(story);
    if (story) {
      setPickedIndex(null);
      // Only ever set after a card is tapped (story was null on the server and on hydration).
      setOpensOnCoverVideo(window.matchMedia("(max-width: 767px)").matches);
    }
  }

  let album = photos.length > 0 ? photos : coverPhoto;
  // Phones: the card of a story whose cover is a video says 「影片」, so its album opens on that
  // video — moved to the front (1 / N, the rest in their own order after it, so it doesn't open on
  // what looks like the last photo), or added in front when the album doesn't contain it.
  // md+ keeps the album's own order. Every album opens on its first item.
  const cover = story?.cover;
  if (opensOnCoverVideo && cover?.isVideo && photos.length > 0) {
    const coverIndex = photos.findIndex(
      (photo) => photo.isVideo && (photo.mediaId === cover.mediaId || photo.videoUrl === cover.videoUrl),
    );
    album =
      coverIndex >= 0
        ? [photos[coverIndex], ...photos.slice(0, coverIndex), ...photos.slice(coverIndex + 1)]
        : [...coverPhoto, ...photos];
  }
  const activeIndex = Math.min(pickedIndex ?? 0, Math.max(album.length - 1, 0));

  // Same rule as the arrow buttons: nothing to switch to with fewer than two photos.
  const goPrev = () => {
    if (album.length > 1) setPickedIndex((i) => ((i ?? 0) - 1 + album.length) % album.length);
  };
  const goNext = () => {
    if (album.length > 1) setPickedIndex((i) => ((i ?? 0) + 1) % album.length);
  };

  // Touch swipe (phones／tablets): left = next, right = previous; mostly-vertical moves are ignored.
  const touchStart = useRef<{ x: number; y: number } | null>(null);
  const onTouchStart = (event: React.TouchEvent) => {
    const touch = event.touches[0];
    touchStart.current = { x: touch.clientX, y: touch.clientY };
  };
  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    if (Math.abs(dx) < SWIPE_THRESHOLD || Math.abs(dx) < Math.abs(dy)) return;
    if (dx < 0) goNext();
    else goPrev();
  };

  // Phone thumbnail strip: keep the active thumbnail in view.
  const thumbsRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const strip = thumbsRef.current;
    const thumb = strip?.children[activeIndex] as HTMLElement | undefined;
    if (!strip || !thumb) return;
    strip.scrollTo({ left: thumb.offsetLeft - (strip.clientWidth - thumb.offsetWidth) / 2, behavior: "smooth" });
  }, [activeIndex, isOpen]);

  // Phones: the full-screen album reads as a page of its own, so Back closes it (not the whole page).
  // The X and Esc go through the same history step.
  const requestClose = useBackToClose(isOpen, onClose);

  // Focus moves to the close button, Tab stays inside, Esc closes, and focus returns to the card.
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  useModalFocus(dialogRef, isOpen, requestClose, closeRef);

  useEffect(() => {
    if (!isOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") goPrev();
      if (event.key === "ArrowRight") goNext();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, album.length]);

  if (!isOpen || !story) return null;

  const current: JourneyAlbumPhoto | undefined = album[activeIndex];
  const title = albumData?.album_title || story.albumTitle || story.title;
  // Phones: reserve caption room only when this album has captions, so the photo doesn't jump.
  const hasCaptions = album.some((photo) => photo.caption);
  // Phones (design): a photo without a caption shows the story's rating and quote instead.
  const showStory = !current?.caption && Boolean(story.rating || story.quote);

  return (
    <div
      ref={dialogRef}
      // The page behind doesn't scroll while the album is open (globals.css).
      data-scroll-lock
      role="dialog"
      aria-modal="true"
      aria-label={title}
      tabIndex={-1}
      className="fixed inset-0 z-50 flex h-[100dvh] flex-col overflow-hidden overscroll-contain bg-gradient-to-r from-[#060d17] via-[#0b131f] to-[#0e1114] animate-[journey-album-fade-in_0.25s_ease] max-md:bg-[#0A0F1A] max-md:bg-none max-md:pb-[env(safe-area-inset-bottom)] max-md:pt-[env(safe-area-inset-top)] focus:outline-none"
    >
      <div className="flex shrink-0 items-center justify-between px-4 pt-6 max-md:h-16 max-md:gap-3 max-md:pl-5 max-md:pr-2 max-md:pt-0 md:px-8 lg:px-[120px] lg:pt-[26px]">
        <div className="flex flex-col gap-[5px] max-md:min-w-0 max-md:gap-0.5">
          <span className="text-[11px] font-semibold tracking-[0.1818em] text-[#99C2FF] max-md:hidden">
            JOURNEY ALBUM
          </span>
          <h2 className="font-serif text-xl font-bold text-white max-md:truncate max-md:font-sans max-md:text-[15px] max-md:leading-[1.45] md:text-[27px]">
            {title}
          </h2>
          {album.length > 1 && (
            <span className="text-[13px] text-[#AEB8C8] md:hidden">
              {activeIndex + 1} / {album.length}
            </span>
          )}
        </div>

        <div className="flex items-center gap-3.5 max-md:shrink-0">
          {album.length > 1 && (
            <div className="flex h-10 w-[102px] items-center justify-center rounded-full border border-white/[0.16] bg-[rgba(137,165,250,0.2)] max-md:hidden">
              <span
                key={activeIndex}
                className="text-xs font-semibold tracking-[0.0667em] text-white animate-[journey-album-fade-in_0.2s_ease]"
              >
                {String(activeIndex + 1).padStart(2, "0")} / {String(album.length).padStart(2, "0")}
              </span>
            </div>
          )}
          <button
            ref={closeRef}
            type="button"
            onClick={requestClose}
            aria-label="關閉"
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/[0.18] bg-[rgba(137,165,250,0.2)] transition hover:bg-[rgba(137,165,250,0.32)] max-md:border-0 max-md:bg-white/[0.12]"
          >
            <Image src="/images/journey-album-close.svg" alt="" width={20} height={20} />
          </button>
        </div>
      </div>

      {/* pan-y: horizontal swipes belong to the album (not the browser's swipe-to-go-back). */}
      <div
        className="relative flex min-h-0 flex-1 touch-pan-y touch-pinch-zoom items-center justify-center overflow-hidden"
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
      >
        {album.map((photo, index) => {
          const offset = getOffset(index, activeIndex, album.length);
          if (Math.abs(offset) > 1 && album.length > 3) return null;

          const isCenter = offset === 0;
          const style = slideStyle(offset);

          return (
            <div
              key={photo.key}
              aria-hidden={!isCenter}
              style={{
                position: "absolute",
                left: "50%",
                top: "50%",
                width: isCenter ? "min(100%, 780px)" : "min(23.6%, 340px)",
                aspectRatio: isCenter ? "780 / 520" : "340 / 388",
                transition: "transform 0.7s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.7s ease",
                ...style,
              }}
              className={`overflow-hidden rounded-[26px] border ${
                isCenter
                  ? // Phones: full-bleed photo, up to 440px tall.
                    "border-white/50 shadow-[0px_24px_48px_0px_rgba(3,10,23,0.28)] max-md:aspect-auto! max-md:h-[min(440px,100%)] max-md:rounded-none max-md:border-0 max-md:shadow-none"
                  : "pointer-events-none hidden border-white/[0.16] lg:block"
              }`}
            >
              <AlbumMedia photo={photo} isCenter={isCenter} alt={isCenter ? photo.caption || title : ""} />
            </div>
          );
        })}

        {album.length > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="上一張"
              className="absolute left-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/[0.22] bg-[rgba(137,165,250,0.5)] transition hover:bg-[rgba(137,165,250,0.65)] max-md:border-0 max-md:bg-white/90 md:left-[7%] md:h-[52px] md:w-[52px] lg:left-[102px]"
            >
              <Image src="/images/journey-album-arrow-left.svg" alt="" width={22} height={22} className="max-md:hidden" />
              <Chevron direction="left" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="下一張"
              className="absolute right-3 top-1/2 z-10 flex h-11 w-11 -translate-y-1/2 cursor-pointer items-center justify-center rounded-full border border-white/[0.22] bg-[rgba(137,165,250,0.5)] transition hover:bg-[rgba(137,165,250,0.65)] max-md:border-0 max-md:bg-white/90 md:right-[7%] md:h-[52px] md:w-[52px] lg:right-[102px]"
            >
              <Image src="/images/journey-album-arrow-right.svg" alt="" width={22} height={22} className="max-md:hidden" />
              <Chevron direction="right" />
            </button>
          </>
        )}
      </div>

      <div className="mx-4 mb-6 flex h-[118px] w-[calc(100%-2rem)] max-w-[780px] shrink-0 flex-col justify-center gap-4 self-center overflow-hidden rounded-[20px] border border-white/[0.15] bg-[rgba(137,165,250,0.2)] px-5 py-[18px] max-md:m-0 max-md:h-auto max-md:w-full max-md:max-w-none max-md:justify-start max-md:gap-2 max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:px-5 max-md:pb-4 max-md:pt-5 md:flex-row md:items-center md:justify-between md:px-[24px] md:py-[18px]">
        <div
          // Photos without captions share one key, so the rating／quote doesn't fade again on every swipe.
          key={current?.caption ? `caption-${activeIndex}` : "story"}
          className={`flex max-w-[565px] flex-col gap-[5px] overflow-hidden animate-[journey-album-fade-in_0.3s_ease] ${
            hasCaptions ? "max-md:min-h-12" : ""
          }`}
        >
          {current?.caption ? (
            <p className="line-clamp-2 text-base font-bold leading-[1.65] text-white max-md:text-[15px] max-md:font-normal max-md:leading-[1.6] max-md:text-[#E8EDF5]">
              {current.caption}
            </p>
          ) : (
            showStory && (
              <div className="flex flex-col gap-2 md:hidden">
                {story.rating && (
                  <span className="text-[13px] tracking-[1px] text-[#F2C230]">{story.rating}</span>
                )}
                {story.quote && (
                  <p className="line-clamp-4 text-[15px] leading-[1.6] text-[#E8EDF5]">{story.quote}</p>
                )}
              </div>
            )
          )}
        </div>
        {album.length > 1 && (
          <>
            <span className="text-[11px] text-[#ABCCFF] max-md:hidden md:shrink-0 md:text-right">左右鍵或 Swipe 滑動</span>
            {/* Phones: no arrow keys, and plain words instead of 「Swipe」. */}
            <span className="text-[13px] text-[#AEB8C8] md:hidden">左右滑動，或點下方小圖切換</span>
          </>
        )}
      </div>

      {/* Phones: thumbnail strip; tap to jump to a photo. */}
      {album.length > 1 && (
        <div
          ref={thumbsRef}
          className="relative flex shrink-0 gap-2 overflow-x-auto overscroll-x-contain px-5 pb-7 [scrollbar-width:none] md:hidden [&::-webkit-scrollbar]:hidden"
        >
          {album.map((photo, index) => {
            const isActive = index === activeIndex;
            return (
              <button
                key={photo.key}
                type="button"
                onClick={() => setPickedIndex(index)}
                aria-label={`第 ${index + 1} 張`}
                aria-current={isActive}
                className={`relative size-[60px] shrink-0 cursor-pointer overflow-hidden rounded-lg bg-white/10 ${
                  isActive ? "border-2 border-white" : "opacity-50"
                }`}
              >
                {photo.thumbUrl && (
                  <Image src={photo.thumbUrl} alt="" fill sizes="60px" className="object-cover" />
                )}
                {photo.isVideo && (
                  <span className="absolute inset-0 flex items-center justify-center">
                    <span className="flex size-6 items-center justify-center rounded-full bg-white/90">
                      <svg aria-hidden="true" width="10" height="10" viewBox="0 0 24 24" fill="#0053E0">
                        <path d="M7 4v16l13-8z" />
                      </svg>
                    </span>
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
