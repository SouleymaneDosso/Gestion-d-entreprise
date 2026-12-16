import prisma from "../prisma.js";

export const creerIncident = async (donnees) => {
  const { lotId, typeCode, dureeArretMinutes } = donnees;

  // Vérifier les champs obligatoires
  if (
    lotId === undefined ||
    !typeCode?.trim() ||
    dureeArretMinutes === undefined
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  const idLot = Number(lotId);
  const duree = Number(dureeArretMinutes);

  if (!Number.isInteger(idLot) || idLot <= 0) {
    const erreur = new Error("Identifiant de lot invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  if (!Number.isInteger(duree) || duree <= 0) {
    const erreur = new Error(
      "La durée d'arrêt doit être un entier positif."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  return prisma.$transaction(async (tx) => {
    // Vérifier le lot
    const lot = await tx.lotProduction.findUnique({
      where: { id: idLot }
    });

    if (!lot) {
      const erreur = new Error("Ce lot de production n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Vérifier le type d'incident
    const type = await tx.typeIncident.findUnique({
      where: { code: typeCode.trim() }
    });

    if (!type) {
      const erreur = new Error("Ce type d'incident n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Enregistrer l'incident
    return tx.incident.create({
      data: {
        lotId: idLot,
        typeCode: typeCode.trim(),
        dureeArretMinutes: duree
      },
      include: {
        lot: {
          include: {
            produit: true,
            ligne: true
          }
        },
        type: true
      }
    });
  });
};

export const listerIncidents = async () => {
  return prisma.incident.findMany({
    include: {
      lot: {
        include: {
          produit: true,
          ligne: true
        }
      },
      type: true
    },
    orderBy: {
      numero: "desc"
    }
  });
};