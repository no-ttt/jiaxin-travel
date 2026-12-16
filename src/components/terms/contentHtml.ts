/** Styles for the admin's rich-text HTML on the 旅客須知 tabs (paragraphs, lists, links). */
export const INTRO_HTML_CLASS =
  "flex flex-col gap-2 text-sm leading-[1.65] text-[#535F71] md:text-base max-md:gap-1.5 max-md:text-[13px] max-md:leading-[1.7] max-md:text-[#5B6577]";

/** Layout shared by the body styles below; phones use the smaller type of the mobile design. */
const BODY_HTML_BASE =
  "flex flex-col gap-4 text-[15px] leading-[1.85] [&_a]:text-[#0053E0] [&_a]:underline [&_ol]:list-decimal [&_ol]:pl-5 [&_ul]:list-disc [&_ul]:pl-5 max-md:gap-1.5 max-md:text-[13px] max-md:leading-[1.7] max-md:[&_li+li]:mt-1.5 max-md:[&_ol]:pl-4 max-md:[&_p:empty]:hidden max-md:[&_ul]:pl-4";

export const BODY_HTML_CLASS = `${BODY_HTML_BASE} text-[#535F71] max-md:text-[#4A5568]`;

/** 溫馨提醒 sits on a yellow card on phones, so its text is a warm brown there. */
export const REMINDER_HTML_CLASS = `${BODY_HTML_BASE} text-[#535F71] max-md:text-[#5A4520]`;
