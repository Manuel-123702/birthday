"use client";

import { useEffect, useRef, useState } from "react";
import { triggerCelebrationBurst } from "./CelebrationEffects";

const CANDLE_COUNT = 5;

export default function BirthdayCake() {
  const [litCandles, setLitCandles] = useState<boolean[]>(() =>
    Array(CANDLE_COUNT).fill(true)
  );
  const [micActive, setMicActive] = useState(false);
  const [micNote, setMicNote] = useState<string | null>(null);
  const micCleanupRef = useRef<(() => void) | null>(null);

  const remainingLit = litCandles.filter(Boolean).length;
  const allOut = remainingLit === 0;

  useEffect(() => {
    return () => {
      micCleanupRef.current?.();
    };
  }, []);

  const celebrateWish = () => {
    triggerCelebrationBurst({
      originX: 0.35,
      originY: 0.5,
      kind: "confetti",
      count: 75,
    });
    triggerCelebrationBurst({
      originX: 0.65,
      originY: 0.45,
      kind: "fireworks",
      count: 70,
    });
    triggerCelebrationBurst({
      originX: 0.5,
      originY: 0.55,
      kind: "petals",
      count: 45,
    });
  };

  const stopMic = () => {
    micCleanupRef.current?.();
    micCleanupRef.current = null;
    setMicActive(false);
  };

  const blowCandle = (idx: number) => {
    if (!litCandles[idx]) return;
    const next = [...litCandles];
    next[idx] = false;
    setLitCandles(next);
    triggerCelebrationBurst({
      originX: 0.34 + idx * 0.08,
      originY: 0.42,
      kind: "confetti",
      count: 22,
    });

    if (next.every((v) => !v)) {
      stopMic();
      celebrateWish();
    }
  };

  const blowAll = () => {
    if (allOut) return;
    stopMic();
    setLitCandles(Array(CANDLE_COUNT).fill(false));
    celebrateWish();
  };

  const relightAll = () => {
    setMicNote(null);
    setLitCandles(Array(CANDLE_COUNT).fill(true));
  };

  const startMicBlowDetection = async () => {
    if (micActive) {
      stopMic();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicNote(
        "Le souffle par micro n'est pas disponible sur ce navigateur — touche simplement les bougies !"
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      let rafId = 0;
      let loudFrames = 0;

      setMicActive(true);
      setMicNote("Souffle doucement vers ton micro pour éteindre les bougies !");

      const cleanup = () => {
        window.cancelAnimationFrame(rafId);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close().catch(() => {});
      };
      micCleanupRef.current = cleanup;

      const checkVolume = () => {
        analyser.getByteFrequencyData(data);
        let sum = 0;
        for (let i = 0; i < data.length; i++) sum += data[i];
        const avg = sum / data.length;

        if (avg > 42) {
          loudFrames += 1;
          if (loudFrames >= 5) {
            cleanup();
            micCleanupRef.current = null;
            setMicActive(false);
            setMicNote(null);
            setLitCandles(Array(CANDLE_COUNT).fill(false));
            celebrateWish();
            return;
          }
        } else {
          loudFrames = Math.max(0, loudFrames - 1);
        }

        rafId = window.requestAnimationFrame(checkVolume);
      };

      rafId = window.requestAnimationFrame(checkVolume);
    } catch {
      setMicNote(
        "Accès au micro refusé — touche les bougies ou le bouton ci-dessous !"
      );
      setMicActive(false);
    }
  };

  return (
    <section className="cake-section section-pad" id="gateau">
      <div className="section-heading">
        <span className="section-kicker">UN VŒU SOUS LES ÉTOILES</span>
        <h2>
          Fais un <em>vœu, BESTA ! ✨</em>
        </h2>
        <p aria-live="polite">
          {allOut
            ? "Que tous tes rêves deviennent réalité."
            : `Ferme les yeux, fais un vœu précieux, puis touche chaque bougie (${remainingLit} allumée${remainingLit > 1 ? "s" : ""}) ou souffle-les toutes.`}
        </p>
      </div>

      <div className={`real-cake-stage ${allOut ? "is-wished" : ""}`}>
        <div className="real-cake-frame">
          <img
            src="/images/birthday-cake-real.jpg"
            alt="Gâteau d'anniversaire couture à trois étages en crème ivoire, rose et vert émeraude"
            className="real-cake-img"
            loading="lazy"
          />

          {/* Interactive animated candles placed on the top tier */}
          <div
            className="real-cake-candles"
            role="group"
            aria-label="Bougies interactives sur le gâteau d'anniversaire"
          >
            {litCandles.map((isLit, idx) => (
              <button
                key={idx}
                type="button"
                className={`candle ${isLit ? "is-lit" : "blown"}`}
                onClick={() => blowCandle(idx)}
                aria-label={
                  isLit
                    ? `Souffler la bougie ${idx + 1}`
                    : `Bougie ${idx + 1} éteinte`
                }
                disabled={!isLit}
              >
                <span className="flame-wrap" aria-hidden="true">
                  <span className="flame-outer" />
                  <span className="flame-inner" />
                  <span className="smoke" />
                </span>
                <span className="wick" aria-hidden="true" />
              </button>
            ))}
          </div>

          <span className="real-cake-badge">🎂 Édition Aminatou</span>
        </div>
      </div>

      <div className="cake-actions">
        {!allOut ? (
          <>
            <button type="button" className="primary" onClick={blowAll}>
              Souffler les bougies ✨
            </button>
            <button
              type="button"
              className={`secondary-light ${micActive ? "is-listening" : ""}`}
              onClick={startMicBlowDetection}
            >
              {micActive
                ? "🎤 Micro actif (souffle !)"
                : "Souffler avec le micro 🎤"}
            </button>
          </>
        ) : (
          <button type="button" className="secondary-light" onClick={relightAll}>
            Rallumer les bougies 🕯️
          </button>
        )}
      </div>

      {micNote && (
        <p className="mic-note" role="status">
          {micNote}
        </p>
      )}

      {allOut && (
        <div className="wish-result" role="status">
          <span className="confetti-burst" aria-hidden="true">
            🌸 ✨ 🎉 💖 🦋
          </span>
          <p>Que tous tes rêves deviennent réalité.</p>
        </div>
      )}
    </section>
  );
}
