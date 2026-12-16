
import {
  creerLigneProduction,
  listerLignesProduction,
  modifierLigneProduction,
  supprimerLigneProduction,
} from "../services/ligneProduction.service.js";

export const creerLigneProductionController = async (req, res) => {
  try {
    const ligne = await creerLigneProduction(req.body);

    res.status(201).json({
      message: "Ligne de production créée avec succès.",
      ligne,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const listerLignesProductionController = async (req, res) => {
  try {
    const lignes = await listerLignesProduction();
    res.status(200).json(lignes);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const modifierLigneProductionController = async (req, res) => {
  try {
    const ligne = await modifierLigneProduction(
      req.params.numero,
      req.body
    );

    res.status(200).json({
      message: "Ligne de production modifiée avec succès.",
      ligne,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const supprimerLigneProductionController = async (req, res) => {
  try {
    const resultat = await supprimerLigneProduction(req.params.numero);
    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};
