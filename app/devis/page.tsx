"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../lib/supabase";
import { jsPDF } from "jspdf";
type Ligne = {
  description: string;
  quantite: number;
  prix: number;
};

type Entreprise = {
  nom: string;
  adresse: string;
  siret: string;
  telephone: string;
  email: string;
  tva: string;
  assurance: string;
  logo: string;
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

const entrepriseVide: Entreprise = {
  nom: "",
  adresse: "",
  siret: "",
  telephone: "",
  email: "",
  tva: "",
  assurance: "",
  logo: ""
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
  const [entreprise, setEntreprise] =
    useState<Entreprise>(entrepriseVide);
  const [historique, setHistorique] =
    useState<Devis[]>([]);
  const [message, setMessage] = useState("");
  const [ecoute, setEcoute] = useState(false);
  const [userId, setUserId] = useState("");
  const [email, setEmail] = useState("");
  const [chargement, setChargement] = useState(true);
  const [enCours, setEnCours] = useState(false);
  const [parametres, setParametres] = useState(false);
const [pro, setPro] = useState(false);

async function verifierAbonnement(uid: string) {
  const { data, error } = await supabase
    .from("subscriptions")
    .select("status")
    .eq("user_id", uid)
    .in("status", ["active", "trialing"])
    .limit(1);

  if (error) {
    setMessage("Impossible de vérifier l'abonnement.");
    return;
  }

  setPro(!!data?.length);
}
  const ht = devis.lignes.reduce(
    (total, l) => total + l.quantite * l.prix, 0
  );

  const montantTva = Math.round(
    ht * devis.tva
  ) / 100;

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

      const uid = data.user.id;

      setUserId(uid);
      setEmail(data.user.email || "");

      try {
        const sauvegarde = localStorage.getItem(
          "entreprise-" + uid
        );

        if (sauvegarde) {
          setEntreprise({
            ...entrepriseVide,
            ...JSON.parse(sauvegarde)
          });
        }
      } catch {
        setMessage(
          "Impossible de charger les coordonnées."
        );
      }

      await verifierAbonnement(uid);
await charger(uid);
      setChargement(false);
    }

    verifierConnexion();

    const { data: abonnement } =
      supabase.auth.onAuthStateChange(
        event => {
          if (event === "SIGNED_OUT") {
            window.location.replace("/login");
          }
        }
      );

    return () => {
      abonnement.subscription.unsubscribe();
    };
  }, []);

  function sauverEntreprise() {
    try {
      localStorage.setItem(
        "entreprise-" + userId,
        JSON.stringify(entreprise)
      );

      setMessage("Coordonnées enregistrées !");
      setParametres(false);
    } catch {
      setMessage(
        "Enregistrement impossible. Logo trop volumineux ?"
      );
    }
  }

  function chargerLogo(fichier?: File) {
    if (!fichier) return;

    if (!["image/png", "image/jpeg", "image/webp"]
      .includes(fichier.type)) {
      setMessage("Choisissez une image PNG, JPG ou WebP.");
      return;
    }

    if (fichier.size > 2000000) {
      setMessage("Le logo doit faire moins de 2 Mo.");
      return;
    }

    const lecteur = new FileReader();

    lecteur.onload = () => {
      setEntreprise(e => ({
        ...e,
        logo: String(lecteur.result)
      }));
    };

    lecteur.readAsDataURL(fichier);
  }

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
    await charger(userId);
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

  async function imprimer(partager = false) {
  if (!entreprise.nom.trim() || !devis.client.trim()) {
    setMessage("Renseignez votre entreprise et votre client.");
    return;
  }

  try {
    const pdf = new jsPDF();
    let y = 20;

    const argent = (n: number) =>
      n.toFixed(2).replace(".", ",") + " EUR";

    function verifierPage(h: number) {
      if (y + h > 280) {
        pdf.addPage();
        y = 20;
      }
    }

    function texte(t: string, taille = 10) {
      pdf.setFontSize(taille);
      const lignes = pdf.splitTextToSize(t, 180);

      for (const l of lignes) {
        verifierPage(6);
        pdf.text(l, 15, y);
        y += 6;
      }
    }

    pdf.setFillColor(250, 204, 21);
    pdf.rect(0, 0, 210, 8, "F");

    if (entreprise.logo) {
      const image = pdf.getImageProperties(entreprise.logo);
      const ratio = Math.min(45 / image.width, 25 / image.height);

      pdf.addImage(
        entreprise.logo,
        image.fileType,
        15,
        y,
        image.width * ratio,
        image.height * ratio
      );
      y += 30;
    }

    texte(entreprise.nom, 18);
    texte(entreprise.adresse);
    texte("SIRET : " + entreprise.siret);
    texte(entreprise.telephone);
    texte(entreprise.email);

    if (entreprise.tva) {
      texte("TVA : " + entreprise.tva);
    }

    y += 8;

    texte("DEVIS", 24);
    texte(devis.numero, 12);
    texte("Date : " + devis.date.split("-").reverse().join("/"));
    texte("Validité : " + devis.validite);

    y += 6;

    texte("DESTINATAIRE", 13);
    texte(devis.client);
    texte(devis.adresse);
    texte(devis.telephone);
    texte("Chantier : " + devis.chantier);

    y += 8;

    function enteteTableau() {
      pdf.setFillColor(25, 25, 25);
      pdf.rect(15, y, 180, 10, "F");
      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(10);

      pdf.text("Désignation", 18, y + 6);
      pdf.text("Qté", 112, y + 6);
      pdf.text("PU HT", 150, y + 6, { align: "right" });
      pdf.text("Total HT", 192, y + 6, { align: "right" });

      pdf.setTextColor(0, 0, 0);
      y += 16;
    }

    verifierPage(22);
    enteteTableau();

    devis.lignes.forEach(l => {
      pdf.setFontSize(10);
      const description = pdf.splitTextToSize(l.description, 90);

      description.forEach((partie: string, index: number) => {
        if (y + 8 > 280) {
          pdf.addPage();
          y = 20;
          enteteTableau();
        }

        pdf.text(partie, 18, y);

        if (index === 0) {
          pdf.text(String(l.quantite), 112, y);
          pdf.text(argent(l.prix), 150, y, { align: "right" });
          pdf.text(argent(l.quantite * l.prix), 192, y, { align: "right" });
        }

        y += 6;
      });

      pdf.setDrawColor(220, 220, 220);
      pdf.line(15, y - 2, 195, y - 2);
      y += 4;
    });

    verifierPage(45);
    y += 8;

    pdf.text("Total HT : " + argent(ht), 195, y, { align: "right" });
    y += 8;

    pdf.text("TVA (" + devis.tva + " %) : " + argent(montantTva), 195, y, { align: "right" });
    y += 5;

    pdf.setFillColor(250, 204, 21);
    pdf.rect(105, y, 90, 14, "F");
    pdf.setFontSize(14);

    pdf.text("Total TTC : " + argent(ttc), 192, y + 9, { align: "right" });

    y += 25;

    texte("Conditions de règlement", 12);
    texte(devis.paiement);

    if (entreprise.assurance) {
      texte("Assurance : " + entreprise.assurance);
    }

    y += 5;
    verifierPage(45);

    pdf.rect(15, y, 180, 40);
    y += 8;

    texte("Bon pour accord", 12);
    texte("Date :");
    texte("Signature du client :");

    const pages = pdf.getNumberOfPages();

    for (let i = 1; i <= pages; i++) {
      pdf.setPage(i);
      pdf.setFontSize(8);
      pdf.text(
        entreprise.nom + " - Page " + i + "/" + pages,
        105,
        290,
        { align: "center" }
      );
    }

   const fichier = new File(
  [pdf.output("blob")],
  devis.numero + ".pdf",
  { type: "application/pdf" }
);
if (partager && navigator.canShare?.({ files: [fichier] })) {
  await navigator.share({
    files: [fichier],
    title: devis.numero
  });
} else {
  pdf.save(devis.numero + ".pdf");
}

  } catch {
    setMessage("Erreur pendant la création du PDF.");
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
function transformerEnFacture() {
  sessionStorage.setItem(
    "devis-vers-facture",
    JSON.stringify({
      entreprise: entreprise.nom,
      adresseEntreprise: entreprise.adresse,
      siret: entreprise.siret,
      tvaIntracom: entreprise.tva,
      client: devis.client,
      adresseClient: devis.adresse,
      lignes: devis.lignes,
      tva: devis.tva,
      paiement: devis.paiement,
      logo: entreprise.logo
    })
  );

  window.location.href = "/factures";
}

const champsEntreprise = [
    ["nom", "Nom de l'entreprise"],
    ["adresse", "Adresse complète"],
    ["siret", "SIRET"],
    ["telephone", "Téléphone"],
    ["email", "Email"],
    ["tva", "Numéro TVA intracommunautaire"],
    ["assurance", "Assurance professionnelle"]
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

      <div className="interface">

        <h1>ArtisanPilot AI</h1>

        <div className="compte">
          <span>Connecté : {email}</span>
          <button onClick={deconnexion}>
            Déconnexion
          </button>
        </div>

        <h2>Création de devis</h2>

<p style={{ fontWeight: "bold" }}>
  {pro
    ? "🟢 Abonnement PRO actif"
    : "🔴 Aucun abonnement actif"}
</p>

  <button
  onClick={() => {
    window.location.href = "/abonnement";
  }}
  style={{
    background: "#facc15",
    color: "#000",
    fontWeight: "bold",
    marginBottom: "15px"
  }}
>
  💳 Mon abonnement
</button>      <div className="actions">

          <button onClick={() =>
            setParametres(!parametres)
          }>
            ⚙️ Mon entreprise
          </button>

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
<button onClick={transformerEnFacture}>
  🧾 Transformer en facture
</button>

<button onClick={() => window.location.href = "/factures"}>
  📁 Factures
</button>
    
<button onClick={() => imprimer(false)}>
  📄 PDF / Imprimer
</button>

<button onClick={() => imprimer(true)}>
  📤 Envoyer le devis
</button>

<button
  type="button"
  disabled={!devis.telephone.trim()}
  onClick={() => {
    window.location.href = `tel:${devis.telephone.replace(/\s/g, "")}`;
  }}
>
  📞 Appeler le client
</button>
          </div>

        <p className="message">{message}</p>

        {parametres && (
          <section className="parametres">

            <h2>Mon entreprise</h2>

            <div className="champs">
              {champsEntreprise.map(([cle, titre]) => (
                <label key={cle}>
                  {titre}
                  <input
                    value={entreprise[cle]}
                    onChange={e =>
                      setEntreprise(v => ({
                        ...v,
                        [cle]: e.target.value
                      }))
                    }
                  />
                </label>
              ))}
            </div>

            <label>
              Logo de votre entreprise
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={e =>
                  chargerLogo(e.target.files?.[0])
                }
              />
            </label>

            {entreprise.logo && (
              <div>
                <img
                  src={entreprise.logo}
                  alt="Logo entreprise"
                  className="logo"
                />
                <button onClick={() =>
                  setEntreprise(e => ({
                    ...e,
                    logo: ""
                  }))
                }>
                  Retirer le logo
                </button>
              </div>
            )}

            <button onClick={sauverEntreprise}>
              Enregistrer mon entreprise
            </button>

          </section>
        )}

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

      </div>

      <article className="document">

        <header className="entete">

          <div>
            {entreprise.logo && (
              <img
                src={entreprise.logo}
                alt="Logo"
                className="logo"
              />
            )}

            <h2>{entreprise.nom}</h2>

            <p>{entreprise.adresse}</p>
            <p>{entreprise.telephone}</p>
            <p>{entreprise.email}</p>
            <p>SIRET : {entreprise.siret}</p>

            {entreprise.tva && (
              <p>TVA : {entreprise.tva}</p>
            )}
          </div>

          <div className="titreDevis">
            <h1>DEVIS</h1>
            <strong>{devis.numero}</strong>
            <p>Date : {devis.date
              .split("-").reverse().join("/")}</p>
            <p>Validité : {devis.validite}</p>
          </div>

        </header>

        <div className="clientPdf">
          <strong>DESTINATAIRE</strong>
          <h3>{devis.client}</h3>
          <p>{devis.adresse}</p>
          <p>{devis.telephone}</p>
        </div>

        <p className="chantier">
          <strong>Chantier : </strong>
          {devis.chantier}
        </p>

        <table className="tablePdf">
          <thead>
            <tr>
              <th>Désignation</th>
              <th>Qté</th>
              <th>PU HT</th>
              <th>Total HT</th>
            </tr>
          </thead>

          <tbody>
            {devis.lignes.map((l, i) => (
              <tr key={i}>
                <td>{l.description}</td>
                <td>{l.quantite}</td>
                <td>{euro(l.prix)}</td>
                <td>{euro(l.quantite * l.prix)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="totalPdf">
          <p>Total HT : <strong>{euro(ht)}</strong></p>
          <p>TVA ({devis.tva} %) : {euro(montantTva)}</p>
          <h2>Total TTC : {euro(ttc)}</h2>
        </div>

        <div className="conditions">
          <strong>Conditions de règlement</strong>
          <p>{devis.paiement}</p>

          {entreprise.assurance && (
            <p>Assurance : {entreprise.assurance}</p>
          )}
        </div>

        <div className="signature">
          <strong>Bon pour accord</strong>
          <p>Date :</p>
          <p>Signature du client :</p>
        </div>

        <footer>
          {entreprise.nom} — SIRET : {entreprise.siret}
        </footer>

      </article>

      <style jsx>{`

        .page {
          max-width: 1100px;
          margin: auto;
          padding: 20px;
          background: white;
          color: #111;
          font-family: Arial, sans-serif;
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
          background: #111;
          color: white;
          border: none;
          padding: 12px 16px;
          border-radius: 8px;
          cursor: pointer;
        }

        button:disabled {
          opacity: 0.6;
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
          border: 1px solid #ccc;
          border-radius: 6px;
          padding: 10px;
          background: white;
          color: black;
        }

        .parametres {
          background: #f3f4f6;
          padding: 20px;
          border-radius: 10px;
          margin-bottom: 20px;
        }

        .parametres label {
          margin-bottom: 15px;
        }

        .logo {
          max-width: 160px;
          max-height: 100px;
          object-fit: contain;
          margin-bottom: 10px;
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
          padding: 10px;
          border-bottom: 1px solid #ddd;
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
          border-bottom: 1px solid #ddd;
        }

        .document {
          display: none;
        }

        @media print {

          @page {
            size: A4;
            margin: 15mm;
          }

          :global(body) {
            margin: 0;
            background: white !important;
          }

          .interface {
            display: none !important;
          }

          .page {
            padding: 0;
            margin: 0;
            max-width: none;
          }

          .document {
            display: block;
            color: #111;
            font-size: 11pt;
            overflow-wrap: anywhere;
          }

          .document p {
            margin: 5px 0;
            white-space: pre-wrap;
          }

          .entete {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
            gap: 20px;
            border-bottom: 3px solid #111;
            padding-bottom: 20px;
          }

          .titreDevis {
            text-align: right;
          }

          .titreDevis h1 {
            font-size: 32pt;
            margin: 0 0 10px;
          }

          .clientPdf {
            margin: 25px 0 25px auto;
            padding: 15px;
            width: 45%;
            border: 1px solid #ddd;
            border-radius: 5px;
          }

          .chantier {
            padding: 12px 0;
          }

          .tablePdf {
            width: 100%;
            min-width: 0;
            font-size: 10pt;
          }

          .tablePdf thead {
            display: table-header-group;
          }

          .tablePdf th {
            background: #222;
            color: white;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .tablePdf tr {
            break-inside: avoid;
          }

          .tablePdf td:first-child {
            width: 50%;
          }

          .tablePdf td:not(:first-child) {
            white-space: nowrap;
          }

          .totalPdf {
            margin: 25px 0 25px auto;
            padding: 15px;
            width: 55%;
            text-align: right;
            border: 1px solid #ccc;
            break-inside: avoid;
          }

          .totalPdf h2 {
            font-size: 16pt;
            border-top: 2px solid #111;
            padding-top: 12px;
          }

          .conditions {
            margin: 25px 0;
          }

          .signature {
            border: 1px solid #aaa;
            padding: 15px;
            min-height: 100px;
            break-inside: avoid;
          }

          footer {
            margin-top: 30px;
            border-top: 1px solid #ccc;
            padding-top: 10px;
            text-align: center;
            font-size: 9pt;
          }
        }

      `}</style>

    </main>
  );
}
