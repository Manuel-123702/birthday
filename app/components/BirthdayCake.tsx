"use client";

import { useEffect, useRef, useState } from "react";
import { triggerCelebrationBurst } from "./CelebrationEffects";

const DIGITS = ["2", "3"] as const;

function playBirthdayAcclamation() {
  if (typeof window === "undefined") return;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!AudioCtx) return;

  try {
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    // 1. Realistic layered crowd applause (filtered noise bursts over 3.4s)
    const bufferSize = Math.floor(ctx.sampleRate * 3.4);
    const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const output = noiseBuffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      // Envelope: quick swell then natural crowd fade-out
      const t = i / ctx.sampleRate;
      const env =
        t < 0.25 ? t / 0.25 : Math.max(0, 1 - (t - 0.25) / 3.15);
      // Modulate density so it sounds like many distinct hands clapping
      const flutter = 0.65 + 0.35 * Math.sin(t * 42) * Math.cos(t * 17);
      output[i] = (Math.random() * 2 - 1) * env * flutter * 0.55;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = noiseBuffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = "bandpass";
    bandpass.frequency.setValueAtTime(1450, now);
    bandpass.Q.setValueAtTime(0.65, now);

    const applauseGain = ctx.createGain();
    applauseGain.gain.setValueAtTime(0.55, now);

    noise.connect(bandpass);
    bandpass.connect(applauseGain);
    applauseGain.connect(ctx.destination);
    noise.start(now);

    // 2. Joyful celebratory chime / fanfare chord (C5 - E5 - G5 - C6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + idx * 0.09);

      gain.gain.setValueAtTime(0.001, now + idx * 0.09);
      gain.gain.exponentialRampToValueAtTime(0.14, now + idx * 0.09 + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.09 + 1.4);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.09);
      osc.stop(now + idx * 0.09 + 1.45);
    });

    window.setTimeout(() => {
      void ctx.close().catch(() => {});
    }, 3800);
  } catch {
    // Ignore audio errors if blocked
  }
}

export default function BirthdayCake() {
  const [litCandles, setLitCandles] = useState<[boolean, boolean]>([true, true]);
  const [micActive, setMicActive] = useState(false);
  const [breathLevel, setBreathLevel] = useState(0);
  const [micNote, setMicNote] = useState<string | null>(null);
  const [secretWish, setSecretWish] = useState("");
  const [wishStage, setWishStage] = useState<"idle" | "flying" | "sky">("idle");
  const micCleanupRef = useRef<(() => void) | null>(null);
  const flightTimerRef = useRef<number | null>(null);

  const remainingLit = litCandles.filter(Boolean).length;
  const allOut = remainingLit === 0;

  useEffect(() => {
    return () => {
      micCleanupRef.current?.();
      if (flightTimerRef.current !== null) {
        window.clearTimeout(flightTimerRef.current);
      }
    };
  }, []);

  const celebrateWish = () => {
    playBirthdayAcclamation();
    triggerCelebrationBurst({
      originX: 0.3,
      originY: 0.48,
      kind: "confetti",
      count: 90,
    });
    triggerCelebrationBurst({
      originX: 0.7,
      originY: 0.44,
      kind: "fireworks",
      count: 85,
    });
    triggerCelebrationBurst({
      originX: 0.5,
      originY: 0.52,
      kind: "petals",
      count: 55,
    });
  };

  const stopMic = () => {
    micCleanupRef.current?.();
    micCleanupRef.current = null;
    setMicActive(false);
    setBreathLevel(0);
  };

  const blowCandle = (idx: 0 | 1) => {
    if (!litCandles[idx]) return;
    const next: [boolean, boolean] = [...litCandles] as [boolean, boolean];
    next[idx] = false;
    setLitCandles(next);
    triggerCelebrationBurst({
      originX: idx === 0 ? 0.45 : 0.55,
      originY: 0.42,
      kind: "confetti",
      count: 28,
    });

    if (next.every((v) => !v)) {
      stopMic();
      celebrateWish();
    }
  };

  const blowAll = () => {
    if (allOut) return;
    stopMic();
    setLitCandles([false, false]);
    celebrateWish();
  };

  const relightAll = () => {
    setMicNote(null);
    setWishStage("idle");
    setSecretWish("");
    if (flightTimerRef.current !== null) {
      window.clearTimeout(flightTimerRef.current);
      flightTimerRef.current = null;
    }
    setLitCandles([true, true]);
  };

  const startMicBlowDetection = async () => {
    if (micActive) {
      stopMic();
      return;
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setMicNote(
        "Le micro n'est pas disponible sur ce navigateur — touche les bougies 2 et 3 ou le bouton !"
      );
      return;
    }

    try {
      // Disable noiseSuppression so blowing wind sound is captured cleanly
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      const ctx = new AudioCtx();
      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.25;
      source.connect(analyser);

      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      let rafId = 0;
      let blowFrames = 0;

      setMicActive(true);
      setMicNote("Souffle fort vers ton écran/micro pour éteindre le 23 !");

      const cleanup = () => {
        window.cancelAnimationFrame(rafId);
        stream.getTracks().forEach((t) => t.stop());
        void ctx.close().catch(() => {});
      };
      micCleanupRef.current = cleanup;

      const checkBlow = () => {
        analyser.getByteFrequencyData(freqData);
        analyser.getByteTimeDomainData(timeData);

        // Low-frequency wind energy (bins 0..15)
        let lowSum = 0;
        for (let i = 0; i < 16; i++) lowSum += freqData[i];
        const lowAvg = lowSum / 16;

        // Peak amplitude in time domain
        let maxDev = 0;
        for (let i = 0; i < timeData.length; i++) {
          const dev = Math.abs(timeData[i] - 128);
          if (dev > maxDev) maxDev = dev;
        }

        const level = Math.min(100, Math.round(Math.max(lowAvg * 1.4, maxDev * 1.8)));
        setBreathLevel(level);

        if (lowAvg > 24 || maxDev > 20) {
          blowFrames += 1;
          if (blowFrames >= 4) {
            cleanup();
            micCleanupRef.current = null;
            setMicActive(false);
            setBreathLevel(0);
            setMicNote(null);
            setLitCandles([false, false]);
            celebrateWish();
            return;
          }
        } else {
          blowFrames = Math.max(0, blowFrames - 1);
        }

        rafId = window.requestAnimationFrame(checkBlow);
      };

      rafId = window.requestAnimationFrame(checkBlow);
    } catch {
      setMicNote(
        "Accès au micro refusé — touche les chiffres 2 et 3 ou le bouton ci-dessous !"
      );
      setMicActive(false);
    }
  };

  return (
    <section className="cake-section section-pad" id="gateau">
      <div className="section-heading">
        <span className="section-kicker">TES 23 ANS EN LUMIÈRE</span>
        <h2>
          Fais un <em>vœu, BESTA ! ✨</em>
        </h2>
        <p aria-live="polite">
          {allOut
            ? "Bravo ! Joyeux 23e anniversaire Aminatou — que tous tes rêves deviennent réalité."
            : `Ferme les yeux, fais un vœu précieux, puis touche les bougies « 23 » (${remainingLit} allumée${remainingLit > 1 ? "s" : ""}) ou souffle sur l'écran !`}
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

          {/* Interactive "23" numeral candles placed on top of the cake */}
          <div
            className="real-cake-candles numeral-candles"
            role="group"
            aria-label="Bougies chiffre 23 interactives sur le gâteau d'anniversaire"
          >
            {DIGITS.map((digit, idx) => {
              const isLit = litCandles[idx];
              return (
                <button
                  key={digit}
                  type="button"
                  className={`numeral-candle ${isLit ? "is-lit" : "blown"}`}
                  onClick={() => blowCandle(idx as 0 | 1)}
                  aria-label={
                    isLit
                      ? `Souffler le chiffre ${digit}`
                      : `Chiffre ${digit} éteint`
                  }
                  disabled={!isLit}
                >
                  <span className="flame-wrap" aria-hidden="true">
                    <span className="flame-outer" />
                    <span className="flame-inner" />
                    <span className="smoke" />
                  </span>
                  <span className="wick" aria-hidden="true" />
                  <span className="numeral-digit">{digit}</span>
                </button>
              );
            })}
          </div>

          <span className="real-cake-badge">🎂 Joyeux 23 ans</span>
        </div>
      </div>

      <div className="cake-actions">
        {!allOut ? (
          <>
            <button type="button" className="primary" onClick={blowAll}>
              Souffler les bougies 23 ✨
            </button>
            <button
              type="button"
              className={`secondary-light ${micActive ? "is-listening" : ""}`}
              onClick={startMicBlowDetection}
            >
              {micActive
                ? "🎤 Souffle vers l'écran !"
                : "Souffler sur l'écran 🎤"}
            </button>
          </>
        ) : (
          <button type="button" className="secondary-light" onClick={relightAll}>
            Rallumer le 23 🕯️
          </button>
        )}
      </div>

      {micActive && (
        <div className="breath-meter-wrap" aria-hidden="true">
          <div className="breath-meter-bar">
            <div
              className="breath-meter-fill"
              style={{ width: `${breathLevel}%` }}
            />
          </div>
        </div>
      )}

      {micNote && (
        <p className="mic-note" role="status">
          {micNote}
        </p>
      )}

      {allOut && (
        <div className="wish-result acclamation-box" role="status">
          <span className="confetti-burst" aria-hidden="true">
            👏 🎉 🥳 💖 🎆
          </span>
          <h3>Joyeux 23e Anniversaire, Aminatou !</h3>
          <p>Que tous tes rêves deviennent réalité.</p>

          {wishStage === "idle" && (
            <form
              className="secret-wish-form"
              onSubmit={(e) => {
                e.preventDefault();
                if (!secretWish.trim()) return;
                setWishStage("flying");
                triggerCelebrationBurst({
                  originX: 0.5,
                  originY: 0.55,
                  kind: "fireworks",
                  count: 85,
                });
                triggerCelebrationBurst({
                  originX: 0.5,
                  originY: 0.5,
                  kind: "hearts",
                  count: 45,
                });
                triggerCelebrationBurst({
                  originX: 0.5,
                  originY: 0.5,
                  kind: "petals",
                  count: 40,
                });

                flightTimerRef.current = window.setTimeout(() => {
                  setWishStage("sky");
                  triggerCelebrationBurst({
                    originX: 0.5,
                    originY: 0.2,
                    kind: "fireworks",
                    count: 65,
                  });
                }, 3400);
              }}
            >
              <label htmlFor="secret-wish-input">
                Écris ton vœu secret pour 2027 ✨
              </label>
              <div className="secret-wish-row">
                <input
                  id="secret-wish-input"
                  type="text"
                  placeholder="Mon vœu le plus cher pour 2027…"
                  value={secretWish}
                  onChange={(e) => setSecretWish(e.target.value)}
                  maxLength={140}
                />
                <button type="submit" className="primary">
                  Envoyer 🌟
                </button>
              </div>
            </form>
          )}

          {wishStage === "flying" && (
            <div className="sky-flight-stage" aria-live="polite">
              <div className="flying-letter-bundle">
                <span className="orbit-decor d1" aria-hidden="true">✨</span>
                <span className="orbit-decor d2" aria-hidden="true">🌟</span>
                <span className="orbit-decor d3" aria-hidden="true">💖</span>
                <span className="orbit-decor d4" aria-hidden="true">🌸</span>
                <span className="orbit-decor d5" aria-hidden="true">🦋</span>
                <div className="flying-envelope-card">
                  <span className="flying-envelope-icon" aria-hidden="true">💌</span>
                  <span className="flying-envelope-label">Vœu d&apos;Aminatou ✨</span>
                </div>
              </div>
              <p className="sky-flight-status">
                Envol de ta lettre vers les étoiles… 🌌
              </p>
            </div>
          )}

          {wishStage === "sky" && (
            <div className="secret-wish-sent sky-arrived-box">
              <span className="sky-arrived-icons" aria-hidden="true">
                🌌 ✨ 💌 🌟 💖
              </span>
              <p>
                Ta lettre s&apos;est envolée dans le ciel ! Elle porte ton vœu
                vers les étoiles pour que 2027 réalise tes plus beaux rêves,
                Aminatou.
              </p>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
