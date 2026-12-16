import { getImageProps } from "next/image";
import { preload } from "react-dom";

// The photo is md+ only, so phones never request it (<picture> art direction + a media-scoped preload).
const PHOTO_MEDIA = "(min-width: 768px)";
const BLANK_GIF = "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7";

/** Phones (< md) get the flat navy banner with a faint passport outline from the mobile design. */
export default function VisaHero() {
  // `preload: true` here only keeps the <img> eager; the <link rel="preload"> is the md+ one below.
  const {
    props: { src: photoSrc, srcSet: photoSrcSet, sizes: photoSizes, ...photoProps },
  } = getImageProps({
    src: "/images/visa-hero-bg.png",
    alt: "",
    fill: true,
    preload: true,
    className: "object-cover object-top",
  });
  preload(photoSrc, { as: "image", media: PHOTO_MEDIA });

  return (
    <section className="relative flex h-[220px] items-end overflow-hidden px-4 pb-8 md:h-[280px] md:px-8 md:pb-10 lg:h-[360px] lg:px-[120px] lg:pb-20 max-md:h-[228px] max-md:bg-[#0B1E3F] max-md:px-5 max-md:pb-7">
      <picture className="absolute inset-0 max-md:hidden">
        {/* srcSet／sizes go on <source> only: an <img srcset> would make phones fetch the photo. */}
        <source media={PHOTO_MEDIA} srcSet={photoSrcSet ?? photoSrc} sizes={photoSizes} />
        <img {...photoProps} alt="" src={BLANK_GIF} />
      </picture>
      <div
        className="absolute inset-0 max-md:hidden"
        style={{
          background:
            "linear-gradient(90deg, rgba(0, 0, 0, 0.4) 0%, rgba(226, 226, 226, 0.4) 100%)",
        }}
      />
      <svg
        aria-hidden="true"
        width="190"
        height="230"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#FFFFFF"
        strokeWidth="0.6"
        className="absolute -right-7 -top-2.5 opacity-[0.12] md:hidden"
      >
        <rect x="5" y="2.5" width="14" height="19" rx="2" />
        <circle cx="12" cy="10.5" r="3.2" />
        <path d="M8.8 10.5h6.4M12 7.3c-1 .9-1.5 2-1.5 3.2s.5 2.3 1.5 3.2M12 7.3c1 .9 1.5 2 1.5 3.2s-.5 2.3-1.5 3.2M9 17h6" />
      </svg>
      <div className="relative flex w-full max-w-[800px] flex-col gap-2 md:gap-4">
        <span className="text-[11px] font-semibold tracking-[0.18em] text-[#B8D6FF] md:hidden">PASSPORT &amp; VISA</span>
        <h1 className="font-serif text-3xl font-bold text-white md:text-4xl lg:text-[48px] lg:leading-[64px] max-md:text-[28px] max-md:leading-[1.35]">
          護照及簽證代辦服務
        </h1>
        <p className="max-w-[620px] text-sm text-white/90 md:text-base lg:text-[17px] lg:leading-[30px] max-md:leading-[1.6] max-md:text-[#E3ECFA]">
          先查天數與費用，備妥文件後直接聯繫專員辦理。
        </p>
      </div>
    </section>
  );
}
