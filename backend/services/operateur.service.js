
import prisma from "../prisma.js";
import bcrypt from "bcrypt";

const genererMatricule = async (tx) => {
  await tx.$executeRaw`SELECT pg_advisory_xact_lock(7242026)`;

  const operateurs = await tx.operateur.findMany({
    select: { matricule: true },
  });

  let numeroMax = 0;

  for (const operateur of operateurs) {
    const correspondance = operateur.matricule.match(/^OP-(\d+)$/);
    if (correspondance) {
      numeroMax = Math.max(numeroMax, Number(correspondance[1]));
    }
  }

  return `OP-${String(numeroMax + 1).padStart(4, "0")}`;
};

const erreur = (message, statusCode) => {
  const e = new Error(message);
  e.statusCode = statusCode;
  return e;
};

const formatOperateur = {
  include: {
    equipe: {
      include: {
        atelier: true,
      },
    },
    utilisateur: {
      select: {
        id: true,
        nomUtilisateur: true,
        role: true,
        actif: true,
      },
    },
  },
};

export const creerOperateur = async (donnees) => {
  const {
    nomUtilisateur,
    motDePasse,
    nom,
    prenom,
    dateEmbauche,
    equipeNumero,
  } = donnees;

  if (
    !nomUtilisateur?.trim() ||
    !motDePasse ||
    !nom?.trim() ||
    !prenom?.trim() ||
    !dateEmbauche ||
    equipeNumero === undefined ||
    equipeNumero === null
  ) {
    throw erreur("Tous les champs sont obligatoires.", 400);
  }

  if (motDePasse.length < 8) {
    throw erreur("Le mot de passe doit contenir au moins 8 caractères.", 400);
  }

  const date = new Date(dateEmbauche);
  if (Number.isNaN(date.getTime())) {
    throw erreur("La date d'embauche est invalide.", 400);
  }

  const equipeId = Number(equipeNumero);
  if (!Number.isInteger(equipeId) || equipeId <= 0) {
    throw erreur("Le numéro d'équipe est invalide.", 400);
  }

  const equipe = await prisma.equipe.findUnique({
    where: { numero: equipeId },
  });

  if (!equipe) {
    throw erreur("Équipe introuvable.", 404);
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const matricule = await genererMatricule(tx);

      const utilisateur = await tx.utilisateur.create({
        data: {
          nomUtilisateur: nomUtilisateur.trim(),
          motDePasse: await bcrypt.hash(motDePasse, 12),
          role: "OPERATEUR",
        },
      });

      const operateur = await tx.operateur.create({
        data: {
          matricule,
          nom: nom.trim(),
          prenom: prenom.trim(),
          dateEmbauche: date,
          equipeNumero: equipeId,
          utilisateurId: utilisateur.id,
        },
        ...formatOperateur,
      });

      return operateur;
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cet identifiant utilisateur est déjà utilisé.", 409);
    }
    throw error;
  }
};

export const listerEquipes = async () => {
  return prisma.equipe.findMany({
    select: {
      numero: true,
      libelle: true,
      atelier: {
        select: {
          numero: true,
          libelle: true,
        },
      },
      responsable: {
        select: {
          id: true,
          nom: true,
          prenom: true,
          utilisateur: {
            select: {
              nomUtilisateur: true,
            },
          },
        },
      },
    },
    orderBy: {
      numero: "asc",
    },
  });
};

export const listerOperateurs = async () => {
  return prisma.operateur.findMany({
    ...formatOperateur,
    orderBy: {
      matricule: "asc",
    },
  });
};

export const modifierOperateur = async (matricule, donnees) => {
  const operateurExistant = await prisma.operateur.findUnique({
    where: { matricule },
    include: { utilisateur: true },
  });

  if (!operateurExistant) {
    throw erreur("Opérateur introuvable.", 404);
  }

  const dataOperateur = {};
  const dataUtilisateur = {};

  if (donnees.nom !== undefined) {
    if (!donnees.nom.trim()) throw erreur("Le nom est obligatoire.", 400);
    dataOperateur.nom = donnees.nom.trim();
  }

  if (donnees.prenom !== undefined) {
    if (!donnees.prenom.trim()) throw erreur("Le prénom est obligatoire.", 400);
    dataOperateur.prenom = donnees.prenom.trim();
  }

  if (donnees.dateEmbauche !== undefined) {
    const date = new Date(donnees.dateEmbauche);
    if (Number.isNaN(date.getTime())) {
      throw erreur("La date d'embauche est invalide.", 400);
    }
    dataOperateur.dateEmbauche = date;
  }

  if (donnees.equipeNumero !== undefined) {
    const equipeNumero = Number(donnees.equipeNumero);
    const equipe = await prisma.equipe.findUnique({
      where: { numero: equipeNumero },
    });
    if (!equipe) throw erreur("Équipe introuvable.", 404);
    dataOperateur.equipeNumero = equipeNumero;
  }

  if (donnees.nomUtilisateur !== undefined) {
    if (!donnees.nomUtilisateur.trim()) {
      throw erreur("L'identifiant de connexion est obligatoire.", 400);
    }
    dataUtilisateur.nomUtilisateur = donnees.nomUtilisateur.trim();
  }

  if (donnees.motDePasse !== undefined && donnees.motDePasse !== "") {
    if (donnees.motDePasse.length < 8) {
      throw erreur("Le mot de passe doit contenir au moins 8 caractères.", 400);
    }
    dataUtilisateur.motDePasse = await bcrypt.hash(donnees.motDePasse, 12);
  }

  try {
    return await prisma.$transaction(async (tx) => {
      if (Object.keys(dataUtilisateur).length > 0) {
        await tx.utilisateur.update({
          where: { id: operateurExistant.utilisateurId },
          data: dataUtilisateur,
        });
      }

      if (Object.keys(dataOperateur).length > 0) {
        await tx.operateur.update({
          where: { matricule },
          data: dataOperateur,
        });
      }

      return tx.operateur.findUnique({
        where: { matricule },
        ...formatOperateur,
      });
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cet identifiant de connexion est déjà utilisé.", 409);
    }
    throw error;
  }
};

export const supprimerOperateur = async (matricule) => {
  return prisma.$transaction(async (tx) => {
    const operateur = await tx.operateur.findUnique({
      where: { matricule },
    });

    if (!operateur) {
      throw erreur("Opérateur introuvable.", 404);
    }

    const [lots, interventions] = await Promise.all([
      tx.participationLot.count({ where: { matricule } }),
      tx.participationIntervention.count({ where: { matricule } }),
    ]);

    if (lots > 0 || interventions > 0) {
      throw erreur(
        "Impossible de supprimer cet opérateur : il possède déjà un historique de production ou d'intervention. Désactivez plutôt son compte.",
        409
      );
    }

    await tx.operateur.delete({
      where: { matricule },
    });

    await tx.utilisateur.delete({
      where: { id: operateur.utilisateurId },
    });

    return { message: "Opérateur supprimé avec succès." };
  });
};
