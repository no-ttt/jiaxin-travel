import { colorListMarkers } from "@/lib/listMarkerColor";

/*
 * Styles for the admin's rich-text HTML on the 旅客須知 tabs (paragraphs, lists, links).
 * Phones: long text is 15px with a 1.75 line height, for readers who go through the terms word by word.
 * Phones also ignore a font-size pasted into the editor's HTML (inline `style`), so one article keeps one size;
 * larger screens still show it as before.
 * Phone numbers become tap-to-call links on phones (see formatNumbers); they and long numbers such as
 * bank accounts never break across lines there. Larger screens get the number as plain text, as before.
 */
export const PHONE_LINK_CLASS =
  "max-md:[&_a[data-tel]]:whitespace-nowrap max-md:[&_[data-nobreak]]:whitespace-nowrap";

const INLINE_SIZE_CLASS = "max-md:[&_[style*=font-size]]:text-[length:inherit]!";

export const INTRO_HTML_CLASS = `flex flex-col gap-2 text-sm leading-[1.65] text-[#535F71] md:text-base max-md:gap-1.5 max-md:[&_a]:text-[#0053E0] max-md:[&_a]:underline max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#5B6577] ${PHONE_LINK_CLASS} ${INLINE_SIZE_CLASS}`;

/** Layout shared by the body styles below. */
const BODY_HTML_BASE = `flex flex-col gap-4 text-[15px] leading-[1.85] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:gap-2 max-md:text-[15px] max-md:leading-[1.75] max-md:[&_li+li]:mt-1.5 max-md:[&_ol]:pl-4 max-md:[&_p:empty]:hidden max-md:[&_ul]:pl-4 ${PHONE_LINK_CLASS} ${INLINE_SIZE_CLASS}`;

export const BODY_HTML_CLASS = `${BODY_HTML_BASE} text-[#535F71] max-md:text-[#4A5568]`;

/** 溫馨提醒 sits on a yellow card on phones, so its text is a warm brown there. */
export const REMINDER_HTML_CLASS = `${BODY_HTML_BASE} text-[#535F71] max-md:text-[#5A4520]`;

/**
 * Taiwanese phone numbers as written in the admin's text: 03-3373577, (03)337-3577, 0912-345-678,
 * 0800-000-123, and the 165 anti-fraud hotline when the text names it as such.
 */
const PHONE = String.raw`\(0\d{1,3}\)\s?\d{3,4}-?\d{4}|0\d{1,3}-\d{3,4}-?\d{3,4}|09\d{2}-?\d{3}-?\d{3}|165(?=\s*(?:反詐騙|專線|查證))`;
/** Other numbers in three or more dashed groups (bank accounts like 012-345-6789-0): kept on one line. */
const DIGIT_GROUPS = String.raw`\d+(?:-\d+){2,}`;
/** The guards on both sides keep a match from starting or ending inside a longer run of digits or letters. */
const NUMBER = new RegExp(String.raw`(?<![\w\-/.])(?:(${PHONE})|${DIGIT_GROUPS})(?![\w-])`, "g");

/**
 * A phone number twice: a `tel:` link for phones and the plain number for larger screens. Each copy
 * is display:none on the other side (`!` beats the rich-text styles), so a desktop keyboard or screen
 * reader never meets the link — the page reads and tabs exactly as it did before the links existed.
 */
const phoneHtml = (phone: string) =>
  `<a href="tel:${phone.replace(/\D/g, "")}" data-tel class="md:hidden!">${phone}</a><span data-tel-text class="max-md:hidden!">${phone}</span>`;

/**
 * In the text (not in tags or existing links): phone numbers become phone-only `tel:` links, other
 * long numbers are wrapped so they do not break.
 */
export function formatNumbers(html: string): string {
  let linkDepth = 0;
  return html
    .split(/(<[^>]*>)/)
    .map((part) => {
      if (part.startsWith("<")) {
        if (/^<a[\s>]/i.test(part)) linkDepth += 1;
        else if (/^<\/a\s*>/i.test(part)) linkDepth = Math.max(0, linkDepth - 1);
        return part;
      }
      if (linkDepth > 0) return part;
      return part.replace(NUMBER, (match, phone?: string) =>
        phone ? phoneHtml(phone) : `<span data-nobreak>${match}</span>`,
      );
    })
    .join("");
}

/** Admin HTML ready for the page: list bullets in the text's color, phone numbers tappable. */
export const formatContentHtml = (html: string) => formatNumbers(colorListMarkers(html));
