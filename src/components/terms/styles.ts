/**
 * Class names shared by the 旅客須知 tab contents (desktop look first, then the phone overrides).
 * Phones: reading text is 15px (line height 1.75); section titles 17px so they still stand above it.
 */

export const PAGE_TITLE_CLASS =
  "font-serif text-[28px] font-bold text-[#090909] md:text-4xl max-md:text-[22px] max-md:leading-[1.4] max-md:text-[#0B1E3F]";

export const PAGE_INTRO_CLASS =
  "text-sm leading-[1.65] text-[#535F71] md:text-base max-md:text-[15px] max-md:leading-[1.75] max-md:text-[#5B6577]";

/** The white card around the sections; phones drop the card and lay the sections on the page. */
export const CONTENT_CARD_CLASS =
  "flex w-full flex-col gap-9 rounded-[22px] border border-[#E0E3E8] bg-white px-6 py-11 shadow-[0px_10px_28px_0px_rgba(5,20,41,0.05)] md:px-12 max-md:gap-5 max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none";

export const SECTION_TITLE_CLASS =
  "text-xl font-medium text-[#090909] md:text-2xl max-md:text-[17px] max-md:font-bold max-md:leading-[1.5] max-md:text-[#1C2433]";
