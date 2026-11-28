"use client";

import { useState, useEffect } from "react";

type Devis = {
  id: number;
  client: string;
  description: string;
  montant: number;
  tva: number;
};

export default function DevisPage() {
  const [devis, setDevis] = useState<Devis[]>([]);
  const [client, setClient] = useState("");
  const [description, setDescription] = useState("");
  const [montant, setMontant] = useState("");
  const [tva, setTva] = useState("20");

  useEffect(() => {
    const data = localStorage.getItem("devis");
    if (data) setDevis(JSON.parse(data));
  }, []);

  function ajouterDevis() {
    if (!client.trim() || !description.trim() ||
        !montant || Number(montant) <= 0) return;

    const liste = [...devis, {
      id: Date.now(),
      client,
      description,
      montant: Number(montant),
      tva: Number(tva)
    }];

    setDevis(liste);
    localStorage.setItem("devis", JSON.stringify(liste));
    setClient("");
    setDescription("");
    setMontant("");
  }

  function supprimer(id: number) {
    const liste = devis.filter(d => d.id !== id);
    setDevis(liste);
    localStorage.setItem("devis", JSON.stringify(liste));
  }

  return (
    <main style={{
      padding: 20,
      maxWidth: 800,
      margin: "auto"
    }}>
      <a href="/">← Tableau de bord</a>

      <h1>Gestion des devis</h1>

      <div style={{
        display: "grid",
        gap: 12,
        padding: 20,
        border: "1px solid #ccc",
        borderRadius: 12
      }}>
        <h2>Nouveau devis</h2>

        <input
          placeholder="Nom du client"
          value={client}
          onChange={e => setClient(e.target.value)}
        />

        <textarea
          placeholder="Description des travaux"
          value={description}
          onChange={e => setDescription(e.target.value)}
        />

        <input
          type="number"
          min="0"
          step="0.01"
          placeholder="Montant HT en euros"
          value={montant}
          onChange={e => setMontant(e.target.value)}
        />

        <label>Taux de TVA</label>

        <select
          value={tva}
          onChange={e => setTva(e.target.value)}
        >
          <option value="20">20 %</option>
          <option value="10">10 %</option>
          <option value="5.5">5,5 %</option>
          <option value="0">0 %</option>
        </select>

        <p>
          Total TTC : {
            (Number(montant) *
            (1 + Number(tva) / 100)).toFixed(2)
          } €
        </p>

        <button
          onClick={ajouterDevis}
          style={{
            background: "#2563eb",
            color: "white",
            padding: 15,
            borderRadius: 8
          }}
        >
          Enregistrer le devis
        </button>
      </div>

      <h2>Mes devis ({devis.length})</h2>

      {devis.map(d => (
        <div key={d.id} style={{
          border: "1px solid #ccc",
          padding: 15,
          marginTop: 12,
          borderRadius: 10
        }}>
          <h3>{d.client}</h3>
          <p>{d.description}</p>
          <p>HT : {d.montant.toFixed(2)} €</p>
          <p>TVA : {d.tva} %</p>
          <strong>
            TTC : {
              (d.montant *
              (1 + d.tva / 100)).toFixed(2)
            } €
          </strong>

          <p>
            <button
              onClick={() => supprimer(d.id)}
              style={{ color: "red" }}
            >
              Supprimer
            </button>
          </p>
        </div>
      ))}
    </main>
  );
}
