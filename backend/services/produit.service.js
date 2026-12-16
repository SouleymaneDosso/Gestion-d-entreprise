import prisma from "../prisma.js";

export const creerProduit = async (donnees) => {
  const { reference, designation, prixVente, quantiteStock } = donnees;

  // Vérifier les champs obligatoires
  if (
    !reference?.trim() ||
    !designation?.trim() ||
    prixVente === undefined ||
    quantiteStock === undefined
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  const prix = Number(prixVente);
  const quantite = Number(quantiteStock);

  // Vérifier le prix
  if (!Number.isFinite(prix) || prix < 0) {
    const erreur = new Error("Le prix de vente doit être positif ou nul.");
    erreur.statusCode = 400;
    throw erreur;
  }

  // Vérifier le stock
  if (!Number.isInteger(quantite) || quantite < 0) {
    const erreur = new Error("La quantité en stock doit être un entier positif ou nul.");
    erreur.statusCode = 400;
    throw erreur;
  }

  try {
    return await prisma.produit.create({
      data: {
        reference: reference.trim(),
        designation: designation.trim(),
        prixVente: prix,
        quantiteStock: quantite
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      const erreur = new Error("Cette référence de produit existe déjà.");
      erreur.statusCode = 409;
      throw erreur;
    }

    throw error;
  }
};

export const listerProduits = async () => {
  return prisma.produit.findMany({
    orderBy: {
      designation: "asc"
    }
  });
};