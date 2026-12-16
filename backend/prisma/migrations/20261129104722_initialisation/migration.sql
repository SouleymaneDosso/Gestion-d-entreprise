/*
  Warnings:

  - You are about to alter the column `prixVente` on the `Produit` table. The data in that column could be lost. The data in that column will be cast from `Decimal(65,30)` to `Decimal(10,2)`.
  - A unique constraint covering the columns `[responsableAtelierId]` on the table `Atelier` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `responsableAtelierId` to the `Atelier` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'RESPONSABLE_ATELIER', 'RESPONSABLE_EQUIPE', 'OPERATEUR');

-- AlterTable
ALTER TABLE "Atelier" ADD COLUMN     "responsableAtelierId" INTEGER NOT NULL;

-- AlterTable
ALTER TABLE "Produit" ALTER COLUMN "prixVente" SET DATA TYPE DECIMAL(10,2);

-- CreateTable
CREATE TABLE "Utilisateur" (
    "id" SERIAL NOT NULL,
    "nomUtilisateur" TEXT NOT NULL,
    "motDePasse" TEXT NOT NULL,
    "role" "Role" NOT NULL,
    "actif" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "Utilisateur_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResponsableAtelier" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "utilisateurId" INTEGER NOT NULL,

    CONSTRAINT "ResponsableAtelier_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ResponsableEquipe" (
    "id" SERIAL NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "utilisateurId" INTEGER NOT NULL,

    CONSTRAINT "ResponsableEquipe_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Equipe" (
    "numero" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,
    "atelierNumero" INTEGER NOT NULL,
    "responsableEquipeId" INTEGER NOT NULL,

    CONSTRAINT "Equipe_pkey" PRIMARY KEY ("numero")
);

-- CreateTable
CREATE TABLE "Operateur" (
    "matricule" TEXT NOT NULL,
    "nom" TEXT NOT NULL,
    "prenom" TEXT NOT NULL,
    "dateEmbauche" DATE NOT NULL,
    "equipeNumero" INTEGER NOT NULL,

    CONSTRAINT "Operateur_pkey" PRIMARY KEY ("matricule")
);

-- CreateTable
CREATE TABLE "LotProduction" (
    "id" SERIAL NOT NULL,
    "dateProduction" DATE NOT NULL,
    "produitReference" TEXT NOT NULL,
    "ligneNumero" INTEGER NOT NULL,

    CONSTRAINT "LotProduction_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ParticipationLot" (
    "lotId" INTEGER NOT NULL,
    "matricule" TEXT NOT NULL,

    CONSTRAINT "ParticipationLot_pkey" PRIMARY KEY ("lotId","matricule")
);

-- CreateTable
CREATE TABLE "TypeIncident" (
    "code" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,

    CONSTRAINT "TypeIncident_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Incident" (
    "numero" SERIAL NOT NULL,
    "lotId" INTEGER NOT NULL,
    "typeCode" TEXT NOT NULL,
    "dureeArretMinutes" INTEGER NOT NULL,

    CONSTRAINT "Incident_pkey" PRIMARY KEY ("numero")
);

-- CreateTable
CREATE TABLE "Machine" (
    "id" SERIAL NOT NULL,
    "ligneNumero" INTEGER NOT NULL,

    CONSTRAINT "Machine_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Intervention" (
    "id" SERIAL NOT NULL,
    "machineId" INTEGER NOT NULL,
    "dateDebut" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Intervention_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ParticipationIntervention" (
    "interventionId" INTEGER NOT NULL,
    "matricule" TEXT NOT NULL,
    "dureeMinutes" INTEGER NOT NULL,

    CONSTRAINT "ParticipationIntervention_pkey" PRIMARY KEY ("interventionId","matricule")
);

-- CreateTable
CREATE TABLE "PieceRechange" (
    "reference" TEXT NOT NULL,
    "libelle" TEXT NOT NULL,
    "prixUnitaireHT" DECIMAL(10,2) NOT NULL,
    "quantiteStock" INTEGER NOT NULL,

    CONSTRAINT "PieceRechange_pkey" PRIMARY KEY ("reference")
);

-- CreateTable
CREATE TABLE "ConsommationPiece" (
    "interventionId" INTEGER NOT NULL,
    "pieceReference" TEXT NOT NULL,
    "quantite" INTEGER NOT NULL,

    CONSTRAINT "ConsommationPiece_pkey" PRIMARY KEY ("interventionId","pieceReference")
);

-- CreateTable
CREATE TABLE "Fournisseur" (
    "code" TEXT NOT NULL,
    "raisonSociale" TEXT NOT NULL,
    "adresse" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,

    CONSTRAINT "Fournisseur_pkey" PRIMARY KEY ("code")
);

-- CreateTable
CREATE TABLE "Approvisionnement" (
    "id" SERIAL NOT NULL,
    "pieceReference" TEXT NOT NULL,
    "fournisseurCode" TEXT NOT NULL,
    "prixAchatHT" DECIMAL(10,2) NOT NULL,
    "dateAchat" DATE NOT NULL,

    CONSTRAINT "Approvisionnement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CompositionPiece" (
    "pieceParentReference" TEXT NOT NULL,
    "pieceComposantReference" TEXT NOT NULL,
    "quantite" INTEGER NOT NULL,

    CONSTRAINT "CompositionPiece_pkey" PRIMARY KEY ("pieceParentReference","pieceComposantReference")
);

-- CreateIndex
CREATE UNIQUE INDEX "Utilisateur_nomUtilisateur_key" ON "Utilisateur"("nomUtilisateur");

-- CreateIndex
CREATE UNIQUE INDEX "ResponsableAtelier_utilisateurId_key" ON "ResponsableAtelier"("utilisateurId");

-- CreateIndex
CREATE UNIQUE INDEX "ResponsableEquipe_utilisateurId_key" ON "ResponsableEquipe"("utilisateurId");

-- CreateIndex
CREATE UNIQUE INDEX "Equipe_responsableEquipeId_key" ON "Equipe"("responsableEquipeId");

-- CreateIndex
CREATE UNIQUE INDEX "Atelier_responsableAtelierId_key" ON "Atelier"("responsableAtelierId");

-- AddForeignKey
ALTER TABLE "ResponsableAtelier" ADD CONSTRAINT "ResponsableAtelier_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ResponsableEquipe" ADD CONSTRAINT "ResponsableEquipe_utilisateurId_fkey" FOREIGN KEY ("utilisateurId") REFERENCES "Utilisateur"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Atelier" ADD CONSTRAINT "Atelier_responsableAtelierId_fkey" FOREIGN KEY ("responsableAtelierId") REFERENCES "ResponsableAtelier"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipe" ADD CONSTRAINT "Equipe_atelierNumero_fkey" FOREIGN KEY ("atelierNumero") REFERENCES "Atelier"("numero") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Equipe" ADD CONSTRAINT "Equipe_responsableEquipeId_fkey" FOREIGN KEY ("responsableEquipeId") REFERENCES "ResponsableEquipe"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Operateur" ADD CONSTRAINT "Operateur_equipeNumero_fkey" FOREIGN KEY ("equipeNumero") REFERENCES "Equipe"("numero") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LotProduction" ADD CONSTRAINT "LotProduction_produitReference_fkey" FOREIGN KEY ("produitReference") REFERENCES "Produit"("reference") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LotProduction" ADD CONSTRAINT "LotProduction_ligneNumero_fkey" FOREIGN KEY ("ligneNumero") REFERENCES "LigneProduction"("numero") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipationLot" ADD CONSTRAINT "ParticipationLot_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "LotProduction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipationLot" ADD CONSTRAINT "ParticipationLot_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "Operateur"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_lotId_fkey" FOREIGN KEY ("lotId") REFERENCES "LotProduction"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Incident" ADD CONSTRAINT "Incident_typeCode_fkey" FOREIGN KEY ("typeCode") REFERENCES "TypeIncident"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Machine" ADD CONSTRAINT "Machine_ligneNumero_fkey" FOREIGN KEY ("ligneNumero") REFERENCES "LigneProduction"("numero") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Intervention" ADD CONSTRAINT "Intervention_machineId_fkey" FOREIGN KEY ("machineId") REFERENCES "Machine"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipationIntervention" ADD CONSTRAINT "ParticipationIntervention_interventionId_fkey" FOREIGN KEY ("interventionId") REFERENCES "Intervention"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ParticipationIntervention" ADD CONSTRAINT "ParticipationIntervention_matricule_fkey" FOREIGN KEY ("matricule") REFERENCES "Operateur"("matricule") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsommationPiece" ADD CONSTRAINT "ConsommationPiece_interventionId_fkey" FOREIGN KEY ("interventionId") REFERENCES "Intervention"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ConsommationPiece" ADD CONSTRAINT "ConsommationPiece_pieceReference_fkey" FOREIGN KEY ("pieceReference") REFERENCES "PieceRechange"("reference") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approvisionnement" ADD CONSTRAINT "Approvisionnement_pieceReference_fkey" FOREIGN KEY ("pieceReference") REFERENCES "PieceRechange"("reference") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Approvisionnement" ADD CONSTRAINT "Approvisionnement_fournisseurCode_fkey" FOREIGN KEY ("fournisseurCode") REFERENCES "Fournisseur"("code") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompositionPiece" ADD CONSTRAINT "CompositionPiece_pieceParentReference_fkey" FOREIGN KEY ("pieceParentReference") REFERENCES "PieceRechange"("reference") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CompositionPiece" ADD CONSTRAINT "CompositionPiece_pieceComposantReference_fkey" FOREIGN KEY ("pieceComposantReference") REFERENCES "PieceRechange"("reference") ON DELETE RESTRICT ON UPDATE CASCADE;
