import express from "express";

import {
  creerutilisateurController,
  connecterUtilisateurController,
  creerResponsableAtelierController,
  creerAdministateurController,
} from "../controllers/utilisateur.controller.js";

import {
  listerResponsablesAtelierController,
  creerAtelierController,
  modifierResponsableAtelierController,
  supprimerResponsableAtelierController,
  modifierAtelierController,
  supprimerAtelierController,
} from "../controllers/atelier.controller.js";

import {
  creerResponsableEquipeController,
  listerResponsablesEquipeController,
  modifierResponsableEquipeController,
  supprimerResponsableEquipeController,
  creerEquipeController,
  modifierEquipeController,
  supprimerEquipeController,
  listerAteliersController,
} from "../controllers/equipe.js";

import {
  creerOperateurController,
  listerEquipesController,
  listerOperateursController,
  modifierOperateurController,
  supprimerOperateurController,
} from "../controllers/operateur.js";

import {
  creerLigneProductionController,
  listerLignesProductionController,
  modifierLigneProductionController,
  supprimerLigneProductionController,
} from "../controllers/ligneProduction.js";

import {
  creerMachineController,
  listerMachinesController,
  modifierMachineController,
  supprimerMachineController,
} from "../controllers/machine.js";

import {
  creerInterventionController,
  listerInterventionsController,
} from "../controllers/intervention.js";

import {
  creerPieceRechangeController,
  listerPiecesRechangeController,
} from "../controllers/pieceRechange.js";

import {
  creerConsommationPieceController,
  listerConsommationsPiecesController,
} from "../controllers/consommationPiece.js";

import {
  creerFournisseurController,
  listerFournisseursController,
} from "../controllers/fournisseur.js";

import {
  creerApprovisionnementController,
  listerApprovisionnementsController,
} from "../controllers/approvisionnement.js";

import {
  creerCompositionPieceController,
  listerCompositionsPiecesController,
} from "../controllers/compositionPiece.js";

import {
  creerProduitController,
  listerProduitsController,
} from "../controllers/produit.js";

import {
  creerLotProductionController,
  listerLotsProductionController,
} from "../controllers/lotProduction.js";

import {
  creerTypeIncidentController,
  listerTypesIncidentsController,
} from "../controllers/typeIncident.js";
import {
  creerIncidentController,
  listerIncidentsController,
} from "../controllers/incident.js";

import { inscrireClientController } from "../controllers/utilisateur.controller.js";

import {
  creerCommandeController,
  listerMesCommandesController,
  listerToutesLesCommandesController,
  annulerCommandeController,
  confirmerCommandeController,
  marquerCommandePayeeController,
} from "../controllers/commande.js";

import {
  obtenirMonEspaceResponsableAtelierController,
  obtenirMonEspaceResponsableEquipeController,
  obtenirMonEspaceOperateurController,
} from "../controllers/espace.controller.js";

import {
  modifierPieceRechangeController,
  supprimerPieceRechangeController,
  modifierFournisseurController,
  supprimerFournisseurController,
  modifierProduitController,
  supprimerProduitController,
  modifierTypeIncidentController,
  supprimerTypeIncidentController,
  modifierCompositionPieceController,
  supprimerCompositionPieceController,
  modifierInterventionController,
  supprimerInterventionController,
  modifierLotProductionController,
  supprimerLotProductionController,
  modifierIncidentController,
  supprimerIncidentController,
} from "../controllers/adminCrud.controller.js";

import {
  authMiddleware,
  autoriserRoles,
} from "../middlewares/auth.middleware.js";

const router = express.Router();


router.get(
  "/responsable-atelier/mon-espace",
  authMiddleware,
  autoriserRoles("RESPONSABLE_ATELIER"),
  obtenirMonEspaceResponsableAtelierController,
);

router.get(
  "/responsable-equipe/mon-espace",
  authMiddleware,
  autoriserRoles("RESPONSABLE_EQUIPE"),
  obtenirMonEspaceResponsableEquipeController,
);

router.get(
  "/operateur/mon-espace",
  authMiddleware,
  autoriserRoles("OPERATEUR"),
  obtenirMonEspaceOperateurController,
);

router.post("/utilisateurs", creerutilisateurController);

router.post("/admin-initial", creerAdministateurController);
router.post("/connexion", connecterUtilisateurController);

router.post(
  "/responsables-ateliers",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerResponsableAtelierController,
);

router.get(
  "/responsables-ateliers",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerResponsablesAtelierController,
);

router.post(
  "/ateliers",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerAtelierController,
);

router.post(
  "/responsables-equipes",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerResponsableEquipeController,
);

router.get(
  "/responsables-equipes",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerResponsablesEquipeController,
);

router.post(
  "/equipes",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerEquipeController,
);

router.get(
  "/ateliers",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerAteliersController,
);

router.post(
  "/operateurs",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerOperateurController,
);

router.get(
  "/operateurs",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerOperateursController,
);

router.get(
  "/equipes",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerEquipesController,
);

router.post(
  "/lignes-production",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerLigneProductionController,
);

router.get(
  "/lignes-production",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerLignesProductionController,
);

router.post(
  "/machines",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerMachineController,
);

router.get(
  "/machines",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerMachinesController,
);

router.post(
  "/interventions",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerInterventionController,
);

router.get(
  "/interventions",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerInterventionsController,
);

router.post(
  "/pieces-rechange",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerPieceRechangeController,
);

router.get(
  "/pieces-rechange",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerPiecesRechangeController,
);

router.post(
  "/consommations-pieces",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerConsommationPieceController,
);

router.get(
  "/consommations-pieces",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerConsommationsPiecesController,
);

router.post(
  "/fournisseurs",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerFournisseurController,
);

router.get(
  "/fournisseurs",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerFournisseursController,
);

router.post(
  "/approvisionnements",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerApprovisionnementController,
);

router.get(
  "/approvisionnements",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerApprovisionnementsController,
);

router.post(
  "/compositions-pieces",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerCompositionPieceController,
);

router.get(
  "/compositions-pieces",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerCompositionsPiecesController,
);

router.post(
  "/produits",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerProduitController,
);

router.get(
  "/produits",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerProduitsController,
);

router.post(
  "/lots-production",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerLotProductionController,
);

router.get(
  "/lots-production",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerLotsProductionController,
);
router.post(
  "/types-incidents",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerTypeIncidentController,
);

router.get(
  "/types-incidents",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerTypesIncidentsController,
);
router.post(
  "/incidents",
  authMiddleware,
  autoriserRoles("ADMIN"),
  creerIncidentController,
);

router.get(
  "/incidents",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerIncidentsController,
);
router.post("/inscription-client", inscrireClientController);

router.post(
  "/commandes",
  authMiddleware,
  autoriserRoles("CLIENT"),
  creerCommandeController,
);

router.get(
  "/mes-commandes",
  authMiddleware,
  autoriserRoles("CLIENT"),
  listerMesCommandesController,
);

router.get(
  "/commandes",
  authMiddleware,
  autoriserRoles("ADMIN"),
  listerToutesLesCommandesController,
);

router.patch(
  "/commandes/:id/annuler",
  authMiddleware,
  autoriserRoles("ADMIN"),
  annulerCommandeController,
);

router.patch(
  "/commandes/:id/confirmer",
  authMiddleware,
  autoriserRoles("ADMIN"),
  confirmerCommandeController,
);

router.patch(
  "/commandes/:id/payer",
  authMiddleware,
  autoriserRoles("ADMIN"),
  marquerCommandePayeeController,
);

router.put(
  "/operateurs/:matricule",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierOperateurController,
);

router.delete(
  "/operateurs/:matricule",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerOperateurController,
);

// Modification et suppression des responsables d'équipe
router.put(
  "/responsables-equipes/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierResponsableEquipeController,
);

router.delete(
  "/responsables-equipes/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerResponsableEquipeController,
);

// Modification et suppression des équipes
router.put(
  "/equipes/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierEquipeController,
);

router.delete(
  "/equipes/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerEquipeController,
);

// Responsables d'atelier
router.put(
  "/responsables-ateliers/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierResponsableAtelierController,
);

router.delete(
  "/responsables-ateliers/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerResponsableAtelierController,
);

// Ateliers
router.put(
  "/ateliers/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierAtelierController,
);

router.delete(
  "/ateliers/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerAtelierController,
);
// Modification et suppression des lignes de production
router.put(
  "/lignes-production/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierLigneProductionController,
);

router.delete(
  "/lignes-production/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerLigneProductionController,
);

// Modification et suppression des machines
router.put(
  "/machines/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierMachineController,
);

router.delete(
  "/machines/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerMachineController,
);

// CRUD complémentaires : les contrôles de dépendances sont effectués dans les services.
router.put(
  "/pieces-rechange/:reference",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierPieceRechangeController,
);
router.delete(
  "/pieces-rechange/:reference",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerPieceRechangeController,
);

router.put(
  "/fournisseurs/:code",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierFournisseurController,
);
router.delete(
  "/fournisseurs/:code",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerFournisseurController,
);

router.put(
  "/produits/:reference",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierProduitController,
);
router.delete(
  "/produits/:reference",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerProduitController,
);

router.put(
  "/types-incidents/:code",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierTypeIncidentController,
);
router.delete(
  "/types-incidents/:code",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerTypeIncidentController,
);

router.put(
  "/compositions-pieces/:pieceParentReference/:pieceComposantReference",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierCompositionPieceController,
);
router.delete(
  "/compositions-pieces/:pieceParentReference/:pieceComposantReference",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerCompositionPieceController,
);

router.put(
  "/interventions/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierInterventionController,
);
router.delete(
  "/interventions/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerInterventionController,
);

router.put(
  "/lots-production/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierLotProductionController,
);
router.delete(
  "/lots-production/:id",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerLotProductionController,
);

router.put(
  "/incidents/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  modifierIncidentController,
);
router.delete(
  "/incidents/:numero",
  authMiddleware,
  autoriserRoles("ADMIN"),
  supprimerIncidentController,
);

export default router;
