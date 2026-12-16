import prisma from "../prisma.js";

export const creerApprovisionnement = async (donnees) => {
  const {
    pieceReference,
    fournisseurCode,
    prixAchatHT,
    dateAchat,
    quantite,
  } = donnees;

  if (
    !pieceReference?.trim() ||
    !fournisseurCode?.trim() ||
    prixAchatHT === undefined ||
    !dateAchat ||
    quantite === undefined
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  const reference = pieceReference.trim();
  const codeFournisseur = fournisseurCode.trim();
  const prix = Number(prixAchatHT);
  const quantiteAchetee = Number(quantite);
  const date = new Date(dateAchat);

  if (!Number.isFinite(prix) || prix < 0) {
    const erreur = new Error("Le prix d'achat doit être positif ou nul.");
    erreur.statusCode = 400;
    throw erreur;
  }

  if (!Number.isInteger(quantiteAchetee) || quantiteAchetee <= 0) {
    const erreur = new Error(
      "La quantité achetée doit être un entier strictement positif."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  if (Number.isNaN(date.getTime())) {
    const erreur = new Error("La date d'achat est invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  return prisma.$transaction(async (tx) => {
    const piece = await tx.pieceRechange.findUnique({
      where: { reference },
    });

    if (!piece) {
      const erreur = new Error("Cette pièce de rechange n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    const fournisseur = await tx.fournisseur.findUnique({
      where: { code: codeFournisseur },
    });

    if (!fournisseur) {
      const erreur = new Error("Ce fournisseur n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Enregistrer l'approvisionnement avec sa quantité.
    const approvisionnement = await tx.approvisionnement.create({
      data: {
        pieceReference: reference,
        fournisseurCode: codeFournisseur,
        quantite: quantiteAchetee,
        prixAchatHT: prix,
        dateAchat: date,
      },
    });

    // Ajouter la quantité au stock.
    const pieceMiseAJour = await tx.pieceRechange.update({
      where: { reference },
      data: {
        quantiteStock: {
          increment: quantiteAchetee,
        },
      },
    });

    return {
      ...approvisionnement,
      piece: {
        reference: piece.reference,
        libelle: piece.libelle,
        quantiteStock: pieceMiseAJour.quantiteStock,
      },
      fournisseur: {
        code: fournisseur.code,
        raisonSociale: fournisseur.raisonSociale,
      },
    };
  });
};

export const listerApprovisionnements = async () => {
  return prisma.approvisionnement.findMany({
    include: {
      piece: true,
      fournisseur: true,
    },
    orderBy: [
      { dateAchat: "desc" },
      { id: "desc" },
    ],
  });
};