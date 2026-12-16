import {
  creerCompositionPiece,
  listerCompositionsPieces
} from "../services/compositionPiece.service.js";

export const creerCompositionPieceController = async (req, res) => {
  try {
    const composition = await creerCompositionPiece(req.body);

    return res.status(201).json({
      message: "Composition de pièce créée avec succès.",
      composition
    });
  } catch (error) {
    console.error("Erreur création composition :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création de la composition."
    });
  }
};

export const listerCompositionsPiecesController = async (req, res) => {
  try {
    const compositions = await listerCompositionsPieces();

    return res.status(200).json(compositions);
  } catch (error) {
    console.error("Erreur liste compositions :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des compositions."
    });
  }
};