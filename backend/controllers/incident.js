import {
  creerIncident,
  listerIncidents
} from "../services/incident.service.js";

export const creerIncidentController = async (req, res) => {
  try {
    const incident = await creerIncident(req.body);

    return res.status(201).json({
      message: "Incident enregistré avec succès.",
      incident
    });
  } catch (error) {
    console.error("Erreur création incident :", error);

    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de l'enregistrement de l'incident."
    });
  }
};

export const listerIncidentsController = async (req, res) => {
  try {
    const incidents = await listerIncidents();

    return res.status(200).json(incidents);
  } catch (error) {
    console.error("Erreur liste incidents :", error);

    return res.status(500).json({
      message: "Erreur lors de la récupération des incidents."
    });
  }
};