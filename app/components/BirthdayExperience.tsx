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

const SURPRISE_BALLOONS = [
  { left: "7%", delay: "0s", glyph: "🎈" },
  { left: "22%", delay: "1.4s", glyph: "🎀" },
  { left: "44%", delay: "0.8s", glyph: "🎈" },
  { left: "68%", delay: "2.1s", glyph: "✨" },
  { left: "86%", delay: "0.4s", glyph: "🎈" },
] as const;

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

            {surpriseActive && (
              <div className="surprise-balloons-layer" aria-hidden="true">
                {SURPRISE_BALLOONS.map((b, i) => (
                  <span
                    key={i}
                    className="surprise-balloon"
                    style={{ left: b.left, animationDelay: b.delay }}
                  >
                    {b.glyph}
                  </span>
                ))}
              </div>
            )}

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
