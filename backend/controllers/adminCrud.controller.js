import {
  modifierPieceRechange, supprimerPieceRechange,
  modifierFournisseur, supprimerFournisseur,
  modifierProduit, supprimerProduit,
  modifierTypeIncident, supprimerTypeIncident,
  modifierCompositionPiece, supprimerCompositionPiece,
  modifierIntervention, supprimerIntervention,
  modifierLotProduction, supprimerLotProduction,
  modifierIncident, supprimerIncident,
} from "../services/adminCrud.service.js";

const handler = (operation, message) => async (req, res) => {
  try {
    const result = await operation(req);
    return res.status(200).json({ message, resultat: result });
  } catch (error) {
    console.error(`Erreur ${message.toLowerCase()} :`, error);
    return res.status(error.statusCode || 500).json({
      message: error.message || "Une erreur est survenue.",
    });
  }
};

export const modifierPieceRechangeController = handler(
  (req) => modifierPieceRechange(req.params.reference, req.body),
  "Pièce modifiée avec succès.",
);
export const supprimerPieceRechangeController = handler(
  (req) => supprimerPieceRechange(req.params.reference),
  "Pièce supprimée avec succès.",
);

export const modifierFournisseurController = handler(
  (req) => modifierFournisseur(req.params.code, req.body),
  "Fournisseur modifié avec succès.",
);
export const supprimerFournisseurController = handler(
  (req) => supprimerFournisseur(req.params.code),
  "Fournisseur supprimé avec succès.",
);

export const modifierProduitController = handler(
  (req) => modifierProduit(req.params.reference, req.body),
  "Produit modifié avec succès.",
);
export const supprimerProduitController = handler(
  (req) => supprimerProduit(req.params.reference),
  "Produit supprimé avec succès.",
);

export const modifierTypeIncidentController = handler(
  (req) => modifierTypeIncident(req.params.code, req.body),
  "Type d'incident modifié avec succès.",
);
export const supprimerTypeIncidentController = handler(
  (req) => supprimerTypeIncident(req.params.code),
  "Type d'incident supprimé avec succès.",
);

export const modifierCompositionPieceController = handler(
  (req) => modifierCompositionPiece(
    req.params.pieceParentReference,
    req.params.pieceComposantReference,
    req.body,
  ),
  "Composition modifiée avec succès.",
);
export const supprimerCompositionPieceController = handler(
  (req) => supprimerCompositionPiece(
    req.params.pieceParentReference,
    req.params.pieceComposantReference,
  ),
  "Composition supprimée avec succès.",
);

export const modifierInterventionController = handler(
  (req) => modifierIntervention(req.params.id, req.body),
  "Intervention modifiée avec succès.",
);
export const supprimerInterventionController = handler(
  (req) => supprimerIntervention(req.params.id),
  "Intervention supprimée avec succès.",
);

export const modifierLotProductionController = handler(
  (req) => modifierLotProduction(req.params.id, req.body),
  "Lot de production modifié avec succès.",
);
export const supprimerLotProductionController = handler(
  (req) => supprimerLotProduction(req.params.id),
  "Lot de production supprimé avec succès.",
);

export const modifierIncidentController = handler(
  (req) => modifierIncident(req.params.numero, req.body),
  "Incident modifié avec succès.",
);
export const supprimerIncidentController = handler(
  (req) => supprimerIncident(req.params.numero),
  "Incident supprimé avec succès.",
);
