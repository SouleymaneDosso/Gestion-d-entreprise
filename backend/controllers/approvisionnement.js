import {
  creerApprovisionnement,
  listerApprovisionnements
} from "../services/approvisionnement.service.js";

export const creerApprovisionnementController = async (req, res) => {
  try {
    const approvisionnement = await creerApprovisionnement(req.body);

    return res.status(201).json({
      message: "Approvisionnement enregistré avec succès.",
      approvisionnement
    });
  } catch (error) {
    console.error("Erreur création approvisionnement :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de l'enregistrement de l'approvisionnement."
    });
  }
};

export const listerApprovisionnementsController = async (req, res) => {
  try {
    const approvisionnements = await listerApprovisionnements();

    return res.status(200).json(approvisionnements);
  } catch (error) {
    console.error("Erreur liste approvisionnements :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des approvisionnements."
    });
  }
};