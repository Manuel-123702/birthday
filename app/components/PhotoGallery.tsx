"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { GALLERY_PHOTOS, PhotoItem } from "../data/celebration";

type FilterType = "all" | "groupe" | "portrait";

export default function PhotoGallery() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [slideshow, setSlideshow] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const touchStartX = useRef<number | null>(null);
  const pressedOutsideRef = useRef(false);

  const visiblePhotos =
    filter === "all"
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === filter);

  const openLightbox = (photo: PhotoItem) => {
    const idx = GALLERY_PHOTOS.findIndex((p) => p.id === photo.id);
    setSlideshow(false);
    setActiveIndex(idx >= 0 ? idx : 0);
  };

  const closeLightbox = useCallback(() => {
    setSlideshow(false);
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
      setSlideshow(false);
      setActiveIndex(null);
    };

    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, []);

  useEffect(() => {
    if (!slideshow || activeIndex === null) return;
    const timer = window.setInterval(() => {
      showNext();
    }, 3500);
    return () => window.clearInterval(timer);
  }, [slideshow, activeIndex, showNext]);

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

  const currentPhoto =
    activeIndex !== null ? GALLERY_PHOTOS[activeIndex] : null;

  return (
    <section className="gallery-section section-pad" id="souvenirs">
      <div className="section-heading">
        <span className="section-kicker">ALBUM SOUVENIRS &amp; PORTRAITS</span>
        <h2>
          Nos petits <em>souvenirs</em>
        </h2>
        <p>
          Deux photos de groupe pour chérir notre complicité et trois portraits
          rayonnants pour célébrer ton charme et ta lumière, Aminatou.
        </p>

        <div className="gallery-filters" role="group" aria-label="Filtrer la galerie">
          <button
            type="button"
            className={`filter-pill ${filter === "all" ? "is-active" : ""}`}
            onClick={() => setFilter("all")}
          >
            Tous (5)
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === "groupe" ? "is-active" : ""}`}
            onClick={() => setFilter("groupe")}
          >
            Souvenirs de groupe (2)
          </button>
          <button
            type="button"
            className={`filter-pill ${filter === "portrait" ? "is-active" : ""}`}
            onClick={() => setFilter("portrait")}
          >
            Portraits d&apos;Aminatou (3)
          </button>
        </div>
      </div>

      <div className="gallery-grid">
        {visiblePhotos.map((photo, index) => (
          <button
            type="button"
            key={photo.id}
            className={`photo-card photo-card-${photo.category}`}
            style={{ "--card-index": index } as React.CSSProperties}
            onClick={() => openLightbox(photo)}
            aria-label={`Agrandir la photo : ${photo.caption}`}
          >
            <span className="photo-tape" aria-hidden="true" />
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
              <span className="photo-subtitle">{photo.subtitle}</span>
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
        {currentPhoto && activeIndex !== null && (
          <div className="lightbox-inner">
            <header className="lightbox-header">
              <span className="lightbox-counter">
                {currentPhoto.badge} · {activeIndex + 1} /{" "}
                {GALLERY_PHOTOS.length}
              </span>
              <div className="lightbox-header-actions">
                <button
                  type="button"
                  className="lightbox-slideshow-btn"
                  onClick={() => setSlideshow((s) => !s)}
                >
                  {slideshow ? "⏸ Pause diaporama" : "▶ Diaporama"}
                </button>
                <button
                  type="button"
                  className="lightbox-close"
                  onClick={closeLightbox}
                  aria-label="Fermer la photo agrandie"
                  autoFocus
                >
                  ×
                </button>
              </div>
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
                <img src={currentPhoto.src} alt={currentPhoto.alt} />
                <figcaption>
                  <h1 id="lightbox-title">{currentPhoto.caption}</h1>
                  <p>{currentPhoto.subtitle}</p>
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
