import prisma from "../prisma.js";

export const creerTypeIncident = async (donnees) => {
  const { code, libelle } = donnees;

  if (!code?.trim() || !libelle?.trim()) {
    const erreur = new Error("Le code et le libellé sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  try {
    return await prisma.typeIncident.create({
      data: {
        code: code.trim(),
        libelle: libelle.trim()
      }
    });
  } catch (error) {
    if (error.code === "P2002") {
      const erreur = new Error("Ce code de type d'incident existe déjà.");
      erreur.statusCode = 409;
      throw erreur;
    }

    throw error;
  }
};

export const listerTypesIncidents = async () => {
  return prisma.typeIncident.findMany({
    orderBy: {
      code: "asc"
    }
  });
};