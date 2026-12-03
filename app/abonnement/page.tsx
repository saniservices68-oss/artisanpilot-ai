"use client";

import { useState } from "react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

export default function Abonnement() {
  const [chargement, setChargement] = useState(false);

  async function abonner() {
    setChargement(true);

    try {
      const { data: { session } } =
        await supabase.auth.getSession();

      if (!session) {
        window.location.href = "/login";
        return;
      }

      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      const data = await res.json();

      if (res.ok && data.url) {
        window.location.href = data.url;
      } else {
        alert(data.error || "Erreur Stripe");
      }
    } catch {
      alert("Impossible de lancer le paiement");
    } finally {
      setChargement(false);
    }
  }

  return (
    <div style={{ padding: 30, textAlign: "center" }}>
      <h1>ArtisanPilot AI</h1>
      <h2>Abonnement PRO</h2>

      <h2>19,90 € / mois</h2>

      <p>Devis, factures et commande vocale.</p>

      <button
        onClick={abonner}
        disabled={chargement}
        style={{
          background: "#facc15",
          color: "#000",
          padding: "15px 30px",
          border: "none",
          borderRadius: 10,
          fontWeight: "bold",
          cursor: "pointer",
        }}
      >
        {chargement ? "Chargement..." : "S'abonner"}
      </button>

      <p>
        <a href="/devis">Retour aux devis</a>
      </p>
    </div>
  );
}
