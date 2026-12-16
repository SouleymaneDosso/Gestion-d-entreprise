
import prisma from "../prisma.js";

const erreur = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Créer une ligne de production
export const creerLigneProduction = async (donnees) => {
  const { numero, nombreOperateurs, atelierNumero } = donnees;

  if (
    numero === undefined ||
    numero === null ||
    nombreOperateurs === undefined ||
    nombreOperateurs === null ||
    atelierNumero === undefined ||
    atelierNumero === null
  ) {
    throw erreur("Tous les champs sont obligatoires.");
  }

  const numeroLigne = Number(numero);
  const nombre = Number(nombreOperateurs);
  const numeroAtelier = Number(atelierNumero);

  if (
    !Number.isInteger(numeroLigne) ||
    numeroLigne <= 0 ||
    !Number.isInteger(nombre) ||
    nombre <= 0 ||
    !Number.isInteger(numeroAtelier)
  ) {
    throw erreur(
      "Les numéros et le nombre d'opérateurs doivent être des entiers valides."
    );
  }

  const atelier = await prisma.atelier.findUnique({
    where: { numero: numeroAtelier },
  });

  if (!atelier) {
    throw erreur("Atelier introuvable.", 404);
  }

  try {
    return await prisma.ligneProduction.create({
      data: {
        numero: numeroLigne,
        nombreOperateurs: nombre,
        atelierNumero: numeroAtelier,
      },
      include: {
        atelier: true,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Ce numéro de ligne existe déjà.", 409);
    }
    throw error;
  }
};

// Lister les lignes de production
export const listerLignesProduction = async () => {
  return await prisma.ligneProduction.findMany({
    include: {
      atelier: true,
    },
    orderBy: {
      numero: "asc",
    },
  });
};

// Modifier une ligne de production
export const modifierLigneProduction = async (numero, donnees) => {
  const numeroLigne = Number(numero);

  if (!Number.isInteger(numeroLigne)) {
    throw erreur("Numéro de ligne invalide.");
  }

  const ligne = await prisma.ligneProduction.findUnique({
    where: { numero: numeroLigne },
  });

  if (!ligne) {
    throw erreur("Ligne de production introuvable.", 404);
  }

  const data = {};

  if (donnees.nombreOperateurs !== undefined) {
    const nombre = Number(donnees.nombreOperateurs);

    if (!Number.isInteger(nombre) || nombre <= 0) {
      throw erreur("Le nombre d'opérateurs doit être un entier positif.");
    }

    data.nombreOperateurs = nombre;
  }

  if (donnees.atelierNumero !== undefined) {
    const numeroAtelier = Number(donnees.atelierNumero);

    if (!Number.isInteger(numeroAtelier)) {
      throw erreur("Numéro d'atelier invalide.");
    }

    const atelier = await prisma.atelier.findUnique({
      where: { numero: numeroAtelier },
    });

    if (!atelier) {
      throw erreur("Atelier introuvable.", 404);
    }

    data.atelierNumero = numeroAtelier;
  }

  if (Object.keys(data).length === 0) {
    throw erreur("Aucune information à modifier.");
  }

  return await prisma.ligneProduction.update({
    where: { numero: numeroLigne },
    data,
    include: {
      atelier: true,
    },
  });
};

// Supprimer une ligne de production
export const supprimerLigneProduction = async (numero) => {
  const numeroLigne = Number(numero);

  if (!Number.isInteger(numeroLigne)) {
    throw erreur("Numéro de ligne invalide.");
  }

  const ligne = await prisma.ligneProduction.findUnique({
    where: { numero: numeroLigne },
  });

  if (!ligne) {
    throw erreur("Ligne de production introuvable.", 404);
  }

  try {
    await prisma.ligneProduction.delete({
      where: { numero: numeroLigne },
    });

    return {
      message: "Ligne de production supprimée avec succès.",
    };
  } catch (error) {
    if (error.code === "P2003" || error.code === "P2014") {
      throw erreur(
        "Impossible de supprimer cette ligne : elle possède encore des machines. Supprimez ou réaffectez d'abord ces machines.",
        409
      );
    }
    throw error;
  }
};
