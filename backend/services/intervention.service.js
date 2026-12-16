import prisma from "../prisma.js";

export const creerIntervention = async (donnees) => {
  const { machineId, dateDebut, participants } = donnees;

  // Vérifier les champs obligatoires
  if (
    machineId === undefined ||
    !dateDebut ||
    !Array.isArray(participants) ||
    participants.length === 0
  ) {
    const erreur = new Error(
      "La machine, la date et au moins un opérateur sont obligatoires."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  // Vérifier l'identifiant de la machine
  const idMachine = Number(machineId);

  if (!Number.isInteger(idMachine) || idMachine <= 0) {
    const erreur = new Error("Identifiant de machine invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  // Vérifier la date
  const date = new Date(dateDebut);

  if (Number.isNaN(date.getTime())) {
    const erreur = new Error("Date de début invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  // Vérifier que la machine existe
  const machine = await prisma.machine.findUnique({
    where: { id: idMachine }
  });

  if (!machine) {
    const erreur = new Error("Cette machine n'existe pas.");
    erreur.statusCode = 404;
    throw erreur;
  }

  // Vérifier les participants
  const matricules = participants.map((p) => p.matricule);

  if (
    matricules.some((matricule) => !matricule) ||
    new Set(matricules).size !== matricules.length
  ) {
    const erreur = new Error(
      "Les matricules doivent être renseignés et uniques."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  for (const participant of participants) {
    const duree = Number(participant.dureeMinutes);

    if (!Number.isInteger(duree) || duree <= 0) {
      const erreur = new Error(
        "La durée de chaque opérateur doit être un entier positif."
      );
      erreur.statusCode = 400;
      throw erreur;
    }
  }

  // Vérifier que tous les opérateurs existent
  const operateurs = await prisma.operateur.findMany({
    where: {
      matricule: {
        in: matricules
      }
    }
  });

  if (operateurs.length !== matricules.length) {
    const erreur = new Error(
      "Un ou plusieurs opérateurs n'existent pas."
    );
    erreur.statusCode = 404;
    throw erreur;
  }

  // Créer l'intervention et ses participants dans une transaction
  return prisma.intervention.create({
    data: {
      machineId: idMachine,
      dateDebut: date,
      participants: {
        create: participants.map((participant) => ({
          matricule: participant.matricule,
          dureeMinutes: Number(participant.dureeMinutes)
        }))
      }
    },
    include: {
      machine: {
        include: {
          ligne: {
            include: {
              atelier: true
            }
          }
        }
      },
      participants: {
        include: {
          operateur: true
        }
      }
    }
  });
};

export const listerInterventions = async () => {
  return prisma.intervention.findMany({
    include: {
      machine: {
        include: {
          ligne: {
            include: {
              atelier: true
            }
          }
        }
      },
      participants: {
        include: {
          operateur: true,
          consommations: {
            include: {
              piece: true
            }
          }
        }
      }
    },
    orderBy: {
      dateDebut: "desc"
    }
  });
};