import {
  creerProduit,
  listerProduits
} from "../services/produit.service.js";

export const creerProduitController = async (req, res) => {
  try {
    const produit = await creerProduit(req.body);

    return res.status(201).json({
      message: "Produit créé avec succès.",
      produit
    });
  } catch (error) {
    console.error("Erreur création produit :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création du produit."
    });
  }
};

export const listerProduitsController = async (req, res) => {
  try {
    const produits = await listerProduits();

    return res.status(200).json(produits);
  } catch (error) {
    console.error("Erreur liste produits :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des produits."
    });
  }
};