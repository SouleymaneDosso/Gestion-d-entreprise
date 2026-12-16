import {
  creerutilisateur,
  connecterUtilisateur,
  creerResponsableAtelier,
  inscrireClient,
  creerAdministateur,
} from "../services/utilisateur.service.js";

export const creerutilisateurController = async (req, res) => {
  try {
    const utilisateur = await creerutilisateur(req.body);

    res.status(201).json(utilisateur);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const creerAdministateurController = async (req, res) => {
  try {
    const utilisateur = await creerAdministateur(req.body);

    res.status(201).json(utilisateur);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

export const connecterUtilisateurController = async (req, res) => {
  try {
    const resultat = await connecterUtilisateur(req.body);

    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const creerResponsableAtelierController = async (req, res) => {
  try {
    const resultat = await creerResponsableAtelier(req.body);

    res.status(201).json({
      message: "Responsable d'atelier créé avec succès",
      resultat,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const inscrireClientController = async (req, res) => {
  try {
    const client = await inscrireClient(req.body);

    return res.status(201).json({
      message: "Inscription du client réussie.",
      client,
    });
  } catch (error) {
    console.error("Erreur inscription client :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de l'inscription du client.",
    });
  }
};
