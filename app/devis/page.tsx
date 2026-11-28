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
  const [tva, setTva] = useState(20);

  useEffect(() => {
    try {
      const data = localStorage.getItem("devis");
      if (data) setDevis(JSON.parse(data));
    } catch {
      setDevis([]);
    }
  }, []);

  function enregistrer(liste: Devis[]) {
    setDevis(liste);
    localStorage.setItem("devis", JSON.stringify(liste));
  }

  function ajouter() {
    if (!client.trim() || !description.trim() ||
        !montant || Number(montant) <= 0) {
      alert("Veuillez remplir tous les champs.");
      return;
    }

    enregistrer([
      ...devis,
      {
        id: Date.now(),
        client,
        description,
        montant: Number(montant),
        tva,
      },
    ]);

    setClient("");
    setDescription("");
    setMontant("");
  }

  function supprimer(id: number) {
    if (confirm("Supprimer ce devis ?")) {
      enregistrer(devis.filter((d) => d.id !== id));
    }
  }

  function euros(n: number) {
    return n.toLocaleString("fr-FR", {
      style: "currency",
      currency: "EUR",
    });
  }

  function imprimer(d: Devis) {
    const page = window.open("", "_blank");
    if (!page) {
      alert("Autorisez les fenêtres pop-up.");
      return;
    }

    const contenu = page.document.createElement("div");
    contenu.style.cssText =
      "font-family:Arial;padding:30px;white-space:pre-wrap";

    contenu.textContent =
      "SANI-SERVICES68\n\n" +
      "DEVIS N° " + d.id + "\n\n" +
      "Client : " + d.client + "\n\n" +
      "Travaux : " + d.description + "\n\n" +
      "Total HT : " + euros(d.montant) + "\n" +
      "TVA : " + d.tva + " %\n" +
      "Montant TVA : " +
      euros(d.montant * d.tva / 100) + "\n" +
      "TOTAL TTC : " +
      euros(d.montant * (1 + d.tva / 100)) +
      "\n\nBon pour accord\n\nSignature du client :";

    page.document.body.appendChild(contenu);
    page.focus();
    page.print();
  }

  return (
    <main className="min-h-screen bg-slate-950 text-white p-5">
      <a href="/" className="text-blue-400">
        ← Tableau de bord
      </a>

      <h1 className="text-3xl font-bold my-6">
        Gestion des devis
      </h1>

      <div className="bg-slate-900 rounded-xl p-5 space-y-4">
        <h2 className="text-xl font-bold">
          Nouveau devis
        </h2>

        <input
          className="w-full p-3 rounded bg-slate-800"
          placeholder="Nom du client"
          value={client}
          onChange={(e) => setClient(e.target.value)}
        />

        <textarea
          className="w-full p-3 rounded bg-slate-800"
          placeholder="Description des travaux"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <input
          className="w-full p-3 rounded bg-slate-800"
          type="number"
          min="0"
          step="0.01"
          placeholder="Montant HT en euros"
          value={montant}
          onChange={(e) => setMontant(e.target.value)}
        />

        <label>TVA</label>

        <select
          className="w-full p-3 rounded bg-slate-800"
          value={tva}
          onChange={(e) => setTva(Number(e.target.value))}
        >
          <option value={0}>0 %</option>
          <option value={5.5}>5,5 %</option>
          <option value={10}>10 %</option>
          <option value={20}>20 %</option>
        </select>

        <div className="bg-slate-800 p-4 rounded">
          <p>HT : {euros(Number(montant))}</p>
          <p>
            TVA : {euros(Number(montant) * tva / 100)}
          </p>
          <p className="text-2xl font-bold text-green-400">
            TTC : {euros(Number(montant) * (1 + tva / 100))}
          </p>
        </div>

        <button
          onClick={ajouter}
          className="w-full bg-blue-600 p-3 rounded font-bold"
        >
          Enregistrer le devis
        </button>
      </div>

      <h2 className="text-xl font-bold my-6">
        Mes devis ({devis.length})
      </h2>

      {devis.length === 0 && (
        <p>Aucun devis enregistré.</p>
      )}

      {devis.map((d) => (
        <div
          key={d.id}
          className="bg-slate-900 rounded-xl p-5 mb-4"
        >
          <p className="text-lg font-bold">{d.client}</p>
          <p className="text-sm text-slate-400">
            Devis N° {d.id}
          </p>
          <p className="my-3">{d.description}</p>
          <p>HT : {euros(d.montant)}</p>
          <p>TVA : {d.tva} %</p>
          <p className="text-xl text-green-400 font-bold">
            TTC : {euros(d.montant * (1 + d.tva / 100))}
          </p>

          <div className="flex gap-3 mt-4">
            <button
              onClick={() => imprimer(d)}
              className="bg-blue-600 p-3 rounded"
            >
              PDF / Imprimer
            </button>

            <button
              onClick={() => supprimer(d.id)}
              className="bg-red-600 p-3 rounded"
            >
              Supprimer
            </button>
          </div>
        </div>
      ))}
    </main>
  );
}
