import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./index.css";

import App from "./App.jsx";
import AdminPage from "./pages/admin/index.jsx";
import ResponsableAtelierPage from "./pages/admin/responsable-atelier/index.jsx";
import ResponsableEquipePage from "./pages/admin/responsable-equipe/index.jsx";
import OperateurPage from "./pages/admin/operateur/index.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/home";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />

      <Route path="/home" element={<Home />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute role="ADMIN">
              <AdminPage />
            </ProtectedRoute>
        }
    />

        <Route
          path="/responsable-atelier"
          element={
            <ProtectedRoute role="RESPONSABLE_ATELIER">
              <ResponsableAtelierPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/responsable-equipe"
          element={
            <ProtectedRoute role="RESPONSABLE_EQUIPE">
              <ResponsableEquipePage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/operateur"
          element={
            <ProtectedRoute role="OPERATEUR">
              <OperateurPage />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
);
