"use client";

import { useEffect, useState } from "react";
import {
  DEFAULT_SITE_VIDEOS,
  resolveSiteVideo,
  toYoutubeEmbedUrl,
  type SiteVideoItem,
} from "@/lib/youtube-videos";
import { VideosService } from "@/services/videos.service";

type VideoPanelProps = {
  title: string;
  poster: string;
  embedUrl?: string;
  videoKey?: string;
};

export default function VideoPanel({ title, embedUrl, videoKey }: VideoPanelProps) {
  const [videos, setVideos] = useState<SiteVideoItem[]>(DEFAULT_SITE_VIDEOS);

  useEffect(() => {
    let active = true;
    VideosService.getPublicVideos().then((list) => {
      if (active && list.length > 0) setVideos(list);
    });
    return () => {
      active = false;
    };
  }, []);

  const matchedVideo = resolveSiteVideo(videos, videoKey || title);
  const videoUrl = toYoutubeEmbedUrl(matchedVideo?.youtubeUrl || embedUrl);

  return (
    <div className="aspect-video overflow-hidden rounded-lg border border-border bg-card shadow-sm">
      <iframe
        src={videoUrl}
        title={matchedVideo?.title || title}
        className="h-full w-full"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
      />
    </div>
  );
}
