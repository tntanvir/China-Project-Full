import { apiRequest } from "./api-client";
import {
  DEFAULT_HERO_SECTION_CONFIG,
  mergeHeroSectionConfig,
  type HeroSectionConfig,
  type HeroSlideItem,
} from "@/lib/hero-config";

function buildHeroSlideFormData(
  payload: Partial<HeroSlideItem>,
  imageFile?: File | null
): FormData {
  const formData = new FormData();
  if (payload.label !== undefined) formData.append("label", payload.label);
  if (payload.badge !== undefined) formData.append("badge", payload.badge);
  if (payload.title !== undefined) formData.append("title", payload.title);
  if (payload.description !== undefined) formData.append("description", payload.description);
  if (payload.ctaLabel !== undefined) formData.append("ctaLabel", payload.ctaLabel);
  if (payload.ctaHref !== undefined) formData.append("ctaHref", payload.ctaHref);
  if (payload.specs !== undefined) formData.append("specs", JSON.stringify(payload.specs));
  if (imageFile) formData.append("image", imageFile);
  return formData;
}

export const HeroService = {
  getPublicHeroConfig: async (): Promise<HeroSectionConfig> => {
    try {
      const data = await apiRequest<HeroSectionConfig>("/quotes/hero-config", {
        cache: "no-store",
      });
      return mergeHeroSectionConfig(data);
    } catch {
      return DEFAULT_HERO_SECTION_CONFIG;
    }
  },

  getSuperAdminHeroConfig: async (): Promise<HeroSectionConfig> => {
    const data = await apiRequest<HeroSectionConfig>("/super-admin/hero-config", {
      cache: "no-store",
    });
    return mergeHeroSectionConfig(data);
  },

  updateSuperAdminHeroConfig: async (
    payload: HeroSectionConfig
  ): Promise<HeroSectionConfig> => {
    const data = await apiRequest<HeroSectionConfig>("/super-admin/hero-config", {
      method: "PUT",
      body: JSON.stringify(payload),
    });
    return mergeHeroSectionConfig(data);
  },

  resetSuperAdminHeroConfig: async (): Promise<HeroSectionConfig> => {
    const data = await apiRequest<HeroSectionConfig>("/super-admin/hero-config/reset", {
      method: "POST",
    });
    return mergeHeroSectionConfig(data);
  },

  createHeroSlide: async (
    payload: Partial<HeroSlideItem>,
    imageFile: File
  ): Promise<{ slide: HeroSlideItem; config: HeroSectionConfig }> => {
    const data = await apiRequest<{ slide: HeroSlideItem; config: HeroSectionConfig }>(
      "/super-admin/hero-slides",
      {
        method: "POST",
        body: buildHeroSlideFormData(payload, imageFile),
      }
    );
    return { slide: data.slide, config: mergeHeroSectionConfig(data.config) };
  },

  updateHeroSlide: async (
    slideId: string,
    payload: Partial<HeroSlideItem>,
    imageFile?: File | null
  ): Promise<{ slide: HeroSlideItem; config: HeroSectionConfig }> => {
    const data = await apiRequest<{ slide: HeroSlideItem; config: HeroSectionConfig }>(
      `/super-admin/hero-slides/${encodeURIComponent(slideId)}`,
      {
        method: "PATCH",
        body: buildHeroSlideFormData(payload, imageFile),
      }
    );
    return { slide: data.slide, config: mergeHeroSectionConfig(data.config) };
  },

  deleteHeroSlide: async (slideId: string): Promise<HeroSectionConfig> => {
    const data = await apiRequest<HeroSectionConfig>(
      `/super-admin/hero-slides/${encodeURIComponent(slideId)}`,
      {
        method: "DELETE",
      }
    );
    return mergeHeroSectionConfig(data);
  },
};
