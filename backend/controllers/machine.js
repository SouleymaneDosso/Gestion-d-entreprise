
import {
  creerMachine,
  listerMachines,
  modifierMachine,
  supprimerMachine,
} from "../services/machine.service.js";

export const creerMachineController = async (req, res) => {
  try {
    const machine = await creerMachine(req.body);

    res.status(201).json({
      message: "Machine créée avec succès.",
      machine,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const listerMachinesController = async (req, res) => {
  try {
    const machines = await listerMachines();
    res.status(200).json(machines);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const modifierMachineController = async (req, res) => {
  try {
    const machine = await modifierMachine(req.params.id, req.body);

    res.status(200).json({
      message: "Machine modifiée avec succès.",
      machine,
    });
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};

export const supprimerMachineController = async (req, res) => {
  try {
    const resultat = await supprimerMachine(req.params.id);
    res.status(200).json(resultat);
  } catch (error) {
    res.status(error.statusCode || 500).json({
      message: error.message,
    });
  }
};
