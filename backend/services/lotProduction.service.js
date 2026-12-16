import prisma from "../prisma.js";

export const creerLotProduction = async (donnees) => {
  const {
    dateProduction,
    produitReference,
    ligneNumero,
    participants
  } = donnees;

  // Vérifier les champs obligatoires
  if (
    !dateProduction ||
    !produitReference?.trim() ||
    ligneNumero === undefined ||
    !Array.isArray(participants) ||
    participants.length === 0
  ) {
    const erreur = new Error(
      "La date, le produit, la ligne et au moins un opérateur sont obligatoires."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  const numeroLigne = Number(ligneNumero);
  const date = new Date(dateProduction);

  if (!Number.isInteger(numeroLigne) || numeroLigne <= 0) {
    const erreur = new Error("Numéro de ligne invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  if (Number.isNaN(date.getTime())) {
    const erreur = new Error("Date de production invalide.");
    erreur.statusCode = 400;
    throw erreur;
  }

  // Vérifier les matricules des participants
  const matricules = participants.map((p) => p.matricule);

  if (
    matricules.some((matricule) => !matricule) ||
    new Set(matricules).size !== matricules.length
  ) {
    const erreur = new Error(
      "Les matricules des opérateurs doivent être renseignés et uniques."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  return prisma.$transaction(async (tx) => {
    // Vérifier le produit
    const produit = await tx.produit.findUnique({
      where: {
        reference: produitReference.trim()
      }
    });

    if (!produit) {
      const erreur = new Error("Ce produit n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Vérifier la ligne de production
    const ligne = await tx.ligneProduction.findUnique({
      where: {
        numero: numeroLigne
      }
    });

    if (!ligne) {
      const erreur = new Error("Cette ligne de production n'existe pas.");
      erreur.statusCode = 404;
      throw erreur;
    }

    // Vérifier les opérateurs
    const operateurs = await tx.operateur.findMany({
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

    // Créer le lot et ses participants
    return tx.lotProduction.create({
      data: {
        dateProduction: date,
        produitReference: produitReference.trim(),
        ligneNumero: numeroLigne,
        participants: {
          create: matricules.map((matricule) => ({
            matricule
          }))
        }
      },
      include: {
        produit: true,
        ligne: {
          include: {
            atelier: true
          }
        },
        participants: {
          include: {
            operateur: true
          }
        }
      }
    });
  });
};

export const listerLotsProduction = async () => {
  return prisma.lotProduction.findMany({
    include: {
      produit: true,
      ligne: {
        include: {
          atelier: true
        }
      },
      participants: {
        include: {
          operateur: true
        }
      },
      incidents: {
        include: {
          type: true
        }
      }
    },
    orderBy: {
      dateProduction: "desc"
    }
  });
};