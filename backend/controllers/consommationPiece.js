import {
  creerConsommationPiece,
  listerConsommationsPieces
} from "../services/consommationPiece.service.js";

export const creerConsommationPieceController = async (req, res) => {
  try {
    const consommation = await creerConsommationPiece(req.body);

    return res.status(201).json({
      message: "Consommation de pièce enregistrée avec succès.",
      consommation
    });
  } catch (error) {
    console.error("Erreur création consommation :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de l'enregistrement de la consommation."
    });
  }
};

export const listerConsommationsPiecesController = async (req, res) => {
  try {
    const consommations = await listerConsommationsPieces();

    return res.status(200).json(consommations);
  } catch (error) {
    console.error("Erreur liste consommations :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des consommations."
    });
  }
};