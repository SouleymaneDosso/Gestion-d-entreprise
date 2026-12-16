import {
  creerFournisseur,
  listerFournisseurs
} from "../services/fournisseur.service.js";

export const creerFournisseurController = async (req, res) => {
  try {
    const fournisseur = await creerFournisseur(req.body);

    return res.status(201).json({
      message: "Fournisseur créé avec succès.",
      fournisseur
    });
  } catch (error) {
    console.error("Erreur création fournisseur :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création du fournisseur."
    });
  }
};

export const listerFournisseursController = async (req, res) => {
  try {
    const fournisseurs = await listerFournisseurs();

    return res.status(200).json(fournisseurs);
  } catch (error) {
    console.error("Erreur liste fournisseurs :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des fournisseurs."
    });
  }
};