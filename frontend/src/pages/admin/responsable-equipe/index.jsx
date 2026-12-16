import EspaceDashboard from "../../../components/EspaceDashboard.jsx";

const theme = {
  page: "#FFFAFA",
  ink: "#292524",
  accent: "#EA3F2B",
  soft: "#FFF3A3",
  gradient: "linear-gradient(120deg, #E94332 0%, #F97316 48%, #E8D900 115%)",
};

export default function ResponsableEquipePage() {
  return (
    <EspaceDashboard
      role="RESPONSABLE_EQUIPE"
      endpoint="/responsable-equipe/mon-espace"
      title="Espace responsable d'équipe"
      subtitle="Organisez votre équipe, suivez les opérateurs et consultez les participations aux lots et interventions."
      theme={theme}
      kind="equipe"
    />
  );
}
