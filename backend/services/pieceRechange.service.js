import prisma from "../prisma.js";

export const creerPieceRechange = async (donnees) => {
  const { reference, libelle, prixUnitaireHT, quantiteStock } = donnees;

  // Vérifier les champs obligatoires
  if (
    !reference ||
    !libelle ||
    prixUnitaireHT === undefined ||
    quantiteStock === undefined
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  const prix = Number(prixUnitaireHT);
  const quantite = Number(quantiteStock);

  // Vérifier le prix
  if (!Number.isFinite(prix) || prix < 0) {
    const erreur = new Error("Le prix doit être un nombre positif ou nul.");
    erreur.statusCode = 400;
    throw erreur;
  }

  // Vérifier la quantité
  if (!Number.isInteger(quantite) || quantite < 0) {
    const erreur = new Error("La quantité doit être un entier positif ou nul.");
    erreur.statusCode = 400;
    throw erreur;
  }

  try {
    return await prisma.pieceRechange.create({
      data: {
        reference: reference.trim(),
        libelle: libelle.trim(),
        prixUnitaireHT: prix,
        quantiteStock: quantite
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      const erreur = new Error("Cette référence de pièce existe déjà.");
      erreur.statusCode = 409;
      throw erreur;
    }

    throw error;
  }
};

export const listerPiecesRechange = async () => {
  return prisma.pieceRechange.findMany({
    orderBy: {
      reference: "asc"
    }
  });
};