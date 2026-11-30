interface Advantage {
    id: string;
    icon: string;
    title: string;
}

const advantages: Advantage[] = [
    { id: "comision", icon: "/assets/icon-billetera.png", title: "Comisión Real" },
    { id: "atencion", icon: "/assets/icon-reloj.png", title: "Atención rápida y confiable" },
    { id: "app", icon: "/assets/icon-seguro.png", title: "App segura y fácil de usar" },
    { id: "companias", icon: "/assets/icon-telefono.png", title: "Recargas de todas las compañías" },
];

const destacada: Advantage = {
    id: "clientes",
    icon: "/assets/icon-mano.png",
    title: "Atrae clientes a tu negocio y vende más",
};

// Clases literales para que Tailwind las detecte (no admite nombres armados).
const posiciones = [
    "sm:col-start-1 sm:row-start-1",
    "sm:col-start-2 sm:row-start-1",
    "sm:col-start-1 sm:row-start-2",
    "sm:col-start-2 sm:row-start-2",
];

const irARegistro =() => (window.location.href = "/registro-negocio");

export function AdvantagesSection() {
    return (
        <section className="relative overflow-hidden bg-[url('/assets/fondo-banner-2.png')] bg-cover bg-center">
            <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-10 px-6 py-12 sm:px-10 lg:flex-row lg:items-center lg:justify-between lg:gap-12 lg:py-16">
                {/* Ventajas: 4 recuadros en 2x2 + uno destacado a la derecha */}
                <div className="grid grid-cols-2 gap-4 sm:grid-cols-[1fr_1fr_1.25fr] sm:items-center lg:max-w-3xl lg:flex-1">
                    {advantages.map((item, i) => (
                        <AdvantageTile
                            key={item.id}
                            item={item}
                            className={posiciones[i]}
                        />
                    ))}
                    <AdvantageTile
                        item={destacada}
                        destacada
                        className="col-span-2 sm:col-span-1 sm:col-start-3 sm:row-span-2 sm:row-start-1"
                    />
                </div>

                {/* Texto y CTA */}
                <div className="flex flex-col items-center gap-6 text-center lg:items-end lg:text-right">
                    <h2 className="font-light leading-tight tracking-wide text-white">
                        <span className="block text-2xl sm:text-3xl">Descubre las</span>
                        <span className="block text-4xl sm:text-5xl lg:text-6xl">ventajas de</span>
                        <span className="block text-4xl sm:text-5xl lg:text-6xl">vender recargas</span>
                    </h2>

                    <button
                        onClick={irARegistro}
                        type="button"
                        className="rounded-md bg-[#0A1F44] px-6 py-2.5 text-sm font-semibold tracking-wide text-white transition hover:bg-[#0A1F44]/80 sm:text-base"
                    >
                        Me interesa
                    </button>
                </div>
            </div>

            <CtaBanner text="Quiero vender recargas electrónicas" />
        </section>
    );
}

function AdvantageTile({
    item,
    destacada = false,
    className = "",
}: {
    item: Advantage;
    destacada?: boolean;
    className?: string;
}) {
    return (
        <div
            className={`flex flex-col items-center justify-center gap-3 rounded-sm border-2 border-white/40 bg-white/5 px-3 text-center backdrop-blur-[2px] transition hover:bg-white/10 ${
                destacada ? "py-8 sm:py-10" : "h-40 sm:h-44"
            } ${className}`}
        >
            <img
                src={item.icon}
                alt=""
                aria-hidden="true"
                className={`object-contain ${destacada ? "h-20 w-20" : "h-14 w-14"}`}
            />
            <p
                className={`leading-snug text-white ${
                    destacada ? "text-base sm:text-lg" : "text-sm sm:text-base"
                }`}
            >
                {item.title}
            </p>
        </div>
    );
}

function CtaBanner({ text }: { text: string }) {
    return (
        <div className="relative z-10 bg-brand py-2 text-center">
            <button
                onClick={irARegistro}
                className="text-sm font-medium text-white underline underline-offset-2 transition-colors hover:text-white/80"
            >
                {text}
            </button>
        </div>
    );
}
