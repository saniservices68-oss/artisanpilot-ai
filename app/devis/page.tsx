
"use client";

import { useState } from "react";

export default function Devis() {
  const [numero, setNumero] = useState("DEV-2026-001");
  const [date, setDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [client, setClient] = useState("");
  const [adresse, setAdresse] = useState("");
  const [telephone, setTelephone] = useState("");
  const [chantier, setChantier] = useState("");
  const [tva, setTva] = useState(10);
  const [validite, setValidite] = useState("30 jours");
  const [paiement, setPaiement] = useState(
    "À définir avec le client"
  );
  const [lignes, setLignes] = useState([
    { description: "", quantite: 1, prix: 0 },
  ]);

  const ht = lignes.reduce(
    (total, l) => total + l.quantite * l.prix,
    0
  );

  const montantTva = ht * tva / 100;
  const ttc = ht + montantTva;

  const euro = (n: number) =>
    n.toLocaleString("fr-FR", {
      style: "currency",
      currency: "EUR",
    });

  function modifier(
    index: number,
    champ: string,
    valeur: string | number
  ) {
    setLignes((anciennes) =>
      anciennes.map((ligne, i) =>
        i === index
          ? { ...ligne, [champ]: valeur }
          : ligne
      )
    );
  }

  function ajouter() {
    setLignes([
      ...lignes,
      { description: "", quantite: 1, prix: 0 },
    ]);
  }

  function supprimer(index: number) {
    setLignes(lignes.filter((_, i) => i !== index));
  }

  return (
    <main className="page">
      <style>{`
        * { box-sizing: border-box; }

        .page {
          background: #eeeeee;
          padding: 15px;
          color: #171717;
          font-family: Arial, sans-serif;
          min-height: 100vh;
        }

        .devis {
          background: white;
          max-width: 794px;
          margin: auto;
          padding: 28px;
          min-height: 1000px;
        }

        .entete {
          background: #ffcc00;
          padding: 22px;
          border-bottom: 6px solid black;
          margin-bottom: 25px;
        }

        h1 {
          font-size: 28px;
          margin: 0 0 8px;
          font-weight: 900;
        }

        h2 {
          font-size: 19px;
          margin: 20px 0 12px;
        }

        p {
          font-size: 13px;
          margin: 5px 0;
        }

        .colonnes {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }

        label {
          display: block;
          font-size: 12px;
          font-weight: bold;
          margin-top: 10px;
        }

        input, textarea, select {
          width: 100%;
          border: 1px solid #cccccc;
          border-radius: 4px;
          padding: 8px;
          margin: 4px 0;
          background: white;
          color: black;
          font-size: 13px;
          font-family: inherit;
        }

        textarea {
          resize: vertical;
          min-height: 55px;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          margin-top: 15px;
          font-size: 12px;
        }

        th {
          background: #171717;
          color: white;
          padding: 10px 5px;
        }

        td {
          border-bottom: 1px solid #dddddd;
          padding: 5px;
          vertical-align: middle;
        }

        button {
          border: none;
          border-radius: 5px;
          background: #ffcc00;
          color: black;
          font-weight: bold;
          padding: 12px;
          margin: 8px 0;
          cursor: pointer;
        }

        .supprimer {
          background: #b91c1c;
          color: white;
          padding: 7px;
        }

        .totaux {
          max-width: 310px;
          margin: 25px 0 25px auto;
        }

        .total-ligne {
          display: flex;
          justify-content: space-between;
          padding: 10px;
          border-bottom: 1px solid #dddddd;
          font-size: 14px;
        }

        .ttc {
          background: #ffcc00;
          font-size: 19px;
          font-weight: bold;
        }

        .signature {
          border: 1px solid #999999;
          min-height: 125px;
          padding: 15px;
          margin-top: 25px;
          break-inside: avoid;
        }

        .pied {
          border-top: 3px solid #ffcc00;
          margin-top: 30px;
          padding-top: 12px;
          text-align: center;
          font-size: 11px;
        }

        .imprimer {
          display: block;
          width: 100%;
          max-width: 794px;
          margin: 15px auto;
          background: black;
          color: white;
          font-size: 16px;
        }

        @media screen and (max-width: 600px) {
          .devis { padding: 12px; }
          .colonnes { grid-template-columns: 1fr; }
          .page { padding: 5px; }
          td { padding: 3px; }
          h1 { font-size: 23px; }
        }

        @page {
          size: A4;
          margin: 12mm;
        }

        @media print {
          body { margin: 0; }

          body * { visibility: hidden; }

          #document-devis,
          #document-devis * {
            visibility: visible;
          }

          #document-devis {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            max-width: none;
            min-height: auto;
            padding: 0;
            margin: 0;
          }

          .no-print {
            display: none !important;
          }

          input, textarea, select {
            border: none;
            padding: 2px;
            appearance: none;
            background: transparent;
          }

          .colonnes {
            grid-template-columns: 1fr 1fr;
          }

          tr, .totaux, .signature {
            break-inside: avoid;
          }

          * {
            -webkit-print-color-adjust: exact;
            print-color-adjust: exact;
          }
        }
      `}</style>

      <button
        className="imprimer no-print"
        onClick={() => window.print()}
      >
        Imprimer / Enregistrer en PDF
      </button>

      <section id="document-devis" className="devis">
        <header className="entete">
          <h1>SANI-SERVICES68</h1>
          <strong>Plomberie & Rénovation</strong>
          <p>Salle de bain clé en main</p>
          <p>Neuf et rénovation</p>
        </header>

        <div className="colonnes">
          <div>
            <strong>SANI-SERVICES68</strong>
            <p>7 rue Jacques d&apos;Alsace</p>
            <p>68190 Ensisheim</p>
            <p>Tél. : 06 83 94 59 80</p>
            <p>Saniservices68@gmail.com</p>
            <p>SIRET : 809 512 973 00029</p>
          </div>

          <div>
            <h2>DEVIS</h2>

            <label>Numéro de devis</label>
            <input
              value={numero}
              onChange={(e) => setNumero(e.target.value)}
            />

            <label>Date</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />

            <label>Validité du devis</label>
            <input
              value={validite}
              onChange={(e) => setValidite(e.target.value)}
            />
          </div>
        </div>

        <h2>Informations client</h2>

        <label>Nom du client</label>
        <input
          placeholder="Nom et prénom"
          value={client}
          onChange={(e) => setClient(e.target.value)}
        />

        <label>Adresse du client</label>
        <textarea
          value={adresse}
          onChange={(e) => setAdresse(e.target.value)}
        />

        <label>Téléphone</label>
        <input
          value={telephone}
          onChange={(e) => setTelephone(e.target.value)}
        />

        <label>Adresse du chantier</label>
        <input
          value={chantier}
          onChange={(e) => setChantier(e.target.value)}
        />

        <h2>Détail des travaux</h2>

        <table>
          <thead>
            <tr>
              <th style={{ width: "46%" }}>Désignation</th>
              <th style={{ width: "12%" }}>Qté</th>
              <th style={{ width: "20%" }}>PU HT</th>
              <th>Total HT</th>
              <th className="no-print"></th>
            </tr>
          </thead>

          <tbody>
            {lignes.map((ligne, index) => (
              <tr key={index}>
                <td>
                  <textarea
                    placeholder="Description des travaux"
                    value={ligne.description}
                    onChange={(e) =>
                      modifier(
                        index,
                        "description",
                        e.target.value
                      )
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={ligne.quantite}
                    onChange={(e) =>
                      modifier(
                        index,
                        "quantite",
                        Number(e.target.value)
                      )
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={ligne.prix}
                    onChange={(e) =>
                      modifier(
                        index,
                        "prix",
                        Number(e.target.value)
                      )
                    }
                  />
                </td>

                <td>
                  {euro(ligne.quantite * ligne.prix)}
                </td>

                <td className="no-print">
                  <button
                    className="supprimer"
                    onClick={() => supprimer(index)}
                  >
                    X
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className="no-print" onClick={ajouter}>
          + Ajouter une prestation
        </button>

        <div className="totaux">
          <label>Taux de TVA</label>

          <select
            value={tva}
            onChange={(e) => setTva(Number(e.target.value))}
          >
            <option value={0}>0 %</option>
            <option value={5.5}>5,5 %</option>
            <option value={10}>10 %</option>
            <option value={20}>20 %</option>
          </select>

          <div className="total-ligne">
            <span>Total HT</span>
            <strong>{euro(ht)}</strong>
          </div>

          <div className="total-ligne">
            <span>TVA ({tva} %)</span>
            <strong>{euro(montantTva)}</strong>
          </div>

          <div className="total-ligne ttc">
            <span>Total TTC</span>
            <span>{euro(ttc)}</span>
          </div>
        </div>

        <h2>Conditions de règlement</h2>

        <textarea
          value={paiement}
          onChange={(e) => setPaiement(e.target.value)}
        />

        <div className="signature">
          <strong>Bon pour accord</strong>
          <p>Date et signature du client :</p>
        </div>

        <footer className="pied">
          SANI-SERVICES68 — Plomberie et rénovation
          <br />
          06 83 94 59 80 — Saniservices68@gmail.com
          <br />
          Merci pour votre confiance.
        </footer>
      </section>
    </main>
  );
}
