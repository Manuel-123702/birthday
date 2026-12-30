"use client";

import { useEffect, useRef, useState } from "react";
import { GALLERY_PHOTOS } from "../data/celebration";
import { triggerCelebrationBurst } from "./CelebrationEffects";

interface MagicalIntroProps {
  onStartSurprise: () => void;
  onComplete: () => void;
}

const FLOATING_DECOR = [
  { top: "10%", left: "6%", glyph: "🎈", delay: "0s" },
  { top: "15%", left: "88%", glyph: "🎈", delay: "0.7s" },
  { top: "30%", left: "4%", glyph: "✨", delay: "1.4s" },
  { top: "34%", left: "92%", glyph: "⭐", delay: "0.4s" },
  { top: "58%", left: "5%", glyph: "🎀", delay: "1.8s" },
  { top: "62%", left: "91%", glyph: "🌸", delay: "1.1s" },
  { top: "78%", left: "10%", glyph: "✨", delay: "2.1s" },
  { top: "80%", left: "85%", glyph: "🎈", delay: "0.9s" },
];

export default function MagicalIntro({
  onStartSurprise,
  onComplete,
}: MagicalIntroProps) {
  const [scene, setScene] = useState<0 | 1 | 2 | 3>(0);
  const [doorsOpening, setDoorsOpening] = useState(false);
  const [memoryStep, setMemoryStep] = useState<0 | 1>(0);
  const [exiting, setExiting] = useState(false);
  const timersRef = useRef<number[]>([]);

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => clearTimers();
  }, []);

  const finishIntro = () => {
    clearTimers();
    setExiting(true);
    window.setTimeout(() => {
      onComplete();
    }, 450);
  };

  const handleOpenSurprise = () => {
    if (doorsOpening) return;
    setDoorsOpening(true);
    onStartSurprise();
    triggerCelebrationBurst({
      originX: 0.5,
      originY: 0.45,
      kind: "petals",
      count: 75,
    });
    triggerCelebrationBurst({
      originX: 0.5,
      originY: 0.4,
      kind: "confetti",
      count: 65,
    });

    // Give 2.4s so the big portal doors swing open smoothly and display the inner party hall
    const t1 = window.setTimeout(() => {
      setScene(1);
    }, 2400);

    const t2 = window.setTimeout(() => {
      setScene(2);
      setMemoryStep(0);
    }, 6600);

    const t3 = window.setTimeout(() => {
      setMemoryStep(1);
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.48,
        kind: "hearts",
        count: 26,
      });
    }, 9800);

    const t4 = window.setTimeout(() => {
      setScene(3);
      triggerCelebrationBurst({
        originX: 0.3,
        originY: 0.4,
        kind: "fireworks",
        count: 90,
      });
      triggerCelebrationBurst({
        originX: 0.7,
        originY: 0.38,
        kind: "confetti",
        count: 80,
      });
    }, 13200);

    const t5 = window.setTimeout(() => {
      finishIntro();
    }, 18000);

    timersRef.current = [t1, t2, t3, t4, t5];
  };

  const handleNextScene = () => {
    clearTimers();
    if (scene === 1) {
      setScene(2);
      setMemoryStep(0);
      const tA = window.setTimeout(() => setMemoryStep(1), 2900);
      const tB = window.setTimeout(() => {
        setScene(3);
        triggerCelebrationBurst({
          originX: 0.5,
          originY: 0.42,
          kind: "fireworks",
          count: 85,
        });
      }, 6100);
      const tC = window.setTimeout(() => finishIntro(), 10700);
      timersRef.current = [tA, tB, tC];
    } else if (scene === 2) {
      if (memoryStep === 0) {
        setMemoryStep(1);
        const tB = window.setTimeout(() => {
          setScene(3);
          triggerCelebrationBurst({
            originX: 0.5,
            originY: 0.42,
            kind: "fireworks",
            count: 85,
          });
        }, 3200);
        const tC = window.setTimeout(() => finishIntro(), 7800);
        timersRef.current = [tB, tC];
      } else {
        setScene(3);
        triggerCelebrationBurst({
          originX: 0.5,
          originY: 0.42,
          kind: "fireworks",
          count: 85,
        });
        const tC = window.setTimeout(() => finishIntro(), 4500);
        timersRef.current = [tC];
      }
    } else if (scene === 3) {
      finishIntro();
    }
  };

  const portraitPhoto = GALLERY_PHOTOS[2];
  const groupPhoto1 = GALLERY_PHOTOS[0];
  const groupPhoto2 = GALLERY_PHOTOS[1];

  return (
    <section
      className={`intro intro-scene-${scene} ${exiting ? "intro-exiting" : ""}`}
      aria-label="Introduction magique d'anniversaire"
    >
      <div
        className="intro-portal-backdrop"
        style={{ backgroundImage: "url('/images/birthday-portal.jpg')" }}
        aria-hidden="true"
      />
      <div className="intro-aurora" aria-hidden="true" />

      <div className="intro-sparkles-layer" aria-hidden="true">
        {FLOATING_DECOR.map((sp, idx) => (
          <span
            key={idx}
            className="intro-sparkle"
            style={{
              top: sp.top,
              left: sp.left,
              animationDelay: sp.delay,
            }}
          >
            {sp.glyph}
          </span>
        ))}
      </div>

      <div className="intro-top">
        <span>BESTO &amp; BESTA</span>
        <span>31 · 12 · 2026</span>
      </div>

      {scene === 0 && (
        <div className="intro-center intro-portal-stage">
          <div className={`big-portal ${doorsOpening ? "is-open" : ""}`}>
            <div className="portal-inner-hall" aria-hidden="true">
              <img
                src="/images/birthday-portal.jpg"
                alt=""
                className="portal-inner-img"
              />
              <div className="portal-inner-banner">
                <span>✨ Bienvenue à ta fête, BESTA ! ✨</span>
              </div>
            </div>

            <div className="big-doors" aria-hidden="true">
              <div className="big-door big-door-left">
                <span className="door-crest">B</span>
                <span className="door-filigree">✦ JOYEUX ✦</span>
              </div>
              <div className="big-door big-door-right">
                <span className="door-crest">B</span>
                <span className="door-filigree">✦ ANNIVERSAIRE ✦</span>
              </div>
            </div>

            {!doorsOpening && (
              <button
                type="button"
                className="floating-cake-trigger"
                onClick={handleOpenSurprise}
                aria-label="Cliquer sur le gâteau d'anniversaire pour ouvrir le portail"
              >
                <span className="floating-cake-glow" aria-hidden="true" />
                <img
                  src="/images/birthday-cake-real.jpg"
                  alt="Gâteau d'anniversaire flottant"
                />
                <span className="floating-cake-tag">
                  🎂 Touche le gâteau !
                </span>
              </button>
            )}
          </div>

          <p className="eyebrow">PORTAIL D&apos;ANNIVERSAIRE · 31 DÉCEMBRE 2026</p>
          <h1>
            Une fête magique
            <br />
            <em>t&apos;attend, BESTA.</em>
          </h1>
          <p className="intro-subtitle">
            Touche le gâteau flottant pour ouvrir le grand portail
            d&apos;anniversaire et entrer dans ta surprise.
          </p>
        </div>
      )}

      {scene === 1 && (
        <div className="reveal-center" key="scene-1">
          <p className="eyebrow">SCÈNE I · LA REINE DU JOUR</p>
          <div className="reveal-arch-frame">
            <img
              className="reveal-photo"
              src={portraitPhoto.src}
              alt={portraitPhoto.alt}
              style={{ objectPosition: portraitPhoto.objectPosition }}
            />
          </div>
          <h1>Aujourd&apos;hui, on célèbre toi, Aminatou…</h1>
          <p className="reveal-note">
            Ton sourire radieux, ton élégance et toute la lumière que tu sèmes
            autour de toi.
          </p>
        </div>
      )}

      {scene === 2 && (
        <div className="reveal-center" key="scene-2">
          <p className="eyebrow">SCÈNE II · NOS SOUVENIRS D&apos;AMITIÉ</p>
          <div className="reveal-stage-pair">
            <figure
              className={`reveal-memory-card ${memoryStep === 0 ? "is-active" : "is-secondary"}`}
            >
              <img
                src={groupPhoto1.src}
                alt={groupPhoto1.alt}
                style={{ objectPosition: groupPhoto1.objectPosition }}
              />
            </figure>
            <figure
              className={`reveal-memory-card ${memoryStep === 1 ? "is-active" : "is-secondary"}`}
            >
              <img
                src={groupPhoto2.src}
                alt={groupPhoto2.alt}
                style={{ objectPosition: groupPhoto2.objectPosition }}
              />
            </figure>
          </div>
          <h1 className="reveal-message-swap" key={`msg-${memoryStep}`}>
            {memoryStep === 0
              ? "Des moments qui deviennent des souvenirs…"
              : "Et une amitié que je garde précieusement."}
          </h1>
        </div>
      )}

      {scene === 3 && (
        <div className="reveal-center reveal-finale" key="scene-3">
          <div className="celebrate" aria-hidden="true">
            🎈 ✨ 🎉 💖 🎂
          </div>
          <p className="eyebrow">31 DÉCEMBRE 2026 · JOYEUX ANNIVERSAIRE</p>
          <h1>
            Joyeux anniversaire,
            <br />
            <em>Aminatou Cheou ! ❤️</em>
          </h1>
          <p className="reveal-note">
            Bienvenue dans ton univers d&apos;anniversaire — Ton BESTO.
          </p>
        </div>
      )}

      <div className="intro-controls">
        {scene > 0 && (
          <div className="intro-progress" aria-label="Progression de l'introduction">
            {[1, 2, 3].map((step) => (
              <span
                key={step}
                className={`intro-dot ${scene >= step ? "is-done" : ""}`}
              />
            ))}
          </div>
        )}

        {scene > 0 && (
          <div className="intro-actions">
            <button
              type="button"
              className="intro-secondary-btn"
              onClick={handleNextScene}
            >
              {scene === 3 ? "Entrer dans la fête →" : "Suivant →"}
            </button>
          </div>
        )}
      </div>

      <div className="intro-foot">AVEC TOUTE MON AMITIÉ · TON BESTO</div>
    </section>
  );
}
