
import {
  creerOperateur,
  listerEquipes,
  listerOperateurs,
  modifierOperateur,
  supprimerOperateur,
} from "../services/operateur.service.js";

export const creerOperateurController = async (req, res) => {
  try {
    const operateur = await creerOperateur(req.body);
    return res.status(201).json({
      message: "Opérateur créé avec succès.",
      operateur,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la création de l'opérateur.",
    });
  }
};

export const listerEquipesController = async (req, res) => {
  try {
    const equipes = await listerEquipes();
    return res.status(200).json(equipes);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const listerOperateursController = async (req, res) => {
  try {
    const operateurs = await listerOperateurs();
    return res.status(200).json(operateurs);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const modifierOperateurController = async (req, res) => {
  try {
    const operateur = await modifierOperateur(
      req.params.matricule,
      req.body
    );

    return res.status(200).json({
      message: "Opérateur modifié avec succès.",
      operateur,
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la modification.",
    });
  }
};

export const supprimerOperateurController = async (req, res) => {
  try {
    const resultat = await supprimerOperateur(req.params.matricule);
    return res.status(200).json(resultat);
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      message: error.message || "Erreur lors de la suppression.",
    });
  }
};
