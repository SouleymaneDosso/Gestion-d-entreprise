import { Navigate } from "react-router-dom";

export default function ProtectedRoute({ role, children }) {
  let utilisateur = {};

  try {
    utilisateur = JSON.parse(sessionStorage.getItem("utilisateur") || "{}");
  } catch {
    utilisateur = {};
  }

  const token = sessionStorage.getItem("token");

  if (!token || !utilisateur?.role) {
    return <Navigate to="/" replace />;
  }

  if (utilisateur.role !== role) {
    const destinations = {
      ADMIN: "/admin",
      RESPONSABLE_ATELIER: "/responsable-atelier",
      RESPONSABLE_EQUIPE: "/responsable-equipe",
      OPERATEUR: "/operateur",
    };

    return <Navigate to={destinations[utilisateur.role] || "/"} replace />;
  }

  return children;
}
