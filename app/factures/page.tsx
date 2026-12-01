
"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
type Ligne = {
  description: string;
  quantite: number;
  prix: number;
};

type Facture = {
  numero: string;
  date: string;
  echeance: string;
  entreprise: string;
  adresseEntreprise: string;
  siret: string;
  tvaIntracom: string;
  client: string;
  adresseClient: string;
  lignes: Ligne[];
  tva: number;
  exoneration: string;
  paiement: string;
  logo: string;
};

const euro = (n: number) =>
  n.toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR",
  });

const jour = () =>
  new Date().toLocaleDateString("sv-SE");

function nouvelle(numero = 1): Facture {
  return {
    numero: `FAC-${new Date().getFullYear()}-${String(numero).padStart(3, "0")}`,
    date: jour(),
    echeance: jour(),
    entreprise: "",
    adresseEntreprise: "",
    siret: "",
    tvaIntracom: "",
    client: "",
    adresseClient: "",
    lignes: [
      { description: "", quantite: 1, prix: 0 },
    ],
    tva: 20,
    exoneration: "",
    paiement: "Virement bancaire",
    logo: "",
  };
}

export default function Factures() {
  const [f, setF] = useState<Facture>(nouvelle());
  const [archives, setArchives] = useState<Facture[]>([]);
  const [pret, setPret] = useState(false);

  useEffect(() => {
    try {
      const liste = JSON.parse(
        localStorage.getItem("artisan-factures-v2") || "[]"
      );
      setArchives(liste);
      const transfert = sessionStorage.getItem(
        "devis-vers-facture"
      );

      if (transfert) {
        const d = JSON.parse(transfert);

        const max = Math.max(
          0,
          ...liste.map((x: Facture) =>
            Number(x.numero.split("-").pop()) || 0
          )
        );

        setF({
          ...nouvelle(max + 1),
          ...d,
          numero: nouvelle(max + 1).numero,
          date: jour(),
          echeance: jour(),
        });

        sessionStorage.removeItem(
          "devis-vers-facture"
        );

        setPret(true);
        return;
      }



      const brouillon = localStorage.getItem(
        "artisan-facture-brouillon-v2"
      );

      if (brouillon) {
        setF(JSON.parse(brouillon));
      } else {
        const max = Math.max(
          0,
          ...liste.map((x: Facture) =>
            Number(x.numero.split("-").pop()) || 0
          )
        );
        setF(nouvelle(max + 1));
      }
    } catch {
      alert("Impossible de charger les factures.");
    }
    setPret(true);
  }, []);

  useEffect(() => {
    if (pret) {
      try {
        localStorage.setItem(
          "artisan-facture-brouillon-v2",
          JSON.stringify(f)
        );
      } catch {
        console.error("Sauvegarde impossible");
      }
    }
  }, [f, pret]);

  function modifier<K extends keyof Facture>(
    cle: K,
    valeur: Facture[K]
  ) {
    setF((ancien) => ({
      ...ancien,
      [cle]: valeur,
    }));
  }

  function modifierLigne(
    index: number,
    valeurs: Partial<Ligne>
  ) {
    modifier(
      "lignes",
      f.lignes.map((l, i) =>
        i === index ? { ...l, ...valeurs } : l
      )
    );
  }

  const arr = (n: number) =>
    Math.round((n + Number.EPSILON) * 100) / 100;

  const ht = arr(
    f.lignes.reduce(
      (s, l) => s + arr(l.quantite * l.prix),
      0
    )
  );

  const montantTVA = arr(ht * f.tva / 100);
  const ttc = arr(ht + montantTVA);

  async function sauvegarder() {
    if (
      !f.entreprise.trim() ||
      !f.client.trim() ||
      !f.siret.trim() ||
      !f.adresseEntreprise.trim() ||
      !f.adresseClient.trim() ||
      f.lignes.some(
        (l) => !l.description.trim() ||
          l.quantite <= 0 || l.prix < 0
      )
    ) {
      alert("Complétez les informations obligatoires.");
      return;
    }

    if (archives.some((a) => a.numero === f.numero)) {
      alert("Cette facture est déjà enregistrée.");
      return;
    }

    const liste = [...archives, f];

    try {
      
const { data: { user }, error: authError } =
  await supabase.auth.getUser();

if (authError || !user) {
  alert("Vous devez être connecté.");
  return;
}

const { error } = await supabase
  .from("invoices")
  .insert({
    user_id: user.id,
    invoice_data: f
  });

if (error) throw error;

localStorage.setItem(
        "artisan-factures-v2",
        JSON.stringify(liste)
      );
      setArchives(liste);
      alert("Facture enregistrée !");
    
      } catch (error: any) {
  alert("Erreur : " + error.message);
    }
  }

  function creer() {
    const max = Math.max(
      0,
      ...archives.map(
        (a) => Number(a.numero.split("-").pop()) || 0
      )
    );

    setF({
      ...nouvelle(max + 1),
      entreprise: f.entreprise,
      adresseEntreprise: f.adresseEntreprise,
      siret: f.siret,
      tvaIntracom: f.tvaIntracom,
      logo: f.logo,
      tva: f.tva,
      exoneration: f.exoneration,
      paiement: f.paiement,
    });
  }

  const verrouille = archives.some(
    (a) => a.numero === f.numero
  );

  return (
    <main className="factures">
      <div className="outils no-print">
        <h1>ArtisanPilot AI — Factures</h1>

        <div className="actions">
          <button onClick={creer}>
            Nouvelle facture
          </button>

          <button
            onClick={sauvegarder}
            disabled={verrouille || !pret}
          >
            Enregistrer
          </button>

          <button onClick={() => window.print()}>
            Imprimer / PDF
          </button>
        </div>

        <select
          value=""
          onChange={(e) => {
            const a = archives.find(
              (x) => x.numero === e.target.value
            );
            if (a) setF(a);
          }}
        >
          <option value="">
            Factures enregistrées ({archives.length})
          </option>

          {archives.map((a) => (
            <option key={a.numero} value={a.numero}>
              {a.numero} — {a.client}
            </option>
          ))}
        </select>

        {verrouille && (
          <p>Facture enregistrée — lecture seule.</p>
        )}
      </div>

      <fieldset
        className="formulaire no-print"
        disabled={verrouille}
      >
        <h2>Informations de facturation</h2>

        <label>Logo de l'entreprise</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => {
            const fichier = e.target.files?.[0];
            if (!fichier) return;

            if (fichier.size > 1000000) {
              alert("Choisissez un logo inférieur à 1 Mo.");
              return;
            }

            const lecteur = new FileReader();
            lecteur.onload = () =>
              modifier("logo", String(lecteur.result));
            lecteur.readAsDataURL(fichier);
          }}
        />

        <label>Nom de l'entreprise</label>
        <input
          value={f.entreprise}
          onChange={(e) =>
            modifier("entreprise", e.target.value)
          }
        />

        <label>Adresse de l'entreprise</label>
        <textarea
          value={f.adresseEntreprise}
          onChange={(e) =>
            modifier("adresseEntreprise", e.target.value)
          }
        />

        <label>SIRET</label>
        <input
          value={f.siret}
          onChange={(e) =>
            modifier("siret", e.target.value)
          }
        />

        <label>Numéro de TVA intracommunautaire</label>
        <input
          value={f.tvaIntracom}
          onChange={(e) =>
            modifier("tvaIntracom", e.target.value)
          }
        />

        <label>Nom du client</label>
        <input
          value={f.client}
          onChange={(e) =>
            modifier("client", e.target.value)
          }
        />

        <label>Adresse du client</label>
        <textarea
          value={f.adresseClient}
          onChange={(e) =>
            modifier("adresseClient", e.target.value)
          }
        />

        <label>Date de facturation</label>
        <input
          type="date"
          value={f.date}
          onChange={(e) =>
            modifier("date", e.target.value)
          }
        />

        <label>Date limite de paiement</label>
        <input
          type="date"
          value={f.echeance}
          onChange={(e) =>
            modifier("echeance", e.target.value)
          }
        />

        <h2>Prestations</h2>

        {f.lignes.map((l, i) => (
          <div className="ligne" key={i}>
            <textarea
              placeholder="Description de la prestation"
              value={l.description}
              onChange={(e) =>
                modifierLigne(i, {
                  description: e.target.value,
                })
              }
            />

            <label>Quantité</label>
            <input
              type="number"
              min="0.01"
              step="0.01"
              value={l.quantite}
              onChange={(e) =>
                modifierLigne(i, {
                  quantite: Number(e.target.value),
                })
              }
            />

            <label>Prix unitaire HT (€)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={l.prix}
              onChange={(e) =>
                modifierLigne(i, {
                  prix: Number(e.target.value),
                })
              }
            />

            <button
              className="supprimer"
              disabled={f.lignes.length === 1}
              onClick={() =>
                modifier(
                  "lignes",
                  f.lignes.filter((_, n) => n !== i)
                )
              }
            >
              Supprimer
            </button>
          </div>
        ))}

        <button
          onClick={() =>
            modifier("lignes", [
              ...f.lignes,
              { description: "", quantite: 1, prix: 0 },
            ])
          }
        >
          + Ajouter une prestation
        </button>

        <label>Taux de TVA</label>
        <select
          value={f.tva}
          onChange={(e) =>
            modifier("tva", Number(e.target.value))
          }
        >
          <option value={20}>20 %</option>
          <option value={10}>10 %</option>
          <option value={5.5}>5,5 %</option>
          <option value={0}>0 %</option>
        </select>

        {f.tva === 0 && (
          <>
            <label>Motif de non-application de la TVA</label>
            <textarea
              placeholder="Mention légale applicable"
              value={f.exoneration}
              onChange={(e) =>
                modifier("exoneration", e.target.value)
              }
            />
          </>
        )}

        <label>Mode et conditions de paiement</label>
        <textarea
          value={f.paiement}
          onChange={(e) =>
            modifier("paiement", e.target.value)
          }
        />
      </fieldset>

      <article className="papier">
        <header className="entete">
          <div>
            {f.logo && (
              <img
                className="logo"
                src={f.logo}
                alt="Logo entreprise"
              />
            )}

            <h2>{f.entreprise || "Votre entreprise"}</h2>
            <p>{f.adresseEntreprise}</p>
            <p>SIRET : {f.siret}</p>

            {f.tvaIntracom && (
              <p>TVA : {f.tvaIntracom}</p>
            )}
          </div>

          <div className="reference">
            <h1>FACTURE</h1>
            <strong>{f.numero}</strong>
            <p>Date : {f.date.split("-").reverse().join("/")}</p>
          </div>
        </header>

        <section className="client">
          <small>FACTURÉ À</small>
          <h3>{f.client || "Nom du client"}</h3>
          <p>{f.adresseClient}</p>
        </section>

        <table>
          <thead>
            <tr>
              <th>Description</th>
              <th>Qté</th>
              <th>PU HT</th>
              <th>Total HT</th>
            </tr>
          </thead>

          <tbody>
            {f.lignes.map((l, i) => (
              <tr key={i}>
                <td>{l.description}</td>
                <td>{l.quantite}</td>
                <td>{euro(l.prix)}</td>
                <td>{euro(arr(l.quantite * l.prix))}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <section className="totaux">
          <div>
            <span>Total HT</span>
            <strong>{euro(ht)}</strong>
          </div>

          <div>
            <span>TVA ({f.tva} %)</span>
            <strong>{euro(montantTVA)}</strong>
          </div>

          <div className="ttc">
            <span>Total TTC</span>
            <strong>{euro(ttc)}</strong>
          </div>
        </section>

        <section className="conditions">
          <h3>Conditions de paiement</h3>

          <p>
            Échéance :{" "}
            {f.echeance.split("-").reverse().join("/")}
          </p>

          <p>{f.paiement}</p>

          {f.tva === 0 && <p>{f.exoneration}</p>}
        </section>

        <footer>
          Merci pour votre confiance.
        </footer>
      </article>

      <style jsx global>{`
        .factures {
          max-width: 1000px;
          margin: auto;
          padding: 16px;
          font-family: Arial, sans-serif;
          color: #172033;
        }

        .outils, .formulaire {
          background: #f1f5f9;
          border: 1px solid #dce3eb;
          padding: 18px;
          border-radius: 12px;
          margin-bottom: 20px;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 15px 0;
        }

        .factures button {
          background: #17365d;
          color: white;
          padding: 12px 16px;
          border: 0;
          border-radius: 7px;
          cursor: pointer;
        }

        .factures button:disabled {
          opacity: .5;
          cursor: default;
        }

        .factures label {
          display: block;
          margin: 12px 0 5px;
          font-size: 14px;
          font-weight: bold;
        }

        .factures input,
        .factures textarea,
        .factures select {
          box-sizing: border-box;
          width: 100%;
          padding: 11px;
          border: 1px solid #cbd5e1;
          border-radius: 6px;
          background: white;
          color: #172033;
          font-size: 16px;
        }

        .ligne {
          border: 1px solid #cbd5e1;
          padding: 12px;
          margin: 12px 0;
          border-radius: 8px;
        }

        .factures .supprimer {
          background: #b91c1c;
          margin-top: 10px;
        }

        .papier {
          background: white;
          color: #172033;
          padding: 24px;
          border: 1px solid #ddd;
          box-shadow: 0 4px 15px #0001;
        }

        .entete {
          display: flex;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 3px solid #17365d;
          padding-bottom: 20px;
        }

        .logo {
          max-width: 130px;
          max-height: 85px;
          object-fit: contain;
        }

        .reference {
          text-align: right;
        }

        .reference h1 {
          color: #17365d;
          font-size: 26px;
          margin: 0 0 12px;
        }

        .papier p {
          font-size: 12px;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
          margin: 6px 0;
        }

        .client {
          margin: 28px 0;
          background: #f1f5f9;
          padding: 15px;
        }

        .papier table {
          width: 100%;
          border-collapse: collapse;
          font-size: 12px;
        }

        .papier th {
          background: #17365d;
          color: white;
          padding: 12px 5px;
          text-align: left;
        }

        .papier td {
          padding: 12px 5px;
          border-bottom: 1px solid #ddd;
          white-space: pre-wrap;
          overflow-wrap: anywhere;
        }

        .papier th:not(:first-child),
        .papier td:not(:first-child) {
          text-align: right;
        }

        .totaux {
          max-width: 300px;
          margin: 25px 0 25px auto;
        }

        .totaux div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 10px;
        }

        .ttc {
          background: #17365d;
          color: white;
          font-size: 17px;
          font-weight: bold;
        }

        .conditions {
          border-top: 1px solid #ddd;
          padding-top: 15px;
        }

        .papier footer {
          margin-top: 35px;
          padding-top: 12px;
          border-top: 1px solid #ddd;
          text-align: center;
          font-size: 12px;
          color: #64748b;
        }

        @page {
          size: A4;
          margin: 12mm;
        }

        @media print {
          body * {
            visibility: hidden !important;
          }

          .papier, .papier * {
            visibility: visible !important;
          }

          .no-print {
            display: none !important;
          }

          .factures {
            padding: 0 !important;
            margin: 0 !important;
            max-width: none !important;
          }

          .papier {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-sizing: border-box;
            padding: 0;
            margin: 0;
            border: none;
            box-shadow: none;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .papier tr,
          .totaux,
          .conditions {
            break-inside: avoid;
          }

          .papier thead {
            display: table-header-group;
          }
        }
      `}</style>
    </main>
  );
}
