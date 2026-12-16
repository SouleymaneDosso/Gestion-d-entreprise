import {
  obtenirEspaceResponsableAtelier,
  obtenirEspaceResponsableEquipe,
  obtenirEspaceOperateur,
} from "../services/espace.service.js";

const repondreErreur = (res, error) => {
  console.error("Erreur espace utilisateur :", error);
  return res.status(error.statusCode || 500).json({
    message: error.message || "Une erreur est survenue.",
  });
};

export const obtenirMonEspaceResponsableAtelierController = async (req, res) => {
  try {
    const donnees = await obtenirEspaceResponsableAtelier(req.utilisateur.id);
    return res.status(200).json(donnees);
  } catch (error) {
    return repondreErreur(res, error);
  }
};

export const obtenirMonEspaceResponsableEquipeController = async (req, res) => {
  try {
    const donnees = await obtenirEspaceResponsableEquipe(req.utilisateur.id);
    return res.status(200).json(donnees);
  } catch (error) {
    return repondreErreur(res, error);
  }
};

export const obtenirMonEspaceOperateurController = async (req, res) => {
  try {
    const donnees = await obtenirEspaceOperateur(req.utilisateur.id);
    return res.status(200).json(donnees);
  } catch (error) {
    return repondreErreur(res, error);
  }
};
