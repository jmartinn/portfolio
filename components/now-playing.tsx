"use client";

import Image from "next/image";
import useSWR from "swr";

import { TRACK_DEDUP_INTERVAL, TRACK_POLL_INTERVAL } from "@/lib/constants";
import { cn } from "@/lib/utils";

interface TrackInfo {
  artist: string;
  song: string;
  isPlaying: boolean;
  cover: string;
  songUrl: string;
}

const fetcher = (url: string) =>
  fetch(url).then((res) => {
    if (!res.ok) throw new Error("Failed to fetch track info");
    return res.json();
  });

export function NowPlaying() {
  const { data, isLoading } = useSWR("/api/track", fetcher, {
    refreshInterval: TRACK_POLL_INTERVAL,
    revalidateOnFocus: true,
    errorRetryCount: 2,
    dedupingInterval: TRACK_DEDUP_INTERVAL,
  });

  const trackInfo: TrackInfo | null = data?.trackInfo || null;

  return (
    <div className="flex items-center gap-3.5 text-sm text-muted-foreground">
      {trackInfo && (
        <Vinyl cover={trackInfo.cover} isPlaying={trackInfo.isPlaying} />
      )}
      {trackInfo ? (
        <p className="min-w-0">
          <span className="block text-xs">
            {trackInfo.isPlaying ? "Listening to" : "Last played"}
          </span>
          {/* Not every song has a page to link to. */}
          {trackInfo.songUrl ? (
            <a
              href={trackInfo.songUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(
                "font-medium text-foreground underline decoration-muted underline-offset-2",
                "transition-colors hover:decoration-accent"
              )}
            >
              {trackInfo.song}
            </a>
          ) : (
            <span className="font-medium text-foreground">
              {trackInfo.song}
            </span>
          )}{" "}
          by {trackInfo.artist}
        </p>
      ) : (
        <p>
          {isLoading
            ? "Checking what I'm listening to..."
            : "Not playing anything right now."}
        </p>
      )}
    </div>
  );
}

/** A record that slides out of its sleeve and spins while a song plays. */
function Vinyl({ cover, isPlaying }: { cover: string; isPlaying: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative h-12 shrink-0 transition-[width] duration-700 ease-out motion-reduce:transition-none",
        isPlaying ? "w-18.5 starting:w-12" : "w-12"
      )}
    >
      <div
        className={cn(
          "absolute top-0.5 left-0.5 size-11 transition-transform duration-700 ease-out motion-reduce:transition-none",
          isPlaying && "translate-x-6.5 starting:translate-x-0"
        )}
      >
        <div
          className={cn(
            "vinyl size-full animate-[spin_4s_linear_infinite] rounded-full ring-1 ring-foreground/12 motion-reduce:animate-none",
            !isPlaying && "[animation-play-state:paused]"
          )}
        >
          <Cover src={cover} className="inset-[30%] rounded-full" />
          <span className="absolute inset-[47%] rounded-full bg-background" />
        </div>
      </div>
      <Cover
        src={cover}
        className="inset-y-0 left-0 w-12 rounded-sm shadow-[2px_0_5px_rgb(0_0_0/0.2)] ring-1 ring-foreground/10"
      />
    </div>
  );
}

/** The artwork, or plain card when there is none. */
function Cover({ src, className }: { src: string; className: string }) {
  return (
    <span className={cn("absolute overflow-hidden bg-border", className)}>
      {src && (
        <Image src={src} alt="" fill sizes="48px" className="object-cover" />
      )}
    </span>
  );
}
