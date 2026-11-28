"use client";
"use client";

import { useState } from "react";

export default function Home() {
  const [page, setPage] = useState("");

  const modules = [
    "👥 Gestion des clients",
    "📄 Devis et factures",
    "📅 Planning des chantiers",
    "🤖 Assistant IA",
  ];

  return (
    <main style={{
      background: "#111827",
      color: "white",
      minHeight: "100vh",
      padding: "25px",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#38bdf8" }}>
        ArtisanPilot AI
      </h1>

      {!page ? (
        <>
          <p>Votre assistant intelligent pour artisans</p>

          {modules.map((module) => (
            <button
              key={module}
              onClick={() => setPage(module)}
              style={{
                display: "block",
                width: "100%",
                padding: "22px",
                marginTop: "15px",
                background: "#1f2937",
                color: "white",
                border: "1px solid #38bdf8",
                borderRadius: "12px",
                fontSize: "18px",
                cursor: "pointer"
              }}
            >
              {module}
            </button>
          ))}
        </>
      ) : (
        <>
          <button
            onClick={() => setPage("")}
            style={{
              padding: "12px",
              background: "#38bdf8",
              border: "none",
              borderRadius: "8px",
              color: "#111827"
            }}
          >
            ← Retour au tableau de bord
          </button>

          <h2>{page}</h2>
          <p>Bienvenue dans votre espace de gestion.</p>
          <p>Module en cours de développement.</p>
        </>
      )}
    </main>
  );
}

import { useState } from "react";

export default function Home() {
  const [page, setPage] = useState("");

  const modules = [
    "👥 Gestion des clients",
    "📄 Devis et factures",
    "📅 Planning des chantiers",
    "🤖 Assistant IA",
  ];

  return (
    <main style={{
      background: "#111827",
      color: "white",
      minHeight: "100vh",
      padding: "25px",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#38bdf8" }}>
        ArtisanPilot AI
      </h1>

      {!page ? (
        <>
          <p>Votre assistant intelligent pour artisans</p>

          {modules.map((module) => (
            <button
              key={module}
              onClick={() => setPage(module)}
              style={{
                display: "block",
                width: "100%",
                padding: "22px",
                marginTop: "15px",
                background: "#1f2937",
                color: "white",
                border: "1px solid #38bdf8",
                borderRadius: "12px",
                fontSize: "18px",
                cursor: "pointer"
              }}
            >
              {module}
            </button>
          ))}
        </>
      ) : (
        <>
          <button
            onClick={() => setPage("")}
            style={{
              padding: "12px",
              background: "#38bdf8",
              border: "none",
              borderRadius: "8px",
              color: "#111827"
            }}
          >
            ← Retour au tableau de bord
          </button>

          <h2>{page}</h2>
          <p>Bienvenue dans votre espace de gestion.</p>
          <p>Module en cours de développement.</p>
        </>
      )}
    </main>
  );
}
