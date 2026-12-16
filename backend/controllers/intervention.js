import {
  creerIntervention,
  listerInterventions
} from "../services/intervention.service.js";

export const creerInterventionController = async (req, res) => {
  try {
    const intervention = await creerIntervention(req.body);

    return res.status(201).json({
      message: "Intervention créée avec succès.",
      intervention
    });
  } catch (error) {
    console.error("Erreur création intervention :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création de l'intervention."
    });
  }
};

export const listerInterventionsController = async (req, res) => {
  try {
    const interventions = await listerInterventions();

    return res.status(200).json(interventions);
  } catch (error) {
    console.error("Erreur liste interventions :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des interventions."
    });
  }
};