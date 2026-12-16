
import { creerCommande, listerMesCommandes,listerToutesLesCommandes,annulerCommande,confirmerCommande, marquerCommandePayee } from "../services/commande.service.js";

export const creerCommandeController = async (req, res) => {
  try {
    const commande = await creerCommande(req.utilisateur.id, req.body);

    return res.status(201).json({
      message: "Commande créée avec succès.",
      commande,
    });
  } catch (error) {
    console.error("Erreur création commande :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création de la commande.",
    });
  }
};

export const listerMesCommandesController = async (req, res) => {
  try {
    const commandes = await listerMesCommandes(req.utilisateur.id);

    return res.status(200).json({
      message: "Historique des commandes récupéré avec succès.",
      commandes,
    });
  } catch (error) {
    console.error("Erreur historique commandes :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la récupération des commandes.",
    });
  }
};

export const listerToutesLesCommandesController = async (req, res) => {
  try {
    const commandes = await listerToutesLesCommandes();

    return res.status(200).json({
      message: "Liste des commandes récupérée avec succès.",
      commandes,
    });
  } catch (error) {
    console.error("Erreur liste commandes :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la récupération des commandes.",
    });
  }
};

export const annulerCommandeController = async (req, res) => {
  try {
    const commande = await annulerCommande(Number(req.params.id));

    return res.status(200).json({
      message: "Commande annulée et stock restauré avec succès.",
      commande,
    });
  } catch (error) {
    console.error("Erreur annulation commande :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de l'annulation de la commande.",
    });
  }
};


export const confirmerCommandeController = async (req, res) => {
  try {
    const commande = await confirmerCommande(Number(req.params.id));

    return res.status(200).json({
      message: "Commande confirmée avec succès.",
      commande,
    });
  } catch (error) {
    console.error("Erreur confirmation commande :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la confirmation.",
    });
  }
};



export const marquerCommandePayeeController = async (req, res) => {
  try {
    const commande = await marquerCommandePayee(Number(req.params.id));

    return res.status(200).json({
      message: "Commande marquée comme payée avec succès.",
      commande,
    });
  } catch (error) {
    console.error("Erreur paiement commande :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la mise à jour du paiement.",
    });
  }
};
