import EspaceDashboard from "../../../components/EspaceDashboard.jsx";

const theme = {
  page: "#F1F7FF",
  ink: "#102A56",
  accent: "#1D4ED8",
  soft: "#D1FAE5",
  gradient: "linear-gradient(120deg, #1D4ED8 0%, #075985 65%, #39FF88 145%)",
};

export default function OperateurPage() {
  return (
    <EspaceDashboard
      role="OPERATEUR"
      endpoint="/operateur/mon-espace"
      title="Espace opérateur"
      subtitle="Retrouvez votre profil, votre affectation et l'historique de vos activités de production et de maintenance."
      theme={theme}
      kind="operateur"
    />
  );
}
