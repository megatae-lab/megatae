import { Hero } from "./HeroBait.js";
import { PlanesSectionBait } from "./PlanesSectionBait.js";
// import { LeadMagnet } from "../../LeadMagnet.js";
// import { HowToSection } from "../../HowToSection.js";
import { BenefitsSection } from "../../BenefitsSection.js";
import { DevicesSection } from "../../DevicesSection.js";
import { StoresSection } from "../../StoresSection.js";
import { abrirWhatsAppEsim, mensajeEsim } from "../../../../lib/whatsapp.js";

function CtaBanner() {
    return (
        <div className="bg-brand py-2 text-center">
            <button
                onClick={() => abrirWhatsAppEsim(mensajeEsim("BAIT"))}
                className="text-white text-sm font-medium underline underline-offset-2 hover:text-white/80 transition-colors"
            >
                Activa tu eSIM con tu compañía favorita
            </button>
        </div>
    );
}

export function LandingBait() {
    return (
        <>
            <Hero />
            <PlanesSectionBait />
            {/* Ocultas por ahora; los componentes se conservan. */}
            {/* <LeadMagnet /> */}
            {/* <HowToSection /> */}
            <BenefitsSection />
            <CtaBanner />
            <DevicesSection />
            <StoresSection />
        </>
    );
}
