"use client";

import { useEffect, useRef, useState } from "react";
import { GALLERY_PHOTOS } from "../data/celebration";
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
  const musicRef = useRef<MusicPlayerHandle>(null);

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

  const handleStartSurprise = () => {
    void musicRef.current?.startPlayback();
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

  const heroPortrait = GALLERY_PHOTOS[3]; // aminatou-portrait-02.jpg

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

          <section className="hero" id="accueil">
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

            <div className="hero-grid">
              <div className="hero-copy">
                <p className="eyebrow">LE 31 DÉCEMBRE 2026 · ÉDITION SPÉCIALE</p>
                <p className="hero-pretitle">Joyeux anniversaire,</p>
                <h1>
                  Aminatou <em>Cheou</em>
                </h1>
                <div className="gold-rule" aria-hidden="true">
                  ✿ ✧ ✿
                </div>
                <p className="hero-message">
                  Une personne rare. Un sourire précieux.
                  <br />
                  Une BESTA qu&apos;on célèbre avec tout le cœur.
                </p>

                <div className="countdown-wrap">
                  <p className="countdown-kicker">
                    {countdown?.arrived
                      ? "🎉 C'EST TON GRAND JOUR !"
                      : "COMPTE À REBOURS DU 31 DÉCEMBRE 2026"}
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

                <div className="hero-actions">
                  <a className="primary hero-btn" href="#souvenirs">
                    Découvrir tes souvenirs ↓
                  </a>
                  <a className="secondary-hero hero-btn" href="#lettre">
                    Écouter la lettre parlée 🎙️
                  </a>
                </div>
              </div>

              <div className="hero-portrait-card">
                <div className="hero-portrait-halo" aria-hidden="true" />
                <div className="hero-portrait-frame">
                  <img
                    src={heroPortrait.src}
                    alt={heroPortrait.alt}
                    style={{ objectPosition: heroPortrait.objectPosition }}
                  />
                </div>
                <span className="hero-crown-pill">👑 La reine du 31 déc.</span>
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
                  <span>5 photos précieuses 📸</span>
                </div>
              </a>

              <a className="showcase-card" href="#gateau">
                <img
                  src="/images/birthday-cake-real.jpg"
                  alt="Gâteau couture à trois étages"
                />
                <div>
                  <strong>Le Gâteau Couture</strong>
                  <span>Souffler les bougies 🎂</span>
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
