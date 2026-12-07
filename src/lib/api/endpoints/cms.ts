import { apiFetch } from "../client";
import type { CollectionTrip } from "../types/collection";
import { toPickerTrips } from "./collections";
import type { CmsDocument, Footer, Homepage, Navigation, PurchaseFlowPage, VisaServices } from "../types/cms";

export const cmsApi = {
  // admin:cms
  getDocument: <T = Record<string, unknown>>(key: string) =>
    apiFetch<CmsDocument<T>>(`/admin/cms/${key}`),

  putDocument: <T = Record<string, unknown>>(key: string, data: T) =>
    apiFetch<{ ok: boolean }>(`/admin/cms/${key}`, { method: "PUT", body: data }),

  /**
   * 首頁精選「新增行程」搜尋：團號或團名，已上架、未出發，同名只列一筆，最多 20 筆。
   * `section: "premium"` 只列有勾「嘉新主推」的行程，`q` 空白＝全部勾選的；其他區 `q` 空白回空陣列。
   */
  searchHomepageTrips: (section: "guaranteed" | "premium" | "theme", q: string): Promise<CollectionTrip[]> => {
    const params = new URLSearchParams({ section });
    if (q) params.set("q", q);
    return apiFetch<unknown>(`/admin/cms/homepage/trip-search?${params}`).then(toPickerTrips);
  },

  // public:content
  navigation: () => apiFetch<Navigation>("/public/navigation", { auth: false }),
  homepage: () => apiFetch<Homepage>("/public/homepage", { auth: false }),
  footer: () => apiFetch<Footer>("/public/footer", { auth: false }),
  visaServices: () => apiFetch<VisaServices>("/public/visa-services", { auth: false }),
  purchaseFlow: () => apiFetch<PurchaseFlowPage>("/public/pages/purchase-flow", { auth: false }),
  page: (key: string) => apiFetch<unknown>(`/public/pages/${key}`, { auth: false }),
};
