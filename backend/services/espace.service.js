import prisma from "../prisma.js";

const erreur = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Espace du responsable d'atelier connecté.
// La recherche part de utilisateurId fourni par le token, jamais d'un ID envoyé par le frontend.
export const obtenirEspaceResponsableAtelier = async (utilisateurId) => {
  const responsable = await prisma.responsableAtelier.findUnique({
    where: { utilisateurId },
    select: {
      id: true,
      nom: true,
      prenom: true,
      utilisateur: {
        select: { id: true, nomUtilisateur: true, role: true },
      },
      atelier: {
        include: {
          lignes: {
            include: {
              machines: {
                include: {
                  interventions: {
                    include: {
                      participants: {
                        include: {
                          operateur: {
                            select: { matricule: true, nom: true, prenom: true },
                          },
                          consommations: { include: { piece: true } },
                        },
                      },
                    },
                    orderBy: { dateDebut: "desc" },
                  },
                },
              },
              lots: {
                include: {
                  produit: true,
                  participants: {
                    include: {
                      operateur: {
                        select: { matricule: true, nom: true, prenom: true },
                      },
                    },
                  },
                  incidents: { include: { type: true } },
                },
                orderBy: { dateProduction: "desc" },
              },
            },
            orderBy: { numero: "asc" },
          },
          equipes: {
            include: {
              responsable: {
                select: {
                  id: true,
                  nom: true,
                  prenom: true,
                  utilisateur: {
                    select: { nomUtilisateur: true, actif: true },
                  },
                },
              },
              operateurs: {
                select: {
                  matricule: true,
                  nom: true,
                  prenom: true,
                  dateEmbauche: true,
                  utilisateur: {
                    select: { nomUtilisateur: true, actif: true },
                  },
                },
                orderBy: { matricule: "asc" },
              },
            },
            orderBy: { numero: "asc" },
          },
        },
      },
    },
  });

  if (!responsable) {
    throw erreur("Aucun profil de responsable d'atelier n'est associé à ce compte.", 404);
  }

  return responsable;
};

// Espace du responsable d'équipe connecté.
export const obtenirEspaceResponsableEquipe = async (utilisateurId) => {
  const responsable = await prisma.responsableEquipe.findUnique({
    where: { utilisateurId },
    select: {
      id: true,
      nom: true,
      prenom: true,
      utilisateur: {
        select: { id: true, nomUtilisateur: true, role: true },
      },
      equipe: {
        include: {
          atelier: true,
          operateurs: {
            include: {
              utilisateur: {
                select: { nomUtilisateur: true, actif: true },
              },
              participationsLots: {
                include: {
                  lot: {
                    include: {
                      produit: true,
                      ligne: true,
                      incidents: { include: { type: true } },
                    },
                  },
                },
                orderBy: { lotId: "desc" },
              },
              participationsInterventions: {
                include: {
                  intervention: {
                    include: {
                      machine: {
                        include: {
                          ligne: { include: { atelier: true } },
                        },
                      },
                    },
                  },
                  consommations: { include: { piece: true } },
                },
                orderBy: { interventionId: "desc" },
              },
            },
            orderBy: { matricule: "asc" },
          },
        },
      },
    },
  });

  if (!responsable) {
    throw erreur("Aucun profil de responsable d'équipe n'est associé à ce compte.", 404);
  }

  return responsable;
};

// Espace personnel de l'opérateur connecté.
export const obtenirEspaceOperateur = async (utilisateurId) => {
  const operateur = await prisma.operateur.findUnique({
    where: { utilisateurId },
    select: {
      matricule: true,
      nom: true,
      prenom: true,
      dateEmbauche: true,
      utilisateur: {
        select: { id: true, nomUtilisateur: true, role: true },
      },
      equipe: {
        include: {
          atelier: true,
          responsable: {
            select: { nom: true, prenom: true },
          },
        },
      },
      participationsLots: {
        include: {
          lot: {
            include: {
              produit: true,
              ligne: true,
              incidents: { include: { type: true } },
            },
          },
        },
        orderBy: { lotId: "desc" },
      },
      participationsInterventions: {
        include: {
          intervention: {
            include: {
              machine: {
                include: {
                  ligne: { include: { atelier: true } },
                },
              },
            },
          },
          consommations: { include: { piece: true } },
        },
        orderBy: { interventionId: "desc" },
      },
    },
  });

  if (!operateur) {
    throw erreur("Aucun profil d'opérateur n'est associé à ce compte.", 404);
  }

  return operateur;
};
