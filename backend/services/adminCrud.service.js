import prisma from "../prisma.js";

const erreur = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

const nombrePositif = (value, label, { zero = false } = {}) => {
  const n = Number(value);
  if (!Number.isFinite(n) || (zero ? n < 0 : n <= 0)) {
    throw erreur(`${label} doit être ${zero ? "positif ou nul" : "strictement positif"}.`);
  }
  return n;
};

const dateValide = (value, label) => {
  const date = new Date(value);
  if (!value || Number.isNaN(date.getTime())) throw erreur(`${label} invalide.`);
  return date;
};

const verifierExiste = async (model, where, message, tx = prisma) => {
  const found = await tx[model].findUnique({ where });
  if (!found) throw erreur(message, 404);
  return found;
};

const executerSuppression = async (operation, messageDependance) => {
  try {
    return await operation();
  } catch (error) {
    if (error.code === "P2003" || error.code === "P2014") {
      throw erreur(messageDependance, 409);
    }
    if (error.code === "P2025") throw erreur("Enregistrement introuvable.", 404);
    throw error;
  }
};

// PIÈCES : les références restent immuables et le stock est géré par les mouvements.
export const modifierPieceRechange = async (reference, donnees) => {
  await verifierExiste("pieceRechange", { reference }, "Pièce introuvable.");
  const data = {};
  if (donnees.libelle !== undefined) {
    if (!donnees.libelle.trim()) throw erreur("Le libellé est obligatoire.");
    data.libelle = donnees.libelle.trim();
  }
  if (donnees.prixUnitaireHT !== undefined) {
    data.prixUnitaireHT = nombrePositif(donnees.prixUnitaireHT, "Le prix", { zero: true });
  }
  if (!Object.keys(data).length) throw erreur("Aucune information à modifier.");
  return prisma.pieceRechange.update({ where: { reference }, data });
};

export const supprimerPieceRechange = async (reference) => {
  const piece = await prisma.pieceRechange.findUnique({
    where: { reference },
    include: {
      consommations: true,
      approvisionnements: true,
      compositionsParent: true,
      compositionsComposant: true,
    },
  });
  if (!piece) throw erreur("Pièce introuvable.", 404);
  if (piece.quantiteStock !== 0) throw erreur("Suppression impossible : le stock de cette pièce doit être nul.", 409);
  if (piece.consommations.length || piece.approvisionnements.length ||
      piece.compositionsParent.length || piece.compositionsComposant.length) {
    throw erreur("Suppression impossible : cette pièce est liée à des consommations, approvisionnements ou compositions.", 409);
  }
  return executerSuppression(() => prisma.pieceRechange.delete({ where: { reference } }), "Suppression impossible : cette pièce est encore utilisée.");
};

// FOURNISSEURS
export const modifierFournisseur = async (code, donnees) => {
  await verifierExiste("fournisseur", { code }, "Fournisseur introuvable.");
  const data = {};
  for (const key of ["raisonSociale", "adresse", "telephone"]) {
    if (donnees[key] !== undefined) {
      if (!String(donnees[key]).trim()) throw erreur(`${key} est obligatoire.`);
      data[key] = String(donnees[key]).trim();
    }
  }
  if (!Object.keys(data).length) throw erreur("Aucune information à modifier.");
  return prisma.fournisseur.update({ where: { code }, data });
};

export const supprimerFournisseur = async (code) => {
  const fournisseur = await prisma.fournisseur.findUnique({
    where: { code }, include: { approvisionnements: true },
  });
  if (!fournisseur) throw erreur("Fournisseur introuvable.", 404);
  if (fournisseur.approvisionnements.length) {
    throw erreur("Suppression impossible : ce fournisseur possède un historique d'approvisionnement.", 409);
  }
  return executerSuppression(() => prisma.fournisseur.delete({ where: { code } }), "Suppression impossible : ce fournisseur est encore utilisé.");
};

// PRODUITS : on ne modifie pas le stock directement.
export const modifierProduit = async (reference, donnees) => {
  await verifierExiste("produit", { reference }, "Produit introuvable.");
  const data = {};
  if (donnees.designation !== undefined) {
    if (!donnees.designation.trim()) throw erreur("La désignation est obligatoire.");
    data.designation = donnees.designation.trim();
  }
  if (donnees.prixVente !== undefined) {
    data.prixVente = nombrePositif(donnees.prixVente, "Le prix de vente", { zero: true });
  }
  if (!Object.keys(data).length) throw erreur("Aucune information à modifier.");
  return prisma.produit.update({ where: { reference }, data });
};

export const supprimerProduit = async (reference) => {
  const produit = await prisma.produit.findUnique({
    where: { reference }, include: { lots: true, lignesCommande: true },
  });
  if (!produit) throw erreur("Produit introuvable.", 404);
  if (produit.quantiteStock !== 0) throw erreur("Suppression impossible : le stock du produit doit être nul.", 409);
  if (produit.lots.length || produit.lignesCommande.length) {
    throw erreur("Suppression impossible : ce produit est lié à des lots de production ou à des commandes.", 409);
  }
  return executerSuppression(() => prisma.produit.delete({ where: { reference } }), "Suppression impossible : ce produit est encore utilisé.");
};

// TYPES D'INCIDENTS
export const modifierTypeIncident = async (code, donnees) => {
  await verifierExiste("typeIncident", { code }, "Type d'incident introuvable.");
  if (donnees.libelle === undefined || !donnees.libelle.trim()) {
    throw erreur("Le libellé du type d'incident est obligatoire.");
  }
  return prisma.typeIncident.update({
    where: { code }, data: { libelle: donnees.libelle.trim() },
  });
};

export const supprimerTypeIncident = async (code) => {
  const type = await prisma.typeIncident.findUnique({
    where: { code }, include: { incidents: true },
  });
  if (!type) throw erreur("Type d'incident introuvable.", 404);
  if (type.incidents.length) throw erreur("Suppression impossible : ce type est déjà utilisé par des incidents.", 409);
  return executerSuppression(() => prisma.typeIncident.delete({ where: { code } }), "Suppression impossible : ce type d’incident est encore utilisé.");
};

// COMPOSITIONS : identifiant composite stable.
export const modifierCompositionPiece = async (parent, composant, donnees) => {
  const key = {
    pieceParentReference_pieceComposantReference: {
      pieceParentReference: parent,
      pieceComposantReference: composant,
    },
  };
  await verifierExiste("compositionPiece", key, "Composition introuvable.");
  const quantite = nombrePositif(donnees.quantite, "La quantité");
  return prisma.compositionPiece.update({ where: key, data: { quantite }, include: { pieceParent: true, pieceComposant: true } });
};

export const supprimerCompositionPiece = async (parent, composant) => {
  const key = {
    pieceParentReference_pieceComposantReference: {
      pieceParentReference: parent,
      pieceComposantReference: composant,
    },
  };
  await verifierExiste("compositionPiece", key, "Composition introuvable.");
  return executerSuppression(() => prisma.compositionPiece.delete({ where: key }), "Suppression impossible : cette composition est encore utilisée.");
};

// INTERVENTIONS : participants et consommations sont conservés.
export const modifierIntervention = async (idParam, donnees) => {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) throw erreur("Identifiant d'intervention invalide.");
  await verifierExiste("intervention", { id }, "Intervention introuvable.");
  const data = {};
  if (donnees.machineId !== undefined) {
    const machineId = Number(donnees.machineId);
    if (!Number.isInteger(machineId) || machineId <= 0) throw erreur("Machine invalide.");
    await verifierExiste("machine", { id: machineId }, "Machine introuvable.");
    data.machineId = machineId;
  }
  if (donnees.dateDebut !== undefined) data.dateDebut = dateValide(donnees.dateDebut, "Date de début");
  if (!Object.keys(data).length) throw erreur("Aucune information à modifier.");
  return prisma.intervention.update({
    where: { id }, data,
    include: { machine: { include: { ligne: { include: { atelier: true } } } }, participants: { include: { operateur: true, consommations: { include: { piece: true } } } } },
  });
};

export const supprimerIntervention = async (idParam) => {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) throw erreur("Identifiant d'intervention invalide.");
  const intervention = await prisma.intervention.findUnique({
    where: { id }, include: { participants: { include: { consommations: true } } },
  });
  if (!intervention) throw erreur("Intervention introuvable.", 404);
  if (intervention.participants.length) {
    throw erreur("Suppression impossible : cette intervention possède des participants ou des consommations. Conservez son historique.", 409);
  }
  return executerSuppression(() => prisma.intervention.delete({ where: { id } }), "Suppression impossible : cette intervention est encore utilisée.");
};

// LOTS : les participants et incidents empêchent la suppression.
export const modifierLotProduction = async (idParam, donnees) => {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) throw erreur("Identifiant de lot invalide.");
  await verifierExiste("lotProduction", { id }, "Lot introuvable.");
  const data = {};
  if (donnees.dateProduction !== undefined) data.dateProduction = dateValide(donnees.dateProduction, "Date de production");
  if (donnees.produitReference !== undefined) {
    const ref = String(donnees.produitReference).trim();
    await verifierExiste("produit", { reference: ref }, "Produit introuvable.");
    data.produitReference = ref;
  }
  if (donnees.ligneNumero !== undefined) {
    const numero = Number(donnees.ligneNumero);
    if (!Number.isInteger(numero) || numero <= 0) throw erreur("Numéro de ligne invalide.");
    await verifierExiste("ligneProduction", { numero }, "Ligne de production introuvable.");
    data.ligneNumero = numero;
  }
  if (!Object.keys(data).length) throw erreur("Aucune information à modifier.");
  return prisma.lotProduction.update({
    where: { id }, data,
    include: { produit: true, ligne: { include: { atelier: true } }, participants: { include: { operateur: true } }, incidents: { include: { type: true } } },
  });
};

export const supprimerLotProduction = async (idParam) => {
  const id = Number(idParam);
  if (!Number.isInteger(id) || id <= 0) throw erreur("Identifiant de lot invalide.");
  const lot = await prisma.lotProduction.findUnique({
    where: { id }, include: { participants: true, incidents: true },
  });
  if (!lot) throw erreur("Lot introuvable.", 404);
  if (lot.participants.length || lot.incidents.length) {
    throw erreur("Suppression impossible : ce lot possède des participants ou des incidents. Conservez son historique.", 409);
  }
  return executerSuppression(() => prisma.lotProduction.delete({ where: { id } }), "Suppression impossible : ce lot est encore utilisé.");
};

// INCIDENTS : feuilles de l'historique, modification/suppression administrateur.
export const modifierIncident = async (numeroParam, donnees) => {
  const numero = Number(numeroParam);
  if (!Number.isInteger(numero) || numero <= 0) throw erreur("Numéro d'incident invalide.");
  await verifierExiste("incident", { numero }, "Incident introuvable.");
  const data = {};
  if (donnees.lotId !== undefined) {
    const lotId = Number(donnees.lotId);
    if (!Number.isInteger(lotId) || lotId <= 0) throw erreur("Lot invalide.");
    await verifierExiste("lotProduction", { id: lotId }, "Lot introuvable.");
    data.lotId = lotId;
  }
  if (donnees.typeCode !== undefined) {
    const code = String(donnees.typeCode).trim();
    await verifierExiste("typeIncident", { code }, "Type d'incident introuvable.");
    data.typeCode = code;
  }
  if (donnees.dureeArretMinutes !== undefined) {
    const duree = nombrePositif(donnees.dureeArretMinutes, "La durée d'arrêt");
    if (!Number.isInteger(duree)) throw erreur("La durée d'arrêt doit être un nombre entier.");
    data.dureeArretMinutes = duree;
  }
  if (!Object.keys(data).length) throw erreur("Aucune information à modifier.");
  return prisma.incident.update({
    where: { numero }, data,
    include: { lot: { include: { produit: true, ligne: true } }, type: true },
  });
};

export const supprimerIncident = async (numeroParam) => {
  const numero = Number(numeroParam);
  if (!Number.isInteger(numero) || numero <= 0) throw erreur("Numéro d'incident invalide.");
  await verifierExiste("incident", { numero }, "Incident introuvable.");
  return executerSuppression(() => prisma.incident.delete({ where: { numero } }), "Suppression impossible : cet incident est encore référencé.");
};
