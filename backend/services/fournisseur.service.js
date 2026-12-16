import prisma from "../prisma.js";

export const creerFournisseur = async (donnees) => {
  const { code, raisonSociale, adresse, telephone } = donnees;

  // Vérifier les champs obligatoires
  if (
    !code?.trim() ||
    !raisonSociale?.trim() ||
    !adresse?.trim() ||
    !telephone?.trim()
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  try {
    return await prisma.fournisseur.create({
      data: {
        code: code.trim(),
        raisonSociale: raisonSociale.trim(),
        adresse: adresse.trim(),
        telephone: telephone.trim()
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      const erreur = new Error("Ce code fournisseur existe déjà.");
      erreur.statusCode = 409;
      throw erreur;
    }

    throw error;
  }
};

export const listerFournisseurs = async () => {
  return prisma.fournisseur.findMany({
    orderBy: {
      raisonSociale: "asc"
    }
  });
};