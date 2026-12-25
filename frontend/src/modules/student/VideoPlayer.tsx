"use client";
// Plays a YouTube video with the YouTube IFrame Player API and reports what the student really watched.
//  - Time counts only while the video is playing AND this browser tab is visible.
//  - A second of the video counts as "covered" only when it was played through normally. Jumping ahead does not cover
//    the skipped part, and playing the same part again does not raise the coverage.
//  - Figures are saved every 15 seconds and on pause, end, and when the tab is hidden. The server checks every value.
import { useEffect, useRef, useState } from "react";
import { formatIST } from "@/modules/shared/lib/dates";
import { formatSeconds, percentCovered } from "@/modules/shared/videos/format";
import { saveVideoProgress } from "./videoActions";

type YTPlayer = { getCurrentTime(): number; getDuration(): number; getPlaybackRate(): number; destroy(): void };
type YTApi = { Player: new (el: HTMLElement, options: object) => YTPlayer };
declare global {
  interface Window {
    YT?: YTApi;
    onYouTubeIframeAPIReady?: () => void;
  }
}

// Load the YouTube script once, even when the page has several players.
let apiReady: Promise<YTApi> | null = null;
function loadYouTubeApi(): Promise<YTApi> {
  apiReady ??= new Promise((resolve, reject) => {
    if (window.YT?.Player) return resolve(window.YT);
    window.onYouTubeIframeAPIReady = () => resolve(window.YT!);
    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.onerror = () => {
      apiReady = null; // allow a retry after a refresh of the component
      reject(new Error("load"));
    };
    document.head.appendChild(script);
  });
  return apiReady;
}

const PLAYING = 1, PAUSED = 2, ENDED = 0;
const SAVE_EVERY_MS = 15_000;

export type VideoInfo = { id: number; title: string; youtubeId: string };
export type VideoStart = { plays: number; watchSeconds: number; durationSeconds: number; lastWatchedAt: string | null; covered: number[] };

export default function VideoPlayer({ video, start }: { video: VideoInfo; start: VideoStart }) {
  const holder = useRef<HTMLDivElement>(null);
  const [message, setMessage] = useState(""); // problem with the video (private, unavailable) or with saving
  const [initial] = useState(start); // only the first values count: a page refresh must not restart a playing video
  const [stats, setStats] = useState({
    plays: initial.plays,
    watchSeconds: initial.watchSeconds,
    covered: initial.covered.length,
    duration: initial.durationSeconds,
    lastWatchedAt: initial.lastWatchedAt,
  });

  useEffect(() => {
    let player: YTPlayer | null = null;
    let cancelled = false;
    // Everything the tracker needs to remember between ticks.
    const t = {
      playing: false,
      lastPos: 0, // where the video was at the last tick
      lastTime: 0, // performance.now() at the last tick
      runStart: 0, // where the current unbroken stretch of playing began
      duration: initial.durationSeconds, // whole seconds; 0 for a live stream (not tracked)
      covered: new Set<number>(initial.covered), // seconds already known as watched (saved or waiting to be saved)
      pendingSeconds: new Set<number>(),
      pendingWatch: 0, // seconds played since the last save (can have a fraction)
      needPlay: true, // the next time it starts playing counts as a new play
      pendingPlay: false,
      saving: false,
    };

    const resync = () => {
      if (!player) return;
      t.lastPos = t.runStart = player.getCurrentTime();
      t.lastTime = performance.now();
    };

    // Called once a second while playing.
    const tick = () => {
      if (!player || !t.playing || !t.duration) return;
      const now = performance.now();
      const elapsed = (now - t.lastTime) / 1000;
      t.lastTime = now;
      if (document.visibilityState !== "visible") return;
      const pos = player.getCurrentTime();
      const moved = pos - t.lastPos;
      if (moved > 0 && moved <= elapsed * player.getPlaybackRate() + 1) {
        // Normal playing: count the time, and every second that was played through completely in this unbroken stretch.
        t.pendingWatch += Math.min(elapsed, 2);
        for (let k = Math.max(Math.ceil(t.runStart), Math.floor(t.lastPos) - 1); k < Math.floor(pos) && k < t.duration; k++) {
          if (!t.covered.has(k)) {
            t.covered.add(k);
            t.pendingSeconds.add(k);
          }
        }
      } else {
        t.runStart = pos; // jumped (skip or rewind): start a new stretch, nothing is counted for the jump
      }
      t.lastPos = pos;
    };

    const flush = async () => {
      if (t.saving || !t.duration) return;
      const watch = Math.min(Math.floor(t.pendingWatch), 120);
      const seconds = [...t.pendingSeconds].slice(0, watch * 2 + 3);
      const play = t.pendingPlay;
      if (watch === 0 && seconds.length === 0 && !play) return;
      t.saving = true;
      try {
        const result = await saveVideoProgress({ videoId: video.id, duration: t.duration, seconds, watch, play });
        if ("error" in result) {
          // The server refused these values: drop them so the same error does not repeat.
          t.pendingSeconds.clear();
          t.pendingWatch = 0;
          t.pendingPlay = false;
          setMessage(`Your progress could not be saved: ${result.error}`);
        } else {
          for (const s of seconds) t.pendingSeconds.delete(s);
          t.pendingWatch -= watch;
          if (play) t.pendingPlay = false;
          setMessage("");
          setStats((old) => ({
            plays: old.plays + (play ? 1 : 0),
            watchSeconds: old.watchSeconds + watch,
            covered: t.covered.size - t.pendingSeconds.size,
            duration: t.duration,
            lastWatchedAt: new Date().toISOString(),
          }));
        }
      } catch {
        // Network problem: keep the figures and try again at the next save.
      } finally {
        t.saving = false;
      }
    };

    const onState = (state: number) => {
      if (state === PLAYING) {
        if (t.playing) return;
        t.duration = Math.floor(player!.getDuration());
        resync();
        t.playing = true;
        if (t.needPlay && t.duration) {
          t.needPlay = false;
          t.pendingPlay = true;
          flush();
        }
      } else if (t.playing) {
        // paused, ended, buffering or any other state: stop counting and save
        if (state === PAUSED || state === ENDED) tick(); // credit the last stretch (a jump is detected and not counted)
        if (state === ENDED) t.needPlay = true; // playing it again is a new play
        t.playing = false;
        flush();
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === "visible") resync();
      else flush();
    };

    const timer = setInterval(tick, 1000);
    const saver = setInterval(flush, SAVE_EVERY_MS);
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", flush);

    loadYouTubeApi()
      .then((YT) => {
        if (cancelled || !holder.current) return;
        const target = document.createElement("div"); // the API replaces this element with the iframe
        holder.current.appendChild(target);
        player = new YT.Player(target, {
          videoId: video.youtubeId,
          width: "100%",
          height: "100%",
          playerVars: { rel: 0, playsinline: 1, origin: window.location.origin },
          events: {
            onStateChange: (e: { data: number }) => onState(e.data),
            onError: () =>
              setMessage("This video cannot be played. It may be private, removed, or not allowed to be shown on other websites. Please tell your teacher."),
          },
        });
      })
      .catch(() => setMessage("The video player could not be loaded. Please check your internet connection and refresh the page."));

    return () => {
      cancelled = true;
      t.playing = false;
      flush();
      clearInterval(timer);
      clearInterval(saver);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", flush);
      player?.destroy();
    };
  }, [video.id, video.youtubeId, initial]);

  const watched = stats.plays > 0 || stats.watchSeconds > 0 || stats.covered > 0;
  return (
    <div className="rounded-xl border border-gray-200 p-3">
      <p className="font-medium text-navy">{video.title}</p>
      <div ref={holder} className="mt-2 aspect-video w-full max-w-2xl overflow-hidden rounded-lg bg-black [&_iframe]:h-full [&_iframe]:w-full" />
      {message && (
        <p role="alert" className="mt-2 rounded-lg border border-accent/30 bg-accent/10 px-3 py-2 text-sm text-accent-dark">
          {message}
        </p>
      )}
      <p className="mt-2 text-sm text-gray-600">
        {watched
          ? `${stats.plays} ${stats.plays === 1 ? "play" : "plays"} · watch time ${formatSeconds(stats.watchSeconds)} · ${percentCovered(stats.covered, stats.duration)}% of the video covered${stats.lastWatchedAt ? ` · last watched ${formatIST(stats.lastWatchedAt)}` : ""}`
          : "You have not watched this video yet."}
      </p>
      <p className="mt-1 text-xs text-gray-500">
        Your watching is recorded (plays, watch time and how much of the video you cover), and your teacher can see it. Time counts only while the video plays in a visible tab.
      </p>
    </div>
  );
}
