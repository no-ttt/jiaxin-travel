import type { ContractPage } from "@/lib/api/types/cms";
import { BODY_HTML_CLASS, INTRO_HTML_CLASS } from "./contentHtml";
import { colorListMarkers } from "@/lib/listMarkerColor";
import { CONTENT_CARD_CLASS, PAGE_TITLE_CLASS, SECTION_TITLE_CLASS } from "./styles";

export default function TravelContractContent({ page }: { page: ContractPage }) {
  return (
    <div className="flex w-full max-w-[1200px] flex-col gap-6 max-md:gap-5">
      <div className="flex flex-col gap-2.5 max-md:gap-1.5">
        <h2 className={PAGE_TITLE_CLASS}>{page.page_title}</h2>
        <div className={INTRO_HTML_CLASS} dangerouslySetInnerHTML={{ __html: colorListMarkers(page.intro_html) }} />
      </div>

      <div className={CONTENT_CARD_CLASS}>
        <div className="flex flex-col gap-3.5 max-md:gap-2">
          <h3 className={SECTION_TITLE_CLASS}>{page.doc_title}</h3>
          {page.doc_url && (
            <a
              href={page.doc_url}
              target="_blank"
              rel="noopener noreferrer"
              className="w-fit text-[15px] font-semibold text-[#0053E0] underline underline-offset-2 max-md:flex max-md:min-h-11 max-md:items-center max-md:text-sm"
            >
              {page.doc_link_text}
            </a>
          )}
        </div>

        {page.sections.map((section, index) => (
          <div key={index} className="flex flex-col gap-3.5 max-md:gap-1.5">
            <div className="h-px w-full bg-[#E0E3E8] max-md:mb-3.5 max-md:bg-[#E6EBF2]" />
            <h3 className={SECTION_TITLE_CLASS}>{section.title}</h3>
            <div className={BODY_HTML_CLASS} dangerouslySetInnerHTML={{ __html: colorListMarkers(section.body_html) }} />
          </div>
        ))}
      </div>
    </div>
  );
}
