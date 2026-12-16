
import prisma from "../prisma.js";
import bcrypt from "bcrypt";

const erreur = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// -------------------- RESPONSABLES D'ATELIER --------------------

export const listerResponsablesAtelier = async () => {
  return await prisma.responsableAtelier.findMany({
    select: {
      id: true,
      nom: true,
      prenom: true,
      atelier: {
        select: {
          numero: true,
          libelle: true,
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
    orderBy: { nom: "asc" },
  });
};

export const creerAtelier = async (donnees) => {
  const { numero, libelle, responsableAtelierId } = donnees;

  if (
    numero === undefined ||
    numero === null ||
    !libelle?.trim() ||
    responsableAtelierId === undefined ||
    responsableAtelierId === null
  ) {
    throw erreur("Tous les champs sont obligatoires.");
  }

  const responsable = await prisma.responsableAtelier.findUnique({
    where: { id: Number(responsableAtelierId) },
  });

  if (!responsable) {
    throw erreur("Responsable d'atelier introuvable.", 404);
  }

  const atelierExistant = await prisma.atelier.findUnique({
    where: { responsableAtelierId: Number(responsableAtelierId) },
  });

  if (atelierExistant) {
    throw erreur("Ce responsable possède déjà un atelier.", 409);
  }

  try {
    return await prisma.atelier.create({
      data: {
        numero: Number(numero),
        libelle: libelle.trim(),
        responsableAtelierId: Number(responsableAtelierId),
      },
      include: {
        responsable: true,
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Ce numéro d'atelier est déjà utilisé.", 409);
    }
    throw error;
  }
};

// -------------------- RESPONSABLES D'ÉQUIPE --------------------

export const creerResponsableEquipe = async (donnees) => {
  const { nomUtilisateur, motDePasse, nom, prenom } = donnees;

  if (!nomUtilisateur?.trim() || !motDePasse || !nom?.trim() || !prenom?.trim()) {
    throw erreur("Tous les champs sont obligatoires.");
  }

  if (motDePasse.length < 8) {
    throw erreur("Le mot de passe doit contenir au moins 8 caractères.");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const utilisateur = await tx.utilisateur.create({
        data: {
          nomUtilisateur: nomUtilisateur.trim(),
          motDePasse: await bcrypt.hash(motDePasse, 12),
          role: "RESPONSABLE_EQUIPE",
        },
      });

      const responsable = await tx.responsableEquipe.create({
        data: {
          nom: nom.trim(),
          prenom: prenom.trim(),
          utilisateurId: utilisateur.id,
        },
      });

      return {
        id: responsable.id,
        nom: responsable.nom,
        prenom: responsable.prenom,
        utilisateur: {
          id: utilisateur.id,
          nomUtilisateur: utilisateur.nomUtilisateur,
          role: utilisateur.role,
        },
      };
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cet identifiant est déjà utilisé.", 409);
    }
    throw error;
  }
};

export const listerResponsablesEquipe = async () => {
  return await prisma.responsableEquipe.findMany({
    select: {
      id: true,
      nom: true,
      prenom: true,
      equipe: {
        select: {
          numero: true,
          libelle: true,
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
    orderBy: { nom: "asc" },
  });
};

export const modifierResponsableEquipe = async (id, donnees) => {
  const responsableId = Number(id);

  const responsable = await prisma.responsableEquipe.findUnique({
    where: { id: responsableId },
    include: { utilisateur: true },
  });

  if (!responsable) {
    throw erreur("Responsable d'équipe introuvable.", 404);
  }

  const { nom, prenom, nomUtilisateur, motDePasse } = donnees;

  if (nom !== undefined && !nom.trim()) {
    throw erreur("Le nom ne peut pas être vide.");
  }

  if (prenom !== undefined && !prenom.trim()) {
    throw erreur("Le prénom ne peut pas être vide.");
  }

  if (nomUtilisateur !== undefined && !nomUtilisateur.trim()) {
    throw erreur("L'identifiant ne peut pas être vide.");
  }

  if (motDePasse !== undefined && motDePasse.length < 8) {
    throw erreur("Le mot de passe doit contenir au moins 8 caractères.");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      const donneesResponsable = {};

      if (nom !== undefined) donneesResponsable.nom = nom.trim();
      if (prenom !== undefined) donneesResponsable.prenom = prenom.trim();

      const responsableModifie = await tx.responsableEquipe.update({
        where: { id: responsableId },
        data: donneesResponsable,
      });

      const donneesUtilisateur = {};

      if (nomUtilisateur !== undefined) {
        donneesUtilisateur.nomUtilisateur = nomUtilisateur.trim();
      }

      if (motDePasse !== undefined) {
        donneesUtilisateur.motDePasse = await bcrypt.hash(motDePasse, 12);
      }

      if (Object.keys(donneesUtilisateur).length > 0) {
        await tx.utilisateur.update({
          where: { id: responsable.utilisateurId },
          data: donneesUtilisateur,
        });
      }

      return {
        ...responsableModifie,
        utilisateur: {
          id: responsable.utilisateur.id,
          nomUtilisateur:
            donneesUtilisateur.nomUtilisateur ??
            responsable.utilisateur.nomUtilisateur,
          role: responsable.utilisateur.role,
        },
      };
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cet identifiant est déjà utilisé.", 409);
    }
    throw error;
  }
};

export const supprimerResponsableEquipe = async (id) => {
  const responsableId = Number(id);

  return await prisma.$transaction(async (tx) => {
    const responsable = await tx.responsableEquipe.findUnique({
      where: { id: responsableId },
      include: { equipe: true },
    });

    if (!responsable) {
      throw erreur("Responsable d'équipe introuvable.", 404);
    }

    if (responsable.equipe) {
      throw erreur(
        "Impossible de supprimer ce responsable : il dirige encore une équipe.",
        409
      );
    }

    await tx.responsableEquipe.delete({
      where: { id: responsableId },
    });

    await tx.utilisateur.delete({
      where: { id: responsable.utilisateurId },
    });

    return { message: "Responsable d'équipe supprimé avec succès." };
  });
};

// -------------------- ÉQUIPES --------------------

export const creerEquipe = async (donnees) => {
  const { numero, libelle, atelierNumero, responsableEquipeId } = donnees;

  if (
    numero === undefined ||
    numero === null ||
    !libelle?.trim() ||
    atelierNumero === undefined ||
    atelierNumero === null ||
    responsableEquipeId === undefined ||
    responsableEquipeId === null
  ) {
    throw erreur("Tous les champs sont obligatoires.");
  }

  const atelier = await prisma.atelier.findUnique({
    where: { numero: Number(atelierNumero) },
  });

  if (!atelier) {
    throw erreur("Atelier introuvable.", 404);
  }

  const responsable = await prisma.responsableEquipe.findUnique({
    where: { id: Number(responsableEquipeId) },
  });

  if (!responsable) {
    throw erreur("Responsable d'équipe introuvable.", 404);
  }

  const equipeExistante = await prisma.equipe.findUnique({
    where: { responsableEquipeId: Number(responsableEquipeId) },
  });

  if (equipeExistante) {
    throw erreur("Ce responsable dirige déjà une équipe.", 409);
  }

  try {
    return await prisma.equipe.create({
      data: {
        numero: Number(numero),
        libelle: libelle.trim(),
        atelierNumero: Number(atelierNumero),
        responsableEquipeId: Number(responsableEquipeId),
      },
      include: {
        atelier: true,
        responsable: {
          include: {
            utilisateur: {
              select: { nomUtilisateur: true },
            },
          },
        },
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Ce numéro d'équipe est déjà utilisé ou ce responsable dirige déjà une équipe.", 409);
    }
    throw error;
  }
};

export const modifierEquipe = async (numero, donnees) => {
  const equipeNumero = Number(numero);

  const equipe = await prisma.equipe.findUnique({
    where: { numero: equipeNumero },
  });

  if (!equipe) {
    throw erreur("Équipe introuvable.", 404);
  }

  const { libelle, atelierNumero, responsableEquipeId } = donnees;
  const data = {};

  if (libelle !== undefined) {
    if (!libelle.trim()) throw erreur("Le libellé ne peut pas être vide.");
    data.libelle = libelle.trim();
  }

  if (atelierNumero !== undefined) {
    const atelier = await prisma.atelier.findUnique({
      where: { numero: Number(atelierNumero) },
    });

    if (!atelier) throw erreur("Atelier introuvable.", 404);
    data.atelierNumero = Number(atelierNumero);
  }

  if (responsableEquipeId !== undefined) {
    const responsableId = Number(responsableEquipeId);

    const responsable = await prisma.responsableEquipe.findUnique({
      where: { id: responsableId },
    });

    if (!responsable) {
      throw erreur("Responsable d'équipe introuvable.", 404);
    }

    const equipeDuResponsable = await prisma.equipe.findUnique({
      where: { responsableEquipeId: responsableId },
    });

    if (equipeDuResponsable && equipeDuResponsable.numero !== equipeNumero) {
      throw erreur("Ce responsable dirige déjà une autre équipe.", 409);
    }

    data.responsableEquipeId = responsableId;
  }

  if (Object.keys(data).length === 0) {
    throw erreur("Aucune information à modifier.");
  }

  try {
    return await prisma.equipe.update({
      where: { numero: equipeNumero },
      data,
      include: {
        atelier: true,
        responsable: {
          include: {
            utilisateur: {
              select: { nomUtilisateur: true },
            },
          },
        },
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cette modification crée un doublon.", 409);
    }
    throw error;
  }
};

export const supprimerEquipe = async (numero) => {
  const equipeNumero = Number(numero);

  return await prisma.$transaction(async (tx) => {
    const equipe = await tx.equipe.findUnique({
      where: { numero: equipeNumero },
      include: { operateurs: true },
    });

    if (!equipe) {
      throw erreur("Équipe introuvable.", 404);
    }

    if (equipe.operateurs.length > 0) {
      throw erreur(
        "Impossible de supprimer cette équipe : elle possède encore des opérateurs. Réaffectez-les d'abord.",
        409
      );
    }

    await tx.equipe.delete({
      where: { numero: equipeNumero },
    });

    return { message: "Équipe supprimée avec succès." };
  });
};


// -------------------- MODIFICATION DES RESPONSABLES D'ATELIER --------------------

export const modifierResponsableAtelier = async (id, donnees) => {
  const responsableId = Number(id);

  if (!Number.isInteger(responsableId)) {
    throw erreur("Identifiant du responsable invalide.");
  }

  const responsable = await prisma.responsableAtelier.findUnique({
    where: { id: responsableId },
    include: { utilisateur: true },
  });

  if (!responsable) {
    throw erreur("Responsable d'atelier introuvable.", 404);
  }

  const { nom, prenom, nomUtilisateur, motDePasse } = donnees;

  if (nom !== undefined && !nom.trim()) {
    throw erreur("Le nom ne peut pas être vide.");
  }

  if (prenom !== undefined && !prenom.trim()) {
    throw erreur("Le prénom ne peut pas être vide.");
  }

  if (nomUtilisateur !== undefined && !nomUtilisateur.trim()) {
    throw erreur("L'identifiant ne peut pas être vide.");
  }

  if (motDePasse !== undefined && motDePasse.length < 8) {
    throw erreur("Le mot de passe doit contenir au moins 8 caractères.");
  }

  const donneesResponsable = {};
  if (nom !== undefined) donneesResponsable.nom = nom.trim();
  if (prenom !== undefined) donneesResponsable.prenom = prenom.trim();

  const donneesUtilisateur = {};
  if (nomUtilisateur !== undefined) {
    donneesUtilisateur.nomUtilisateur = nomUtilisateur.trim();
  }
  if (motDePasse !== undefined) {
    donneesUtilisateur.motDePasse = await bcrypt.hash(motDePasse, 12);
  }

  if (
    Object.keys(donneesResponsable).length === 0 &&
    Object.keys(donneesUtilisateur).length === 0
  ) {
    throw erreur("Aucune information à modifier.");
  }

  try {
    return await prisma.$transaction(async (tx) => {
      if (Object.keys(donneesResponsable).length > 0) {
        await tx.responsableAtelier.update({
          where: { id: responsableId },
          data: donneesResponsable,
        });
      }

      if (Object.keys(donneesUtilisateur).length > 0) {
        await tx.utilisateur.update({
          where: { id: responsable.utilisateurId },
          data: donneesUtilisateur,
        });
      }

      return await tx.responsableAtelier.findUnique({
        where: { id: responsableId },
        include: {
          utilisateur: {
            select: {
              id: true,
              nomUtilisateur: true,
              role: true,
              actif: true,
            },
          },
        },
      });
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cet identifiant est déjà utilisé.", 409);
    }
    throw error;
  }
};

// -------------------- SUPPRESSION D'UN RESPONSABLE D'ATELIER --------------------

export const supprimerResponsableAtelier = async (id) => {
  const responsableId = Number(id);

  if (!Number.isInteger(responsableId)) {
    throw erreur("Identifiant du responsable invalide.");
  }

  return await prisma.$transaction(async (tx) => {
    const responsable = await tx.responsableAtelier.findUnique({
      where: { id: responsableId },
      include: { atelier: true },
    });

    if (!responsable) {
      throw erreur("Responsable d'atelier introuvable.", 404);
    }

    if (responsable.atelier) {
      throw erreur(
        "Impossible de supprimer ce responsable : il est encore affecté à un atelier.",
        409
      );
    }

    await tx.responsableAtelier.delete({
      where: { id: responsableId },
    });

    await tx.utilisateur.delete({
      where: { id: responsable.utilisateurId },
    });

    return {
      message: "Responsable d'atelier supprimé avec succès.",
    };
  });
};

// -------------------- MODIFICATION D'UN ATELIER --------------------

export const modifierAtelier = async (numero, donnees) => {
  const numeroAtelier = Number(numero);

  if (!Number.isInteger(numeroAtelier)) {
    throw erreur("Numéro d'atelier invalide.");
  }

  const atelier = await prisma.atelier.findUnique({
    where: { numero: numeroAtelier },
  });

  if (!atelier) {
    throw erreur("Atelier introuvable.", 404);
  }

  const data = {};

  if (donnees.libelle !== undefined) {
    if (!donnees.libelle.trim()) {
      throw erreur("Le libellé ne peut pas être vide.");
    }
    data.libelle = donnees.libelle.trim();
  }

  if (donnees.responsableAtelierId !== undefined) {
    const responsableId = Number(donnees.responsableAtelierId);

    if (!Number.isInteger(responsableId)) {
      throw erreur("Identifiant du responsable invalide.");
    }

    const responsable = await prisma.responsableAtelier.findUnique({
      where: { id: responsableId },
    });

    if (!responsable) {
      throw erreur("Responsable d'atelier introuvable.", 404);
    }

    const atelierResponsable = await prisma.atelier.findUnique({
      where: { responsableAtelierId: responsableId },
    });

    if (atelierResponsable && atelierResponsable.numero !== numeroAtelier) {
      throw erreur("Ce responsable possède déjà un autre atelier.", 409);
    }

    data.responsableAtelierId = responsableId;
  }

  if (Object.keys(data).length === 0) {
    throw erreur("Aucune information à modifier.");
  }

  try {
    return await prisma.atelier.update({
      where: { numero: numeroAtelier },
      data,
      include: {
        responsable: {
          include: {
            utilisateur: {
              select: {
                id: true,
                nomUtilisateur: true,
                role: true,
              },
            },
          },
        },
      },
    });
  } catch (error) {
    if (error.code === "P2002") {
      throw erreur("Cette affectation est déjà utilisée.", 409);
    }
    throw error;
  }
};

// -------------------- SUPPRESSION D'UN ATELIER --------------------

export const supprimerAtelier = async (numero) => {
  const numeroAtelier = Number(numero);

  if (!Number.isInteger(numeroAtelier)) {
    throw erreur("Numéro d'atelier invalide.");
  }

  return await prisma.$transaction(async (tx) => {
    const atelier = await tx.atelier.findUnique({
      where: { numero: numeroAtelier },
      include: {
        equipes: {
          select: {
            numero: true,
          },
        },
      },
    });

    if (!atelier) {
      throw erreur("Atelier introuvable.", 404);
    }

    if (atelier.equipes.length > 0) {
      throw erreur(
        "Impossible de supprimer cet atelier : il contient encore des équipes. Réaffectez-les d'abord.",
        409
      );
    }

    await tx.atelier.delete({
      where: { numero: numeroAtelier },
    });

    return {
      message: "Atelier supprimé avec succès.",
    };
  });
};


// -------------------- LISTE DES ATELIERS --------------------

export const listerAteliers = async () => {
  return await prisma.atelier.findMany({
    select: {
      numero: true,
      libelle: true,
      responsable: {
        select: {
          nom: true,
          prenom: true,
        },
      },
    },
    orderBy: { numero: "asc" },
  });
};
