"use client";

import { Fragment } from "react";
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
 * Phones (< 768px): these override the palette below 768px. The light footer takes the mobile
 * design's colors; the dark one (主題集合頁) stays dark there too, so it runs on from the page's dark
 * layout instead of switching to a light band at the end. The blocks are restacked with `order`
 * (their wrappers become `display: contents`): logo, contact, social icons, links, legal info, copyright.
 */
const MOBILE = {
  light: {
    footer: "max-md:border-[#E3E8F0] max-md:bg-[#F1F5FA]",
    logoCard: "",
    brand: "max-md:text-[#1C2433]",
    legal: "max-md:text-[#5B6577]",
    social: "max-md:border max-md:border-[#DCE3EE] max-md:bg-white",
    contactText: "max-md:text-[#1C2433]",
    contactIcon: "#0053E0",
    copyright: "max-md:border-[#DCE3EE] max-md:text-[#5B6577]",
    link: "max-md:text-[#0053E0]",
  },
  dark: {
    footer: "",
    // The logo keeps its dark card, sized down with the logo.
    logoCard: "max-md:rounded-[10px] max-md:px-3 max-md:py-2",
    brand: "",
    legal: "",
    social: "",
    contactText: "",
    contactIcon: "#60A5FA",
    copyright: "max-md:border-[#334155]",
    link: "",
  },
} as const;

/**
 * Phones: 法定資訊 with the same full-width space on both sides of every ｜. The admin text isn't
 * consistent (「李秀玲　｜　統一編號」 but 「064000｜　品保」), which shows on the narrow, left-aligned lines.
 */
const evenSeparators = (text: string) => text.replace(/[ \t\u3000]*([｜|])[ \t\u3000]*/g, "\u3000$1\u3000");

/** Opens the address in Google Maps (the app on phones that have it). */
const mapsHref = (address: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export default function Footer({ variant = "light" }: { variant?: keyof typeof PALETTES }) {
  const c = PALETTES[variant];
  const m = MOBILE[variant];
  const { data: footer } = useFooter();
  const { data: purchaseFlow } = usePurchaseFlow();

  // Prefetched in the root layout, so this only happens when the API was down: show the bare frame.
  if (!footer) return <footer className={`border-t ${c.footer} ${m.footer}`} />;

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
      // Phones: the bottom padding keeps the last lines clear of the floating LINE button once
      // scrolled to the end (--floating-clearance, globals.css).
      className={`flex break-inside-avoid flex-col items-center gap-3 border-t px-4 py-8 md:px-8 lg:px-[120px] ${c.footer} ${m.footer} max-md:items-stretch max-md:gap-5 max-md:px-5 max-md:pb-[calc(var(--floating-clearance,28px)+env(safe-area-inset-bottom))]`}
    >
      <div className="flex w-full max-w-[1200px] flex-col gap-10 lg:flex-row lg:justify-between max-md:contents">
        <div className="flex flex-col gap-3 max-md:contents">
          {logoUrl && (
            <HomeLogoLink className={`flex w-fit cursor-pointer items-center gap-1 ${c.logoCard} ${m.logoCard} max-md:order-1`}>
              {/* Design: the logo group sits in a 210×65 box, aligned left (136×42 on phones). */}
              <span className="relative h-[65px] w-[210px] shrink-0 max-md:h-[42px] max-md:w-[136px]">
                <Image src={logoUrl} alt={footer.brand_name_zh} fill className="object-contain object-left" />
              </span>
            </HomeLogoLink>
          )}
          <div className="flex items-center gap-2 max-md:order-2 max-md:-mt-2 max-md:flex-wrap max-md:gap-x-2 max-md:gap-y-0">
            <span className={`font-serif text-lg font-bold ${c.brand} ${m.brand} max-md:text-base`}>{footer.brand_name_zh}</span>
            <span className={`text-lg font-semibold ${c.brand} ${m.brand} max-md:text-base`}>{footer.brand_name_en}</span>
          </div>
          <div
            className={`flex flex-col gap-2 whitespace-pre-line text-sm leading-relaxed ${c.legal} ${m.legal} max-md:order-6 max-md:text-[13px] max-md:leading-[1.75]`}
          >
            <span className="max-md:hidden">{footer.legal_info}</span>
            <span className="md:hidden">{evenSeparators(footer.legal_info)}</span>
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
                  className={`flex h-12 w-12 cursor-pointer items-center justify-center rounded-full ${c.social} ${m.social} max-md:h-11 max-md:w-11`}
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
                  <ContactIcon id={item.id} stroke={m.contactIcon} />
                  <span className={`text-sm ${c.contactText} ${m.contactText}`}>{item.text}</span>
                </>
              );
              // Phones: each row is a 44px tap target.
              if (item.href) {
                return (
                  <a key={item.id} href={item.href} className="flex cursor-pointer items-center gap-3 max-md:min-h-11 max-md:gap-2.5">
                    {content}
                  </a>
                );
              }
              // The address: plain text on tablet / desktop; on phones a link that opens the map.
              return (
                <Fragment key={item.id}>
                  <div className={`flex items-center gap-3 max-md:min-h-11 max-md:gap-2.5 ${item.text ? "max-md:hidden" : ""}`}>
                    {content}
                  </div>
                  {item.text && (
                    <a
                      href={mapsHref(item.text)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${item.text}（在 Google 地圖開啟）`}
                      className="flex min-h-11 cursor-pointer items-center gap-2.5 md:hidden"
                    >
                      {content}
                      {/* data-floating-keep-clear: 地圖 sits at the right edge, where the floating LINE button rests. */}
                      <span
                        data-floating-keep-clear
                        className={`ml-auto flex shrink-0 items-center gap-0.5 pl-2 text-[13px] font-medium ${c.link} ${m.link}`}
                      >
                        地圖
                        <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M7 17L17 7M9 7h8v8" />
                        </svg>
                      </span>
                    </a>
                  )}
                </Fragment>
              );
            })}
          </div>
        </div>
      </div>

      <div className={`h-px w-full max-w-[1200px] ${c.divider} max-md:hidden`} />

      <div className="flex w-full max-w-[1200px] flex-col items-center gap-4 py-4 sm:flex-row sm:justify-between max-md:contents">
        <span className={`text-sm ${c.copyright} ${m.copyright} max-md:order-7 max-md:border-t max-md:pt-4 max-md:text-xs`}>
          {footer.copyright}
        </span>
        <div className="flex items-center gap-5 max-md:order-5 max-md:flex-wrap max-md:gap-x-4 max-md:gap-y-0">
          {links.map((link, i) => (
            <span key={i} className="flex items-center gap-5 max-md:gap-4">
              {i > 0 && <span className={`h-3.5 w-px ${c.linkDivider} max-md:hidden`} />}
              <Link
                href={link.url}
                className={`cursor-pointer text-sm font-medium ${c.link} ${m.link} max-md:-my-3 max-md:py-3`}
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

/** Phones: the mobile design's 18px line icons for the contact rows (blue; light blue on the dark footer). */
function ContactIcon({ id, stroke }: { id: string; stroke: string }) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke={stroke}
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
