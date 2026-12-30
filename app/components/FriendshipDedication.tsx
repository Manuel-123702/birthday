"use client";

import {
  CENTRAL_FRIENDSHIP_QUOTE,
  FRIENDSHIP_PILLARS,
} from "../data/celebration";

export default function FriendshipDedication() {
  return (
    <section className="friendship-section section-pad" id="amitie">
      <div className="section-heading">
        <span className="section-kicker">UNE AMITIÉ QUI COMPTE</span>
        <h2>
          BESTO <em>&amp;</em> BESTA
        </h2>
        <p>
          Deux surnoms, une complicité sincère et une amitié vraie que le
          temps ne fait que renforcer.
        </p>
      </div>

      <div className="friend-pair">
        <article className="friend-card">
          <span className="initial" aria-hidden="true">
            B
          </span>
          <h3>BESTO</h3>
          <p>Son meilleur ami.</p>
        </article>

        <div className="amp" aria-hidden="true">
          <span>✦</span>
          <strong>&amp;</strong>
          <span>✦</span>
        </div>

        <article className="friend-card friend-card-besta">
          <span className="initial" aria-hidden="true">
            B
          </span>
          <h3>BESTA</h3>
          <p>Sa meilleure amie.</p>
        </article>
      </div>

      <blockquote className="friend-quote">
        « {CENTRAL_FRIENDSHIP_QUOTE} »
      </blockquote>

      <div className="pillars-grid">
        {FRIENDSHIP_PILLARS.map((pillar) => (
          <article key={pillar.title} className="pillar-card">
            <span className="pillar-icon" aria-hidden="true">
              {pillar.icon}
            </span>
            <h3>{pillar.title}</h3>
            <p>{pillar.text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
