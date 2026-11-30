
"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";

type Ligne = {
  description: string;
  quantite: number;
  prix: number;
};

type Devis = {
  id: string;
  numero: string;
  date: string;
  client: string;
  adresse: string;
  telephone: string;
  chantier: string;
  tva: number;
  validite: string;
  paiement: string;
  lignes: Ligne[];
};

const ligne = (): Ligne => ({
  description: "",
  quantite: 1,
  prix: 0
});

const nouveau = (): Devis => ({
  id: "",
  numero: `DEV-${new Date().getFullYear()}-${Date.now().toString().slice(-8)}`,
  date: new Date().toLocaleDateString("sv-SE"),
  client: "",
  adresse: "",
  telephone: "",
  chantier: "",
  tva: 10,
  validite: "30 jours",
  paiement: "À définir avec le client",
  lignes: [ligne()]
});

const euro = (n: number) =>
  n.toLocaleString("fr-FR", {
    style: "currency",
    currency: "EUR"
  });

export default function Page() {
  const [devis, setDevis] = useState<Devis>(nouveau);
  const [historique, setHistorique] = useState<Devis[]>([]);
  const [message, setMessage] = useState("");
  const [ecoute, setEcoute] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(false);

  const ht = devis.lignes.reduce(
    (total, l) => total + l.quantite * l.prix, 0
  );

  const montantTva = ht * devis.tva / 100;
  const ttc = ht + montantTva;

  async function charger(uid: string) {
    const { data, error } = await supabase
      .from("quotes")
      .select("*")
      .eq("user_id", uid)
      .order("date", { ascending: false });

    if (error) {
      setMessage(error.message);
      return;
    }

    if (data) setHistorique(data);
  }

  useEffect(() => {
    async function verifierConnexion() {
      const { data, error } =
        await supabase.auth.getUser();

      if (error || !data.user) {
        window.location.replace("/login");
        return;
      }

      setUserId(data.user.id);
      setEmail(data.user.email || "");
      await charger(data.user.id);
      setChargement(false);
    }

    verifierConnexion();

    const { data: abonnement } =
      supabase.auth.onAuthStateChange(
        (event) => {
          if (event === "SIGNED_OUT") {
            window.location.replace("/login");
          }
        }
      );

    return () => {
      abonnement.subscription.unsubscribe();
    };
  }, []);

  async function deconnexion() {
    const { error } = await supabase.auth.signOut();

    if (error) {
      setMessage(error.message);
      return;
    }

    window.location.replace("/login");
  }

  function modifier<K extends keyof Devis>(
    cle: K,
    valeur: Devis[K]
  ) {
    setDevis(d => ({ ...d, [cle]: valeur }));
  }

  function modL(
    index: number,
    valeurs: Partial<Ligne>
  ) {
    setDevis(d => ({
      ...d,
      lignes: d.lignes.map((l, i) =>
        i === index ? { ...l, ...valeurs } : l
      )
    }));
  }

  function ajouter() {
    setDevis(d => ({
      ...d,
      lignes: [...d.lignes, ligne()]
    }));
  }

  function retirer(index: number) {
    setDevis(d => ({
      ...d,
      lignes: d.lignes.filter((_, i) => i !== index)
    }));
  }

  async function enregistrer() {
    if (!userId || enCours) return;

    if (!devis.client.trim()) {
      setMessage("Veuillez renseigner le client.");
      return;
    }

    setEnCours(true);

    const { id, ...contenu } = devis;

    const valeurs = {
      ...contenu,
      user_id: userId
    };

    try {
      const resultat = id
        ? await supabase
            .from("quotes")
            .update(valeurs)
            .eq("id", id)
            .eq("user_id", userId)
            .select()
            .single()
        : await supabase
            .from("quotes")
            .insert(valeurs)
            .select()
            .single();

      if (resultat.error) {
        setMessage(resultat.error.message);
        return;
      }

      if (resultat.data) setDevis(resultat.data);

      setMessage("Devis enregistré !");
      await charger(userId);
    } catch {
      setMessage("Erreur pendant l'enregistrement.");
    } finally {
      setEnCours(false);
    }
  }

  async function supprimer(id: string) {
    if (!userId) return;
    if (!confirm("Supprimer ce devis ?")) return;

    const { error } = await supabase
      .from("quotes")
      .delete()
      .eq("id", id)
      .eq("user_id", userId);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (devis.id === id) setDevis(nouveau());

    setMessage("Devis supprimé.");
    charger(userId);
  }

  function lancerVocal() {
    const w = window as any;

    const SpeechRecognition =
      w.SpeechRecognition ||
      w.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setMessage("Utilisez Google Chrome pour la dictée.");
      return;
    }

    if (ecoute) return;

    const reconnaissance = new SpeechRecognition();

    reconnaissance.lang = "fr-FR";
    reconnaissance.continuous = false;
    reconnaissance.interimResults = false;

    reconnaissance.onstart = () => {
      setEcoute(true);
      setMessage("Parlez maintenant...");
    };

    reconnaissance.onend = () => {
      setEcoute(false);
    };

    reconnaissance.onerror = (e: any) => {
      setEcoute(false);
      setMessage("Erreur micro : " + e.error);
    };

    reconnaissance.onresult = (event: any) => {
      const original =
        event.results[0][0].transcript;

      let texte = original.toLowerCase().trim();

      const nombres: Record<string, string> = {
        un: "1",
        une: "1",
        deux: "2",
        trois: "3",
        quatre: "4",
        cinq: "5",
        six: "6",
        sept: "7",
        huit: "8",
        neuf: "9",
        dix: "10"
      };

      texte = texte.replace(
        /\b(un|une|deux|trois|quatre|cinq|six|sept|huit|neuf|dix)\b/g,
        mot => nombres[mot]
      );

      const q = texte.match(
        /quantit[eé]\s*[:=]?\s*(\d+)/i
      );

      const qNaturelle = texte.match(
        /\b(?:de|des|pour)\s+(\d+)\s+[a-zà-ÿ]+/i
      );

      const p = texte.match(
        /(\d+(?:[.,]\d+)?)\s*(?:euros?|€)/i
      );

      const p2 = texte.match(
        /prix\s*[:=]?\s*(\d+(?:[.,]\d+)?)/i
      );

      const quantite = q
        ? Number(q[1])
        : qNaturelle
        ? Number(qNaturelle[1])
        : 1;

      const prix = p
        ? Number(p[1].replace(",", "."))
        : p2
        ? Number(p2[1].replace(",", "."))
        : 0;

      const description = original
        .split(/quantit[eé]/i)[0]
        .split(/\bprix\b/i)[0]
        .replace(
          /\s*(?:à\s+)?\d+(?:[.,]\d+)?\s*(?:euros?|€).*/i,
          ""
        )
        .replace(/[,.]+$/, "")
        .trim();

      const nouvelleLigne = {
        description,
        quantite,
        prix
      };

      setDevis(d => {
        const lignes = [...d.lignes];

        const index = lignes.findIndex(
          l => !l.description && l.prix === 0
        );

        if (index >= 0) {
          lignes[index] = nouvelleLigne;
        } else {
          lignes.push(nouvelleLigne);
        }

        return { ...d, lignes };
      });

      setMessage(
        description + " — " +
        quantite + " × " + euro(prix)
      );
    };

    try {
      reconnaissance.start();
    } catch {
      setEcoute(false);
      setMessage("Impossible de démarrer le micro.");
    }
  }

  const champs = [
    ["numero", "Numéro du devis"],
    ["date", "Date"],
    ["client", "Client"],
    ["adresse", "Adresse"],
    ["telephone", "Téléphone"],
    ["chantier", "Chantier"],
    ["validite", "Validité"],
    ["paiement", "Paiement"]
  ] as const;

  if (chargement) {
    return (
      <main style={{
        padding: 40,
        textAlign: "center"
      }}>
        Vérification de la connexion...
      </main>
    );
  }

  return (
    <main className="page">
      <h1>ArtisanPilot AI</h1>

      <div className="compte">
        <span>Connecté : {email}</span>
        <button onClick={deconnexion}>
          Déconnexion
        </button>
      </div>

      <h2>Création de devis</h2>

      <div className="actions">
        <button onClick={() => {
          setDevis(nouveau());
          setMessage("");
        }}>
          Nouveau devis
        </button>

        <button
          className="vocal"
          onClick={lancerVocal}
          disabled={ecoute}
        >
          {ecoute
            ? "🎙️ Écoute en cours..."
            : "🎤 Commande vocale"}
        </button>

        <button
          onClick={enregistrer}
          disabled={enCours}
        >
          {enCours
            ? "Enregistrement..."
            : "Enregistrer"}
        </button>

        <button onClick={() => window.print()}>
          PDF / Imprimer
        </button>
      </div>

      <p className="message">{message}</p>

      <div className="champs">
        {champs.map(([cle, titre]) => (
          <label key={cle}>
            {titre}
            <input
              type={cle === "date" ? "date" : "text"}
              value={devis[cle]}
              onChange={e =>
                modifier(cle, e.target.value)
              }
            />
          </label>
        ))}
      </div>

      <h2>Prestations</h2>

      <div className="tableau">
        <table>
          <thead>
            <tr>
              <th>Désignation</th>
              <th>Quantité</th>
              <th>Prix HT</th>
              <th>Total HT</th>
              <th></th>
            </tr>
          </thead>

          <tbody>
            {devis.lignes.map((l, i) => (
              <tr key={i}>
                <td>
                  <input
                    value={l.description}
                    placeholder="Prestation"
                    onChange={e =>
                      modL(i, {
                        description: e.target.value
                      })
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={l.quantite}
                    onChange={e =>
                      modL(i, {
                        quantite: Number(e.target.value)
                      })
                    }
                  />
                </td>

                <td>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={l.prix}
                    onChange={e =>
                      modL(i, {
                        prix: Number(e.target.value)
                      })
                    }
                  />
                </td>

                <td>
                  {euro(l.quantite * l.prix)}
                </td>

                <td>
                  <button
                    className="effacer"
                    onClick={() => retirer(i)}
                  >
                    ✕
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <button className="ajout" onClick={ajouter}>
        + Ajouter une prestation
      </button>

      <div className="totaux">
        <p>Total HT : {euro(ht)}</p>

        <label>
          TVA
          <select
            value={devis.tva}
            onChange={e =>
              modifier("tva", Number(e.target.value))
            }
          >
            <option value={0}>0 %</option>
            <option value={5.5}>5,5 %</option>
            <option value={10}>10 %</option>
            <option value={20}>20 %</option>
          </select>
        </label>

        <p>Montant TVA : {euro(montantTva)}</p>

        <h2>Total TTC : {euro(ttc)}</h2>
      </div>

      <section className="historique">
        <h2>Historique des devis</h2>

        {historique.map(d => (
          <div className="ancien" key={d.id}>
            <strong>
              {d.numero} — {d.client}
            </strong>

            <button onClick={() => setDevis(d)}>
              Ouvrir
            </button>

            <button onClick={() => supprimer(d.id)}>
              Supprimer
            </button>
          </div>
        ))}
      </section>

      <style jsx>{`
        .page {
          max-width: 1100px;
          margin: auto;
          padding: 20px;
          background: #ffffff;
          color: #111111;
          font-family: Arial, sans-serif;
        }

        h1 {
          color: #111111;
          font-size: 30px;
        }

        .compte {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          background: #facc15;
          padding: 12px;
          border-radius: 8px;
        }

        .actions {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
        }

        button {
          background: #111111;
          color: white;
          border: none;
          padding: 12px 16px;
          border-radius: 8px;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .vocal {
          background: #facc15;
          color: black;
          font-weight: bold;
        }

        .champs {
          display: grid;
          grid-template-columns:
            repeat(auto-fit, minmax(200px, 1fr));
          gap: 15px;
        }

        label {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        input, select {
          width: 100%;
          box-sizing: border-box;
          border: 1px solid #cccccc;
          border-radius: 6px;
          padding: 10px;
          background: white;
          color: black;
        }

        .tableau {
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 600px;
          border-collapse: collapse;
        }

        th, td {
          padding: 8px;
          border-bottom: 1px solid #dddddd;
          text-align: left;
        }

        .ajout {
          margin-top: 15px;
        }

        .effacer {
          background: #b91c1c;
        }

        .totaux {
          margin: 25px 0 25px auto;
          padding: 20px;
          background: #f3f4f6;
          border-radius: 10px;
          max-width: 350px;
        }

        .message {
          color: #166534;
        }

        .ancien {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          padding: 12px 0;
          border-bottom: 1px solid #dddddd;
        }

        @media print {
          .compte,
          .actions,
          .historique,
          .ajout,
          .effacer,
          .message {
            display: none !important;
          }

          .page {
            padding: 0;
          }

          input, select {
            border: none;
          }

          table {
            min-width: 0;
          }

          .tableau {
            overflow: visible;
          }
        }
      `}</style>
    </main>
  );
}
