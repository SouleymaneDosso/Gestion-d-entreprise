
import {
  listerResponsablesAtelier,
  creerAtelier,
  modifierResponsableAtelier,
  supprimerResponsableAtelier,
  modifierAtelier,
  supprimerAtelier,
} from "../services/atelier.service.js";

// Lister les responsables d'atelier disponibles
export const listerResponsablesAtelierController = async (req, res) => {
  try {
    const responsables = await listerResponsablesAtelier();
    res.status(200).json(responsables);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Créer un atelier
export const creerAtelierController = async (req, res) => {
  try {
    const atelier = await creerAtelier(req.body);

    res.status(201).json({
      message: "Atelier créé avec succès.",
      atelier,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Modifier un responsable d'atelier
export const modifierResponsableAtelierController = async (req, res) => {
  try {
    const resultat = await modifierResponsableAtelier(
      req.params.id,
      req.body
    );

    res.status(200).json({
      message: "Responsable d'atelier modifié avec succès.",
      resultat,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Supprimer un responsable d'atelier
export const supprimerResponsableAtelierController = async (req, res) => {
  try {
    const resultat = await supprimerResponsableAtelier(req.params.id);
    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Modifier un atelier
export const modifierAtelierController = async (req, res) => {
  try {
    const atelier = await modifierAtelier(
      req.params.numero,
      req.body
    );

    res.status(200).json({
      message: "Atelier modifié avec succès.",
      atelier,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

// Supprimer un atelier
export const supprimerAtelierController = async (req, res) => {
  try {
    const resultat = await supprimerAtelier(req.params.numero);
    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};
