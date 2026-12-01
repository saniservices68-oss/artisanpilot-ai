
"use client";

import { useState } from "react";
import { supabase } from "../../lib/supabase";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");

  async function connexion() {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage("Email ou mot de passe incorrect.");
    } else {
      window.location.href = "/devis";
    }
  }

  async function inscription() {
    if (!email || password.length < 6) {
      setMessage("Renseignez un email et un mot de passe de 6 caractères minimum.");
      return;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) {
      setMessage(error.message);
    } else if (data.session) {
      window.location.href = "/devis";
    } else {
      setMessage("Vérifiez votre boîte email pour confirmer votre inscription.");
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#111111",
      color: "white",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: 20
    }}>
      <div style={{
        width: "100%",
        maxWidth: 400,
        padding: 30,
        background: "#222222",
        borderRadius: 16
      }}>
        <h1 style={{ color: "#facc15" }}>
          ArtisanPilot AI
        </h1>

        <h2>Bienvenue</h2>
        <p>Vos devis et factures professionnels</p>

        <input
          type="email"
          placeholder="Adresse email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: "100%",
            padding: 12,
            marginBottom: 15,
            borderRadius: 8,
            color: "#111",
            background: "white",
            boxSizing: "border-box"
          }}
        />

        <input
          type="password"
          placeholder="Mot de passe"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={{
            width: "100%",
            padding: 12,
            marginBottom: 15,
            borderRadius: 8,
            color: "#111",
            background: "white",
            boxSizing: "border-box"
          }}
        />

        <button
          onClick={connexion}
          style={{
            width: "100%",
            padding: 14,
            background: "#facc15",
            color: "black",
            fontWeight: "bold",
            borderRadius: 8,
            marginBottom: 12
          }}
        >
          Se connecter
        </button>

        <button
          onClick={inscription}
          style={{
            width: "100%",
            padding: 14,
            background: "white",
            color: "black",
            fontWeight: "bold",
            borderRadius: 8
          }}
        >
          Créer un compte
        </button>

        <p>{message}</p>
      </div>
    </div>
  );
}
