"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_PHOTOS } from "../data/celebration";

const REEL_TRANSITIONS = [
  "cc-zoom-in",
  "cc-slide-left",
  "cc-pan-up",
  "cc-flash-glow",
] as const;

export default function PhotoGallery() {
  const [reelIndex, setReelIndex] = useState(0);
  const [reelPlaying, setReelPlaying] = useState(true);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);
  const pressedOutsideRef = useRef(false);

  // Auto-advance the CapCut-style animated reel
  useEffect(() => {
    if (!reelPlaying || activeIndex !== null) return;
    const timer = window.setInterval(() => {
      setReelIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length);
    }, 3800);
    return () => window.clearInterval(timer);
  }, [reelPlaying, activeIndex]);

  const openLightbox = (idx: number) => {
    setActiveIndex(idx);
  };

  const closeLightbox = useCallback(() => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      dialog.close();
    }
    setActiveIndex(null);
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null
        ? 0
        : (prev + GALLERY_PHOTOS.length - 1) % GALLERY_PHOTOS.length
    );
  }, []);

  const showNext = useCallback(() => {
    setActiveIndex((prev) =>
      prev === null ? 0 : (prev + 1) % GALLERY_PHOTOS.length
    );
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (activeIndex !== null && !dialog.open) {
      dialog.showModal();
    } else if (activeIndex === null && dialog.open) {
      dialog.close();
    }
  }, [activeIndex]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleClose = () => {
      setActiveIndex(null);
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  useEffect(() => {
    if (activeIndex === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        showNext();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        showPrev();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeIndex, showNext, showPrev]);

  const isOutsideDialog = (e: React.PointerEvent<HTMLDialogElement>) => {
    const dialog = dialogRef.current;
    if (!dialog) return false;
    const rect = dialog.getBoundingClientRect();
    return (
      e.clientX < rect.left ||
      e.clientX > rect.right ||
      e.clientY < rect.top ||
      e.clientY > rect.bottom
    );
  };

  const currentReelPhoto = GALLERY_PHOTOS[reelIndex];
  const transitionClass =
    REEL_TRANSITIONS[reelIndex % REEL_TRANSITIONS.length];
  const currentLightboxPhoto =
    activeIndex !== null ? GALLERY_PHOTOS[activeIndex] : null;

  return (
    <section className="gallery-section section-pad" id="souvenirs">
      <div className="section-heading">
        <span className="section-kicker">SOUVENIRS EN MOUVEMENT · 11 PHOTOS</span>
        <h2>
          Nos précieux <em>souvenirs</em>
        </h2>
        <p>
          Chaque instant capturé s&apos;anime comme un film de nos plus beaux
          moments ensemble.
        </p>
      </div>

      {/* CapCut-style Animated Story / Reel Stage */}
      <div className="capcut-reel-shell">
        <div className="capcut-progress-row" aria-hidden="true">
          {GALLERY_PHOTOS.map((photo, idx) => (
            <span
              key={photo.id}
              className={`capcut-bar ${
                idx < reelIndex
                  ? "is-done"
                  : idx === reelIndex
                    ? reelPlaying
                      ? "is-active"
                      : "is-paused"
                    : ""
              }`}
            />
          ))}
        </div>

        <div className="capcut-stage">
          <div
            className="capcut-bg-blur"
            style={{ backgroundImage: `url('${currentReelPhoto.src}')` }}
            aria-hidden="true"
          />

          <div
            key={`${currentReelPhoto.id}-${reelIndex}`}
            className={`capcut-slide ${transitionClass}`}
          >
            <img
              src={currentReelPhoto.src}
              alt={currentReelPhoto.alt}
              style={{ objectPosition: currentReelPhoto.objectPosition }}
            />
          </div>

          <div className="capcut-overlay-ui">
            <div className="capcut-top-pills">
              <span className="capcut-live-pill">
                ✨ Souvenir {reelIndex + 1} / {GALLERY_PHOTOS.length}
              </span>
              <div className="capcut-btn-group">
                <button
                  type="button"
                  className="capcut-ctrl-btn"
                  onClick={() => setReelPlaying((p) => !p)}
                >
                  {reelPlaying ? "⏸ Pause" : "▶ Lecture"}
                </button>
                <button
                  type="button"
                  className="capcut-ctrl-btn"
                  onClick={() => openLightbox(reelIndex)}
                  aria-label="Agrandir la photo en plein écran"
                >
                  ⤢ Agrandir
                </button>
              </div>
            </div>

            <div className="capcut-bottom-caption">
              <button
                type="button"
                className="capcut-arrow"
                onClick={() =>
                  setReelIndex(
                    (prev) =>
                      (prev + GALLERY_PHOTOS.length - 1) % GALLERY_PHOTOS.length
                  )
                }
                aria-label="Souvenir précédent"
              >
                ‹
              </button>

              <div className="capcut-caption-text">
                <h3>{currentReelPhoto.caption}</h3>
                <p>{currentReelPhoto.subtitle}</p>
              </div>

              <button
                type="button"
                className="capcut-arrow"
                onClick={() =>
                  setReelIndex((prev) => (prev + 1) % GALLERY_PHOTOS.length)
                }
                aria-label="Souvenir suivant"
              >
                ›
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Unified Animated Thumbnail Strip / Grid of all 11 photos */}
      <div className="gallery-grid gallery-unified-grid">
        {GALLERY_PHOTOS.map((photo, index) => (
          <button
            type="button"
            key={photo.id}
            className={`photo-card ${reelIndex === index ? "is-reel-current" : ""}`}
            style={{ "--card-index": index } as React.CSSProperties}
            onClick={() => {
              setReelIndex(index);
              openLightbox(index);
            }}
            aria-label={`Agrandir : ${photo.caption}`}
          >
            <div className="photo-frame">
              <img
                src={photo.src}
                alt={photo.alt}
                loading="lazy"
                style={{ objectPosition: photo.objectPosition }}
              />
              <span className="photo-badge">{photo.badge}</span>
              <span className="photo-zoom-hint" aria-hidden="true">
                ⤢
              </span>
            </div>
            <div className="photo-meta">
              <span className="photo-caption">{photo.caption}</span>
            </div>
          </button>
        ))}
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox-dialog"
        aria-labelledby="lightbox-title"
        {...({ closedby: "any" } as Record<string, string>)}
        onPointerDown={(e) => {
          pressedOutsideRef.current = isOutsideDialog(e);
        }}
        onPointerUp={(e) => {
          if (pressedOutsideRef.current && isOutsideDialog(e)) {
            closeLightbox();
          }
          pressedOutsideRef.current = false;
        }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
          const diff = endX - touchStartX.current;
          if (diff > 50) showPrev();
          else if (diff < -50) showNext();
          touchStartX.current = null;
        }}
      >
        {currentLightboxPhoto && activeIndex !== null && (
          <div className="lightbox-inner">
            <header className="lightbox-header">
              <span className="lightbox-counter">
                Souvenir {activeIndex + 1} / {GALLERY_PHOTOS.length}
              </span>
              <button
                type="button"
                className="lightbox-close"
                onClick={closeLightbox}
                aria-label="Fermer la photo agrandie"
                autoFocus
              >
                ×
              </button>
            </header>

            <div className="lightbox-stage">
              <button
                type="button"
                className="lightbox-nav lightbox-prev"
                onClick={showPrev}
                aria-label="Photo précédente"
              >
                ‹
              </button>

              <figure className="lightbox-figure">
                <img
                  src={currentLightboxPhoto.src}
                  alt={currentLightboxPhoto.alt}
                />
                <figcaption>
                  <h1 id="lightbox-title">{currentLightboxPhoto.caption}</h1>
                  <p>{currentLightboxPhoto.subtitle}</p>
                </figcaption>
              </figure>

              <button
                type="button"
                className="lightbox-nav lightbox-next"
                onClick={showNext}
                aria-label="Photo suivante"
              >
                ›
              </button>
            </div>
          </div>
        )}
      </dialog>
    </section>
  );
}
