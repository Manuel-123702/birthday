"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { FRIENDSHIP_LETTER_LINES, SONG_CONFIG } from "../data/celebration";
import { triggerCelebrationBurst } from "./CelebrationEffects";
import { setMusicDucking } from "./MusicPlayer";

type VoiceState = "idle" | "speaking" | "paused";

function cleanForSpeech(line: string): string {
  return line
    .replaceAll("❤️", "")
    .replace(/\s+/g, " ")
    .trim();
}

function isMaleFrenchVoice(v: SpeechSynthesisVoice): boolean {
  const n = v.name.toLowerCase();
  return [
    "henri",
    "remy",
    "rémy",
    "paul",
    "thomas",
    "antoine",
    "nicolas",
    "claude",
    "alain",
    "daniel",
    "jerome",
    "jérôme",
    "guillaume",
    "male",
    "homme",
  ].some((kw) => n.includes(kw));
}

function pickBestMaleFrenchVoice(
  voices: SpeechSynthesisVoice[]
): SpeechSynthesisVoice | null {
  const french = voices.filter((v) => v.lang.toLowerCase().startsWith("fr"));
  if (french.length === 0) return null;

  // 1. Prefer natural/online male French voices
  const naturalMale = french.find(
    (v) =>
      isMaleFrenchVoice(v) &&
      (v.name.toLowerCase().includes("natural") ||
        v.name.toLowerCase().includes("online"))
  );
  if (naturalMale) return naturalMale;

  // 2. Any male French voice
  const anyMale = french.find(isMaleFrenchVoice);
  if (anyMale) return anyMale;

  // 3. Fallback to best French voice (pitch will be lowered warmly)
  return (
    french.find(
      (v) =>
        v.name.toLowerCase().includes("natural") ||
        v.name.toLowerCase().includes("google")
    ) || french[0]
  );
}

interface FriendshipLetterProps {
  hasLocalVoice?: boolean;
}

export default function FriendshipLetter({
  hasLocalVoice = false,
}: FriendshipLetterProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [voiceState, setVoiceState] = useState<VoiceState>("idle");
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [frenchVoices, setFrenchVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string>("");
  const [voiceUnsupported, setVoiceUnsupported] = useState(false);

  const localAudioRef = useRef<HTMLAudioElement>(null);
  const keepAliveRef = useRef<number | null>(null);

  // Build one continuous speech string + character offset map for instant, gapless reading
  const speechModel = useMemo(() => {
    const cleaned = FRIENDSHIP_LETTER_LINES.map(cleanForSpeech);
    const ranges: { index: number; start: number; end: number }[] = [];
    let cursor = 0;
    const parts: string[] = [];

    cleaned.forEach((line, idx) => {
      const start = cursor;
      const piece = line.endsWith(".") || line.endsWith("!") || line.endsWith(",")
        ? line
        : `${line}.`;
      parts.push(piece);
      cursor += piece.length + 1;
      ranges.push({ index: idx, start, end: cursor });
    });

    return {
      fullText: parts.join(" "),
      ranges,
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceUnsupported(true);
      return;
    }

    const loadVoices = () => {
      const all = window.speechSynthesis.getVoices();
      const fr = all.filter((v) => v.lang.toLowerCase().startsWith("fr"));
      setFrenchVoices(fr);
      if (!selectedVoiceURI) {
        const best = pickBestMaleFrenchVoice(all);
        if (best) setSelectedVoiceURI(best.voiceURI);
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, [selectedVoiceURI]);

  const clearKeepAlive = useCallback(() => {
    if (keepAliveRef.current !== null) {
      window.clearInterval(keepAliveRef.current);
      keepAliveRef.current = null;
    }
  }, []);

  const stopVoice = useCallback(() => {
    clearKeepAlive();
    setMusicDucking(false);

    if (localAudioRef.current) {
      localAudioRef.current.pause();
      localAudioRef.current.currentTime = 0;
    }

    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }

    setVoiceState("idle");
    setActiveLine(null);
  }, [clearKeepAlive]);

  useEffect(() => {
    return () => {
      stopVoice();
    };
  }, [stopVoice]);

  const startVoiceReading = useCallback(() => {
    if (hasLocalVoice && localAudioRef.current) {
      setMusicDucking(true);
      localAudioRef.current.currentTime = 0;
      localAudioRef.current
        .play()
        .then(() => {
          setVoiceState("speaking");
        })
        .catch(() => {
          setMusicDucking(false);
        });
      return;
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      setVoiceUnsupported(true);
      return;
    }

    clearKeepAlive();
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(speechModel.fullText);
    const allVoices = window.speechSynthesis.getVoices();
    const chosen =
      allVoices.find((v) => v.voiceURI === selectedVoiceURI) ||
      pickBestMaleFrenchVoice(allVoices);

    utterance.lang = chosen?.lang || "fr-FR";
    if (chosen) {
      utterance.voice = chosen;
    }

    // Warm, natural male tone
    const maleVoiceFound = chosen ? isMaleFrenchVoice(chosen) : false;
    utterance.rate = 0.96;
    utterance.pitch = maleVoiceFound ? 0.92 : 0.78;
    utterance.volume = 1;

    setVoiceState("speaking");
    setActiveLine(0);
    setMusicDucking(true);

    utterance.onboundary = (event) => {
      const charIdx = event.charIndex ?? 0;
      const found = speechModel.ranges.find(
        (r) => charIdx >= r.start && charIdx < r.end
      );
      if (found) {
        setActiveLine(found.index);
      }
    };

    utterance.onend = () => {
      clearKeepAlive();
      setVoiceState("idle");
      setActiveLine(null);
      setMusicDucking(false);
    };

    utterance.onerror = () => {
      clearKeepAlive();
      setVoiceState("idle");
      setActiveLine(null);
      setMusicDucking(false);
    };

    // Chrome on Windows pauses speechSynthesis after ~15s without a periodic resume ping;
    // skip on iOS Safari where pause/resume can interrupt playback
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
    if (!isIOS) {
      keepAliveRef.current = window.setInterval(() => {
        if (window.speechSynthesis.speaking && !window.speechSynthesis.paused) {
          window.speechSynthesis.pause();
          window.speechSynthesis.resume();
        }
      }, 8500);
    }

    window.speechSynthesis.speak(utterance);
  }, [hasLocalVoice, selectedVoiceURI, speechModel, clearKeepAlive]);

  const toggleVoicePause = () => {
    if (hasLocalVoice && localAudioRef.current) {
      if (voiceState === "speaking") {
        localAudioRef.current.pause();
        setVoiceState("paused");
        setMusicDucking(false);
      } else {
        setMusicDucking(true);
        void localAudioRef.current.play();
        setVoiceState("speaking");
      }
      return;
    }

    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;

    if (voiceState === "speaking") {
      window.speechSynthesis.pause();
      setVoiceState("paused");
      setMusicDucking(false);
    } else if (voiceState === "paused") {
      setMusicDucking(true);
      window.speechSynthesis.resume();
      setVoiceState("speaking");
    } else {
      startVoiceReading();
    }
  };

  const toggleLetter = () => {
    if (!isOpen) {
      setIsOpen(true);
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.52,
        kind: "hearts",
        count: 42,
      });
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.48,
        kind: "petals",
        count: 32,
      });
      // Call synchronously inside click gesture so browsers allow speech immediately with zero delay
      startVoiceReading();
    } else {
      stopVoice();
      setIsOpen(false);
    }
  };

  return (
    <section className="letter-section section-pad" id="lettre">
      {hasLocalVoice && (
        <audio
          ref={localAudioRef}
          src={SONG_CONFIG.localVoicePath}
          preload="auto"
          onEnded={() => {
            setVoiceState("idle");
            setMusicDucking(false);
          }}
        />
      )}

      <div className="section-heading">
        <span className="section-kicker">UN MESSAGE PARLÉ DU CŒUR</span>
        <h2>
          Une lettre pour <em>toi</em>
        </h2>
        <p>
          Ouvre l&apos;enveloppe scellée pour lire cette lettre et écouter une
          voix chaleureuse te la raconter sans interruption.
        </p>
      </div>

      <div className={`envelope-stage ${isOpen ? "is-opened" : ""}`}>
        <button
          type="button"
          className={`envelope ${isOpen ? "opened" : ""}`}
          onClick={toggleLetter}
          aria-expanded={isOpen}
          aria-controls="friendship-letter-card"
        >
          <span className="envelope-back" aria-hidden="true" />
          <span className="envelope-letter-peek" aria-hidden="true">
            <span>À ma chère BESTA ❤️</span>
          </span>
          <span className="envelope-pocket" aria-hidden="true" />
          <span className="envelope-flap" aria-hidden="true" />
          <span className="seal" aria-hidden="true">
            B♥B
          </span>
          <span className="envelope-hint">
            {isOpen
              ? "Refermer la lettre"
              : "Ouvrir l'enveloppe & écouter ✨"}
          </span>
        </button>
      </div>

      {isOpen && (
        <article
          id="friendship-letter-card"
          className="letter-card"
          aria-label="Lettre d'amitié de BESTO pour Aminatou Cheou"
        >
          <div className="voice-bar">
            <div className="voice-status">
              <span
                className={`voice-wave ${voiceState === "speaking" ? "is-active" : ""}`}
                aria-hidden="true"
              >
                <i />
                <i />
                <i />
                <i />
              </span>
              <div>
                <strong>
                  {voiceState === "speaking"
                    ? "🎙️ Lecture vocale en cours…"
                    : voiceState === "paused"
                      ? "🎙️ Lecture en pause"
                      : "🎙️ Écouter la lettre à voix haute"}
                </strong>
                <span>
                  Lecture fluide en continu · la musique s&apos;adoucit
                  automatiquement.
                </span>
              </div>
            </div>

            <div className="voice-controls">
              <button
                type="button"
                className="voice-btn"
                onClick={toggleVoicePause}
              >
                {voiceState === "speaking"
                  ? "⏸ Pause voix"
                  : voiceState === "paused"
                    ? "▶ Reprendre"
                    : "🔊 Écouter"}
              </button>
              <button
                type="button"
                className="voice-btn-outline"
                onClick={startVoiceReading}
              >
                ↺ Réécouter
              </button>
            </div>
          </div>

          {!hasLocalVoice && frenchVoices.length > 1 && (
            <label className="voice-picker">
              <span>Voix masculine / française :</span>
              <select
                value={selectedVoiceURI}
                onChange={(e) => {
                  setSelectedVoiceURI(e.target.value);
                  if (voiceState === "speaking") {
                    window.setTimeout(() => startVoiceReading(), 50);
                  }
                }}
              >
                {frenchVoices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name} ({v.lang})
                  </option>
                ))}
              </select>
            </label>
          )}

          {voiceUnsupported && !hasLocalVoice && (
            <p className="voice-fallback-note">
              La synthèse vocale du navigateur n&apos;est pas disponible sur cet
              appareil. Vous pouvez aussi ajouter votre enregistrement
              personnel sous <code>public/voice-letter.mp3</code>.
            </p>
          )}

          <div className="letter-ornament" aria-hidden="true">
            ✿ · ♥ · ✿
          </div>

          {FRIENDSHIP_LETTER_LINES.map((line, index) => (
            <p
              key={index}
              style={{ "--line-index": index } as React.CSSProperties}
              className={[
                index === 0 || index === FRIENDSHIP_LETTER_LINES.length - 1
                  ? "letter-emphasis"
                  : index === 6
                    ? "letter-highlight"
                    : "",
                activeLine === index ? "is-being-spoken" : "",
              ]
                .filter(Boolean)
                .join(" ")}
            >
              {line}
            </p>
          ))}

          <div className="letter-footer-actions">
            <button
              type="button"
              className="secondary-light"
              onClick={toggleLetter}
            >
              Refermer dans l&apos;enveloppe
            </button>
          </div>
        </article>
      )}
    </section>
  );
}
