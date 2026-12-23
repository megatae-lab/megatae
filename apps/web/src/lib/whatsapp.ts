import type { CompaniaKey, Plan } from "../types.js";

// Contacto por WhatsApp para la venta de eSIM. Mientras la compra en línea
// (/comprar) está fuera de la vista, los botones de las landings mandan aquí.
// Formato wa.me: código de país (52, México) + 10 dígitos, sin espacios ni "+".
export const WHATSAPP_ESIM = "525636125638";

const NOMBRE_COMPANIA: Record<CompaniaKey, string> = {
  ATT: "AT&T",
  BAIT: "Bait",
  MOVISTAR: "Movistar",
};

export function whatsappUrl(numero: string, mensaje?: string): string {
  const base = `https://wa.me/${numero}`;
  return mensaje ? `${base}?text=${encodeURIComponent(mensaje)}` : base;
}

export function mensajeEsim(compania?: CompaniaKey): string {
  return compania
    ? `Hola, me interesa activar una eSIM ${NOMBRE_COMPANIA[compania]}.`
    : "Hola, me interesa activar una eSIM.";
}

// Lleva compañía y montos para que ventas identifique el plan sin preguntar.
export function mensajePlan(plan: Pick<Plan, "compania" | "precio" | "recarga">): string {
  return `Hola, me interesa la eSIM ${NOMBRE_COMPANIA[plan.compania]} de $${plan.precio} (recibo $${plan.recarga} de tiempo aire).`;
}

// Formulario del hero: el cliente ya dejó nombre y correo, se pasan en el mensaje.
export function mensajeFormulario(nombre: string, email: string, compania: CompaniaKey): string {
  return `Hola, soy ${nombre.trim()} (${email.trim()}). Me interesa activar una eSIM ${NOMBRE_COMPANIA[compania]}.`;
}

export function abrirWhatsAppEsim(mensaje: string = mensajeEsim()): void {
  window.open(whatsappUrl(WHATSAPP_ESIM, mensaje), "_blank", "noopener,noreferrer");
}
