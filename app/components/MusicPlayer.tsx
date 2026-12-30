"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { SONG_CONFIG } from "../data/celebration";

export interface MusicPlayerHandle {
  startPlayback: () => void;
}

interface MusicPlayerProps {
  hasLocalMusic?: boolean;
}

export function setMusicDucking(ducked: boolean) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent<{ ducked: boolean }>("besto-music-duck", {
      detail: { ducked },
    })
  );
}

interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  unMute: () => void;
  setVolume: (volume: number) => void;
  getPlayerState?: () => number;
  destroy: () => void;
}

interface YTNamespace {
  Player: new (
    elementId: string,
    options: {
      height: string | number;
      width: string | number;
      videoId: string;
      playerVars?: Record<string, string | number>;
      events?: {
        onReady?: (event: { target: YTPlayerInstance }) => void;
        onStateChange?: (event: { data: number }) => void;
        onError?: () => void;
      };
    }
  ) => YTPlayerInstance;
}

declare global {
  interface Window {
    YT?: YTNamespace;
    onYouTubeIframeAPIReady?: () => void;
  }
}

type AudioMode = "youtube" | "local" | "unavailable";

const MusicPlayer = forwardRef<MusicPlayerHandle, MusicPlayerProps>(
  function MusicPlayer({ hasLocalMusic = false }, ref) {
    const [mode, setMode] = useState<AudioMode>(
      hasLocalMusic ? "local" : "youtube"
    );
    const [isPlaying, setIsPlaying] = useState(false);
    const [volume, setVolume] = useState(70);
    const [isDucked, setIsDucked] = useState(false);
    const [ytReady, setYtReady] = useState(false);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [needsManualTap, setNeedsManualTap] = useState(false);

    const audioRef = useRef<HTMLAudioElement>(null);
    const ytPlayerRef = useRef<YTPlayerInstance | null>(null);
    const pendingPlayRef = useRef(false);
    const volumeRef = useRef(volume);
    const duckedRef = useRef(false);
    const modeRef = useRef<AudioMode>(mode);

    const applyEffectiveVolume = useCallback(
      (vol: number, ducked: boolean) => {
        const effective = ducked ? Math.max(8, Math.round(vol * 0.2)) : vol;
        if (audioRef.current) {
          audioRef.current.volume = effective / 100;
        }
        if (ytPlayerRef.current && ytReady) {
          try {
            ytPlayerRef.current.setVolume(effective);
          } catch {
            // Ignore while attaching
          }
        }
      },
      [ytReady]
    );

    useEffect(() => {
      volumeRef.current = volume;
      applyEffectiveVolume(volume, duckedRef.current);
    }, [volume, applyEffectiveVolume]);

    useEffect(() => {
      modeRef.current = mode;
    }, [mode]);

    useEffect(() => {
      const onDuck = (e: Event) => {
        const detail = (e as CustomEvent<{ ducked: boolean }>).detail;
        duckedRef.current = Boolean(detail?.ducked);
        setIsDucked(duckedRef.current);
        applyEffectiveVolume(volumeRef.current, duckedRef.current);
      };
      window.addEventListener("besto-music-duck", onDuck);
      return () => window.removeEventListener("besto-music-duck", onDuck);
    }, [applyEffectiveVolume]);

    const initYouTubePlayer = useCallback(() => {
      if (ytPlayerRef.current || !window.YT?.Player) return;

      ytPlayerRef.current = new window.YT.Player("besto-yt-player", {
        height: "124",
        width: "220",
        videoId: SONG_CONFIG.youtubeId,
        playerVars: {
          autoplay: 0,
          controls: 1,
          enablejsapi: 1,
          disablekb: 1,
          fs: 0,
          loop: 1,
          modestbranding: 1,
          playlist: SONG_CONFIG.youtubeId,
          playsinline: 1,
          rel: 0,
        },
        events: {
          onReady: (event) => {
            event.target.unMute();
            const effective = duckedRef.current
              ? Math.max(8, Math.round(volumeRef.current * 0.2))
              : volumeRef.current;
            event.target.setVolume(effective);
            setYtReady(true);

            if (pendingPlayRef.current) {
              pendingPlayRef.current = false;
              try {
                event.target.unMute();
                event.target.playVideo();
                setIsPlaying(true);
                window.setTimeout(() => {
                  const state = event.target.getPlayerState?.();
                  if (state !== 1 && state !== 3) {
                    setIsPlaying(false);
                    setNeedsManualTap(true);
                    setDrawerOpen(true);
                  }
                }, 1800);
              } catch {
                setNeedsManualTap(true);
                setDrawerOpen(true);
              }
            }
          },
          onStateChange: (event) => {
            // 1 = PLAYING, 2 = PAUSED, 3 = BUFFERING, 0 = ENDED
            if (event.data === 1) {
              setIsPlaying(true);
              setNeedsManualTap(false);
            } else if (event.data === 2) {
              setIsPlaying(false);
            } else if (event.data === 0) {
              ytPlayerRef.current?.playVideo();
            }
          },
          onError: () => {
            setMode("unavailable");
            setIsPlaying(false);
            setNeedsManualTap(false);
            setDrawerOpen(true);
          },
        },
      });
    }, []);

    useEffect(() => {
      let cancelled = false;

      if (hasLocalMusic) {
        setMode("local");
        return;
      }

      if (window.YT?.Player) {
        initYouTubePlayer();
      } else {
        const prevCallback = window.onYouTubeIframeAPIReady;
        window.onYouTubeIframeAPIReady = () => {
          prevCallback?.();
          if (!cancelled) initYouTubePlayer();
        };

        if (!document.getElementById("besto-yt-api-script")) {
          const script = document.createElement("script");
          script.id = "besto-yt-api-script";
          script.src = "https://www.youtube.com/iframe_api";
          script.async = true;
          script.onerror = () => {
            if (!cancelled && modeRef.current !== "local") {
              setMode("unavailable");
            }
          };
          document.body.appendChild(script);
        }
      }

      return () => {
        cancelled = true;
        ytPlayerRef.current?.destroy();
        ytPlayerRef.current = null;
      };
    }, [initYouTubePlayer, hasLocalMusic]);

    // Synchronous inside the portal tap so iOS/Android treats it as direct user gesture
    const startPlayback = useCallback(() => {
      if (modeRef.current === "local" && audioRef.current) {
        applyEffectiveVolume(volumeRef.current, duckedRef.current);
        void audioRef.current
          .play()
          .then(() => {
            setIsPlaying(true);
            setNeedsManualTap(false);
          })
          .catch(() => {
            setIsPlaying(false);
            setNeedsManualTap(true);
            setDrawerOpen(true);
          });
        return;
      }

      if (ytPlayerRef.current && ytReady) {
        try {
          ytPlayerRef.current.unMute();
          applyEffectiveVolume(volumeRef.current, duckedRef.current);
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
          setNeedsManualTap(false);
          window.setTimeout(() => {
            const state = ytPlayerRef.current?.getPlayerState?.();
            if (state !== 1 && state !== 3) {
              setIsPlaying(false);
              setNeedsManualTap(true);
              setDrawerOpen(true);
            }
          }, 2200);
        } catch {
          setNeedsManualTap(true);
          setDrawerOpen(true);
        }
      } else if (modeRef.current !== "unavailable") {
        pendingPlayRef.current = true;
      } else {
        setDrawerOpen(true);
      }
    }, [ytReady, applyEffectiveVolume]);

    useImperativeHandle(ref, () => ({ startPlayback }), [startPlayback]);

    const togglePlay = () => {
      if (mode === "local" && audioRef.current) {
        applyEffectiveVolume(volume, duckedRef.current);
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          void audioRef.current
            .play()
            .then(() => {
              setIsPlaying(true);
              setNeedsManualTap(false);
            })
            .catch(() => setDrawerOpen(true));
        }
        return;
      }

      if (mode === "youtube" && ytPlayerRef.current && ytReady) {
        if (isPlaying) {
          ytPlayerRef.current.pauseVideo();
          setIsPlaying(false);
        } else {
          ytPlayerRef.current.unMute();
          applyEffectiveVolume(volume, duckedRef.current);
          ytPlayerRef.current.playVideo();
          setIsPlaying(true);
          setNeedsManualTap(false);
        }
        return;
      }

      setDrawerOpen((prev) => !prev);
    };

    return (
      <div className="music-widget">
        {mode === "local" && (
          <audio
            ref={audioRef}
            src={SONG_CONFIG.localAudioPath}
            loop
            preload="auto"
          />
        )}

        <div className={`music-tools ${needsManualTap ? "needs-tap" : ""}`}>
          <button
            type="button"
            className={`music-button ${isPlaying ? "is-playing" : ""}`}
            onClick={togglePlay}
            aria-label={
              isPlaying
                ? "Mettre la musique en pause"
                : "Lire la chanson d'anniversaire"
            }
          >
            <span
              className={`vinyl-disc ${isPlaying ? "spinning" : ""}`}
              aria-hidden="true"
            >
              ♪
            </span>
            <span className="music-bars" aria-hidden="true">
              <i />
              <i />
              <i />
            </span>
            <span className="music-label">
              {isPlaying ? "Pause" : needsManualTap ? "Lancer ▶" : "Musique"}
            </span>
          </button>

          <label className="volume-wrap">
            <span className="visually-hidden">Volume de la musique</span>
            <input
              aria-label="Volume de la musique"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
            />
          </label>

          <button
            type="button"
            className="music-info-btn"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label="Ouvrir le lecteur vidéo/audio"
            aria-expanded={drawerOpen}
          >
            {drawerOpen ? "✕" : "♫"}
          </button>
        </div>

        {/* Always kept inside viewport bounds so mobile Safari/Chrome never throttle YouTube audio */}
        <div
          className={`music-drawer ${drawerOpen ? "is-open" : "is-docked-mini"}`}
        >
          <div className="music-drawer-head">
            <div>
              <p className="music-drawer-kicker">
                {isDucked
                  ? "🎙️ Voix en cours · Musique adoucie"
                  : "🎶 Chanson officielle"}
              </p>
              <p className="music-drawer-title">{SONG_CONFIG.title}</p>
            </div>
            <button
              type="button"
              className="music-close-note"
              onClick={() => setDrawerOpen(false)}
            >
              Réduire
            </button>
          </div>

          <label className="music-popover-volume">
            <span>Volume ({volume}%)</span>
            <input
              aria-label="Régler le volume de la musique"
              type="range"
              min={0}
              max={100}
              value={volume}
              onChange={(e) => setVolume(Number(e.target.value))}
            />
          </label>

          {mode !== "local" && (
            <div className="yt-stage-box">
              <div id="besto-yt-player" />
            </div>
          )}

          {needsManualTap && (
            <p className="music-popover-note">
              Sur mobile, appuie une fois sur <strong>▶ Play</strong>{" "}
              ci-dessus si le son ne démarre pas automatiquement.
            </p>
          )}

          {mode === "unavailable" && (
            <p className="music-popover-note">
              La lecture intégrée est bloquée sur cet appareil ou hors ligne. Tu
              peux ouvrir le morceau sur YouTube ou déposer un fichier autorisé
              dans <code>public/birthday-music.mp3</code>.
            </p>
          )}

          <div className="music-popover-actions">
            <a
              href={SONG_CONFIG.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="music-external-link"
            >
              Ouvrir sur YouTube ↗
            </a>
            <button
              type="button"
              className="music-play-pill"
              onClick={togglePlay}
            >
              {isPlaying ? "⏸ Pause" : "▶ Lire la chanson"}
            </button>
          </div>
        </div>
      </div>
    );
  }
);

export default MusicPlayer;
