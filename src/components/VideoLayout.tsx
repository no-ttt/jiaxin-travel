"use client";

import { useState } from "react";
import Image from "next/image";

export type VideoSource = { type: "embed"; src: string } | { type: "file"; src: string };

export type VideoItem = {
  id: string;
  thumb: string | null;
  title: string;
  source: VideoSource | null;
  /** 「查看行程」target (site path or https URL); null = no button. */
  linkUrl: string | null;
};

/** Turns a YouTube / Vimeo page URL into an embeddable player URL; other URLs play as files. */
export function resolveVideoUrl(url: string | null | undefined): VideoSource | null {
  if (!url) return null;
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return null;
  }
  const host = parsed.hostname.replace(/^www\.|^m\./, "");

  let youtubeId: string | null = null;
  if (host === "youtu.be") youtubeId = parsed.pathname.slice(1).split("/")[0];
  else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    youtubeId =
      parsed.searchParams.get("v") ??
      parsed.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ??
      null;
  }
  if (youtubeId) {
    return { type: "embed", src: `https://www.youtube.com/embed/${youtubeId}?autoplay=1&rel=0` };
  }

  if (host === "vimeo.com" || host === "player.vimeo.com") {
    const vimeoId = parsed.pathname.match(/(\d+)/)?.[1];
    if (vimeoId) return { type: "embed", src: `https://player.vimeo.com/video/${vimeoId}?autoplay=1` };
  }

  return { type: "file", src: url };
}

function PlayIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 11 12"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d="M10.5 6L0.75 11.4952V0.504809L10.5 6Z" fill="#002366" />
    </svg>
  );
}

function ExternalLinkIcon() {
  return (
    <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path
        d="M7 1.5h3.5V5M10.5 1.5 5.5 6.5M9 7v2.5a1 1 0 0 1-1 1H2.5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1H5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/**
 * 「查看行程」over the player (設計稿互動註記): on hover-capable screens it only shows while the
 * pointer is over the video; on touch screens it always shows. While the video plays it drops to
 * 0.45 opacity, otherwise 0.9 — it stays clickable either way and opens the trip in a new tab.
 */
function TripLinkButton({ href, isPlaying }: { href: string; isPlaying: boolean }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      style={{ "--trip-link-opacity": isPlaying ? 0.45 : 0.9 } as React.CSSProperties}
      // Phones: the floating LINE button never rests on this link.
      data-floating-keep-clear
      // Phones: an invisible ::after grows the tap area past 44px.
      className="video-trip-link absolute right-3 top-3 z-10 flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-[13px] font-medium leading-[1.45] text-[#002366] shadow-[0px_2px_8px_rgba(0,0,0,0.12)] transition-opacity duration-200 max-md:after:absolute max-md:after:-inset-2 max-md:after:content-[''] sm:right-4 sm:top-4"
    >
      查看行程
      <ExternalLinkIcon />
    </a>
  );
}

function VideoTile({
  video,
  variant,
  className,
  mobileClassName,
}: {
  video: VideoItem;
  variant: "featured" | "supporting";
  className: string;
  /** Phones (< md): the box holding the video and the title under it. */
  mobileClassName: string;
}) {
  // `hasStarted` swaps the cover for the player; `isPlaying` follows the player (play / pause / end).
  const [hasStarted, setHasStarted] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  return (
    // From md up the wrapper is `contents`, so the tile lays out exactly as before.
    <div className={`flex flex-col gap-2.5 md:contents ${mobileClassName}`}>
      <div className={`video-tile relative ${className}`}>
        <VideoCard
          video={video}
          variant={variant}
          hasStarted={hasStarted}
          onStart={() => {
            setHasStarted(true);
            setIsPlaying(true);
          }}
          onPlayingChange={setIsPlaying}
        />
        {video.linkUrl && <TripLinkButton href={video.linkUrl} isPlaying={isPlaying} />}
      </div>
      {/* Phones (design): the title sits under the video instead of over it. */}
      <p className="text-[15px] font-bold leading-[1.5] text-[#1C2433] md:hidden">{video.title}</p>
    </div>
  );
}

function VideoCard({
  video,
  variant = "supporting",
  hasStarted,
  onStart,
  onPlayingChange,
}: {
  video: VideoItem;
  variant?: "featured" | "supporting";
  hasStarted: boolean;
  onStart: () => void;
  onPlayingChange: (isPlaying: boolean) => void;
}) {
  const isFeatured = variant === "featured";
  const roundedClass = isFeatured ? "rounded-2xl max-md:rounded-[14px] md:rounded-3xl" : "rounded-2xl max-md:rounded-[14px]";

  if (hasStarted && video.source) {
    return (
      <div
        className={`absolute inset-0 overflow-hidden bg-black shadow-[0px_8px_24px_0px_rgba(0,35,102,0.1)] max-md:shadow-none ${roundedClass}`}
      >
        {video.source.type === "embed" ? (
          <iframe
            src={video.source.src}
            title={video.title}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
            allowFullScreen
            className="h-full w-full border-0"
          />
        ) : (
          // An embedded YouTube／Vimeo player doesn't report pause, so it counts as playing throughout.
          <video
            src={video.source.src}
            controls
            autoPlay
            playsInline
            onPlay={() => onPlayingChange(true)}
            onPause={() => onPlayingChange(false)}
            onEnded={() => onPlayingChange(false)}
            className="h-full w-full"
          />
        )}
      </div>
    );
  }

  return (
    <div
      role={video.source ? "button" : undefined}
      tabIndex={video.source ? 0 : undefined}
      aria-label={video.source ? `播放 ${video.title}` : undefined}
      onClick={() => video.source && onStart()}
      onKeyDown={(e) => {
        if (video.source && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          onStart();
        }
      }}
      className={`group absolute inset-0 cursor-pointer overflow-hidden shadow-[0px_8px_24px_0px_rgba(0,35,102,0.1)] max-md:shadow-none ${roundedClass}`}
    >
      {video.thumb ? (
        <Image
          src={video.thumb}
          alt={video.title}
          fill
          sizes="(min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
      ) : (
        <div className="absolute inset-0 flex items-center justify-center bg-[#E0E3E8] text-sm text-[#94969C]">
          無縮圖
        </div>
      )}
      {/* Phones show the title under the video, so the cover needs no darkening. */}
      <div className="absolute inset-0 bg-[#002366]/10 max-md:hidden" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/0 to-black/64 max-md:hidden" />

      <div className="absolute inset-0 flex items-center justify-center">
        <div
          className={`flex items-center justify-center rounded-full border border-[#E0E3E8]/90 bg-white/90 transition-transform group-hover:scale-110 max-md:h-[52px] max-md:w-[52px] max-md:border-0 max-md:bg-white/[0.92] ${
            isFeatured ? "h-14 w-14 md:h-[72px] md:w-[72px]" : "h-10 w-10"
          }`}
        >
          <PlayIcon
            className={`max-md:h-[17px] max-md:w-[15px] max-md:[&_path]:fill-[#0053E0] ${
              isFeatured ? "h-4 w-4 md:h-[18px] md:w-[16.5px]" : "h-[10px] w-[9px]"
            }`}
          />
        </div>
      </div>

      <div
        className={`absolute right-4 text-white max-md:hidden ${
          isFeatured ? "bottom-6 left-6 sm:bottom-9 sm:left-9" : "bottom-4 left-4"
        }`}
      >
        <h3
          className={`font-bold ${
            isFeatured ? "text-2xl sm:text-4xl" : "text-lg"
          }`}
        >
          {video.title}
        </h3>
      </div>
    </div>
  );
}

/** 首頁「旅程影像」最多放兩支影片（設計稿 2 Videos：兩張並排、同尺寸）。 */
export const MAX_HOME_VIDEOS = 2;

export default function VideoLayout({ videos }: { videos: VideoItem[] }) {
  const count = Math.min(videos.length, MAX_HOME_VIDEOS);

  if (count === 0) {
    return (
      <div className="flex aspect-video w-full items-center justify-center rounded-2xl bg-[#F3F3F6] text-sm text-[#B45309] max-md:mx-5 max-md:w-auto">
        尚無旅遊故事影片
      </div>
    );
  }

  if (count === 1) {
    return (
      <VideoTile
        video={videos[0]}
        variant="featured"
        className="aspect-video w-full"
        mobileClassName="max-md:px-5"
      />
    );
  }

  // Phones (design): a row of 300px videos that scrolls sideways.
  return (
    <div className="flex flex-col gap-4 max-md:snap-x max-md:snap-mandatory max-md:flex-row max-md:gap-3 max-md:overflow-x-auto max-md:px-5 max-md:[scroll-padding-left:1.25rem] max-md:[scrollbar-width:none] sm:flex-row max-md:[&::-webkit-scrollbar]:hidden">
      {videos.slice(0, MAX_HOME_VIDEOS).map((video) => (
        <VideoTile
          key={video.id}
          video={video}
          variant="supporting"
          className="aspect-video flex-1 max-md:flex-none"
          mobileClassName="max-md:w-[300px] max-md:max-w-[calc(100vw-60px)] max-md:shrink-0 max-md:snap-start"
        />
      ))}
    </div>
  );
}
