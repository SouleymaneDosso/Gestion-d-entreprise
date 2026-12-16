import prisma from "../prisma.js";

export const creerConsommationPiece = async (donnees) => {
  const {
    interventionId,
    matricule,
    pieceReference,
    quantite,
  } = donnees;

  if (
    interventionId === undefined ||
    !matricule?.trim() ||
    !pieceReference?.trim() ||
    quantite === undefined
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  const idIntervention = Number(interventionId);
  const quantiteConsommee = Number(quantite);
  const matriculeOperateur = matricule.trim();
  const referencePiece = pieceReference.trim();

  if (!Number.isInteger(idIntervention) || idIntervention <= 0) {
    const erreur = new Error("Identifiant d'intervention invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  if (!Number.isInteger(quantiteConsommee) || quantiteConsommee <= 0) {
    const erreur = new Error(
      "La quantité doit être un entier strictement positif."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  return prisma.$transaction(async (tx) => {
    const intervention = await tx.intervention.findUnique({
      where: { id: idIntervention },
    });

    if (!intervention) {
      const erreur = new Error("Cette intervention n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    const participation = await tx.participationIntervention.findUnique({
      where: {
        interventionId_matricule: {
          interventionId: idIntervention,
          matricule: matriculeOperateur,
        },
      },
    });

    if (!participation) {
      const erreur = new Error(
        "Cet opérateur ne participe pas à cette intervention."
      );
      erreur.statusCode = 400;
      throw erreur;
    }

    const piece = await tx.pieceRechange.findUnique({
      where: { reference: referencePiece },
    });

    if (!piece) {
      const erreur = new Error("Cette pièce de rechange n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Décrémentation conditionnelle : impossible de passer sous zéro.
    const resultat = await tx.pieceRechange.updateMany({
      where: {
        reference: referencePiece,
        quantiteStock: {
          gte: quantiteConsommee,
        },
      },
      data: {
        quantiteStock: {
          decrement: quantiteConsommee,
        },
      },
    });

    if (resultat.count === 0) {
      const erreur = new Error(
        `Stock insuffisant. Stock disponible : ${piece.quantiteStock}.`
      );
      erreur.statusCode = 409;
      throw erreur;
    }

    const consommation = await tx.consommationPiece.create({
      data: {
        interventionId: idIntervention,
        matricule: matriculeOperateur,
        pieceReference: referencePiece,
        quantite: quantiteConsommee,
      },
      include: {
        piece: true,
        participation: {
          include: {
            operateur: true,
            intervention: true,
          },
        },
      },
    });

    return {
      ...consommation,
      stockRestant: piece.quantiteStock - quantiteConsommee,
    };
  });
};

export const listerConsommationsPieces = async () => {
  return prisma.consommationPiece.findMany({
    include: {
      piece: true,
      participation: {
        include: {
          operateur: true,
          intervention: true,
        },
      },
    },
    orderBy: [
      {
        interventionId: "desc",
      },
      {
        matricule: "asc",
      },
    ],
  });
};