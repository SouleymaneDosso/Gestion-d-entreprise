
import prisma from "../prisma.js";

const erreur = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Créer une machine
export const creerMachine = async (donnees) => {
  const { ligneNumero } = donnees;

  if (ligneNumero === undefined || ligneNumero === null) {
    throw erreur("Le numéro de ligne est obligatoire.");
  }

  const numeroLigne = Number(ligneNumero);

  if (!Number.isInteger(numeroLigne)) {
    throw erreur("Le numéro de ligne doit être un entier valide.");
  }

  const ligne = await prisma.ligneProduction.findUnique({
    where: { numero: numeroLigne },
  });

  if (!ligne) {
    throw erreur("Ligne de production introuvable.", 404);
  }

  return await prisma.machine.create({
    data: {
      ligneNumero: numeroLigne,
    },
    include: {
      ligne: {
        include: {
          atelier: true,
        },
      },
    },
  });
};

// Lister les machines
export const listerMachines = async () => {
  return await prisma.machine.findMany({
    include: {
      ligne: {
        include: {
          atelier: true,
        },
      },
    },
    orderBy: {
      id: "asc",
    },
  });
};

// Modifier l'affectation d'une machine
export const modifierMachine = async (id, donnees) => {
  const machineId = Number(id);

  if (!Number.isInteger(machineId)) {
    throw erreur("Identifiant de machine invalide.");
  }

  const machine = await prisma.machine.findUnique({
    where: { id: machineId },
  });

  if (!machine) {
    throw erreur("Machine introuvable.", 404);
  }

  if (donnees.ligneNumero === undefined || donnees.ligneNumero === null) {
    throw erreur("Le numéro de ligne est obligatoire.");
  }

  const numeroLigne = Number(donnees.ligneNumero);

  if (!Number.isInteger(numeroLigne)) {
    throw erreur("Le numéro de ligne doit être un entier valide.");
  }

  const ligne = await prisma.ligneProduction.findUnique({
    where: { numero: numeroLigne },
  });

  if (!ligne) {
    throw erreur("Ligne de production introuvable.", 404);
  }

  return await prisma.machine.update({
    where: { id: machineId },
    data: {
      ligneNumero: numeroLigne,
    },
    include: {
      ligne: {
        include: {
          atelier: true,
        },
      },
    },
  });
};

// Supprimer une machine
export const supprimerMachine = async (id) => {
  const machineId = Number(id);

  if (!Number.isInteger(machineId)) {
    throw erreur("Identifiant de machine invalide.");
  }

  const machine = await prisma.machine.findUnique({
    where: { id: machineId },
  });

  if (!machine) {
    throw erreur("Machine introuvable.", 404);
  }

  try {
    await prisma.machine.delete({
      where: { id: machineId },
    });

    return {
      message: "Machine supprimée avec succès.",
    };
  } catch (error) {
    if (error.code === "P2003" || error.code === "P2014") {
      throw erreur(
        "Impossible de supprimer cette machine : elle est encore liée à une ou plusieurs interventions.",
        409
      );
    }
    throw error;
  }
};
