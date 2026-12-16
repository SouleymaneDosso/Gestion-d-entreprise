
import {
  creerResponsableEquipe,
  listerResponsablesEquipe,
  modifierResponsableEquipe,
  supprimerResponsableEquipe,
  creerEquipe,
  modifierEquipe,
  supprimerEquipe,
  listerAteliers,
} from "../services/atelier.service.js";

export const creerResponsableEquipeController = async (req, res) => {
  try {
    const resultat = await creerResponsableEquipe(req.body);
    res.status(201).json({
      message: "Responsable d'équipe créé avec succès.",
      resultat,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const listerResponsablesEquipeController = async (req, res) => {
  try {
    res.status(200).json(await listerResponsablesEquipe());
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const modifierResponsableEquipeController = async (req, res) => {
  try {
    const resultat = await modifierResponsableEquipe(req.params.id, req.body);
    res.status(200).json({
      message: "Responsable d'équipe modifié avec succès.",
      resultat,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const supprimerResponsableEquipeController = async (req, res) => {
  try {
    const resultat = await supprimerResponsableEquipe(req.params.id);
    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const creerEquipeController = async (req, res) => {
  try {
    const equipe = await creerEquipe(req.body);
    res.status(201).json({
      message: "Équipe créée avec succès.",
      equipe,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const modifierEquipeController = async (req, res) => {
  try {
    const equipe = await modifierEquipe(req.params.numero, req.body);
    res.status(200).json({
      message: "Équipe modifiée avec succès.",
      equipe,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const supprimerEquipeController = async (req, res) => {
  try {
    const resultat = await supprimerEquipe(req.params.numero);
    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};

export const listerAteliersController = async (req, res) => {
  try {
    res.status(200).json(await listerAteliers());
  } catch (error) {
    res.status(error.statusCode || 500).json({ message: error.message });
  }
};
