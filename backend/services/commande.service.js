
import prisma from "../prisma.js";

export const creerCommande = async (
  utilisateurId,
  { modePaiement, lignes }
) => {
  if (!utilisateurId) {
    const error = new Error("Utilisateur non identifié.");
    error.statusCode = 401;
    throw error;
  }

  if (!["A_LA_LIVRAISON", "SUR_PLACE"].includes(modePaiement)) {
    const error = new Error("Mode de paiement invalide.");
    error.statusCode = 400;
    throw error;
  }

  if (!Array.isArray(lignes) || lignes.length === 0) {
    const error = new Error("La commande doit contenir au moins un produit.");
    error.statusCode = 400;
    throw error;
  }

  const references = lignes.map((ligne) => ligne.produitReference);

  if (
    lignes.some(
      (ligne) =>
        !ligne.produitReference ||
        !Number.isInteger(ligne.quantite) ||
        ligne.quantite <= 0
    ) ||
    new Set(references).size !== references.length
  ) {
    const error = new Error(
      "Chaque produit doit avoir une référence unique et une quantité positive."
    );
    error.statusCode = 400;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const client = await tx.client.findUnique({
      where: { utilisateurId },
    });

    if (!client) {
      const error = new Error("Aucun profil client associé à cet utilisateur.");
      error.statusCode = 404;
      throw error;
    }

    const produits = await tx.produit.findMany({
      where: {
        reference: { in: references },
      },
    });

    if (produits.length !== lignes.length) {
      const error = new Error("Un ou plusieurs produits sont introuvables.");
      error.statusCode = 404;
      throw error;
    }

    const lignesAvecPrix = [];

    for (const ligne of lignes) {
      const produit = produits.find(
        (p) => p.reference === ligne.produitReference
      );

      const resultat = await tx.produit.updateMany({
        where: {
          reference: ligne.produitReference,
          quantiteStock: { gte: ligne.quantite },
        },
        data: {
          quantiteStock: { decrement: ligne.quantite },
        },
      });

      if (resultat.count === 0) {
        const error = new Error(
          `Stock insuffisant pour le produit ${ligne.produitReference}.`
        );
        error.statusCode = 409;
        throw error;
      }

      lignesAvecPrix.push({
        produitReference: produit.reference,
        quantite: ligne.quantite,
        prixUnitaire: produit.prixVente,
      });
    }

    return tx.commande.create({
      data: {
        clientId: client.id,
        modePaiement,
        lignes: {
          create: lignesAvecPrix,
        },
      },
      include: {
        lignes: {
          include: {
            produit: true,
          },
        },
        client: true,
      },
    });
  });
};


export const listerMesCommandes = async (utilisateurId) => {
  if (!utilisateurId) {
    const error = new Error("Utilisateur non identifié.");
    error.statusCode = 401;
    throw error;
  }

  const client = await prisma.client.findUnique({
    where: { utilisateurId },
  });

  if (!client) {
    const error = new Error("Profil client introuvable.");
    error.statusCode = 404;
    throw error;
  }

  return prisma.commande.findMany({
    where: {
      clientId: client.id,
    },
    orderBy: {
      dateCommande: "desc",
    },
    include: {
      lignes: {
        include: {
          produit: true,
        },
      },
    },
  });
};



export const listerToutesLesCommandes = async () => {
  return prisma.commande.findMany({
    orderBy: {
      dateCommande: "desc",
    },
    include: {
      client: {
        include: {
          utilisateur: {
            select: {
              nomUtilisateur: true,
            },
          },
        },
      },
      lignes: {
        include: {
          produit: true,
        },
      },
    },
  });
};


export const annulerCommande = async (commandeId) => {
  if (!Number.isInteger(Number(commandeId)) || Number(commandeId) <= 0) {
    const error = new Error("Identifiant de commande invalide.");
    error.statusCode = 400;
    throw error;
  }

  return prisma.$transaction(async (tx) => {
    const commande = await tx.commande.findUnique({
      where: { id: Number(commandeId) },
      include: {
        lignes: true,
      },
    });

    if (!commande) {
      const error = new Error("Commande introuvable.");
      error.statusCode = 404;
      throw error;
    }

    if (commande.statut === "ANNULEE") {
      const error = new Error("Cette commande est déjà annulée.");
      error.statusCode = 409;
      throw error;
    }

    const resultat = await tx.commande.updateMany({
      where: {
        id: commande.id,
        statut: { not: "ANNULEE" },
      },
      data: {
        statut: "ANNULEE",
      },
    });

    if (resultat.count === 0) {
      const error = new Error("Cette commande a déjà été annulée.");
      error.statusCode = 409;
      throw error;
    }

    for (const ligne of commande.lignes) {
      await tx.produit.update({
        where: {
          reference: ligne.produitReference,
        },
        data: {
          quantiteStock: {
            increment: ligne.quantite,
          },
        },
      });
    }

    return tx.commande.findUnique({
      where: { id: commande.id },
      include: {
        lignes: {
          include: {
            produit: true,
          },
        },
        client: true,
      },
    });
  });
};


export const confirmerCommande = async (commandeId) => {
  const id = Number(commandeId);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error("Identifiant de commande invalide.");
    error.statusCode = 400;
    throw error;
  }

  const resultat = await prisma.commande.updateMany({
    where: {
      id,
      statut: "EN_ATTENTE",
    },
    data: {
      statut: "CONFIRMEE",
    },
  });

  if (resultat.count === 0) {
    const commande = await prisma.commande.findUnique({
      where: { id },
    });

    if (!commande) {
      const error = new Error("Commande introuvable.");
      error.statusCode = 404;
      throw error;
    }

    const error = new Error(
      commande.statut === "ANNULEE"
        ? "Impossible de confirmer une commande annulée."
        : "Cette commande est déjà confirmée."
    );
    error.statusCode = 409;
    throw error;
  }

  return prisma.commande.findUnique({
    where: { id },
    include: {
      client: true,
      lignes: {
        include: {
          produit: true,
        },
      },
    },
  });
};



export const marquerCommandePayee = async (commandeId) => {
  const id = Number(commandeId);

  if (!Number.isInteger(id) || id <= 0) {
    const error = new Error("Identifiant de commande invalide.");
    error.statusCode = 400;
    throw error;
  }

  const commande = await prisma.commande.findUnique({
    where: { id },
  });

  if (!commande) {
    const error = new Error("Commande introuvable.");
    error.statusCode = 404;
    throw error;
  }

  if (commande.statut === "ANNULEE") {
    const error = new Error(
      "Impossible d'enregistrer le paiement d'une commande annulée."
    );
    error.statusCode = 409;
    throw error;
  }

  if (commande.statutPaiement === "PAYE") {
    const error = new Error("Cette commande est déjà payée.");
    error.statusCode = 409;
    throw error;
  }

  return prisma.commande.update({
    where: { id },
    data: {
      statutPaiement: "PAYE",
    },
    include: {
      client: true,
      lignes: {
        include: {
          produit: true,
        },
      },
    },
  });
};

