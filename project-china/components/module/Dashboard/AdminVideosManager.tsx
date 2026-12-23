"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  Loader2,
  Pencil,
  Play,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Video,
} from "lucide-react";
import { toast } from "sonner";
import { TablePagination } from "@/components/module/Dashboard/TablePagination";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DEFAULT_SITE_VIDEOS,
  extractYoutubeVideoId,
  getYoutubeThumbnailUrl,
  toYoutubeEmbedUrl,
  type SiteVideoItem,
} from "@/lib/youtube-videos";
import { VideosService } from "@/services/videos.service";

type SectionFilter = "ALL" | "Cleanroom Plant" | "Website Sections";

const EMPTY_FORM: {
  title: string;
  subtitle: string;
  section: "Cleanroom Plant" | "Website Sections";
  slotKey: string;
  youtubeUrl: string;
} = {
  title: "",
  subtitle: "",
  section: "Cleanroom Plant",
  slotKey: "",
  youtubeUrl: "",
};

export default function AdminVideosManager() {
  const [videos, setVideos] = useState<SiteVideoItem[]>(DEFAULT_SITE_VIDEOS);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<SectionFilter>("ALL");
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [previewVideo, setPreviewVideo] = useState<SiteVideoItem | null>(null);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVideo, setEditingVideo] = useState<SiteVideoItem | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [isSaving, setIsSaving] = useState(false);
  const [isResetting, setIsResetting] = useState(false);

  const loadVideos = useCallback(async () => {
    setIsLoading(true);
    try {
      const list = await VideosService.getAdminVideos();
      setVideos(list);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to load YouTube videos.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadVideos();
  }, [loadVideos]);

  const filteredVideos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return videos.filter((v) => {
      const matchesSection = filter === "ALL" || v.section === filter;
      const matchesSearch =
        !q ||
        v.title.toLowerCase().includes(q) ||
        (v.subtitle || "").toLowerCase().includes(q) ||
        v.slotKey.toLowerCase().includes(q) ||
        v.youtubeUrl.toLowerCase().includes(q);
      return matchesSection && matchesSearch;
    });
  }, [videos, filter, search]);

  const totalPages = Math.max(1, Math.ceil(filteredVideos.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedVideos = useMemo(
    () => filteredVideos.slice((safePage - 1) * pageSize, safePage * pageSize),
    [filteredVideos, safePage, pageSize]
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [filter, search, pageSize]);

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [currentPage, totalPages]);

  const openCreateModal = () => {
    setEditingVideo(null);
    setForm(EMPTY_FORM);
    setIsModalOpen(true);
  };

  const openEditModal = (video: SiteVideoItem) => {
    setEditingVideo(video);
    setForm({
      title: video.title,
      subtitle: video.subtitle,
      section: video.section,
      slotKey: video.slotKey,
      youtubeUrl: video.youtubeUrl,
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Please enter a video title.");
      return;
    }
    if (!extractYoutubeVideoId(form.youtubeUrl)) {
      toast.error("Please enter a valid YouTube URL (watch?v=, youtu.be/, shorts/, or embed/).");
      return;
    }

    setIsSaving(true);
    try {
      if (editingVideo) {
        const updated = await VideosService.updateVideo(editingVideo.id, form);
        setVideos((prev) => prev.map((v) => (v.id === editingVideo.id ? updated : v)));
        toast.success(`Updated "${updated.title}".`);
      } else {
        const created = await VideosService.createVideo(form);
        setVideos((prev) => [...prev, created]);
        toast.success(`Added "${created.title}".`);
      }
      setIsModalOpen(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to save video.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (video: SiteVideoItem) => {
    if (video.isCore) return;
    if (!window.confirm(`Delete "${video.title}"?`)) return;
    try {
      await VideosService.deleteVideo(video.id);
      setVideos((prev) => prev.filter((v) => v.id !== video.id));
      toast.success("Video deleted.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to delete video.");
    }
  };

  const handleReset = async () => {
    if (!window.confirm("Restore all default website YouTube video slots?")) return;
    setIsResetting(true);
    try {
      const defaults = await VideosService.resetVideos();
      setVideos(defaults);
      toast.success("All YouTube video slots restored to defaults.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Failed to reset videos.");
    } finally {
      setIsResetting(false);
    }
  };

  const liveModalVideoId = extractYoutubeVideoId(form.youtubeUrl);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 border-b border-border pb-5">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-50 dark:bg-emerald-950/60 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-400">
            <Video className="size-3.5" />
            <span>Media &amp; Cleanroom Tour Controls</span>
          </div>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-black tracking-tight text-foreground">
            YouTube Videos Manager
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-muted-foreground">
            Paste any YouTube link here — every video across the Cleanroom Plant Tour and homepage sections updates automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-background hover:bg-muted px-3.5 py-2 text-xs font-bold text-foreground transition"
          >
            <ExternalLink className="size-3.5 text-emerald-600" />
            <span>Preview Homepage</span>
          </Link>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleReset}
            disabled={isResetting}
            className="rounded-xl gap-1.5"
          >
            {isResetting ? <Loader2 className="size-3.5 animate-spin" /> : <RotateCcw className="size-3.5" />}
            <span>Reset Defaults</span>
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={openCreateModal}
            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
          >
            <Plus className="size-4" />
            <span>Add Video</span>
          </Button>
        </div>
      </div>

      {/* Search & Filter Pills */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search videos by title, slot key, or URL..."
            className="h-9 pl-9 text-xs"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(["ALL", "Cleanroom Plant", "Website Sections"] as SectionFilter[]).map((tab) => {
            const count =
              tab === "ALL" ? videos.length : videos.filter((v) => v.section === tab).length;
            const active = filter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-emerald-600 text-white shadow-sm"
                    : "border border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <span>{tab === "ALL" ? "All Videos" : tab}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                    active ? "bg-white/20 text-white" : "bg-muted text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Videos List View (Table) with Pagination */}
      {isLoading ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-card text-muted-foreground">
          <Loader2 className="size-6 animate-spin text-emerald-600" />
          <span className="text-xs font-mono">Loading YouTube video slots...</span>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border bg-card py-14 text-center text-xs text-muted-foreground">
          No YouTube videos match your search or section filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px] text-left text-xs">
              <thead>
                <tr className="border-b border-border bg-muted/50 text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  <th className="px-4 py-3.5 w-[38%]">Video</th>
                  <th className="px-3 py-3.5">Section</th>
                  <th className="px-3 py-3.5">Slot Key</th>
                  <th className="px-3 py-3.5">YouTube URL</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/70">
                {paginatedVideos.map((video) => {
                  const thumb = getYoutubeThumbnailUrl(video.youtubeUrl);
                  return (
                    <tr
                      key={video.id}
                      className="transition-colors hover:bg-muted/35"
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3 min-w-0">
                          <button
                            type="button"
                            onClick={() => setPreviewVideo(video)}
                            className="group relative h-12 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-slate-950 cursor-pointer"
                            title="Preview video"
                          >
                            {thumb ? (
                              /* eslint-disable-next-line @next/next/no-img-element */
                              <img
                                src={thumb}
                                alt={video.title}
                                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="flex h-full w-full items-center justify-center text-slate-500">
                                <Video className="size-4" />
                              </div>
                            )}
                            <span className="absolute inset-0 flex items-center justify-center bg-black/35 group-hover:bg-black/20 transition">
                              <span className="flex size-6 items-center justify-center rounded-full bg-emerald-600 text-white">
                                <Play className="size-3 fill-current ml-0.5" />
                              </span>
                            </span>
                          </button>

                          <div className="min-w-0">
                            <div className="truncate font-bold text-[13px] text-foreground max-w-[260px]">
                              {video.title}
                            </div>
                            {video.subtitle ? (
                              <div className="mt-0.5 truncate text-[11px] text-muted-foreground max-w-[260px]">
                                {video.subtitle}
                              </div>
                            ) : null}
                          </div>
                        </div>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex rounded-md bg-emerald-500/10 px-2 py-0.5 text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400">
                          {video.section}
                        </span>
                      </td>

                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="inline-flex rounded bg-muted px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground">
                          {video.slotKey}
                        </span>
                      </td>

                      <td className="px-3 py-3 max-w-[220px]">
                        <a
                          href={video.youtubeUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex max-w-full items-center gap-1 font-mono text-[11px] text-muted-foreground hover:text-emerald-600 transition-colors"
                        >
                          <span className="truncate">{video.youtubeUrl}</span>
                          <ExternalLink className="size-3 shrink-0" />
                        </a>
                      </td>

                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => setPreviewVideo(video)}
                            className="h-8 rounded-lg px-2.5 text-xs font-bold gap-1"
                          >
                            <Play className="size-3 text-emerald-600" />
                            <span>Play</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => openEditModal(video)}
                            className="h-8 rounded-lg px-2.5 text-xs font-bold gap-1"
                          >
                            <Pencil className="size-3.5 text-emerald-600" />
                            <span>Edit</span>
                          </Button>
                          {!video.isCore && (
                            <Button
                              type="button"
                              size="icon"
                              variant="outline"
                              onClick={() => handleDelete(video)}
                              className="size-8 rounded-lg text-red-600 hover:bg-red-50 hover:text-red-700 dark:hover:bg-red-950/50"
                              title="Delete custom video"
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <TablePagination
            totalItems={filteredVideos.length}
            currentPage={safePage}
            pageSize={pageSize}
            itemLabel="videos"
            onPageChange={setCurrentPage}
            onPageSizeChange={setPageSize}
          />
        </div>
      )}

      {/* Video Playback Preview Dialog */}
      <Dialog open={Boolean(previewVideo)} onOpenChange={(open) => !open && setPreviewVideo(null)}>
        <DialogContent className="sm:max-w-2xl rounded-2xl p-4 sm:p-5">
          <DialogHeader>
            <DialogTitle className="text-base font-black">
              {previewVideo?.title}
            </DialogTitle>
            {previewVideo?.subtitle ? (
              <DialogDescription className="text-xs">{previewVideo.subtitle}</DialogDescription>
            ) : null}
          </DialogHeader>
          {previewVideo ? (
            <div className="overflow-hidden rounded-xl border border-border bg-slate-950 aspect-video w-full">
              <iframe
                src={toYoutubeEmbedUrl(previewVideo.youtubeUrl)}
                title={previewVideo.title}
                className="h-full w-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          ) : null}
        </DialogContent>
      </Dialog>

      {/* Create / Edit Modal with Live YouTube Preview */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-xl rounded-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-lg font-black">
              {editingVideo ? "Edit YouTube Video" : "Add YouTube Video"}
            </DialogTitle>
            <DialogDescription>
              Supports standard YouTube links (watch?v=..., youtu.be/..., shorts/..., or embed URLs).
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4 mt-2">
            {/* Live Preview */}
            <div className="overflow-hidden rounded-xl border border-border bg-slate-950 aspect-video w-full">
              {liveModalVideoId ? (
                <iframe
                  src={toYoutubeEmbedUrl(form.youtubeUrl)}
                  title="Live YouTube preview"
                  className="h-full w-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
                  <Video className="size-8 opacity-60" />
                  <span className="text-xs font-medium">
                    Paste a valid YouTube URL below to see instant preview
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="yt-url" className="text-xs font-bold">
                YouTube URL *
              </Label>
              <Input
                id="yt-url"
                placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                value={form.youtubeUrl}
                onChange={(e) => setForm((f) => ({ ...f, youtubeUrl: e.target.value }))}
                className="font-mono text-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="yt-title" className="text-xs font-bold">
                Video Title *
              </Label>
              <Input
                id="yt-title"
                placeholder="e.g. Zone 01: LDI Cleanroom Imaging"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="yt-subtitle" className="text-xs font-bold">
                Subtitle / Caption
              </Label>
              <Input
                id="yt-subtitle"
                placeholder="e.g. ISO Class 7 Yellow Room • 1080p HD"
                value={form.subtitle}
                onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="yt-section" className="text-xs font-bold">
                  Section Group
                </Label>
                <select
                  id="yt-section"
                  value={form.section}
                  onChange={(e) =>
                    setForm((f) => ({
                      ...f,
                      section: e.target.value as "Cleanroom Plant" | "Website Sections",
                    }))
                  }
                  className="flex h-9 w-full rounded-md border border-input bg-background px-3 py-1 text-xs font-medium shadow-xs focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                >
                  <option value="Cleanroom Plant">Cleanroom Plant</option>
                  <option value="Website Sections">Website Sections</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="yt-slot" className="text-xs font-bold">
                  Slot Key {editingVideo?.isCore ? "(Locked Core Slot)" : "(Optional)"}
                </Label>
                <Input
                  id="yt-slot"
                  placeholder="e.g. custom_tour_video"
                  value={form.slotKey}
                  disabled={Boolean(editingVideo?.isCore)}
                  onChange={(e) => setForm((f) => ({ ...f, slotKey: e.target.value }))}
                  className="font-mono text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white gap-1.5"
              >
                {isSaving && <Loader2 className="size-3.5 animate-spin" />}
                <span>{editingVideo ? "Save Changes" : "Add Video"}</span>
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
