import prisma from "../prisma.js";

export const creerCompositionPiece = async (donnees) => {
  const {
    pieceParentReference,
    pieceComposantReference,
    quantite
  } = donnees;

  // Vérifier les champs obligatoires
  if (
    !pieceParentReference?.trim() ||
    !pieceComposantReference?.trim() ||
    quantite === undefined
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  const parent = pieceParentReference.trim();
  const composant = pieceComposantReference.trim();
  const nombre = Number(quantite);

  // Vérifier la quantité
  if (!Number.isInteger(nombre) || nombre <= 0) {
    const erreur = new Error("La quantité doit être un entier positif.");
    erreur.statusCode = 400;
    throw erreur;
  }

  // Une pièce ne peut pas être son propre composant
  if (parent === composant) {
    const erreur = new Error(
      "Une pièce ne peut pas être composée d'elle-même."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  return prisma.$transaction(async (tx) => {
    // Vérifier l'existence de la pièce parent
    const pieceParent = await tx.pieceRechange.findUnique({
      where: { reference: parent }
    });

    if (!pieceParent) {
      const erreur = new Error("La pièce parent n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Vérifier l'existence du composant
    const pieceComposant = await tx.pieceRechange.findUnique({
      where: { reference: composant }
    });

    if (!pieceComposant) {
      const erreur = new Error("La pièce composante n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Vérifier qu'il n'existe pas déjà un chemin du composant vers le parent
    const dejaInclus = await tx.$queryRaw`
      WITH RECURSIVE composants(reference) AS (
        SELECT "pieceComposantReference"
        FROM "CompositionPiece"
        WHERE "pieceParentReference" = ${composant}

        UNION

        SELECT cp."pieceComposantReference"
        FROM "CompositionPiece" cp
        INNER JOIN composants c
          ON cp."pieceParentReference" = c.reference
      )
      SELECT reference
      FROM composants
      WHERE reference = ${parent}
      LIMIT 1
    `;

    if (dejaInclus.length > 0) {
      const erreur = new Error(
        "Cette composition créerait une boucle entre les pièces."
      );
      erreur.statusCode = 400;
      throw erreur;
    }

    // Créer la composition
    return tx.compositionPiece.create({
      data: {
        pieceParentReference: parent,
        pieceComposantReference: composant,
        quantite: nombre
      },
      include: {
        pieceParent: true,
        pieceComposant: true
      }
    });
  });
};

export const listerCompositionsPieces = async () => {
  return prisma.compositionPiece.findMany({
    include: {
      pieceParent: true,
      pieceComposant: true
    },
    orderBy: {
      pieceParentReference: "asc"
    }
  });
};