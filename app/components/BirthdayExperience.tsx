"use client";

import { useEffect, useRef, useState } from "react";
import { PORTRAIT_ONLY_PHOTOS } from "../data/celebration";
import BirthdayCake from "./BirthdayCake";
import BirthdayCelebrationSection from "./BirthdayCelebrationSection";
import CelebrationCanvas, {
  triggerCelebrationBurst,
} from "./CelebrationEffects";
import FinalCelebration from "./FinalCelebration";
import FriendshipDedication from "./FriendshipDedication";
import FriendshipLetter from "./FriendshipLetter";
import MagicalIntro from "./MagicalIntro";
import MusicPlayer, { MusicPlayerHandle } from "./MusicPlayer";
import Navigation from "./Navigation";
import PhotoGallery from "./PhotoGallery";

interface CountdownState {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  arrived: boolean;
}

interface BirthdayExperienceProps {
  hasLocalMusic: boolean;
  hasLocalVoice: boolean;
}

const MIDNIGHT_GIFTS = [
  {
    id: "voeu",
    title: "Le Vœu d'Or",
    icon: "🎁",
    message:
      "Que tes 23 ans brillent de réussite, de santé et d'une paix infinie ! ✨",
  },
  {
    id: "promesse",
    title: "Promesse BESTO & BESTA",
    icon: "🎀",
    message:
      "Une amitié sincère, loyale et précieuse qui traverse les années avec le sourire 💖",
  },
  {
    id: "toast",
    title: "Le Toast de Minuit",
    icon: "🥂",
    message:
      "À ta nouvelle année 2027 et à tous tes plus beaux rêves qui se réalisent ! 🌟",
  },
] as const;

const SURPRISE_FLOATERS = [
  { id: "f1", left: "6%", top: "18%", delay: "0s", glyph: "🎁", msg: "Cadeau d'amitié BESTO & BESTA ! 🎁" },
  { id: "f2", left: "86%", top: "16%", delay: "1.1s", glyph: "🎂", msg: "23 ans de bonheur & de lumière ! 🎂" },
  { id: "f3", left: "14%", top: "62%", delay: "0.7s", glyph: "🎈", msg: "Que ta journée soit magique ! 🎈" },
  { id: "f4", left: "78%", top: "58%", delay: "1.8s", glyph: "🎁", msg: "+1 Vœu de réussite pour 2027 ! ✨" },
  { id: "f5", left: "48%", top: "12%", delay: "0.4s", glyph: "🎂", msg: "Souffle et fais un vœu, BESTA ! 🌟" },
  { id: "f6", left: "90%", top: "74%", delay: "2.2s", glyph: "🎀", msg: "Toujours là pour toi, Aminatou 💖" },
] as const;

function playPopSparkle() {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;
  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.14);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.26);
    window.setTimeout(() => void ctx.close().catch(() => {}), 350);
  } catch {
    // Ignore audio errors
  }
}

function computeCountdown(): CountdownState {
  const target = new Date(2026, 11, 31, 0, 0, 0).getTime();
  const now = Date.now();
  const distance = Math.max(0, target - now);
  return {
    days: Math.floor(distance / 86400000),
    hours: Math.floor(distance / 3600000) % 24,
    minutes: Math.floor(distance / 60000) % 60,
    seconds: Math.floor(distance / 1000) % 60,
    arrived: now >= target,
  };
}

export default function BirthdayExperience({
  hasLocalMusic,
  hasLocalVoice,
}: BirthdayExperienceProps) {
  const [introDone, setIntroDone] = useState(false);
  const [introKey, setIntroKey] = useState(0);
  const [countdown, setCountdown] = useState<CountdownState | null>(null);
  const [previewSurprise, setPreviewSurprise] = useState(false);
  const [openedGifts, setOpenedGifts] = useState<string[]>([]);
  const [poppedIds, setPoppedIds] = useState<string[]>([]);
  const [popToast, setPopToast] = useState<string | null>(null);
  const [heroPortraitIdx, setHeroPortraitIdx] = useState(0);
  const musicRef = useRef<MusicPlayerHandle>(null);
  const arrivalFiredRef = useRef(false);

  const surpriseActive = Boolean(countdown?.arrived || previewSurprise);

  useEffect(() => {
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker
        .getRegistrations()
        .then((regs) => regs.forEach((reg) => void reg.unregister()))
        .catch(() => {});
    }

    setCountdown(computeCountdown());
    const timer = window.setInterval(() => {
      setCountdown(computeCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  // Trigger celebratory firework explosions & rotate Aminatou's portraits when Dec 31 arrives (or previewed)
  useEffect(() => {
    if (!introDone || !surpriseActive) return;

    if (!arrivalFiredRef.current) {
      arrivalFiredRef.current = true;
      const fireSalvo = () => {
        triggerCelebrationBurst({
          originX: 0.22 + Math.random() * 0.56,
          originY: 0.25 + Math.random() * 0.25,
          kind: "fireworks",
          count: 85,
        });
        triggerCelebrationBurst({
          originX: 0.25 + Math.random() * 0.5,
          originY: 0.35,
          kind: "confetti",
          count: 65,
        });
      };
      fireSalvo();
      window.setTimeout(fireSalvo, 650);
      window.setTimeout(fireSalvo, 1400);
    }

    const portraitTimer = window.setInterval(() => {
      setHeroPortraitIdx((prev) => (prev + 1) % PORTRAIT_ONLY_PHOTOS.length);
    }, 2800);

    return () => window.clearInterval(portraitTimer);
  }, [introDone, surpriseActive]);

  const handleStartSurprise = () => {
    // Synchronous call inside user tap so mobile browsers allow immediate audio playback
    musicRef.current?.startPlayback();
  };

  const handleIntroComplete = () => {
    setIntroDone(true);
    window.scrollTo({ top: 0, behavior: "auto" });
    window.setTimeout(() => {
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.35,
        kind: "petals",
        count: 60,
      });
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.32,
        kind: "confetti",
        count: 55,
      });
    }, 180);
  };

  const handleReplayIntro = () => {
    setIntroKey((k) => k + 1);
    setIntroDone(false);
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  const triggerPreviewExplosions = () => {
    setPreviewSurprise((prev) => {
      const next = !prev;
      if (next) {
        arrivalFiredRef.current = false;
      }
      return next;
    });
  };

  const countdownCells = countdown
    ? [
        { label: "JOURS", value: countdown.days },
        { label: "HEURES", value: countdown.hours },
        { label: "MIN", value: countdown.minutes },
        { label: "SEC", value: countdown.seconds },
      ]
    : [
        { label: "JOURS", value: 0 },
        { label: "HEURES", value: 0 },
        { label: "MIN", value: 0 },
        { label: "SEC", value: 0 },
      ];

  const activePortrait =
    PORTRAIT_ONLY_PHOTOS[heroPortraitIdx % PORTRAIT_ONLY_PHOTOS.length] ??
    PORTRAIT_ONLY_PHOTOS[0];

  return (
    <main className="site-shell">
      <CelebrationCanvas />

      <div
        className={
          introDone ? "music-shell is-docked" : "music-shell is-floating"
        }
      >
        <MusicPlayer ref={musicRef} hasLocalMusic={hasLocalMusic} />
      </div>

      {!introDone ? (
        <MagicalIntro
          key={introKey}
          onStartSurprise={handleStartSurprise}
          onComplete={handleIntroComplete}
        />
      ) : (
        <div className="main-experience">
          <Navigation />

          <section
            className={`hero ${surpriseActive ? "hero-midnight-surprise" : ""}`}
            id="accueil"
            onClick={(e) => {
              const target = e.target as HTMLElement;
              if (target.closest("button, a, input")) return;
              triggerCelebrationBurst({
                originX: e.clientX / window.innerWidth,
                originY: e.clientY / window.innerHeight,
                kind: "petals",
                count: 16,
              });
            }}
          >
            <div
              className="hero-portal-backdrop"
              style={{ backgroundImage: "url('/images/birthday-portal.jpg')" }}
              aria-hidden="true"
            />
            <div className="hero-aura" aria-hidden="true" />
            <div className="hero-petals-decor" aria-hidden="true">
              <span>🎈</span>
              <span>✨</span>
              <span>🌸</span>
              <span>⭐</span>
            </div>

            <div className="surprise-floaters-layer" aria-label="Cadeaux et gâteaux flottants à éclater">
              {SURPRISE_FLOATERS.map((item) => {
                const isPopped = poppedIds.includes(item.id);
                if (isPopped) return null;
                return (
                  <button
                    key={item.id}
                    type="button"
                    className="surprise-floater-btn"
                    style={{
                      left: item.left,
                      top: item.top,
                      animationDelay: item.delay,
                    }}
                    aria-label={`Éclater : ${item.msg}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      playPopSparkle();
                      const ox = e.clientX / window.innerWidth;
                      const oy = e.clientY / window.innerHeight;
                      triggerCelebrationBurst({
                        originX: ox,
                        originY: oy,
                        kind: "fireworks",
                        count: 55,
                      });
                      triggerCelebrationBurst({
                        originX: ox,
                        originY: oy,
                        kind: "confetti",
                        count: 45,
                      });
                      const nextPopped = [...poppedIds, item.id];
                      setPoppedIds(nextPopped);
                      setPopToast(item.msg);

                      if (nextPopped.length === 5 || nextPopped.length === SURPRISE_FLOATERS.length) {
                        setPopToast("🎆 GRAND BOUQUET FINAL ! Bravo BESTA ! 🎉");
                        [0.25, 0.5, 0.75].forEach((x, idx) => {
                          window.setTimeout(() => {
                            triggerCelebrationBurst({
                              originX: x,
                              originY: 0.35,
                              kind: "fireworks",
                              count: 95,
                            });
                          }, idx * 260);
                        });
                      }
                    }}
                  >
                    <span>{item.glyph}</span>
                  </button>
                );
              })}
            </div>

            <div className="hero-grid">
              <div className="hero-copy">
                <p className="eyebrow">
                  {surpriseActive
                    ? "🎆 31 DÉCEMBRE 2026 · JOYEUX 23e ANNIVERSAIRE !"
                    : "LE 31 DÉCEMBRE 2026 · ÉDITION SPÉCIALE"}
                </p>
                <p className="hero-pretitle">Joyeux anniversaire,</p>
                <h1>
                  Aminatou <em>Cheou</em>
                </h1>
                <div className="gold-rule" aria-hidden="true">
                  ✿ ✧ ✿
                </div>
                <p className="hero-message">
                  {surpriseActive
                    ? "Le grand jour est là ! 23 ans de lumière, de grâce et de sourires inoubliables. Profite de chaque explosion de joie !"
                    : "Une personne rare. Un sourire précieux. Une BESTA qu'on célèbre avec tout le cœur."}
                </p>

                {!surpriseActive ? (
                  <div className="countdown-wrap">
                    <p className="countdown-kicker">
                      COMPTE À REBOURS DU 31 DÉCEMBRE 2026
                    </p>
                    <div
                      className="countdown"
                      aria-label="Compte à rebours de l'anniversaire"
                    >
                      {countdownCells.map((cell) => (
                        <div className="time-card" key={cell.label}>
                          <strong>{String(cell.value).padStart(2, "0")}</strong>
                          <small>{cell.label}</small>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="midnight-surprise-banner" role="status">
                    <span className="midnight-badge">
                      🎉 SURPRISE DU 31 DÉCEMBRE DÉBLOQUÉE · 23 ANS 🎂
                    </span>

                    <div className="midnight-gifts-grid" role="group" aria-label="Trois surprises secrètes de minuit">
                      {MIDNIGHT_GIFTS.map((gift) => {
                        const isOpened = openedGifts.includes(gift.id);
                        return (
                          <button
                            key={gift.id}
                            type="button"
                            className={`midnight-gift-card ${isOpened ? "is-opened" : ""}`}
                            onClick={() => {
                              if (!isOpened) {
                                setOpenedGifts((prev) => [...prev, gift.id]);
                                triggerCelebrationBurst({
                                  originX: 0.4,
                                  originY: 0.45,
                                  kind: "confetti",
                                  count: 45,
                                });
                                triggerCelebrationBurst({
                                  originX: 0.6,
                                  originY: 0.45,
                                  kind: "hearts",
                                  count: 22,
                                });
                              }
                            }}
                          >
                            <span className="midnight-gift-icon" aria-hidden="true">
                              {isOpened ? "✨" : gift.icon}
                            </span>
                            <strong>{gift.title}</strong>
                            <span>
                              {isOpened ? gift.message : "Touche pour ouvrir ✨"}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    <div className="floater-score-bar">
                      <span>
                        🎁 Cadeaux &amp; gâteaux éclatés :{" "}
                        <strong>
                          {Math.min(poppedIds.length, 5)} / 5
                        </strong>
                      </span>
                      {poppedIds.length > 0 && (
                        <button
                          type="button"
                          className="floater-reset-btn"
                          onClick={() => {
                            setPoppedIds([]);
                            setPopToast(null);
                          }}
                        >
                          Faire réapparaître 🎈
                        </button>
                      )}
                    </div>

                    {popToast && (
                      <p className="floater-toast" role="status">
                        {popToast}
                      </p>
                    )}

                    <button
                      type="button"
                      className="secondary-hero"
                      onClick={() => {
                        triggerCelebrationBurst({
                          originX: 0.25,
                          originY: 0.35,
                          kind: "fireworks",
                          count: 95,
                        });
                        triggerCelebrationBurst({
                          originX: 0.75,
                          originY: 0.35,
                          kind: "confetti",
                          count: 85,
                        });
                        triggerCelebrationBurst({
                          originX: 0.5,
                          originY: 0.45,
                          kind: "petals",
                          count: 50,
                        });
                      }}
                    >
                      Encore des feux d&apos;artifice ! 🎆
                    </button>
                  </div>
                )}

                {!countdown?.arrived && (
                  <div className="hero-actions">
                    <button
                      type="button"
                      className="ghost-dark hero-btn"
                      onClick={triggerPreviewExplosions}
                    >
                      {previewSurprise
                        ? "Revenir au compte à rebours"
                        : "Aperçu surprise de minuit 🎆"}
                    </button>
                  </div>
                )}
              </div>

              <div className="hero-portrait-card">
                <div className="hero-portrait-halo" aria-hidden="true" />
                <div className="hero-portrait-frame">
                  <img
                    key={activePortrait.id}
                    src={activePortrait.src}
                    alt={activePortrait.alt}
                    className={surpriseActive ? "hero-portrait-animate" : ""}
                    style={{ objectPosition: activePortrait.objectPosition }}
                  />
                </div>
                <span className="hero-crown-pill">
                  {surpriseActive
                    ? `👑 ${activePortrait.caption} (${heroPortraitIdx + 1}/${PORTRAIT_ONLY_PHOTOS.length})`
                    : "👑 La reine du 31 déc."}
                </span>

                {surpriseActive && (
                  <div className="hero-mini-portraits" aria-label="Galerie portraits d'Aminatou">
                    {PORTRAIT_ONLY_PHOTOS.map((p, idx) => (
                      <button
                        key={p.id}
                        type="button"
                        className={`hero-mini-thumb ${
                          idx === heroPortraitIdx ? "is-active" : ""
                        }`}
                        onClick={() => setHeroPortraitIdx(idx)}
                        aria-label={`Afficher : ${p.caption}`}
                      >
                        <img
                          src={p.src}
                          alt={p.alt}
                          style={{ objectPosition: p.objectPosition }}
                        />
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="hero-showcase-strip">
              <button
                type="button"
                className="showcase-card"
                onClick={handleReplayIntro}
              >
                <img
                  src="/images/birthday-portal.jpg"
                  alt="Le grand portail d'anniversaire avec ballons et lumières"
                />
                <div>
                  <strong>Le Portail d&apos;Anniversaire</strong>
                  <span>Rouvrir le grand portail ✨</span>
                </div>
              </button>

              <a className="showcase-card" href="#souvenirs">
                <img
                  src="/images/gift-box-luxury.jpg"
                  alt="Coffret cadeau d'anniversaire rose et vert émeraude"
                />
                <div>
                  <strong>Ton Coffret Souvenirs</strong>
                  <span>11 photos animées 📸</span>
                </div>
              </a>

              <a className="showcase-card" href="#gateau">
                <img
                  src="/images/birthday-cake-real.jpg"
                  alt="Gâteau couture à trois étages"
                />
                <div>
                  <strong>Le Gâteau des 23 Ans</strong>
                  <span>Souffler les bougies 23 🎂</span>
                </div>
              </a>
            </div>
          </section>

          <PhotoGallery />

          <BirthdayCelebrationSection />

          <BirthdayCake />

          <FriendshipLetter hasLocalVoice={hasLocalVoice} />

          <FriendshipDedication />

          <FinalCelebration onReplayIntro={handleReplayIntro} />
        </div>
      )}
    </main>
  );
}
