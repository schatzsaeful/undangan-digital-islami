"use client";

import React, { useEffect, useRef, forwardRef, useImperativeHandle } from "react";
import { Music, VolumeX, Volume2 } from "lucide-react";

export interface AudioPlayerHandle {
  playNow: () => void;
}

interface AudioPlayerProps {
  src: string;
  isPlaying: boolean;
  onTogglePlay: () => void;
  onPlayingChange?: (playing: boolean) => void;
  startTime?: number;
  showButton?: boolean;
}

export const AudioPlayer = forwardRef<AudioPlayerHandle, AudioPlayerProps>(function AudioPlayer(
  { src, isPlaying, onTogglePlay, onPlayingChange, startTime = 0, showButton = true },
  ref
) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const hasSeekedRef = useRef(false);
  const mediaSrc = startTime > 0 ? `${src}#t=${startTime}` : src;

  const applyInitialSeek = () => {
    const audio = audioRef.current;
    if (!audio || hasSeekedRef.current || startTime <= 0) return;
    if (audio.readyState >= 1) {
      try {
        if (audio.currentTime < startTime) {
          audio.currentTime = startTime;
        }
        hasSeekedRef.current = true;
      } catch {
        // ignore if browser blocks seek before play
      }
    }
  };

  useImperativeHandle(ref, () => ({
    playNow: () => {
      const audio = audioRef.current;
      if (!audio) return;
      applyInitialSeek();
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            applyInitialSeek();
            onPlayingChange?.(true);
          })
          .catch((err) => {
            console.warn("Autoplay blocked or audio interrupted:", err);
            onPlayingChange?.(false);
          });
      }
    },
  }));

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      if (audio.paused) {
        applyInitialSeek();
        const playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise
            .then(() => {
              applyInitialSeek();
            })
            .catch((err) => {
              console.warn("Autoplay blocked or audio interrupted:", err);
              onPlayingChange?.(false);
            });
        }
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, startTime]);

  return (
    <>
      <audio
        ref={audioRef}
        loop
        preload="auto"
        onLoadedMetadata={applyInitialSeek}
        onCanPlay={applyInitialSeek}
        onPlay={() => onPlayingChange?.(true)}
        onPause={() => onPlayingChange?.(false)}
      >
        <source src={mediaSrc} type={src.endsWith(".m4a") ? "audio/mp4" : "audio/mpeg"} />
        {src.endsWith(".m4a") && (
          <source src="/audio/backsound.mp3#t=76.3" type="audio/mpeg" />
        )}
      </audio>
      {showButton && (
        <button
          onClick={onTogglePlay}
          aria-label={isPlaying ? "Jeda Musik Latar" : "Putar Musik Latar"}
          className="fixed top-[calc(1.25rem+env(safe-area-inset-top,0px))] right-[calc(1.25rem+env(safe-area-inset-right,0px))] z-40 flex items-center gap-2 p-3 rounded-full bg-islamic-emerald/90 text-gold-300 hover:text-gold-100 border border-gold-400/50 shadow-xl backdrop-blur-md transition-all duration-300 hover:scale-105 active:scale-95 group"
        >
          <div className={`relative flex items-center justify-center ${isPlaying ? "animate-spin-slow" : ""}`}>
            <Music className="w-4 h-4 text-gold-400 group-hover:text-gold-200" />
          </div>
          <span className="max-w-0 overflow-hidden whitespace-nowrap text-[11px] font-medium text-gold-200 transition-all duration-300 group-hover:max-w-xs group-hover:pr-1">
            {isPlaying ? "Musik Aktif" : "Putar Musik"}
          </span>
          {isPlaying ? (
            <Volume2 className="w-3.5 h-3.5 text-gold-400" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 text-rose-400" />
          )}
        </button>
      )}
    </>
  );
});
