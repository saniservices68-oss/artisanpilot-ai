"use client";
import { useState, useEffect } from "react";
type Ligne = { description: string; quantite: number; prix: number };
type Devis = { id: string; numero: string; date: string; client: string; adresse: string; telephone: string; chantier: string; tva: number; validite: string; paiement: string; lignes: Ligne[] };
const ligne = (): Ligne => ({ description: "", quantite: 1, prix: 0 });
const nouveau = (numero = ""): Devis => ({ id: "", numero, date: new Date().toLocaleDateString("sv-SE"), client: "", adresse: "", telephone: "", chantier: "", tva: 10, validite: "30 jours", paiement: "À définir avec le client", lignes: [ligne()] });
const euro = (n: number) => n.toLocaleString("fr-FR", {style:"currency", currency:"EUR"});
const arr = (n:number) => Math.round((n + Number.EPSILON)*100)/100;
function calcul(d:Devis) { const ht=arr(d.lignes.reduce((s,l)=>s+arr(l.quantite*l.prix),0)); const taxe=arr(ht*d.tva/100); return {ht,taxe,ttc:arr(ht+taxe)}; }
function numeroSuivant(h:Devis[]) { const an=new Date().getFullYear(); const p=`DEV-${an}-`; const n=h.reduce((m,d)=>d.numero.startsWith(p)?Math.max(m,Number(d.numero.slice(p.length))||0):m,Number(localStorage.getItem(`artisan-compteur-${an}`))||0); return p+String(n+1).padStart(3,"0"); }
export default function PageDevis(){
 const [d,setD]=useState<Devis>(()=>nouveau()); const [h,setH]=useState<Devis[]>([]); const [pret,setPret]=useState(false); const [msg,setMsg]=useState(""); const [voir,setVoir]=useState(false);
 useEffect(()=>{try{const liste:Devis[]=JSON.parse(localStorage.getItem("artisan-devis")||"[]"); setH(liste); const b=localStorage.getItem("artisan-brouillon"); setD(b?JSON.parse(b):nouveau(numeroSuivant(liste))); setPret(true);}catch{setMsg("Impossible de charger le stockage local.");}},[]);
 useEffect(()=>{if(pret)try{localStorage.setItem("artisan-brouillon",JSON.stringify(d));}catch{setMsg("Sauvegarde du brouillon impossible.");}},[d,pret]);
 function mod<K extends keyof Devis>(k:K,v:Devis[K]){setD(x=>({...x,[k]:v}));}
 function modL(i:number,k:keyof Ligne,v:string|number){setD(x=>({...x,lignes:x.lignes.map((l,j)=>i===j?{...l,[k]:v}:l)}));}
 function enregistrer(){if(!d.client.trim()||!d.lignes.length||d.lignes.some(l=>!l.description.trim()||!Number.isFinite(l.quantite)||!Number.isFinite(l.prix)||l.quantite<=0||l.prix<0)){setMsg("Vérifiez le client et les prestations.");return;}try{const liste:Devis[]=JSON.parse(localStorage.getItem("artisan-devis")||"[]"); const doc={...d,id:d.id||crypto.randomUUID(),numero:d.id?d.numero:numeroSuivant(liste)}; const suite=[doc,...liste.filter(x=>x.id!==doc.id)]; if(!d.id){localStorage.setItem(`artisan-compteur-${new Date().getFullYear()}`,String(Number(doc.numero.split("-").pop())));} localStorage.setItem("artisan-devis",JSON.stringify(suite));setH(suite);setD(doc);setMsg("Devis enregistré !");}catch{setMsg("Enregistrement impossible.");}}
 function creer(){if(!confirm("Créer un nouveau devis ? Enregistrez vos modifications avant de continuer."))return;try{setD(nouveau(numeroSuivant(h)));setVoir(false);setMsg("Nouveau devis.");}catch{setMsg("Stockage indisponible.");}}
 function supprimer(id:string){if(!confirm("Supprimer définitivement ce devis ?"))return;try{const liste:Devis[]=JSON.parse(localStorage.getItem("artisan-devis")||"[]");const suite=liste.filter(x=>x.id!==id);localStorage.setItem("artisan-devis",JSON.stringify(suite));setH(suite);if(d.id===id)setD(nouveau(numeroSuivant(suite)));setMsg("Devis supprimé.");}catch{setMsg("Suppression impossible.");}}
 const {ht,taxe,ttc}=calcul(d);
 function champ(k:"numero"|"date"|"validite"|"client"|"adresse"|"telephone"|"chantier"|"paiement", label:string, type="text"){return <label>{label}{type==="textarea"?<textarea value={d[k]} onChange={e=>mod(k,e.target.value)}/>:<input type={type} readOnly={k==="numero"} value={d[k]} onChange={e=>mod(k,e.target.value)}/>}<span className="print-only">{d[k]}</span></label>;}
 return <main className="page"><style>{`
 .page{background:#eee;color:#171717;font-family:Arial,sans-serif;padding:15px;min-height:100vh}.page *{box-sizing:border-box}.devis,.menu,.historique,.message{max-width:794px;margin:0 auto 15px}.devis,.historique,.message{background:white;padding:28px}.entete{background:#ffcc00;padding:22px;border-bottom:6px solid black;margin-bottom:25px}.page h1{font-size:28px;font-weight:900;margin:0 0 8px}.page h2{font-size:19px;font-weight:bold;margin:20px 0 12px}.page p{font-size:13px;margin:5px 0}.colonnes{display:grid;grid-template-columns:1fr 1fr;gap:20px}.page label{display:block;font-size:12px;font-weight:bold;margin-top:10px}.page input,.page textarea,.page select{width:100%;min-width:0;border:1px solid #ccc;border-radius:4px;padding:8px;margin:4px 0;background:white;color:black;font:13px Arial}.page textarea{resize:vertical;min-height:55px}.page table{width:100%;border-collapse:collapse;table-layout:fixed;font-size:12px;margin-top:15px}.page th{background:#171717;color:white;padding:10px 4px}.page td{border-bottom:1px solid #ddd;padding:4px;overflow-wrap:anywhere}.page button{border:0;border-radius:5px;background:#ffcc00;color:black;font-weight:bold;padding:12px;margin:5px 0;cursor:pointer}.page button:disabled{opacity:.5}.page .supprimer{background:#b91c1c;color:white;padding:7px}.page .vert{background:#15803d;color:white}.page .noir{background:black;color:white}.menu{display:flex;flex-wrap:wrap;gap:8px}.menu button{flex:1 1 140px}.ancien{border-bottom:1px solid #ddd;padding:12px 0}.ancien button{margin-right:8px}.totaux{max-width:310px;margin:25px 0 25px auto}.total-ligne{display:flex;justify-content:space-between;padding:10px;border-bottom:1px solid #ddd;font-size:14px}.ttc{background:#ffcc00;font-size:19px;font-weight:bold}.signature{border:1px solid #999;min-height:125px;padding:15px;margin-top:25px}.pied{border-top:3px solid #ffcc00;margin-top:30px;padding-top:12px;text-align:center;font-size:11px}.print-only{display:none}
 @media screen and (max-width:600px){.page{padding:5px}.devis{padding:12px}.colonnes{grid-template-columns:1fr}.page td{padding:2px}.page td input{padding:3px}}
 @page{size:A4;margin:12mm}@media print{body{margin:0}body *{visibility:hidden}#document-devis,#document-devis *{visibility:visible}#document-devis{position:absolute;left:0;top:0;width:100%;max-width:none;padding:0;margin:0}.no-print,.page input,.page textarea,.page select{display:none!important}.print-only{display:block;white-space:pre-wrap;overflow-wrap:anywhere;font-weight:normal;padding:4px 0}.colonnes{grid-template-columns:1fr 1fr}tr,.totaux,.signature{break-inside:avoid}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}}
 `}</style>
 <div className="menu no-print"><button disabled={!pret} onClick={creer}>+ Nouveau devis</button><button className="vert" disabled={!pret} onClick={enregistrer}>Enregistrer</button><button onClick={()=>setVoir(!voir)}>Historique ({h.length})</button><button className="noir" disabled={!pret} onClick={()=>window.print()}>Imprimer / PDF</button></div>
 {msg&&<div className="message no-print" role="status">{msg}</div>}
 {voir&&<section className="historique no-print"><h2>Historique des devis</h2>{!h.length&&<p>Aucun devis enregistré.</p>}{h.map(x=><div className="ancien" key={x.id}><strong>{x.numero} — {x.client}</strong><p>{x.date} — {euro(calcul(x).ttc)} TTC</p><button onClick={()=>{if(confirm("Remplacer le brouillon actuel ?")){setD(x);setVoir(false);setMsg("Devis chargé.");}}}>Ouvrir / Modifier</button><button className="supprimer" onClick={()=>supprimer(x.id)}>Supprimer</button></div>)}</section>}
 <section id="document-devis" className="devis"><header className="entete"><h1>SANI-SERVICES68</h1><strong>Plomberie &amp; Rénovation</strong><p>Salle de bain clé en main</p><p>Neuf et rénovation</p></header>
 <div className="colonnes"><div><strong>SANI-SERVICES68</strong><p>7 rue Jacques d&apos;Alsace</p><p>68190 Ensisheim</p><p>Tél. : 06 83 94 59 80</p><p>Saniservices68@gmail.com</p><p>SIRET : 809 512 973 00029</p></div><div><h2>DEVIS</h2>{champ("numero","Numéro de devis")}{champ("date","Date","date")}{champ("validite","Validité du devis")}</div></div>
 <h2>Informations client</h2>{champ("client","Nom du client")}{champ("adresse","Adresse du client","textarea")}{champ("telephone","Téléphone","tel")}{champ("chantier","Adresse du chantier")}
 <h2>Détail des travaux</h2><table><thead><tr><th style={{width:"42%"}}>Désignation</th><th style={{width:"13%"}}>Qté</th><th style={{width:"19%"}}>PU HT</th><th>Total HT</th><th className="no-print" style={{width:"9%"}}></th></tr></thead><tbody>{d.lignes.map((l,i)=><tr key={i}><td><textarea aria-label="Description" value={l.description} onChange={e=>modL(i,"description",e.target.value)}/><span className="print-only">{l.description}</span></td><td><input aria-label="Quantité" type="number" min="0" step="0.01" value={l.quantite} onChange={e=>modL(i,"quantite",Number(e.target.value))}/><span className="print-only">{l.quantite}</span></td><td><input aria-label="Prix HT" type="number" min="0" step="0.01" value={l.prix} onChange={e=>modL(i,"prix",Number(e.target.value))}/><span className="print-only">{euro(l.prix)}</span></td><td>{euro(arr(l.quantite*l.prix))}</td><td className="no-print"><button className="supprimer" onClick={()=>mod("lignes",d.lignes.filter((_,j)=>j!==i))}>X</button></td></tr>)}</tbody></table>
 <button className="no-print" onClick={()=>mod("lignes",[...d.lignes,ligne()])}>+ Ajouter une prestation</button>
 <div className="totaux"><label className="no-print">Taux de TVA<select value={d.tva} onChange={e=>mod("tva",Number(e.target.value))}>{[0,5.5,10,20].map(t=><option key={t} value={t}>{t} %</option>)}</select></label><div className="total-ligne"><span>Total HT</span><strong>{euro(ht)}</strong></div><div className="total-ligne"><span>TVA ({d.tva} %)</span><strong>{euro(taxe)}</strong></div><div className="total-ligne ttc"><span>Total TTC</span><span>{euro(ttc)}</span></div></div>
 <h2>Conditions de règlement</h2>{champ("paiement","Modalités de paiement","textarea")}<div className="signature"><strong>Bon pour accord</strong><p>Date et signature du client :</p></div><footer className="pied">SANI-SERVICES68 — Plomberie et rénovation<br/>06 83 94 59 80 — Saniservices68@gmail.com<br/>Merci pour votre confiance.</footer></section></main>;
}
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
