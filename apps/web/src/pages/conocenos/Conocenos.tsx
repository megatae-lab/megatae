import { Hero } from "./Hero.js";
import { Carousel } from "./CustomerCarousel.js";
import { SopportForm } from "./SupportForm.js";
import { WhatsAppFlotante } from "../recargas/WhatsAppFlotante.js";

export function Conocenos() {
  return (
    <>
      <Hero />
      <Carousel />
      <SopportForm />
      <WhatsAppFlotante />
    </>
  );
}
