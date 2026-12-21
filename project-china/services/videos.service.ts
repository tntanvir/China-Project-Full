import { apiRequest } from "./api-client";
import { DEFAULT_SITE_VIDEOS, type SiteVideoItem } from "@/lib/youtube-videos";

let cachedVideos: SiteVideoItem[] | null = null;
let inFlightPromise: Promise<SiteVideoItem[]> | null = null;

export const VideosService = {
  invalidatePublicCache: () => {
    cachedVideos = null;
    inFlightPromise = null;
  },

  getPublicVideos: async (force = false): Promise<SiteVideoItem[]> => {
    if (!force && cachedVideos) return cachedVideos;
    if (!force && inFlightPromise) return inFlightPromise;

    inFlightPromise = apiRequest<SiteVideoItem[]>("/products/site-videos", {
      cache: "no-store",
    })
      .then((data) => {
        const list = Array.isArray(data) && data.length > 0 ? data : DEFAULT_SITE_VIDEOS;
        cachedVideos = list;
        return list;
      })
      .catch(() => DEFAULT_SITE_VIDEOS)
      .finally(() => {
        inFlightPromise = null;
      });

    return inFlightPromise;
  },

  getAdminVideos: async (): Promise<SiteVideoItem[]> => {
    const data = await apiRequest<SiteVideoItem[]>("/admin/site-videos", {
      cache: "no-store",
    });
    return Array.isArray(data) && data.length > 0 ? data : DEFAULT_SITE_VIDEOS;
  },

  createVideo: async (payload: Partial<SiteVideoItem>): Promise<SiteVideoItem> => {
    const created = await apiRequest<SiteVideoItem>("/admin/site-videos", {
      method: "POST",
      body: JSON.stringify(payload),
    });
    VideosService.invalidatePublicCache();
    return created;
  },

  updateVideo: async (id: string, payload: Partial<SiteVideoItem>): Promise<SiteVideoItem> => {
    const updated = await apiRequest<SiteVideoItem>(
      `/admin/site-videos/${encodeURIComponent(id)}`,
      {
        method: "PATCH",
        body: JSON.stringify(payload),
      },
    );
    VideosService.invalidatePublicCache();
    return updated;
  },

  deleteVideo: async (id: string): Promise<{ deletedId: string }> => {
    const result = await apiRequest<{ deletedId: string }>(
      `/admin/site-videos/${encodeURIComponent(id)}`,
      {
        method: "DELETE",
      },
    );
    VideosService.invalidatePublicCache();
    return result;
  },

  resetVideos: async (): Promise<SiteVideoItem[]> => {
    const data = await apiRequest<SiteVideoItem[]>("/admin/site-videos/reset", {
      method: "POST",
    });
    VideosService.invalidatePublicCache();
    return data;
  },
};
