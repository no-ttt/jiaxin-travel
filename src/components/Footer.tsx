"use client";

import Image from "next/image";
import Link from "next/link";
import HomeLogoLink from "@/components/HomeLogoLink";
import { useFooter, usePurchaseFlow } from "@/lib/api/hooks/useCms";

/**
 * Design order (Footer 設計稿): LINE, TikTok, YouTube, Instagram. Facebook isn't in the design;
 * it stays after LINE and only shows when the admin fills it in.
 */
const SOCIAL_LINK_DEFS = [
  { id: "line", icon: "/images/footer-social-1.svg", label: "LINE" },
  { id: "facebook", icon: "/images/footer-social-2.svg", label: "Facebook" },
  { id: "tiktok", icon: "/images/footer-social-tiktok.svg", label: "TikTok" },
  { id: "youtube", icon: "/images/footer-social-youtube.svg", label: "YouTube" },
  { id: "instagram", icon: "/images/footer-social-3.svg", label: "Instagram" },
] as const;

/** Light is the site default; dark follows the "Footer Minimal - Dark" design (主題集合頁). */
const PALETTES = {
  light: {
    footer: "border-[#D6DEE8] bg-[#EBF4FF]",
    logoCard: "",
    brand: "text-[#1A1C1E]",
    legal: "text-[#616E80]",
    social: "bg-white",
    contactIcon: "",
    contactText: "text-[#334155]",
    divider: "bg-[#D6DEE8]",
    copyright: "text-[#738091]",
    link: "text-[#0053E0]",
    linkDivider: "bg-[#C7CFD9]",
  },
  dark: {
    footer: "border-[#334155] bg-[#0F172A]",
    logoCard:
      "rounded-xl border border-white/10 bg-[#222A3B] px-4 py-3 shadow-[0px_4px_14px_0px_rgba(0,0,0,0.3)]",
    brand: "text-[#F8FAFC]",
    legal: "text-[#CBD5E1]",
    social: "border border-[#334155] bg-[#1E293B]",
    // The contact icons are drawn in #334155; render them light on the dark ground.
    contactIcon: "brightness-0 invert opacity-80",
    contactText: "text-[#E2E8F0]",
    divider: "bg-[#334155]",
    copyright: "text-[#94A3B8]",
    link: "text-[#60A5FA]",
    linkDivider: "bg-[#475569]",
  },
} as const;

/**
 * Phones (< 768px) follow the mobile design's light footer whichever the variant (the 主題集合頁
 * design too): these override the palette below 768px. The blocks are restacked with `order` (their
 * wrappers become `display: contents`): logo, contact, social icons, links, legal info, copyright.
 */
const MOBILE = {
  footer: "max-md:border-[#E3E8F0] max-md:bg-[#F1F5FA]",
  logoCard: "max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none",
  brand: "max-md:text-[#1C2433]",
  legal: "max-md:text-[#5B6577]",
  social: "max-md:border max-md:border-[#DCE3EE] max-md:bg-white",
  contactText: "max-md:text-[#1C2433]",
  copyright: "max-md:border-[#DCE3EE] max-md:text-[#5B6577]",
  link: "max-md:text-[#0053E0]",
};

export default function Footer({ variant = "light" }: { variant?: keyof typeof PALETTES }) {
  const c = PALETTES[variant];
  const { data: footer } = useFooter();
  const { data: purchaseFlow } = usePurchaseFlow();

  // Prefetched in the root layout, so this only happens when the API was down: show the bare frame.
  if (!footer) return <footer className={`border-t ${c.footer} ${MOBILE.footer}`} />;

  // 訂購流程's 匯款資訊 switched off in the admin: its link would point at nothing.
  const links = footer.links.filter(
    (link) =>
      purchaseFlow?.payment.visible !== false ||
      !(link.url.endsWith("/pages/payment-info") || link.url.endsWith("#payment-info"))
  );

  // Shown at up to 210px wide; the 800px card variant stays sharp on 2x screens (thumb is 400px).
  const logoUrl = footer.logo ? (footer.logo.variants.card ?? footer.logo.url) : null;

  const socialUrls: Record<string, string | null> = {
    facebook: footer.facebook_url,
    instagram: footer.instagram_url,
    line: footer.line_url,
    youtube: footer.youtube_url,
    tiktok: footer.tiktok_url,
  };
  // 後台開關 off hides the icon (absent = shown, for docs saved before the switches existed).
  const socialVisible: Record<string, boolean | undefined> = {
    facebook: footer.facebook_visible,
    instagram: footer.instagram_visible,
    line: footer.line_visible,
    youtube: footer.youtube_visible,
    tiktok: footer.tiktok_visible,
  };
  const activeSocialLinks = SOCIAL_LINK_DEFS.filter(
    (social) => socialUrls[social.id] && socialVisible[social.id] !== false
  );

  const contactItems = [
    { id: "phone", icon: "/images/footer-phone-icon.svg", text: footer.phone, href: `tel:${footer.phone}` },
    { id: "address", icon: "/images/footer-location-icon.svg", text: footer.address },
    { id: "email", icon: "/images/footer-email-icon.svg", text: footer.email, href: `mailto:${footer.email}` },
  ];

  return (
    <footer
      className={`flex break-inside-avoid flex-col items-center gap-3 border-t px-4 py-8 md:px-8 lg:px-[120px] ${c.footer} ${MOBILE.footer} max-md:items-stretch max-md:gap-5 max-md:px-5 max-md:pb-[calc(28px+env(safe-area-inset-bottom))]`}
    >
      <div className="flex w-full max-w-[1200px] flex-col gap-10 lg:flex-row lg:justify-between max-md:contents">
        <div className="flex flex-col gap-3 max-md:contents">
          {logoUrl && (
            <HomeLogoLink className={`flex w-fit cursor-pointer items-center gap-1 ${c.logoCard} ${MOBILE.logoCard} max-md:order-1`}>
              {/* Design: the logo group sits in a 210×65 box, aligned left (136×42 on phones). */}
              <span className="relative h-[65px] w-[210px] shrink-0 max-md:h-[42px] max-md:w-[136px]">
                <Image src={logoUrl} alt={footer.brand_name_zh} fill className="object-contain object-left" />
              </span>
            </HomeLogoLink>
          )}
          <div className="flex items-center gap-2 max-md:order-2 max-md:-mt-2 max-md:flex-wrap max-md:gap-x-2 max-md:gap-y-0">
            <span className={`font-serif text-lg font-bold ${c.brand} ${MOBILE.brand} max-md:text-base`}>{footer.brand_name_zh}</span>
            <span className={`text-lg font-semibold ${c.brand} ${MOBILE.brand} max-md:text-base`}>{footer.brand_name_en}</span>
          </div>
          <div
            className={`flex flex-col gap-2 whitespace-pre-line text-sm leading-relaxed ${c.legal} ${MOBILE.legal} max-md:order-6 max-md:text-xs max-md:leading-[1.8]`}
          >
            {footer.legal_info}
          </div>
        </div>

        <div className="flex flex-col items-center gap-8 pt-4 max-md:contents">
          {activeSocialLinks.length > 0 && (
            <div className="flex items-center gap-6 max-md:order-4 max-md:flex-wrap max-md:gap-2.5">
              {activeSocialLinks.map((social) => (
                <a
                  key={social.id}
                  href={socialUrls[social.id] ?? "#"}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full ${c.social} ${MOBILE.social} max-md:h-11 max-md:w-11`}
                >
                  <Image src={social.icon} alt="" width={48} height={48} className="max-md:h-[42px] max-md:w-[42px]" />
                </a>
              ))}
            </div>
          )}

          <div className="flex flex-col gap-3.5 max-md:order-3 max-md:-my-1.5 max-md:gap-0">
            {contactItems.map((item) => {
              const content = (
                <>
                  <Image src={item.icon} alt="" width={20} height={20} className={`${c.contactIcon} max-md:hidden`} />
                  <ContactIcon id={item.id} />
                  <span className={`text-sm ${c.contactText} ${MOBILE.contactText}`}>{item.text}</span>
                </>
              );
              // Phones: each row is a 44px tap target.
              return item.href ? (
                <a key={item.id} href={item.href} className="flex cursor-pointer items-center gap-3 max-md:min-h-11 max-md:gap-2.5">
                  {content}
                </a>
              ) : (
                <div key={item.id} className="flex items-center gap-3 max-md:min-h-11 max-md:gap-2.5">
                  {content}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`h-px w-full max-w-[1200px] ${c.divider} max-md:hidden`} />

      <div className="flex w-full max-w-[1200px] flex-col items-center gap-4 py-4 sm:flex-row sm:justify-between max-md:contents">
        <span className={`text-sm ${c.copyright} ${MOBILE.copyright} max-md:order-7 max-md:border-t max-md:pt-4 max-md:text-[11px]`}>
          {footer.copyright}
        </span>
        <div className="flex items-center gap-5 max-md:order-5 max-md:flex-wrap max-md:gap-x-4 max-md:gap-y-0">
          {links.map((link, i) => (
            <span key={i} className="flex items-center gap-5 max-md:gap-4">
              {i > 0 && <span className={`h-3.5 w-px ${c.linkDivider} max-md:hidden`} />}
              <Link
                href={link.url}
                className={`cursor-pointer text-sm font-medium ${c.link} ${MOBILE.link} max-md:-my-3 max-md:py-3`}
              >
                {link.label}
              </Link>
            </span>
          ))}
        </div>
      </div>
    </footer>
  );
}

/** Phones: the mobile design's 18px blue line icons for the contact rows. */
function ContactIcon({ id }: { id: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="#0053E0"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="shrink-0 md:hidden"
    >
      {id === "phone" && (
        <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />
      )}
      {id === "address" && (
        <>
          <path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z" />
          <circle cx="12" cy="10" r="2.5" />
        </>
      )}
      {id === "email" && (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="M3 7l9 6 9-6" />
        </>
      )}
    </svg>
  );
}
