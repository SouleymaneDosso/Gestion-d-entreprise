import {
  creerPieceRechange,
  listerPiecesRechange
} from "../services/pieceRechange.service.js";

export const creerPieceRechangeController = async (req, res) => {
  try {
    const piece = await creerPieceRechange(req.body);

    return res.status(201).json({
      message: "Pièce de rechange créée avec succès.",
      piece
    });
  } catch (error) {
    console.error("Erreur création pièce :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création de la pièce."
    });
  }
};

export const listerPiecesRechangeController = async (req, res) => {
  try {
    const pieces = await listerPiecesRechange();

    return res.status(200).json(pieces);
  } catch (error) {
    console.error("Erreur liste pièces :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des pièces."
    });
  }
};