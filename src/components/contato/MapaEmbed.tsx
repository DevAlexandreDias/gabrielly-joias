"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import { loja, mapa } from "@/config/loja";

/**
 * Mapa com carregamento sob demanda: o Google Maps (pesado e com cookies de terceiros)
 * só carrega quando a pessoa pede. Até lá, uma ilustração leve indica o local.
 */
export function MapaEmbed({ className = "" }: { className?: string }) {
  const [estado, setEstado] = useState<"capa" | "carregando" | "pronto">("capa");
  const e = loja.endereco;
  return (
    <div className={`relative overflow-hidden bg-grafite ${className}`}>
      {estado !== "capa" && (
        <iframe
          title={`Mapa: ${e.local}, ${e.rua}, ${e.bairro}, ${e.cidade}`}
          src={mapa.embed}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setEstado("pronto")}
          className="absolute inset-0 h-full w-full border-0 grayscale-[40%]"
        />
      )}
      {estado !== "pronto" && (
        <div className="escuro absolute inset-0 flex flex-col">
          <svg aria-hidden="true" viewBox="0 0 400 300" className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
            <rect width="400" height="300" fill="#1B1916" />
            <path d="M300 -10 C 285 60, 320 120, 300 180 S 320 280, 310 320 L 420 320 L 420 -10 Z" fill="#242120" />
            <path d="M300 -10 C 285 60, 320 120, 300 180 S 320 280, 310 320" stroke="#C5A477" strokeOpacity="0.5" strokeWidth="1.2" fill="none" />
            {[40, 90, 140, 190, 240].map((y) => (
              <path key={y} d={`M0 ${y} C 90 ${y - 8}, 180 ${y + 10}, 295 ${y - 4}`} stroke="#F6F2EB" strokeOpacity="0.06" fill="none" />
            ))}
            {[60, 130, 200].map((x) => (
              <path key={x} d={`M${x} 0 C ${x + 10} 100, ${x - 8} 200, ${x + 6} 300`} stroke="#F6F2EB" strokeOpacity="0.05" fill="none" />
            ))}
            <path d="M0 150 C 100 142, 200 158, 298 148" stroke="#F6F2EB" strokeOpacity="0.22" strokeWidth="2" fill="none" />
            <circle cx="232" cy="151" r="28" fill="#C5A477" opacity="0.18" className="motion-safe:animate-pulse" />
            <circle cx="232" cy="151" r="6" fill="#C5A477" />
            <text x="352" y="40" fontSize="11" fill="#A8A29A" fontFamily="var(--font-sans)" textAnchor="middle">mar</text>
            <text x="24" y="140" fontSize="10" fill="#A8A29A" fontFamily="var(--font-sans)">Av. Antônio Lira</text>
          </svg>
          <div className="relative mt-auto flex flex-wrap items-end justify-between gap-4 bg-gradient-to-t from-onix via-onix/80 to-transparent p-5 pt-16">
            <p className="flex items-start gap-2 text-sm">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-champagne" aria-hidden="true" />
              <span>
                <strong className="font-semibold">{e.local} · {e.complemento}</strong>
                <br />
                <span className="text-nevoa">{e.bairro}, {e.cidade}</span>
              </span>
            </p>
            <button type="button" onClick={() => setEstado("carregando")} disabled={estado === "carregando"} className="btn btn-claro !px-5 !py-3">
              {estado === "carregando" ? "Carregando mapa…" : "Carregar mapa interativo"}
            </button>
          </div>
          <p className="relative bg-onix px-5 pb-4 text-[0.6875rem] text-nevoa">Ao carregar, o Google Maps pode usar cookies próprios.</p>
        </div>
      )}
    </div>
  );
}
