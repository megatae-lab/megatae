import { Router } from "express";
import { z } from "zod";
import { prisma } from "../lib/prisma.js";
import { sendRegistroRecargasRecibido, sendNuevoRegistroRecargas } from "../services/email.js";
import { conPublicCodeUnico, PUBLIC_CODE_PREFIX_RECARGAS } from "../lib/tokens.js";
import { GIROS_NEGOCIO, GIRO_OTRO, esGiroValido, etiquetaGiro } from "../lib/giros.js";

// Rutas públicas del registro de negocios para recargas. Por ahora sin cobro:
// el negocio deja sus datos y mesa de control le envía usuario y contraseña.
// El pago por transferencia se agregará después (docs/ARCHITECTURE.md §17).
export const registrosRecargasRouter = Router();

function zodError(err: z.ZodError) {
  return err.errors[0]?.message ?? "Datos inválidos";
}

// GET /api/registros-recargas/config
// Catálogo de giros activos para el <select> del formulario.
registrosRecargasRouter.get("/config", (_req, res) => {
  res.json({
    giros: GIROS_NEGOCIO.filter((g) => g.activo).map(({ clave, etiqueta }) => ({ clave, etiqueta })),
  });
});

// POST /api/registros-recargas
const registroSchema = z
  .object({
    nombreCompleto: z.string().trim().min(3, "Escribe tu nombre completo").max(120),
    email: z.string().trim().toLowerCase().email("Correo inválido").max(160),
    telefono: z
      .string()
      .trim()
      .transform((v) => v.replace(/[\s()-]/g, ""))
      .refine((v) => /^\+?\d{10,13}$/.test(v), { message: "Número telefónico inválido (10 dígitos)" }),
    nombreNegocio: z.string().trim().min(2, "Escribe el nombre de tu negocio").max(120),
    giro: z.string().refine(esGiroValido, { message: "Selecciona el giro de tu negocio" }),
    giroOtro: z.string().trim().max(80).optional(),
  })
  .refine((d) => d.giro !== GIRO_OTRO || (d.giroOtro?.length ?? 0) >= 3, {
    message: "Especifica el giro de tu negocio",
    path: ["giroOtro"],
  });

registrosRecargasRouter.post("/", async (req, res, next) => {
  try {
    const body = registroSchema.parse(req.body);
    const giroOtro = body.giro === GIRO_OTRO ? body.giroOtro : null;

    const registro = await conPublicCodeUnico(
      (publicCode) =>
        prisma.registroRecargas.create({
          data: {
            publicCode,
            nombreCompleto: body.nombreCompleto,
            email: body.email,
            telefono: body.telefono,
            nombreNegocio: body.nombreNegocio,
            giro: body.giro,
            giroOtro,
          },
        }),
      5,
      PUBLIC_CODE_PREFIX_RECARGAS
    );

    // Fire-and-forget: un error de correo no revierte el registro ya guardado.
    sendRegistroRecargasRecibido({
      folio: registro.publicCode,
      to: registro.email,
      nombre: registro.nombreCompleto,
      nombreNegocio: registro.nombreNegocio,
    }).catch((err) => console.error("Error enviando correo RegistroRecargasRecibido:", err));

    sendNuevoRegistroRecargas({
      registroId: registro.id,
      folio: registro.publicCode,
      nombreCompleto: registro.nombreCompleto,
      email: registro.email,
      telefono: registro.telefono,
      nombreNegocio: registro.nombreNegocio,
      giro: etiquetaGiro(registro.giro, registro.giroOtro),
    }).catch((err) => console.error("Error enviando correo NuevoRegistroRecargas:", err));

    res.status(201).json({ ok: true, publicCode: registro.publicCode });
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(422).json({ error: zodError(err) });
      return;
    }
    next(err);
  }
});
