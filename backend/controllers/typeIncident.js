import {
  creerTypeIncident,
  listerTypesIncidents
} from "../services/typeIncident.service.js";

export const creerTypeIncidentController = async (req, res) => {
  try {
    const typeIncident = await creerTypeIncident(req.body);

    return res.status(201).json({
      message: "Type d'incident créé avec succès.",
      typeIncident
    });
  } catch (error) {
    console.error("Erreur création type incident :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création du type d'incident."
    });
  }
};

export const listerTypesIncidentsController = async (req, res) => {
  try {
    const types = await listerTypesIncidents();

    return res.status(200).json(types);
  } catch (error) {
    console.error("Erreur liste types incidents :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des types d'incidents."
    });
  }
};