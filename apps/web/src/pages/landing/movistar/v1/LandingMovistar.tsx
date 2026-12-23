import { Hero } from "./HeroMovistar.js";
import { PlanesSectionMovistar } from "./PlanesSectionMovistar.js";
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
                onClick={() => abrirWhatsAppEsim(mensajeEsim("MOVISTAR"))}
                className="text-white text-sm font-medium underline underline-offset-2 hover:text-white/80 transition-colors"
            >
                Activa tu eSIM con tu compañía favorita
            </button>
        </div>
    );
}

export function LandingMovistar() {
    return (
        <>
            <Hero />
            <PlanesSectionMovistar />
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
