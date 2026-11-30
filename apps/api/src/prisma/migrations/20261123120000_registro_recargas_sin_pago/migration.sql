-- El registro de negocios para recargas deja de pedir pago por ahora: el
-- comprobante pasa a ser opcional. Columna y estados de pago se conservan
-- para cuando se agregue el cobro (docs/ARCHITECTURE.md §17).

-- AlterTable
ALTER TABLE "RegistroRecargas" ALTER COLUMN "comprobante" DROP NOT NULL;
