"use client";

import { useState } from "react";

export default function Factures() {
  const [numero, setNumero] = useState("FAC-2026-001");
  const [date, setDate] = useState(
    new Date().toLocaleDateString("sv-SE")
  );
  const [entreprise, setEntreprise] = useState("");
  const [client, setClient] = useState("");
  const [adresse, setAdresse] = useState("");
  const [siret, setSiret] = useState("");
  const [echeance, setEcheance] = useState("");
  const [tva, setTva] = useState(20);

  const [lignes, setLignes] = useState([
    { description: "", quantite: 1, prix: 0 }
  ]);

  const ht = lignes.reduce(
    (total, l) => total + l.quantite * l.prix, 0
  );

  const montantTva = ht * tva / 100;
  const ttc = ht + montantTva;

  const euro = (n: number) =>
    n.toLocaleString("fr-FR", {
      style: "currency",
      currency: "EUR"
    });

  function modifier(
    index: number,
    champ: string,
    valeur: string | number
  ) {
    setLignes(lignes.map((l, i) =>
      i === index ? { ...l, [champ]: valeur } : l
    ));
  }

  return (
    <main className="facture">
      <style>{`
        .facture {
          max-width: 900px;
          margin: 20px auto;
          padding: 25px;
          background: white;
          color: #111;
          font-family: Arial, sans-serif;
        }
        .facture input, .facture select {
          width: 100%;
          padding: 10px;
          margin: 6px 0 15px;
          border: 1px solid #ccc;
          border-radius: 6px;
          background: white;
          color: black;
          box-sizing: border-box;
        }
        .facture button {
          background: #111827;
          color: white;
          padding: 12px 18px;
          border: 0;
          border-radius: 6px;
          margin: 5px;
          cursor: pointer;
        }
        .facture table {
          width: 100%;
          border-collapse: collapse;
        }
        .facture td, .facture th {
          padding: 6px;
          border-bottom: 1px solid #ddd;
        }
        .totaux {
          text-align: right;
          margin-top: 25px;
        }
        @media print {
          .no-print, nav, header, aside {
            display: none !important;
          }
          .facture input, .facture select {
            border: none;
            padding: 0;
          }
          .facture {
            margin: 0;
            padding: 0;
          }
        }
      `}</style>

      <h1>FACTURE</h1>
      <p>ArtisanPilot AI</p>

      <label>Numéro de facture</label>
      <input value={numero}
        onChange={e => setNumero(e.target.value)} />

      <label>Date de facturation</label>
      <input type="date" value={date}
        onChange={e => setDate(e.target.value)} />

      <h2>Entreprise</h2>

      <label>Nom et adresse de l'entreprise</label>
      <input value={entreprise}
        onChange={e => setEntreprise(e.target.value)} />

      <label>SIRET</label>
      <input value={siret}
        onChange={e => setSiret(e.target.value)} />

      <h2>Client</h2>

      <label>Nom du client</label>
      <input value={client}
        onChange={e => setClient(e.target.value)} />

      <label>Adresse du client</label>
      <input value={adresse}
        onChange={e => setAdresse(e.target.value)} />

      <h2>Prestations</h2>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Qté</th>
            <th>Prix HT</th>
            <th>Total HT</th>
            <th className="no-print"></th>
          </tr>
        </thead>
        <tbody>
          {lignes.map((l, i) => (
            <tr key={i}>
              <td>
                <input value={l.description}
                  onChange={e => modifier(
                    i, "description", e.target.value
                  )} />
              </td>
              <td>
                <input type="number" min="0"
                  value={l.quantite}
                  onChange={e => modifier(
                    i, "quantite", Number(e.target.value)
                  )} />
              </td>
              <td>
                <input type="number" min="0" step="0.01"
                  value={l.prix}
                  onChange={e => modifier(
                    i, "prix", Number(e.target.value)
                  )} />
              </td>
              <td>{euro(l.quantite * l.prix)}</td>
              <td className="no-print">
                <button onClick={() =>
                  setLignes(lignes.filter(
                    (_, index) => index !== i
                  ))
                }>X</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      <button className="no-print" onClick={() =>
        setLignes([...lignes, {
          description: "",
          quantite: 1,
          prix: 0
        }])
      }>
        + Ajouter une prestation
      </button>

      <h2>TVA</h2>

      <select value={tva}
        onChange={e => setTva(Number(e.target.value))}>
        <option value={0}>0 %</option>
        <option value={5.5}>5,5 %</option>
        <option value={10}>10 %</option>
        <option value={20}>20 %</option>
      </select>

      <div className="totaux">
        <p>Total HT : {euro(ht)}</p>
        <p>TVA : {euro(montantTva)}</p>
        <h2>Total TTC : {euro(ttc)}</h2>
      </div>

      <label>Date limite de paiement</label>
      <input type="date" value={echeance}
        onChange={e => setEcheance(e.target.value)} />

      <button className="no-print"
        onClick={() => window.print()}>
        Imprimer / Enregistrer en PDF
      </button>

      <a className="no-print" href="/">
        Retour à l'accueil
      </a>
    </main>
  );
}
