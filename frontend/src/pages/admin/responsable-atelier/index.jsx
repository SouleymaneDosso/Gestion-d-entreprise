import EspaceDashboard from "../../../components/EspaceDashboard.jsx";

const theme = {
  page: "#F4FAFE",
  ink: "#153047",
  accent: "#C2410C",
  soft: "#E0F2FE",
  gradient: "linear-gradient(120deg, #0EA5E9 0%, #38BDF8 55%, #C2410C 130%)",
};

export default function ResponsableAtelierPage() {
  return (
    <EspaceDashboard
      role="RESPONSABLE_ATELIER"
      endpoint="/responsable-atelier/mon-espace"
      title="Espace responsable d'atelier"
      subtitle="Pilotez votre atelier, suivez les équipes, les lignes de production et les activités industrielles."
      theme={theme}
      kind="atelier"
    />
  );
}
