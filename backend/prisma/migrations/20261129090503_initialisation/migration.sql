-- CreateTable
CREATE TABLE "Produit" (
    "reference" TEXT NOT NULL,
    "designation" TEXT NOT NULL,
    "prixVente" DECIMAL(65,30) NOT NULL,
    "quantiteStock" INTEGER NOT NULL,

    CONSTRAINT "Produit_pkey" PRIMARY KEY ("reference")
);

-- CreateTable
CREATE TABLE "Atelier" (
    "numero" INTEGER NOT NULL,
    "libelle" TEXT NOT NULL,

    CONSTRAINT "Atelier_pkey" PRIMARY KEY ("numero")
);

-- CreateTable
CREATE TABLE "LigneProduction" (
    "numero" INTEGER NOT NULL,
    "nombreOperateurs" INTEGER NOT NULL,
    "atelierNumero" INTEGER NOT NULL,

    CONSTRAINT "LigneProduction_pkey" PRIMARY KEY ("numero")
);

-- AddForeignKey
ALTER TABLE "LigneProduction" ADD CONSTRAINT "LigneProduction_atelierNumero_fkey" FOREIGN KEY ("atelierNumero") REFERENCES "Atelier"("numero") ON DELETE RESTRICT ON UPDATE CASCADE;
