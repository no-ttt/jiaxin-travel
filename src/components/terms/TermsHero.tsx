import Image from "next/image";

/** Phones (< md) get the flat navy banner from the mobile design instead of the photo. */
export default function TermsHero() {
  return (
    <section className="relative flex h-[220px] items-end overflow-hidden px-4 pb-8 md:h-[280px] md:px-8 md:pb-10 lg:h-[320px] lg:px-[120px] lg:pb-20 max-md:h-auto max-md:bg-[#0B1E3F] max-md:px-5 max-md:pb-7 max-md:pt-8">
      <Image
        src="/images/terms-hero-bg.png"
        alt=""
        fill
        priority
        className="object-cover object-center max-md:hidden"
      />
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
