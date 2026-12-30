"use client";

import { useState } from "react";
import { BESTA_COMPLIMENTS } from "../data/celebration";
import { triggerCelebrationBurst } from "./CelebrationEffects";

const WISH_CARDS = [
  {
    id: "bonheur",
    icon: "🌸",
    title: "Bonheur infini",
    message:
      "Des journées douces et lumineuses, entourée de joie, de paix intérieure et de belles surprises.",
  },
  {
    id: "reussite",
    icon: "👑",
    title: "Grande réussite",
    message:
      "Que chacun de tes projets brille de succès et ouvre les portes de tes plus grands rêves.",
  },
  {
    id: "sante",
    icon: "💚",
    title: "Santé & sérénité",
    message:
      "Une santé rayonnante, une belle énergie et un cœur rempli d'apaisement toute l'année.",
  },
  {
    id: "lumiere",
    icon: "🦋",
    title: "Pas illuminés",
    message:
      "Que la grâce accompagne chaque étape de ton chemin et transforme tes espoirs en réalité.",
  },
];

export default function BirthdayCelebrationSection() {
  const [revealedIds, setRevealedIds] = useState<string[]>(["bonheur"]);
  const [complimentIdx, setComplimentIdx] = useState(0);

  const revealWish = (id: string) => {
    setRevealedIds((prev) => {
      if (prev.includes(id)) return prev;
      triggerCelebrationBurst({
        originX: 0.5,
        originY: 0.5,
        kind: "petals",
        count: 28,
      });
      return [...prev, id];
    });
  };

  const nextCompliment = () => {
    setComplimentIdx((idx) => (idx + 1) % BESTA_COMPLIMENTS.length);
    triggerCelebrationBurst({
      originX: 0.5,
      originY: 0.65,
      kind: "hearts",
      count: 20,
    });
  };

  return (
    <section className="newyear-section section-pad" id="anniversaire">
      <div className="newyear-decor" aria-hidden="true">
        <span className="firework-glyph f-left">🌸</span>
        <span className="firework-glyph f-right">🦋</span>
      </div>

      <div className="newyear-inner">
        <span className="section-kicker">UNE DOUBLE CÉLÉBRATION</span>
        <h2>
          Joyeux anniversaire,
          <br />
          <em>puis une merveilleuse année !</em>
        </h2>
        <p className="newyear-lead">
          Le 31 décembre est doublement magique : il célèbre le jour où le monde
          a reçu ton sourire, et annonce toutes les merveilles de l&apos;année à
          venir.
        </p>

        <div className="newyear-badge-row">
          <span className="date-pill">31 Décembre 2026</span>
          <span className="gold-sep" aria-hidden="true">
            ✧
          </span>
          <span className="newyear-number" aria-label="2027">
            2027
          </span>
        </div>

        <div className="wishes-grid">
          {WISH_CARDS.map((card) => {
            const isRevealed = revealedIds.includes(card.id);
            return (
              <button
                key={card.id}
                type="button"
                className={`wish-card ${isRevealed ? "is-revealed" : ""}`}
                onClick={() => revealWish(card.id)}
                aria-expanded={isRevealed}
              >
                <span className="wish-icon" aria-hidden="true">
                  {card.icon}
                </span>
                <h3>{card.title}</h3>
                {isRevealed ? (
                  <p className="wish-message">{card.message}</p>
                ) : (
                  <span className="wish-tap-hint">Découvrir ce vœu ✨</span>
                )}
              </button>
            );
          })}
        </div>

        <div className="compliment-box">
          <p className="compliment-kicker">POURQUOI AMINATOU EST UNIQUE</p>
          <p className="compliment-text" key={complimentIdx}>
            « {BESTA_COMPLIMENTS[complimentIdx]} »
          </p>
          <button
            type="button"
            className="secondary-light"
            onClick={nextCompliment}
          >
            Une autre petite vérité sur toi ✨
          </button>
        </div>
      </div>
    </section>
  );
}
