import { getImageProps } from "next/image";
import { preload } from "react-dom";

// The photo is md+ only, so phones never request it (<picture> art direction + a media-scoped preload).
const PHOTO_MEDIA = "(min-width: 768px)";
const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Phones (< md) get the flat navy banner from the mobile design instead of the photo. */
export default function TermsHero() {
  // `preload: true` here only keeps the <img> eager; the <link rel="preload"> is the md+ one below.
  const {
    props: { src: photoSrc, srcSet: photoSrcSet, sizes: photoSizes, ...photoProps },
  } = getImageProps({
    src: "/images/terms-hero-bg.png",
    alt: "",
    fill: true,
    preload: true,
    className: "object-cover object-center",
  });
  preload(photoSrc, { as: "image", media: PHOTO_MEDIA });

  return (
    <section className="relative flex h-[220px] items-end overflow-hidden px-4 pb-8 md:h-[280px] md:px-8 md:pb-10 lg:h-[320px] lg:px-[120px] lg:pb-20 max-md:h-auto max-md:bg-[#0B1E3F] max-md:px-5 max-md:pb-7 max-md:pt-8">
      <picture className="absolute inset-0 max-md:hidden">
        {/* srcSet／sizes go on <source> only: an <img srcset> would make phones fetch the photo. */}
        <source media={PHOTO_MEDIA} srcSet={photoSrcSet ?? photoSrc} sizes={photoSizes} />
        <img {...photoProps} alt="" src={BLANK_GIF} />
      </picture>
      <div
        className="absolute inset-0 max-md:hidden"
        style={{
          background:
            "linear-gradient(90deg, rgba(5, 14, 28, 0.82) 0%, rgba(5, 14, 28, 0.46) 58%, rgba(5, 14, 28, 0.16) 100%)",
        }}
      />
      <div className="relative flex w-full max-w-[800px] flex-col gap-2 md:gap-4">
        <span className="font-sans text-[11px] font-semibold tracking-[0.16em] text-[#9FBDF5] md:hidden">
          TRAVELER SERVICE
        </span>
        <h1 className="font-serif text-3xl font-bold text-white md:text-4xl lg:text-[48px] lg:leading-[64px] max-md:text-[26px] max-md:leading-[1.35]">
          旅客須知及服務條款
        </h1>
        <p className="max-w-[620px] text-sm text-white/90 md:text-base lg:text-[17px] lg:leading-[30px] max-md:leading-[1.7] max-md:text-[#D5DEEC]">
          專業快速，出發前先了解重要資訊，讓每段旅程都能安心、順利地開始。
        </p>
      </div>
    </section>
  );
}
