"use client";

import { useEffect, useRef, useState } from "react";
import { FINAL_DEDICATION } from "../data/celebration";
import { triggerCelebrationBurst } from "./CelebrationEffects";

interface FinalCelebrationProps {
  onReplayIntro: () => void;
}

const FLOATING_HEARTS = [
  { left: "8%", delay: "0s", duration: "7s" },
  { left: "22%", delay: "1.6s", duration: "8.2s" },
  { left: "38%", delay: "0.8s", duration: "6.8s" },
  { left: "64%", delay: "2.1s", duration: "7.6s" },
  { left: "78%", delay: "0.4s", duration: "8.5s" },
  { left: "90%", delay: "1.3s", duration: "7.2s" },
];

export default function FinalCelebration({
  onReplayIntro,
}: FinalCelebrationProps) {
  const [shareFeedback, setShareFeedback] = useState<string | null>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const autoFiredRef = useRef(false);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !autoFiredRef.current) {
          autoFiredRef.current = true;
          triggerCelebrationBurst({
            originX: 0.28,
            originY: 0.45,
            kind: "fireworks",
            count: 75,
          });
          window.setTimeout(() => {
            triggerCelebrationBurst({
              originX: 0.72,
              originY: 0.4,
              kind: "confetti",
              count: 65,
            });
          }, 350);
        }
      },
      { threshold: 0.35 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const launchFireworks = () => {
    triggerCelebrationBurst({
      originX: 0.25 + Math.random() * 0.2,
      originY: 0.35 + Math.random() * 0.15,
      kind: "fireworks",
      count: 85,
    });
    window.setTimeout(() => {
      triggerCelebrationBurst({
        originX: 0.55 + Math.random() * 0.2,
        originY: 0.3 + Math.random() * 0.2,
        kind: "confetti",
        count: 75,
      });
    }, 220);
    window.setTimeout(() => {
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.6,
        kind: "hearts",
        count: 32,
      });
    }, 450);
  };

  const createSouvenirCard = async () => {
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, "#0d6e5d");
    grad.addColorStop(0.55, "#15826f");
    grad.addColorStop(1, "#a6436d");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    // Champagne gold inner frame
    ctx.strokeStyle = "#fae5aa";
    ctx.lineWidth = 8;
    ctx.strokeRect(48, 48, 984, 1254);
    ctx.strokeStyle = "rgba(255, 216, 231, 0.5)";
    ctx.lineWidth = 2;
    ctx.strokeRect(68, 68, 944, 1214);

    ctx.textAlign = "center";
    ctx.fillStyle = "#fae5aa";
    ctx.font = "bold 28px Georgia, serif";
    ctx.fillText("31 DÉCEMBRE 2026 · 23 ANS", 540, 165);

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 76px Georgia, serif";
    ctx.fillText("BESTO ♥ BESTA", 540, 310);

    ctx.fillStyle = "#ffd8e7";
    ctx.font = "italic 48px Georgia, serif";
    ctx.fillText("Aminatou Cheou", 540, 410);

    ctx.fillStyle = "#fae5aa";
    ctx.font = "36px Georgia, serif";
    ctx.fillText("✿  ✧  🎂  ✧  ✿", 540, 515);

    // Centered dedication lines
    ctx.fillStyle = "#fff6fa";
    ctx.font = "italic 38px Georgia, serif";
    const words = `« ${FINAL_DEDICATION} »`.split(" ");
    let line = "";
    let y = 660;
    for (const w of words) {
      const test = line ? `${line} ${w}` : w;
      if (ctx.measureText(test).width > 820) {
        ctx.fillText(line, 540, y);
        line = w;
        y += 58;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, 540, y);

    ctx.fillStyle = "#fae5aa";
    ctx.font = "bold 26px Georgia, serif";
    ctx.fillText("FAIT AVEC ♥ PAR TON BESTO", 540, 1185);

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob((b) => resolve(b), "image/png")
    );
    if (!blob) return;

    const file = new File([blob], "BESTO_BESTA_23ans.png", {
      type: "image/png",
    });

    if (navigator.canShare?.({ files: [file] })) {
      try {
        await navigator.share({
          title: "BESTO & BESTA — 23 ans d'Aminatou",
          files: [file],
        });
        return;
      } catch {
        // Fallback to download
      }
    }

    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "BESTO_BESTA_23ans.png";
    a.click();
    URL.revokeObjectURL(url);
    setShareFeedback("Carte souvenir téléchargée ! 💌");
    window.setTimeout(() => setShareFeedback(null), 3500);
  };

  const handleShare = async () => {
    const data = {
      title: "BESTO & BESTA — Joyeux anniversaire Aminatou Cheou",
      text: "Une surprise d'anniversaire spéciale pour Aminatou ❤️",
      url: window.location.href,
    };

    if (navigator.share) {
      try {
        await navigator.share(data);
        return;
      } catch {
        // User cancelled or share unavailable
      }
    }

    try {
      await navigator.clipboard?.writeText(window.location.href);
      setShareFeedback("Lien copié dans le presse-papiers !");
      window.setTimeout(() => setShareFeedback(null), 3500);
    } catch {
      setShareFeedback("Copie l'adresse de cette page pour la partager.");
      window.setTimeout(() => setShareFeedback(null), 3500);
    }
  };

  return (
    <>
      <section ref={sectionRef} className="closing-section" id="final">
        <div
          className="closing-backdrop"
          style={{ backgroundImage: "url('/images/celebration-fireworks.jpg')" }}
          aria-hidden="true"
        />

        <div className="closing-hearts-layer" aria-hidden="true">
          {FLOATING_HEARTS.map((heart, idx) => (
            <span
              key={idx}
              className="floating-heart"
              style={{
                left: heart.left,
                animationDelay: heart.delay,
                animationDuration: heart.duration,
              }}
            >
              ♥
            </span>
          ))}
        </div>

        <div className="closing-content">
          <div className="closing-heart" aria-hidden="true">
            ♥
          </div>
          <p className="section-kicker">AVEC TOUTE MON AMITIÉ</p>
          <h2>
            BESTO <span>♥</span> BESTA
          </h2>

          <p className="final-dedication">« {FINAL_DEDICATION} »</p>

          <div className="final-fireworks" aria-hidden="true">
            ✧　✺　✦　✺　✧
          </div>

          <div className="closing-actions">
            <button
              type="button"
              className="primary"
              onClick={launchFireworks}
            >
              Lancer un feu d&apos;artifice 🎆
            </button>
            <button
              type="button"
              className="secondary-dark"
              onClick={createSouvenirCard}
            >
              Carte souvenir 💌
            </button>
            <button
              type="button"
              className="secondary-dark"
              onClick={handleShare}
            >
              Partager cette surprise ↗
            </button>
            <button
              type="button"
              className="ghost-dark"
              onClick={onReplayIntro}
            >
              Revoir l&apos;introduction ✨
            </button>
          </div>

          {shareFeedback && (
            <p className="share-feedback" role="status">
              {shareFeedback}
            </p>
          )}
        </div>
      </section>

      <footer className="footer">
        FAIT AVEC ♥ PAR TON BESTO POUR AMINATOU CHEOU · 31.12.2026
      </footer>
    </>
  );
}
