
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

const nouveau = (numero = ""): Devis => ({
  id: "",
  numero,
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

const arr = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

function calcul(d: Devis) {
  const ht = arr(d.lignes.reduce(
    (s, l) => s + arr(l.quantite * l.prix), 0
  ));
  const taxe = arr(ht * d.tva / 100);
  return { ht, taxe, ttc: arr(ht + taxe) };
}

function numeroSuivant(h: Devis[]) {
  const an = new Date().getFullYear();
  const p = `DEV-${an}-`;
  const n = h.reduce(
    (m, d) => d.numero.startsWith(p)
      ? Math.max(m, Number(d.numero.slice(p.length)) || 0)
      : m, 0
  );
  return p + String(n + 1).padStart(3, "0");
}

export default function PageDevis() {
  const [d, setD] = useState<Devis>(() => nouveau());
  const [h, setH] = useState<Devis[]>([]);
  const [pret, setPret] = useState(false);
  const [msg, setMsg] = useState("");
  const [voir, setVoir] = useState(false);
  const [userId, setUserId] = useState("");
  const [occupe, setOccupe] = useState(false);
const [ecoute, setEcoute] = useState(false);
  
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

const nouveau = (numero = ""): Devis => ({
  id: "",
  numero,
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

const arr = (n: number) =>
  Math.round((n + Number.EPSILON) * 100) / 100;

function calcul(d: Devis) {
  const ht = arr(d.lignes.reduce(
    (s, l) => s + arr(l.quantite * l.prix), 0
  ));
  const taxe = arr(ht * d.tva / 100);
  return { ht, taxe, ttc: arr(ht + taxe) };
}

function numeroSuivant(h: Devis[]) {
  const an = new Date().getFullYear();
  const p = `DEV-${an}-`;
  const n = h.reduce(
    (m, d) => d.numero.startsWith(p)
      ? Math.max(m, Number(d.numero.slice(p.length)) || 0)
      : m, 0
  );
  return p + String(n + 1).padStart(3, "0");
}

export default function PageDevis() {
  const [d, setD] = useState<Devis>(() => nouveau());
  const [h, setH] = useState<Devis[]>([]);
  const [pret, setPret] = useState(false);
  const [msg, setMsg] = useState("");
  const [voir, setVoir] = useState(false);
  const [userId, setUserId] = useState("");
  const [occupe, setOccupe] = useState(false);
const [ecoute, setEcoute] = useState(false);
  function lancerVocal() {
  const Speech =
    (window as any).SpeechRecognition ||
    (window as any).webkitSpeechRecognition;

  if (!Speech) {
    alert("Micro non compatible");
    return;
  }

  const reconnaissance = new Speech();
  reconnaissance.lang = "fr-FR";
  reconnaissance.onstart = () => setEcoute(true);
  reconnaissance.onend = () => setEcoute(false);

  reconnaissance.onresult = (event: any) => {
  const texte = event.results[0][0].transcript;
  const prix = texte.match(/(\d+(?:[.,]\d+)?)\s*euros?/i);
modL(0, "description", texte.replace(/(?:à\s+)?\d+(?:[.,]\d+)?\s*euros?/i, "").trim());
if (prix) modL(0, "prix", Number(prix[1].replace(",", ".")));

  };

  reconnaissance.start();
  }
    useEffect(() => {charger();
  }, []);

  async function charger() {
    try {
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setMsg("Connectez-vous pour accéder aux devis.");
        return;
      }

      setUserId(auth.user.id);

      const { data, error } = await supabase
        .from("quotes")
        .select("id, data")
        .eq("user_id", auth.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const liste: Devis[] = (data || [])
        .filter(x => x.data && Array.isArray(x.data.lignes))
        .map(x => ({
          ...x.data,
          id: x.id
        }));

      setH(liste);
      setD(nouveau(numeroSuivant(liste)));
      setPret(true);
      setMsg("Devis connectés à Supabase.");
    } catch (e: any) {
      setMsg("Erreur : " + e.message);
    }
  }

  function mod<K extends keyof Devis>(
    k: K, v: Devis[K]
  ) {
    setD(x => ({ ...x, [k]: v }));
  }

  function modL(
    i: number,
    k: keyof Ligne,
    v: string | number
  ) {
    setD(x => ({
      ...x,
      lignes: x.lignes.map((l, j) =>
        i === j ? { ...l, [k]: v } : l
      )
    }));
  }

  async function enregistrer() {
    if (!userId || occupe) return;

    if (
      !d.client.trim() ||
      !d.lignes.length ||
      d.lignes.some(l =>
        !l.description.trim() ||
        !Number.isFinite(l.quantite) ||
        !Number.isFinite(l.prix) ||
        l.quantite <= 0 ||
        l.prix < 0
      )
    ) {
      setMsg("Vérifiez le client et les prestations.");
      return;
    }

    setOccupe(true);

    try {
      const doc = {
        ...d,
        id: d.id || crypto.randomUUID(),
        numero: d.id
          ? d.numero
          : numeroSuivant(h)
      };

      const valeurs = {
        quote_number: doc.numero,
        description: doc.chantier || doc.client,
        amount: calcul(doc).ttc,
        data: doc
      };

      const requete = d.id
        ? supabase.from("quotes")
            .update(valeurs)
            .eq("id", doc.id)
            .eq("user_id", userId)
        : supabase.from("quotes")
            .insert({
              ...valeurs,
              id: doc.id,
              user_id: userId,
              status: "draft"
            });

      const { data, error } = await requete
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("Devis non enregistré.");

      setH(x => [
        doc,
        ...x.filter(a => a.id !== doc.id)
      ]);

      setD(doc);
      setMsg("Devis enregistré dans Supabase !");
    } catch (e: any) {
      setMsg("Erreur : " + e.message);
    } finally {
      setOccupe(false);
    }
  }

  function creer() {
    if (!confirm("Créer un nouveau devis ?")) return;
    setD(nouveau(numeroSuivant(h)));
    setVoir(false);
    setMsg("Nouveau devis.");
  }

  async function supprimer(id: string) {
    if (occupe || !userId) return;
    if (!confirm("Supprimer définitivement ce devis ?")) return;

    setOccupe(true);

    try {
      const { error } = await supabase
        .from("quotes")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id")
        .single();

      if (error) throw error;

      const suite = h.filter(x => x.id !== id);
      setH(suite);

      if (d.id === id) {
        setD(nouveau(numeroSuivant(suite)));
      }

      setMsg("Devis supprimé.");
    } catch (e: any) {
      setMsg("Erreur : " + e.message);
    } finally {
      setOccupe(false);
    }
  }

  const { ht, taxe, ttc } = calcul(d);

  function champ(
    k: "numero" | "date" | "validite" | "client" |
       "adresse" | "telephone" | "chantier" | "paiement",
    label: string,
    type = "text"
  ) {
    return (
      <label>
        {label}
        {type === "textarea" ? (
          <textarea
            value={d[k]}
            onChange={e => mod(k, e.target.value)}
          />
        ) : (
          <input
            type={type}
            readOnly={k === "numero"}
            value={d[k]}
            onChange={e => mod(k, e.target.value)}
          />
        )}
        <span className="print-only">
          {k === "date"
            ? d[k].split("-").reverse().join("/")
            : d[k]}
        </span>
      </label>
    );
  }

  return (
    <main className="page">
      <style>{`
        .page {
          background:#eee;
          color:#171717;
          font-family:Arial,sans-serif;
          padding:12px;
          min-height:100vh;
        }
        .page * {box-sizing:border-box}
        .devis,.menu,.historique,.message {
          max-width:794px;
          margin:0 auto 12px;
        }
        .devis,.historique,.message {
          background:white;
          padding:22px;
        }
        .entete {
          background:#ffcc00;
          padding:15px;
          border-bottom:5px solid black;
          margin-bottom:15px;
        }
        .page h1 {
          font-size:26px;
          font-weight:900;
          margin:0 0 5px;
        }
        .page h2 {
          font-size:17px;
          font-weight:bold;
          margin:12px 0 6px;
        }
        .page p {
          font-size:12px;
          margin:3px 0;
        }
        .colonnes {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:15px;
        }
        .page label {
          display:block;
          font-size:12px;
          font-weight:bold;
          margin-top:6px;
        }
        .page input,.page textarea,.page select {
          width:100%;
          min-width:0;
          border:1px solid #ccc;
          border-radius:4px;
          padding:7px;
          margin:3px 0;
          background:white;
          color:black;
          font:13px Arial;
        }
        .page textarea {
          resize:none;
          min-height:45px;
        }
        .page table {
          width:100%;
          border-collapse:collapse;
          table-layout:fixed;
          font-size:12px;
          margin-top:8px;
        }
        .page th {
          background:#171717;
          color:white;
          padding:8px 3px;
        }
        .page td {
          border-bottom:1px solid #ddd;
          padding:4px;
          overflow-wrap:anywhere;
        }
        .page button {
          border:0;
          border-radius:5px;
          background:#ffcc00;
          color:black;
          font-weight:bold;
          padding:12px;
          margin:4px 0;
          cursor:pointer;
        }
        .page button:disabled {opacity:.5}
        .page .supprimer {
          background:#b91c1c;
          color:white;
          padding:7px;
        }
        .page .vert {background:#15803d;color:white}
        .page .noir {background:black;color:white}
        .menu {
          display:flex;
          flex-wrap:wrap;
          gap:8px;
        }
        .menu button {flex:1 1 140px}
        .ancien {
          border-bottom:1px solid #ddd;
          padding:10px 0;
        }
        .ancien button {margin-right:8px}
        .totaux {
          max-width:310px;
          margin:12px 0 12px auto;
        }
        .total-ligne {
          display:flex;
          justify-content:space-between;
          padding:7px;
          border-bottom:1px solid #ddd;
          font-size:13px;
        }
        .ttc {
          background:#ffcc00;
          font-size:18px;
          font-weight:bold;
        }
        .signature {
          border:1px solid #999;
          min-height:80px;
          padding:10px;
          margin-top:10px;
        }
        .pied {
          border-top:3px solid #ffcc00;
          margin-top:12px;
          padding-top:7px;
          text-align:center;
          font-size:10px;
        }
        .print-only {display:none!important}

        @media screen and (max-width:600px) {
          .page {padding:5px}
          .devis {padding:10px}
          .colonnes {grid-template-columns:1fr}
          .page td {padding:2px}
          .page td input {padding:3px}
        }

        @page {
          size:A4 portrait;
          margin:10mm;
        }

        @media print {
          html,body {
            margin:0!important;
            padding:0!important;
            background:white!important;
            height:auto!important;
          }
          .page {
            background:white!important;
            padding:0!important;
            margin:0!important;
            min-height:0!important;
            height:auto!important;
            font-size:11px;
          }
          .page .no-print,
          .page input,
          .page textarea,
          .page select,
          .page button {
            display:none!important;
          }
          #document-devis {
            width:100%!important;
            max-width:none!important;
            margin:0!important;
            padding:0!important;
          }
          .page .print-only {
            display:block!important;
            padding:2px 0!important;
            font-weight:normal;
            white-space:pre-wrap;
            overflow-wrap:anywhere;
          }
          .colonnes {
            grid-template-columns:1fr 1fr!important;
            gap:12px;
          }
          .entete {
            padding:10px;
            margin-bottom:10px;
          }
          .page h1 {font-size:23px}
          .page h2 {
            font-size:14px;
            margin:9px 0 4px;
            break-after:avoid;
          }
          .page p {font-size:11px}
          .page label {font-size:11px}
          .page table {font-size:11px}
          .page td {padding:5px 3px}
          .page th:nth-child(1) {width:45%!important}
          .page th:nth-child(2) {width:12%!important}
          .page th:nth-child(3) {width:21%!important}
          .page th:nth-child(4) {width:22%!important}
          .signature {min-height:65px}
          tr,.totaux,.signature,.pied {
            break-inside:avoid;
          }
          * {
            -webkit-print-color-adjust:exact;
            print-color-adjust:exact;
          }
        }
      `}</style>

      <div className="menu no-print">
        {!pret && (
          <button onClick={() =>
            window.location.href = "/login"
          }>
            Se connecter
          </button>
        )}

        <button disabled={!pret || occupe}
          onClick={creer}>
          + Nouveau devis
        </button>
<button
  onClick={lancerVocal}
  disabled={ecoute}
>
  {ecoute ? "🎙️ Écoute en cours..." : "🎤 Commande vocale"}
</button>
        <button className="vert"
          disabled={!pret || occupe}
          onClick={enregistrer}>
          {occupe ? "Patientez..." : "Enregistrer"}
        </button>

        <button disabled={!pret || occupe}
          onClick={() => setVoir(!voir)}>
          Historique ({h.length})
        </button>

        <button className="noir"
          disabled={!pret || occupe}
          onClick={() => window.print()}>
          Imprimer / PDF
        </button>
      </div>

      {msg && (
        <div className="message no-print" role="status">
          {msg}
        </div>
      )}

      {voir && (
        <section className="historique no-print">
          <h2>Historique des devis</h2>

          {!h.length && <p>Aucun devis enregistré.</p>}

          {h.map(x => (
            <div className="ancien" key={x.id}>
              <strong>{x.numero} — {x.client}</strong>
              <p>{x.date} — {euro(calcul(x).ttc)} TTC</p>

              <button disabled={occupe}
                onClick={() => {
                  if (confirm("Remplacer le devis actuel ?")) {
                    setD(x);
                    setVoir(false);
                    setMsg("Devis chargé.");
                  }
                }}>
                Ouvrir / Modifier
              </button>

              <button className="supprimer"
                disabled={occupe}
                onClick={() => supprimer(x.id)}>
                Supprimer
              </button>
            </div>
          ))}
        </section>
      )}

      <section id="document-devis" className="devis">
        <header className="entete">
          <h1>SANI-SERVICES68</h1>
          <strong>Plomberie &amp; Rénovation</strong>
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
            {champ("numero", "Numéro de devis")}
            {champ("date", "Date", "date")}
            {champ("validite", "Validité du devis")}
          </div>
        </div>

        <h2>Informations client</h2>

        <div className="colonnes">
          <div>
            {champ("client", "Nom du client")}
            {champ("adresse", "Adresse du client", "textarea")}
          </div>

          <div>
            {champ("telephone", "Téléphone", "tel")}
            {champ("chantier", "Adresse du chantier")}
          </div>
        </div>

        <h2>Détail des travaux</h2>

        <table>
          <thead>
            <tr>
              <th style={{width:"42%"}}>Désignation</th>
              <th style={{width:"12%"}}>Qté</th>
              <th style={{width:"19%"}}>PU HT</th>
              <th>Total HT</th>
              <th className="no-print"
                style={{width:"8%"}}></th>
            </tr>
          </thead>

          <tbody>
            {d.lignes.map((l,i) => (
              <tr key={i}>
                <td>
                  <textarea
                    aria-label="Description"
                    value={l.description}
                    onChange={e =>
                      modL(i,"description",e.target.value)
                    }
                  />
                  <span className="print-only">
                    {l.description}
                  </span>
                </td>

                <td>
                  <input
                    aria-label="Quantité"
                    type="number"
                    min="0"
                    step="0.01"
                    value={l.quantite || ""}
                    onChange={e =>
                      modL(i,"quantite",Number(e.target.value))
                    }
                  />
                  <span className="print-only">
                    {l.quantite}
                  </span>
                </td>

                <td>
                  <input
                    aria-label="Prix HT"
                    type="number"
                    min="0"
                    step="0.01"
                    value={l.prix || ""}
                    placeholder="0"
                    onChange={e =>
                      modL(i,"prix",Number(e.target.value))
                    }
                  />
                  <span className="print-only">
                    {euro(l.prix)}
                  </span>
                </td>

                <td>{euro(arr(l.quantite*l.prix))}</td>

                <td className="no-print">
                  <button className="supprimer"
                    onClick={() => mod(
                      "lignes",
                      d.lignes.filter((_,j) => j !== i)
                    )}>
                    X
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className="no-print"
          onClick={() =>
            mod("lignes",[...d.lignes,ligne()])
          }>
          + Ajouter une prestation
        </button>

        <div className="totaux">
          <label className="no-print">
            Taux de TVA
            <select value={d.tva}
              onChange={e =>
                mod("tva",Number(e.target.value))
              }>
              {[0,5.5,10,20].map(t => (
                <option key={t} value={t}>
                  {t} %
                </option>
              ))}
            </select>
          </label>

          <div className="total-ligne">
            <span>Total HT</span>
            <strong>{euro(ht)}</strong>
          </div>

          <div className="total-ligne">
            <span>TVA ({d.tva} %)</span>
            <strong>{euro(taxe)}</strong>
          </div>

          <div className="total-ligne ttc">
            <span>Total TTC</span>
            <span>{euro(ttc)}</span>
          </div>
        </div>

        <h2>Conditions de règlement</h2>

        {champ("paiement","Modalités de paiement","textarea")}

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
    useEffect(() => {charger();
  }, []);

  async function charger() {
    try {
      const { data: auth, error: authError } =
        await supabase.auth.getUser();

      if (authError || !auth.user) {
        setMsg("Connectez-vous pour accéder aux devis.");
        return;
      }

      setUserId(auth.user.id);

      const { data, error } = await supabase
        .from("quotes")
        .select("id, data")
        .eq("user_id", auth.user.id)
        .order("created_at", { ascending: false });

      if (error) throw error;

      const liste: Devis[] = (data || [])
        .filter(x => x.data && Array.isArray(x.data.lignes))
        .map(x => ({
          ...x.data,
          id: x.id
        }));

      setH(liste);
      setD(nouveau(numeroSuivant(liste)));
      setPret(true);
      setMsg("Devis connectés à Supabase.");
    } catch (e: any) {
      setMsg("Erreur : " + e.message);
    }
  }

  function mod<K extends keyof Devis>(
    k: K, v: Devis[K]
  ) {
    setD(x => ({ ...x, [k]: v }));
  }

  function modL(
    i: number,
    k: keyof Ligne,
    v: string | number
  ) {
    setD(x => ({
      ...x,
      lignes: x.lignes.map((l, j) =>
        i === j ? { ...l, [k]: v } : l
      )
    }));
  }

  async function enregistrer() {
    if (!userId || occupe) return;

    if (
      !d.client.trim() ||
      !d.lignes.length ||
      d.lignes.some(l =>
        !l.description.trim() ||
        !Number.isFinite(l.quantite) ||
        !Number.isFinite(l.prix) ||
        l.quantite <= 0 ||
        l.prix < 0
      )
    ) {
      setMsg("Vérifiez le client et les prestations.");
      return;
    }

    setOccupe(true);

    try {
      const doc = {
        ...d,
        id: d.id || crypto.randomUUID(),
        numero: d.id
          ? d.numero
          : numeroSuivant(h)
      };

      const valeurs = {
        quote_number: doc.numero,
        description: doc.chantier || doc.client,
        amount: calcul(doc).ttc,
        data: doc
      };

      const requete = d.id
        ? supabase.from("quotes")
            .update(valeurs)
            .eq("id", doc.id)
            .eq("user_id", userId)
        : supabase.from("quotes")
            .insert({
              ...valeurs,
              id: doc.id,
              user_id: userId,
              status: "draft"
            });

      const { data, error } = await requete
        .select("id")
        .single();

      if (error) throw error;
      if (!data) throw new Error("Devis non enregistré.");

      setH(x => [
        doc,
        ...x.filter(a => a.id !== doc.id)
      ]);

      setD(doc);
      setMsg("Devis enregistré dans Supabase !");
    } catch (e: any) {
      setMsg("Erreur : " + e.message);
    } finally {
      setOccupe(false);
    }
  }

  function creer() {
    if (!confirm("Créer un nouveau devis ?")) return;
    setD(nouveau(numeroSuivant(h)));
    setVoir(false);
    setMsg("Nouveau devis.");
  }

  async function supprimer(id: string) {
    if (occupe || !userId) return;
    if (!confirm("Supprimer définitivement ce devis ?")) return;

    setOccupe(true);

    try {
      const { error } = await supabase
        .from("quotes")
        .delete()
        .eq("id", id)
        .eq("user_id", userId)
        .select("id")
        .single();

      if (error) throw error;

      const suite = h.filter(x => x.id !== id);
      setH(suite);

      if (d.id === id) {
        setD(nouveau(numeroSuivant(suite)));
      }

      setMsg("Devis supprimé.");
    } catch (e: any) {
      setMsg("Erreur : " + e.message);
    } finally {
      setOccupe(false);
    }
  }

  const { ht, taxe, ttc } = calcul(d);

  function champ(
    k: "numero" | "date" | "validite" | "client" |
       "adresse" | "telephone" | "chantier" | "paiement",
    label: string,
    type = "text"
  ) {
    return (
      <label>
        {label}
        {type === "textarea" ? (
          <textarea
            value={d[k]}
            onChange={e => mod(k, e.target.value)}
          />
        ) : (
          <input
            type={type}
            readOnly={k === "numero"}
            value={d[k]}
            onChange={e => mod(k, e.target.value)}
          />
        )}
        <span className="print-only">
          {k === "date"
            ? d[k].split("-").reverse().join("/")
            : d[k]}
        </span>
      </label>
    );
  }

  return (
    <main className="page">
      <style>{`
        .page {
          background:#eee;
          color:#171717;
          font-family:Arial,sans-serif;
          padding:12px;
          min-height:100vh;
        }
        .page * {box-sizing:border-box}
        .devis,.menu,.historique,.message {
          max-width:794px;
          margin:0 auto 12px;
        }
        .devis,.historique,.message {
          background:white;
          padding:22px;
        }
        .entete {
          background:#ffcc00;
          padding:15px;
          border-bottom:5px solid black;
          margin-bottom:15px;
        }
        .page h1 {
          font-size:26px;
          font-weight:900;
          margin:0 0 5px;
        }
        .page h2 {
          font-size:17px;
          font-weight:bold;
          margin:12px 0 6px;
        }
        .page p {
          font-size:12px;
          margin:3px 0;
        }
        .colonnes {
          display:grid;
          grid-template-columns:1fr 1fr;
          gap:15px;
        }
        .page label {
          display:block;
          font-size:12px;
          font-weight:bold;
          margin-top:6px;
        }
        .page input,.page textarea,.page select {
          width:100%;
          min-width:0;
          border:1px solid #ccc;
          border-radius:4px;
          padding:7px;
          margin:3px 0;
          background:white;
          color:black;
          font:13px Arial;
        }
        .page textarea {
          resize:none;
          min-height:45px;
        }
        .page table {
          width:100%;
          border-collapse:collapse;
          table-layout:fixed;
          font-size:12px;
          margin-top:8px;
        }
        .page th {
          background:#171717;
          color:white;
          padding:8px 3px;
        }
        .page td {
          border-bottom:1px solid #ddd;
          padding:4px;
          overflow-wrap:anywhere;
        }
        .page button {
          border:0;
          border-radius:5px;
          background:#ffcc00;
          color:black;
          font-weight:bold;
          padding:12px;
          margin:4px 0;
          cursor:pointer;
        }
        .page button:disabled {opacity:.5}
        .page .supprimer {
          background:#b91c1c;
          color:white;
          padding:7px;
        }
        .page .vert {background:#15803d;color:white}
        .page .noir {background:black;color:white}
        .menu {
          display:flex;
          flex-wrap:wrap;
          gap:8px;
        }
        .menu button {flex:1 1 140px}
        .ancien {
          border-bottom:1px solid #ddd;
          padding:10px 0;
        }
        .ancien button {margin-right:8px}
        .totaux {
          max-width:310px;
          margin:12px 0 12px auto;
        }
        .total-ligne {
          display:flex;
          justify-content:space-between;
          padding:7px;
          border-bottom:1px solid #ddd;
          font-size:13px;
        }
        .ttc {
          background:#ffcc00;
          font-size:18px;
          font-weight:bold;
        }
        .signature {
          border:1px solid #999;
          min-height:80px;
          padding:10px;
          margin-top:10px;
        }
        .pied {
          border-top:3px solid #ffcc00;
          margin-top:12px;
          padding-top:7px;
          text-align:center;
          font-size:10px;
        }
        .print-only {display:none!important}

        @media screen and (max-width:600px) {
          .page {padding:5px}
          .devis {padding:10px}
          .colonnes {grid-template-columns:1fr}
          .page td {padding:2px}
          .page td input {padding:3px}
        }

        @page {
          size:A4 portrait;
          margin:10mm;
        }

        @media print {
          html,body {
            margin:0!important;
            padding:0!important;
            background:white!important;
            height:auto!important;
          }
          .page {
            background:white!important;
            padding:0!important;
            margin:0!important;
            min-height:0!important;
            height:auto!important;
            font-size:11px;
          }
          .page .no-print,
          .page input,
          .page textarea,
          .page select,
          .page button {
            display:none!important;
          }
          #document-devis {
            width:100%!important;
            max-width:none!important;
            margin:0!important;
            padding:0!important;
          }
          .page .print-only {
            display:block!important;
            padding:2px 0!important;
            font-weight:normal;
            white-space:pre-wrap;
            overflow-wrap:anywhere;
          }
          .colonnes {
            grid-template-columns:1fr 1fr!important;
            gap:12px;
          }
          .entete {
            padding:10px;
            margin-bottom:10px;
          }
          .page h1 {font-size:23px}
          .page h2 {
            font-size:14px;
            margin:9px 0 4px;
            break-after:avoid;
          }
          .page p {font-size:11px}
          .page label {font-size:11px}
          .page table {font-size:11px}
          .page td {padding:5px 3px}
          .page th:nth-child(1) {width:45%!important}
          .page th:nth-child(2) {width:12%!important}
          .page th:nth-child(3) {width:21%!important}
          .page th:nth-child(4) {width:22%!important}
          .signature {min-height:65px}
          tr,.totaux,.signature,.pied {
            break-inside:avoid;
          }
          * {
            -webkit-print-color-adjust:exact;
            print-color-adjust:exact;
          }
        }
      `}</style>

      <div className="menu no-print">
        {!pret && (
          <button onClick={() =>
            window.location.href = "/login"
          }>
            Se connecter
          </button>
        )}

        <button disabled={!pret || occupe}
          onClick={creer}>
          + Nouveau devis
        </button>
<button
  onClick={lancerVocal}
  disabled={ecoute}
>
  {ecoute ? "🎙️ Écoute en cours..." : "🎤 Commande vocale"}
</button>
        <button className="vert"
          disabled={!pret || occupe}
          onClick={enregistrer}>
          {occupe ? "Patientez..." : "Enregistrer"}
        </button>

        <button disabled={!pret || occupe}
          onClick={() => setVoir(!voir)}>
          Historique ({h.length})
        </button>

        <button className="noir"
          disabled={!pret || occupe}
          onClick={() => window.print()}>
          Imprimer / PDF
        </button>
      </div>

      {msg && (
        <div className="message no-print" role="status">
          {msg}
        </div>
      )}

      {voir && (
        <section className="historique no-print">
          <h2>Historique des devis</h2>

          {!h.length && <p>Aucun devis enregistré.</p>}

          {h.map(x => (
            <div className="ancien" key={x.id}>
              <strong>{x.numero} — {x.client}</strong>
              <p>{x.date} — {euro(calcul(x).ttc)} TTC</p>

              <button disabled={occupe}
                onClick={() => {
                  if (confirm("Remplacer le devis actuel ?")) {
                    setD(x);
                    setVoir(false);
                    setMsg("Devis chargé.");
                  }
                }}>
                Ouvrir / Modifier
              </button>

              <button className="supprimer"
                disabled={occupe}
                onClick={() => supprimer(x.id)}>
                Supprimer
              </button>
            </div>
          ))}
        </section>
      )}

      <section id="document-devis" className="devis">
        <header className="entete">
          <h1>SANI-SERVICES68</h1>
          <strong>Plomberie &amp; Rénovation</strong>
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
            {champ("numero", "Numéro de devis")}
            {champ("date", "Date", "date")}
            {champ("validite", "Validité du devis")}
          </div>
        </div>

        <h2>Informations client</h2>

        <div className="colonnes">
          <div>
            {champ("client", "Nom du client")}
            {champ("adresse", "Adresse du client", "textarea")}
          </div>

          <div>
            {champ("telephone", "Téléphone", "tel")}
            {champ("chantier", "Adresse du chantier")}
          </div>
        </div>

        <h2>Détail des travaux</h2>

        <table>
          <thead>
            <tr>
              <th style={{width:"42%"}}>Désignation</th>
              <th style={{width:"12%"}}>Qté</th>
              <th style={{width:"19%"}}>PU HT</th>
              <th>Total HT</th>
              <th className="no-print"
                style={{width:"8%"}}></th>
            </tr>
          </thead>

          <tbody>
            {d.lignes.map((l,i) => (
              <tr key={i}>
                <td>
                  <textarea
                    aria-label="Description"
                    value={l.description}
                    onChange={e =>
                      modL(i,"description",e.target.value)
                    }
                  />
                  <span className="print-only">
                    {l.description}
                  </span>
                </td>

                <td>
                  <input
                    aria-label="Quantité"
                    type="number"
                    min="0"
                    step="0.01"
                    value={l.quantite || ""}
                    onChange={e =>
                      modL(i,"quantite",Number(e.target.value))
                    }
                  />
                  <span className="print-only">
                    {l.quantite}
                  </span>
                </td>

                <td>
                  <input
                    aria-label="Prix HT"
                    type="number"
                    min="0"
                    step="0.01"
                    value={l.prix || ""}
                    placeholder="0"
                    onChange={e =>
                      modL(i,"prix",Number(e.target.value))
                    }
                  />
                  <span className="print-only">
                    {euro(l.prix)}
                  </span>
                </td>

                <td>{euro(arr(l.quantite*l.prix))}</td>

                <td className="no-print">
                  <button className="supprimer"
                    onClick={() => mod(
                      "lignes",
                      d.lignes.filter((_,j) => j !== i)
                    )}>
                    X
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <button className="no-print"
          onClick={() =>
            mod("lignes",[...d.lignes,ligne()])
          }>
          + Ajouter une prestation
        </button>

        <div className="totaux">
          <label className="no-print">
            Taux de TVA
            <select value={d.tva}
              onChange={e =>
                mod("tva",Number(e.target.value))
              }>
              {[0,5.5,10,20].map(t => (
                <option key={t} value={t}>
                  {t} %
                </option>
              ))}
            </select>
          </label>

          <div className="total-ligne">
            <span>Total HT</span>
            <strong>{euro(ht)}</strong>
          </div>

          <div className="total-ligne">
            <span>TVA ({d.tva} %)</span>
            <strong>{euro(taxe)}</strong>
          </div>

          <div className="total-ligne ttc">
            <span>Total TTC</span>
            <span>{euro(ttc)}</span>
          </div>
        </div>

        <h2>Conditions de règlement</h2>

        {champ("paiement","Modalités de paiement","textarea")}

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
