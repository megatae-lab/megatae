import { useId } from "react";

export function ComparisonSection() {
    return (
        <section className="bg-[#0A2A6B] px-4 py-12 sm:px-8 lg:px-16 lg:py-16">
            <div className="mx-auto max-w-6xl">
                <h2 className="text-center font-extrabold leading-tight tracking-wider text-white">
                    <span className="block text-2xl sm:text-3xl">La comisión de Megatae</span>
                    <span className="block text-3xl sm:text-5xl">es real y competitiva</span>
                </h2>

                <div className="mt-14 grid grid-cols-1 items-center gap-14 md:grid-cols-2 md:gap-10">
                    {/* Otras apps */}
                    <div className="relative mx-auto w-full max-w-sm rounded-3xl border border-white/15 bg-white/5 px-6 pb-6 pt-10 shadow-[0_0_40px_rgba(239,68,68,0.25)] backdrop-blur-sm">
                        <span className="absolute -top-4 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/20 bg-slate-600/90 px-5 py-1 text-base text-white shadow-lg sm:text-lg">
                            Con otras App's
                        </span>
                        <TrendChart trend="down" />
                    </div>

                    {/* Megatae */}
                    <div className="relative mx-auto w-full max-w-md rounded-3xl border-4 border-green-400 bg-green-500/5 px-6 pb-6 pt-12 shadow-[0_0_35px_rgba(34,197,94,0.7),inset_0_0_30px_rgba(34,197,94,0.35)]">
                        <span className="absolute -top-6 left-1/2 flex -translate-x-1/2 items-center gap-3 whitespace-nowrap rounded-full border-2 border-green-300 bg-linear-to-b from-green-500 to-green-700 px-6 py-1.5 text-xl font-semibold text-white shadow-[0_0_20px_rgba(34,197,94,0.6)] sm:text-2xl">
                            Con
                            <img src="/assets/logo-megatae.png" alt="Megatae" className="h-8 w-auto sm:h-9" />
                        </span>
                        <TrendChart trend="up" />
                    </div>
                </div>
            </div>
        </section>
    );
}

const palettes = {
    up: { light: "#4ade80", dark: "#15803d", coin: "#16a34a", coinRing: "#bbf7d0" },
    down: { light: "#f87171", dark: "#b91c1c", coin: "#dc2626", coinRing: "#fecaca" },
};

// Gráfica ilustrativa (barras + flecha + moneda), sin datos reales.
function TrendChart({ trend }: { trend: "up" | "down" }) {
    const id = useId().replace(/:/g, "");
    const c = palettes[trend];
    const up = trend === "up";

    const heights = up ? [40, 70, 85, 110, 135] : [135, 110, 85, 65, 40];
    const baseline = 168;
    const arrow = up
        ? "15,150 75,100 105,120 200,40"
        : "15,40 80,88 110,72 200,140";
    const coin = up ? { x: 205, y: 140 } : { x: 205, y: 45 };

    return (
        <svg
            viewBox="0 0 240 180"
            className="mx-auto h-auto w-full"
            role="img"
            aria-label={up ? "Ganancias en aumento con Megatae" : "Ganancias a la baja con otras apps"}
        >
            <defs>
                <linearGradient id={`bar-${id}`} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor={c.light} />
                    <stop offset="100%" stopColor={c.dark} />
                </linearGradient>
                <marker
                    id={`head-${id}`}
                    viewBox="0 0 10 10"
                    refX="5"
                    refY="5"
                    markerWidth="3"
                    markerHeight="3"
                    orient="auto"
                >
                    <path d="M0,0 L10,5 L0,10 z" fill="#ffffff" />
                </marker>
                <filter id={`shadow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
                    <feDropShadow dx="0" dy="3" stdDeviation="3" floodOpacity="0.35" />
                </filter>
            </defs>

            {heights.map((h, i) => (
                <rect
                    key={i}
                    x={20 + i * 42}
                    y={baseline - h}
                    width={30}
                    height={h}
                    rx={3}
                    fill={`url(#bar-${id})`}
                />
            ))}

            <polyline
                points={arrow}
                fill="none"
                stroke="#ffffff"
                strokeWidth={12}
                strokeLinejoin="miter"
                markerEnd={`url(#head-${id})`}
                filter={`url(#shadow-${id})`}
            />

            <g filter={`url(#shadow-${id})`}>
                <circle cx={coin.x} cy={coin.y} r={24} fill={c.coin} stroke={c.coinRing} strokeWidth={3} />
                <text
                    x={coin.x}
                    y={coin.y + 10}
                    textAnchor="middle"
                    fontSize="30"
                    fontWeight="800"
                    fill="#ffffff"
                >
                    $
                </text>
            </g>
        </svg>
    );
}
