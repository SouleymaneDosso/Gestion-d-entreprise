
import bcrypt from "bcrypt";
import prisma from "../prisma.js";
import jwt from "jsonwebtoken";


export const creerutilisateur = async (donnees) => {
    const { nomUtilisateur, motDePasse } = donnees;

    if (!nomUtilisateur || !motDePasse) {
        const error = new Error("Identifiant et mot de passe obligatoires");
        error.statusCode = 400;
        throw error;
    }

    if (motDePasse.length < 8) {
        const error = new Error("Le mot de passe doit contenir au moins 8 caractères");
        error.statusCode = 400;
        throw error;
    }

    const role = "CLIENT";

    try {
        const utilisateur = await prisma.utilisateur.create({
            data: {
                nomUtilisateur,
                motDePasse: await bcrypt.hash(motDePasse, 12),
                role
            }
        });

        const { motDePasse: motDePasseIgnore, ...utilisateurSansMotDePasse } = utilisateur;

        return utilisateurSansMotDePasse;

    } catch (error) {
        if (error.code === "P2002") {
            const erreur = new Error("Cet identifiant est déjà utilisé");
            erreur.statusCode = 409;
            throw erreur;
        }

        throw error;
    }
};


export const creerAdministateur = async (donnees) => {
    const { nomUtilisateur, motDePasse } = donnees;

    if (!nomUtilisateur || !motDePasse) {
        const error = new Error("Identifiant et mot de passe obligatoires");
        error.statusCode = 400;
        throw error;
    }

    if (motDePasse.length < 8) {
        const error = new Error("Le mot de passe doit contenir au moins 8 caractères");
        error.statusCode = 400;
        throw error;
    }

    const role = "ADMIN";

    try {
        const utilisateur = await prisma.utilisateur.create({
            data: {
                nomUtilisateur,
                motDePasse: await bcrypt.hash(motDePasse, 12),
                role
            }
        });

        const { motDePasse: motDePasseIgnore, ...utilisateurSansMotDePasse } = utilisateur;

        return utilisateurSansMotDePasse;

    } catch (error) {
        if (error.code === "P2002") {
            const erreur = new Error("Cet identifiant est déjà utilisé");
            erreur.statusCode = 409;
            throw erreur;
        }

        throw error;
    }
};


export const connecterUtilisateur = async (donnees) => {
    const { nomUtilisateur, motDePasse } = donnees;

    
    if (!nomUtilisateur || !motDePasse) {
        const error = new Error("Identifiant et mot de passe obligatoires");
        error.statusCode = 400;
        throw error;
    }

    const utilisateur = await prisma.utilisateur.findUnique({
        where: {
            nomUtilisateur: nomUtilisateur
        }
    });

   
    if (!utilisateur) {
        const error = new Error("Identifiant ou mot de passe incorrect");
        error.statusCode = 401;
        throw error;
    }

  
    if (!utilisateur.actif) {
        const error = new Error("Votre compte est désactivé");
        error.statusCode = 403;
        throw error;
    }

   
    const motDePasseCorrect = await bcrypt.compare(
        motDePasse,
        utilisateur.motDePasse
    );

    if (!motDePasseCorrect) {
        const error = new Error("Identifiant ou mot de passe incorrect");
        error.statusCode = 401;
        throw error;
    }

    
    if (!process.env.JWT_SECRET) {
        throw new Error("Configuration JWT manquante");
    }


    const token = jwt.sign(
        {
            id: utilisateur.id,
            nomUtilisateur: utilisateur.nomUtilisateur,
            role: utilisateur.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: "1h"
        }
    );

    
    return {
        token,
        utilisateur: {
            id: utilisateur.id,
            nomUtilisateur: utilisateur.nomUtilisateur,
            role: utilisateur.role
        }
    };
};


export const creerResponsableAtelier = async (donnees) => {
    const {
        nomUtilisateur,
        motDePasse,
        nom,
        prenom
    } = donnees;

    // Vérifier les informations obligatoires
    if (!nomUtilisateur || !motDePasse || !nom || !prenom) {
        const error = new Error("Tous les champs sont obligatoires");
        error.statusCode = 400;
        throw error;
    }

    if (motDePasse.length < 8) {
        const error = new Error("Le mot de passe doit contenir au moins 8 caractères");
        error.statusCode = 400;
        throw error;
    }

    try {
        const resultat = await prisma.$transaction(async (tx) => {

            // 1. Créer le compte utilisateur
            const utilisateur = await tx.utilisateur.create({
                data: {
                    nomUtilisateur,
                    motDePasse: await bcrypt.hash(motDePasse, 12),
                    role: "RESPONSABLE_ATELIER"
                }
            });

            // 2. Créer la fiche du responsable
            const responsable = await tx.responsableAtelier.create({
                data: {
                    nom,
                    prenom,
                    utilisateurId: utilisateur.id
                }
            });

            return {
                responsable,
                utilisateur: {
                    id: utilisateur.id,
                    nomUtilisateur: utilisateur.nomUtilisateur,
                    role: utilisateur.role
                }
            };
        });

        return resultat;

    } catch (error) {
        if (error.code === "P2002") {
            const erreur = new Error("Cet identifiant est déjà utilisé");
            erreur.statusCode = 409;
            throw erreur;
        }

        throw error;
    }
};

export const inscrireClient = async (donnees) => {
  const {
    nomUtilisateur,
    motDePasse,
    nom,
    prenom,
    telephone,
    adresse
  } = donnees;

  // Vérifier les champs obligatoires
  if (
    !nomUtilisateur?.trim() ||
    !motDePasse ||
    !nom?.trim() ||
    !prenom?.trim() ||
    !telephone?.trim() ||
    !adresse?.trim()
  ) {
    const erreur = new Error("Tous les champs sont obligatoires.");
    erreur.statusCode = 400;
    throw erreur;
  }

  if (motDePasse.length < 8) {
    const erreur = new Error(
      "Le mot de passe doit contenir au moins 8 caractères."
    );
    erreur.statusCode = 400;
    throw erreur;
  }

  const motDePasseHash = await bcrypt.hash(motDePasse, 12);

  try {
    return await prisma.$transaction(async (tx) => {
      const utilisateur = await tx.utilisateur.create({
        data: {
          nomUtilisateur: nomUtilisateur.trim(),
          motDePasse: motDePasseHash,
          role: "CLIENT"
        }
      });

      const client = await tx.client.create({
        data: {
          nom: nom.trim(),
          prenom: prenom.trim(),
          telephone: telephone.trim(),
          adresse: adresse.trim(),
          utilisateurId: utilisateur.id
        },
        include: {
          utilisateur: {
            select: {
              id: true,
              nomUtilisateur: true,
              role: true
            }
          }
        }
      });

      return client;
    });
  } catch (error) {
    if (error.code === "P2002") {
      const erreur = new Error(
        "Ce nom d'utilisateur est déjà utilisé."
      );
      erreur.statusCode = 409;
      throw erreur;
    }

    throw error;
  }
};