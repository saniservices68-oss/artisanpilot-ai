"use client";

import { useState, useEffect } from "react";

type Client = {
  nom: string;
  telephone: string;
  email: string;
  adresse: string;
};

export default function Clients() {
  const [clients, setClients] = useState<Client[]>([]);
  const [nom, setNom] = useState("");
  const [telephone, setTelephone] = useState("");
  const [email, setEmail] = useState("");
  const [adresse, setAdresse] = useState("");

  useEffect(() => {
    const data = localStorage.getItem("clients");
    if (data) setClients(JSON.parse(data));
  }, []);

  function enregistrer(liste: Client[]) {
    setClients(liste);
    localStorage.setItem("clients", JSON.stringify(liste));
  }

  function ajouter() {
    if (!nom.trim()) return;
    enregistrer([...clients, {
      nom, telephone, email, adresse
    }]);
    setNom("");
    setTelephone("");
    setEmail("");
    setAdresse("");
  }

  return (
    <main style={{ padding: 20 }}>
      <h1>Gestion des clients</h1>
      <p>ArtisanPilot AI</p>

      <div style={{ display: "grid", gap: 12 }}>
        <input placeholder="Nom du client"
          value={nom}
          onChange={e => setNom(e.target.value)} />

        <input placeholder="Téléphone"
          value={telephone}
          onChange={e => setTelephone(e.target.value)} />

        <input placeholder="Email"
          value={email}
          onChange={e => setEmail(e.target.value)} />

        <input placeholder="Adresse"
          value={adresse}
          onChange={e => setAdresse(e.target.value)} />

        <button onClick={ajouter}
          style={{
            background: "#eab308",
            color: "black",
            padding: 15,
            borderRadius: 8
          }}>
          + Ajouter un client
        </button>
      </div>

      <h2>Mes clients ({clients.length})</h2>

      {clients.map((client, i) => (
        <div key={i} style={{
          border: "1px solid #888",
          padding: 15,
          marginTop: 10,
          borderRadius: 8
        }}>
          <h3>{client.nom}</h3>
          <p>{client.telephone}</p>
          <p>{client.email}</p>
          <p>{client.adresse}</p>

          <button onClick={() =>
            enregistrer(clients.filter((_, n) => n !== i))
          }>
            Supprimer
          </button>
        </div>
      ))}
    </main>
  );
}
