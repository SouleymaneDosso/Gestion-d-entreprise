import {
  creerLotProduction,
  listerLotsProduction
} from "../services/lotProduction.service.js";

export const creerLotProductionController = async (req, res) => {
  try {
    const lot = await creerLotProduction(req.body);

    return res.status(201).json({
      message: "Lot de production créé avec succès.",
      lot
    });
  } catch (error) {
    console.error("Erreur création lot :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création du lot."
    });
  }
};

export const listerLotsProductionController = async (req, res) => {
  try {
    const lots = await listerLotsProduction();

    return res.status(200).json(lots);
  } catch (error) {
    console.error("Erreur liste lots :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des lots."
    });
  }
};