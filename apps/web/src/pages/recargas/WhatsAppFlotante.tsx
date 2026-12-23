import { FaWhatsapp } from "react-icons/fa";

// Número de atención para negocios interesados en vender recargas.
// Formato wa.me: código de país (52, México) + 10 dígitos, sin espacios ni "+".
const WHATSAPP_NUMERO = "525660860000";
const WHATSAPP_MENSAJE = "Hola, me interesa vender recargas electrónicas en mi negocio.";

export function WhatsAppFlotante() {
    const href = `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(WHATSAPP_MENSAJE)}`;

    return (
        <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Escríbenos por WhatsApp"
            title="Escríbenos por WhatsApp"
            className="fixed bottom-5 right-5 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/30 transition hover:scale-110 hover:bg-[#1ebe5b] focus:outline-none focus-visible:ring-4 focus-visible:ring-white/60 sm:bottom-6 sm:right-6 sm:h-16 sm:w-16"
        >
            <FaWhatsapp className="h-8 w-8 sm:h-9 sm:w-9" aria-hidden="true" />
        </a>
    );
}
