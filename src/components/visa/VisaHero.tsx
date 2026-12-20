import Image from "next/image";

export default function VisaHero() {
  return (
    <section className="relative flex h-[220px] items-end overflow-hidden px-4 pb-8 md:h-[280px] md:px-8 md:pb-10 lg:h-[360px] lg:px-[120px] lg:pb-20 max-md:px-5 max-md:pb-6">
      {/* Phones crop from the left edge, so the passport sits to the right of the title. */}
      <Image
        src="/images/visa-hero-bg.png"
        alt=""
        fill
        preload
        sizes="(max-width: 767px) 200vw, 100vw"
        className="object-cover object-top max-md:object-left-top"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(0, 0, 0, 0.4) 0%, rgba(226, 226, 226, 0.4) 100%)",
        }}
      />
      {/* Phones: the text runs over the bright side of the photo too, so darken behind it. */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0)_25%,rgba(0,0,0,0.65)_100%)] md:hidden" />
      <div className="relative flex w-full max-w-[800px] flex-col gap-2 md:gap-4">
        <h1 className="font-serif text-3xl font-bold text-white md:text-4xl lg:text-[48px] lg:leading-[64px] max-md:text-[26px] max-md:leading-[1.35]">
          護照及簽證代辦服務
        </h1>
        <p className="max-w-[620px] text-sm max-md:text-[clamp(12px,calc((100vw-40px)/22.2),14px)] text-white/90 md:text-base lg:text-[17px] lg:leading-[30px] max-md:leading-[1.6] max-md:text-white">
          先查天數與費用，備妥文件後直接聯繫專員辦理。
        </p>
      </div>
    </section>
  );
}
