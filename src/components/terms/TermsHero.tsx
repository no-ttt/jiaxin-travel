import Image from "next/image";

/** Same photo banner on every screen size; phones only get smaller type and padding. */
export default function TermsHero() {
  return (
    <section className="relative flex h-[220px] items-end overflow-hidden px-4 pb-8 md:h-[280px] md:px-8 md:pb-10 lg:h-[320px] lg:px-[120px] lg:pb-20 max-md:pb-7">
      <Image
        src="/images/terms-hero-bg.png"
        alt=""
        fill
        preload
        sizes="100vw"
        className="object-cover object-center"
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(5, 14, 28, 0.82) 0%, rgba(5, 14, 28, 0.46) 58%, rgba(5, 14, 28, 0.16) 100%)",
        }}
      />
      <div className="relative flex w-full max-w-[800px] flex-col gap-2 md:gap-4">
        <h1 className="font-serif text-3xl font-bold text-white md:text-4xl lg:text-[48px] lg:leading-[64px] max-md:text-[26px] max-md:leading-[1.35]">
          旅客須知及服務條款
        </h1>
        <p className="max-w-[620px] text-sm text-white/90 md:text-base lg:text-[17px] lg:leading-[30px] max-md:leading-[1.7]">
          專業快速，出發前先了解重要資訊，讓每段旅程都能安心、順利地開始。
        </p>
      </div>
    </section>
  );
}
