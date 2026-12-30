import Link from "next/link";

export default function NotFound() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center",
        background: "linear-gradient(145deg, #0d6e5d, #a6436d)",
        color: "#ffffff",
      }}
    >
      <div>
        <h1 style={{ fontFamily: "Playfair Display, Georgia, serif", fontSize: "2.4rem" }}>
          Page introuvable
        </h1>
        <p style={{ marginBottom: "1.5rem" }}>
          Retournons à la surprise d&apos;anniversaire d&apos;Aminatou Cheou.
        </p>
        <Link
          href="/"
          style={{
            display: "inline-block",
            padding: "0.75rem 1.5rem",
            borderRadius: "999px",
            background: "#fae5aa",
            color: "#2c1e26",
            fontWeight: 700,
            textDecoration: "none",
          }}
        >
          Retour à l&apos;accueil 🎂
        </Link>
      </div>
    </main>
  );
}

