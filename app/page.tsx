export default function Home() {
  const modules = [
    "👥 Gestion des clients",
    "📄 Devis et factures",
    "📅 Planning des chantiers",
    "🤖 Assistant IA",
  ];

  return (
    <main style={{
      background: "#111827",
      color: "white",
      minHeight: "100vh",
      padding: "30px",
      fontFamily: "Arial"
    }}>
      <h1 style={{ color: "#38bdf8" }}>
        ArtisanPilot AI
      </h1>

      <p>Votre assistant intelligent pour artisans</p>

      <h2>Tableau de bord</h2>

      <div style={{
        display: "grid",
        gap: "15px"
      }}>
        {modules.map((module) => (
          <button key={module} style={{
            background: "#1f2937",
            color: "white",
            padding: "25px",
            border: "1px solid #374151",
            borderRadius: "12px",
            fontSize: "18px",
            cursor: "pointer"
          }}>
            {module}
          </button>
        ))}
      </div>
    </main>
  );
}
