import { apiRequest } from "./api-client";
import {
  DEFAULT_HOMEPAGE_CONTENT,
  mergeHomepageContent,
  type HomepageContentConfig,
} from "@/lib/homepage-content";

let cachedContent: HomepageContentConfig | null = null;
let inFlightPromise: Promise<HomepageContentConfig> | null = null;

export const HomepageService = {
  invalidatePublicCache: () => {
    cachedContent = null;
    inFlightPromise = null;
  },

  getPublicContent: async (force = false): Promise<HomepageContentConfig> => {
    if (!force && cachedContent) return cachedContent;
    if (!force && inFlightPromise) return inFlightPromise;

    inFlightPromise = apiRequest<HomepageContentConfig>("/products/homepage-content", {
      cache: "no-store",
    })
      .then((data) => {
        const merged = mergeHomepageContent(data);
        cachedContent = merged;
        return merged;
      })
      .catch(() => DEFAULT_HOMEPAGE_CONTENT)
      .finally(() => {
        inFlightPromise = null;
      });

    return inFlightPromise;
  },

  getAdminContent: async (): Promise<HomepageContentConfig> => {
    const data = await apiRequest<HomepageContentConfig>("/admin/homepage-content", {
      cache: "no-store",
    });
    return mergeHomepageContent(data);
  },

  updateContent: async (
    payload: Partial<HomepageContentConfig>
  ): Promise<HomepageContentConfig> => {
    const data = await apiRequest<HomepageContentConfig>("/admin/homepage-content", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    HomepageService.invalidatePublicCache();
    return mergeHomepageContent(data);
  },

  resetContent: async (): Promise<HomepageContentConfig> => {
    const data = await apiRequest<HomepageContentConfig>("/admin/homepage-content/reset", {
      method: "POST",
    });
    HomepageService.invalidatePublicCache();
    return mergeHomepageContent(data);
  },

  uploadSectionImage: async (file: File): Promise<{ url: string }> => {
    const formData = new FormData();
    formData.append("image", file);
    return apiRequest<{ url: string }>("/admin/media/upload", {
      method: "POST",
      body: formData,
    });
  },
};
