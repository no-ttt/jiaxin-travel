"use client";

import { useState } from "react";
import Header from "@/components/Header";
import Banner, { type BannerSlide } from "@/components/Banner";
import Sidebar from "@/components/Sidebar";
import VideoLayout, { resolveVideoUrl, type VideoItem } from "@/components/VideoLayout";
import PopularSearch from "@/components/PopularSearch";
import TourCarousel, { type MobileLayout, type Tour } from "@/components/TourCarousel";
import OurStandards, { type Standard } from "@/components/OurStandards";
import TestimonialCarousel, { type Testimonial } from "@/components/TestimonialCarousel";
import Footer from "@/components/Footer";
import { useHomepage } from "@/lib/api/hooks/useCms";
import type { Homepage, HomepageTripCard, PublicMedia } from "@/lib/api/types/cms";
import { videoSrc } from "@/lib/api/types/media";
import { buildSearchHref } from "@/components/search/searchUrl";

function mediaUrl(media: PublicMedia | null, variant?: "hero" | "card" | "thumb"): string | null {
  if (!media) return null;
  return (variant && media.variants[variant]) || media.url || null;
}

/** 「查看更多」 target per featured section key; per the design only 保證出團 has one. */
const MORE_HREF: Record<string, string> = {
  guaranteed: "/collections/guaranteed",
};

/**
 * Phones only: 「查看更多」 for the sections the desktop design leaves without one, so a short row
 * (one or two trips) still leads on to the rest of that category.
 */
const MOBILE_MORE_HREF: Record<string, string> = {
  premium: buildSearchHref({ zone: "premium" }),
  theme: buildSearchHref({ zone: "theme_travel" }),
};

/** Phone layout per featured section (mobile design): 保證出團 is a list, the rest scroll sideways. */
const MOBILE_LAYOUT: Record<string, MobileLayout> = {
  guaranteed: "list",
};

/** Phone-only section background (mobile design): 嘉新主推 sits on the light blue band. */
const MOBILE_SECTION_CLASS: Record<string, string> = {
  premium: "max-md:mt-6 max-md:bg-[#F3F6FB]",
};

function toTour(trip: HomepageTripCard): Tour {
  return {
    id: trip.trip_code,
    image: mediaUrl(trip.cover, "card"),
    title: trip.product_name,
    description: trip.description,
    price: trip.price_from != null ? trip.price_from.toLocaleString() : "—",
    currency: trip.currency,
    externalUrl: trip.trip_type === "external" ? trip.external_url : null,
    departureDate: trip.departure_date ?? null,
    durationDays: trip.duration_days,
  };
}

/** `initialHomepage` is fetched on the server; null when the API was unreachable there. */
export default function HomeView({
  initialHomepage,
  initialSidebarOpen = false,
}: {
  initialHomepage: Homepage | null;
  /** The admin 產品分類設定 preview opens with the sidebar showing. */
  initialSidebarOpen?: boolean;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(initialSidebarOpen);
  const { data: homepage, isLoading, isError } = useHomepage(initialHomepage ?? undefined);

  const banners: BannerSlide[] =
    homepage?.banners.map((banner, i) => ({
      id: `banner-${i}`,
      image: mediaUrl(banner.image, "hero"),
      title: banner.title,
      subtitle: banner.subtitle,
      linkUrl: banner.link_url?.trim() || null,
    })) ?? [];

  const videos: VideoItem[] =
    homepage?.videos.map((video, i) => ({
      id: `video-${i}`,
      thumb: mediaUrl(video.thumb, "card"),
      title: video.title,
      linkUrl: video.link_url?.trim() || null,
      source:
        video.source_type === "upload"
          ? video.video
            ? { type: "file", src: videoSrc(video.video) }
            : null
          : resolveVideoUrl(video.video_url),
    })) ?? [];

  const standards: Standard[] =
    homepage?.brand_features.map((feature, i) => ({
      id: `feature-${i}`,
      icon: mediaUrl(feature.icon),
      title: feature.title,
      description: feature.description,
    })) ?? [];

  const testimonials: Testimonial[] =
    homepage?.testimonials.map((testimonial, i) => ({
      id: `testimonial-${i}`,
      quote: testimonial.content,
      name: testimonial.name,
      meta: testimonial.trip_info,
      rating: testimonial.rating,
      photo: mediaUrl(testimonial.photo, "thumb"),
    })) ?? [];

  return (
    <div className="flex flex-1 flex-col">
      <Header
        isSidebarOpen={isSidebarOpen}
        onToggleSidebar={() => setIsSidebarOpen((open) => !open)}
      />
      <Sidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />
      <main className="flex-1">
        {isLoading ? (
          <div className="flex h-[520px] items-center justify-center text-sm text-[#94969C]">
            載入首頁資料中…
          </div>
        ) : isError || !homepage ? (
          <div className="flex h-[520px] items-center justify-center text-sm text-[#B45309]">
            首頁資料缺少（API 無回應）
          </div>
        ) : (
          <>
            <Banner slides={banners} />
            {/* Phones: sections run edge to edge and set their own 20px insets (mobile design). */}
            <section className="mx-4 my-12 flex flex-col gap-20 max-md:mx-0 max-md:my-0 max-md:gap-0 md:mx-8 lg:mx-[120px]">
              <div className="flex flex-col gap-4 max-md:gap-3.5 max-md:pb-2 max-md:pt-7">
                <span className="text-[13px] font-medium leading-[1.45] tracking-[0.0923em] text-[#0053E0] max-md:hidden">
                  TRAVEL STORIES / 旅程影像
                </span>
                {/* Phones split the same label into an eyebrow and a serif title, like the other sections. */}
                <div className="flex flex-col gap-1 px-5 md:hidden">
                  <span className="text-xs font-semibold tracking-[0.16em] text-[#0053E0]">TRAVEL STORIES</span>
                  <h2 className="font-serif text-[22px] font-bold leading-[1.35] text-[#0B1E3F]">旅程影像</h2>
                </div>
                <VideoLayout videos={videos} />
              </div>
              <PopularSearch keywords={homepage.quick_keywords} />
              {homepage.featured_sections.map((section) => (
                <TourCarousel
                  key={section.key}
                  eyebrow={section.eyebrow_en}
                  title={section.title}
                  tours={section.trips.map(toTour)}
                  moreHref={MORE_HREF[section.key]}
                  mobileMoreHref={MOBILE_MORE_HREF[section.key]}
                  mobileLayout={MOBILE_LAYOUT[section.key]}
                  className={MOBILE_SECTION_CLASS[section.key]}
                />
              ))}
            </section>
            <OurStandards standards={standards} />
            <TestimonialCarousel testimonials={testimonials} />
          </>
        )}
      </main>
      <Footer />
    </div>
  );
}
