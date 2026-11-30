"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Heart, Search, ShoppingBag } from "lucide-react";
import { Logo, IconeWhatsapp } from "@/components/ui/base";
import { useLoja } from "@/components/estado/LojaProvider";
import { demo, enderecoCompleto, linkWhatsapp, loja } from "@/config/loja";
import { navegacao } from "@/config/navegacao";


const normalizar = (p: string) => (p.length > 1 ? p.replace(/\/$/, "") : p);

export function Navbar() {
  const pathname = normalizar(usePathname() || "/");
  const { totalItens, favoritos, abrirGaveta } = useLoja();
  const [rolou, setRolou] = useState(false);
  const [sobreEscuro, setSobreEscuro] = useState(pathname === "/");
  const [oculto, setOculto] = useState(false);
  const [aberto, setAberto] = useState(false);
  const ultimoY = useRef(0);
  const menuRef = useRef<HTMLDivElement>(null);
  const botaoRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const aoRolar = () => {
      const y = window.scrollY;
      setRolou(y > 20);
      // na home, o topo é escuro (hero); o menu claro só aparece depois dele
      const hero = document.querySelector<HTMLElement>("[data-hero-escuro]");
      setSobreEscuro(!!hero && y < hero.offsetHeight - 80);
      setOculto(y > 400 && y > ultimoY.current + 4);
      if (y < ultimoY.current - 4 || y < 400) setOculto(false);
      ultimoY.current = y;
    };
    aoRolar();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => window.removeEventListener("scroll", aoRolar);
  }, [pathname]);

  useEffect(() => setAberto(false), [pathname]);

  const fechar = useCallback(() => {
    setAberto(false);
    botaoRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!aberto) return;
    const html = document.documentElement;
    const antes = html.style.overflow;
    html.style.overflow = "hidden";
    const focaveis = () => Array.from(menuRef.current?.querySelectorAll<HTMLElement>("a[href], button") ?? []);
    focaveis()[0]?.focus();
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") return fechar();
      if (e.key !== "Tab") return;
      const f = focaveis();
      if (e.shiftKey && document.activeElement === f[0]) {
        e.preventDefault();
        f[f.length - 1]?.focus();
      } else if (!e.shiftKey && document.activeElement === f[f.length - 1]) {
        e.preventDefault();
        f[0]?.focus();
      }
    };
    document.addEventListener("keydown", tecla);
    return () => {
      html.style.overflow = antes;
      document.removeEventListener("keydown", tecla);
    };
  }, [aberto, fechar]);

  const escuro = sobreEscuro || aberto;
  const ativo = (href: string) => pathname.startsWith(normalizar(href)) || (href === "/colecoes/" && pathname.startsWith("/produto"));
  const fundo = aberto
    ? ""
    : rolou
      ? escuro
        ? "bg-onix/80 backdrop-blur-md shadow-[0_1px_0_rgb(197_164_119/0.15)]"
        : "bg-marfim/85 backdrop-blur-md shadow-[0_1px_0_rgb(17_16_15/0.08)]"
      : "";

  const icone = `relative flex h-11 w-11 items-center justify-center rounded-full transition-colors ${
    escuro ? "text-marfim hover:bg-marfim/10" : "text-tinta hover:bg-onix/5"
  }`;

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-[70] transition-[transform,background-color,box-shadow] duration-700 ease-[var(--ease-joia)] ${
          oculto && !aberto ? "-translate-y-full" : ""
        } ${fundo}`}
      >
        <div className="container-gj flex h-[4.5rem] items-center gap-4 md:h-20">
          <Link href="/" className={`shrink-0 rounded-sm ${escuro ? "text-marfim" : "text-tinta"}`}>
            <Logo rotulo="Gabrielly Joias Premium, página inicial" />
          </Link>
          {demo.ativo && (
            <span
              className={`hidden rounded-full border px-2.5 py-1 text-[0.625rem] font-semibold uppercase tracking-[0.16em] xl:inline ${
                escuro ? "border-champagne/40 text-champagne" : "border-bronze/40 text-bronze"
              }`}
            >
              {demo.rotulo}
            </span>
          )}

          <nav aria-label="Principal" className="ml-auto hidden lg:block">
            <ul className="flex items-center gap-8">
              {navegacao.map((n) => (
                <li key={n.href}>
                  <Link
                    href={n.href}
                    aria-current={ativo(n.href) ? "page" : undefined}
                    className={`link-fio text-[0.75rem] font-semibold uppercase tracking-[0.18em] ${escuro ? "text-marfim" : "text-tinta"}`}
                  >
                    {n.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="ml-auto flex items-center gap-1 lg:ml-6">
            <Link href="/colecoes/?busca=1" aria-label="Buscar joias" className={icone}>
              <Search className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
            </Link>
            <Link href="/colecoes/?favoritos=1" aria-label={`Favoritos (${favoritos.length})`} className={`${icone} hidden sm:flex`}>
              <Heart className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              {favoritos.length > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[0.625rem] font-bold text-onix">
                  {favoritos.length}
                </span>
              )}
            </Link>
            <button type="button" onClick={abrirGaveta} aria-label={`Minha seleção (${totalItens} ${totalItens === 1 ? "item" : "itens"})`} className={icone}>
              <ShoppingBag className="h-[1.15rem] w-[1.15rem]" aria-hidden="true" />
              {totalItens > 0 && (
                <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-champagne px-1 text-[0.625rem] font-bold text-onix">
                  {totalItens}
                </span>
              )}
            </button>
            <button
              ref={botaoRef}
              type="button"
              onClick={() => setAberto((v) => !v)}
              aria-expanded={aberto}
              aria-controls="menu-mobile"
              className={`flex h-11 min-w-11 items-center justify-center gap-3 rounded-full px-2.5 text-[0.75rem] font-semibold uppercase tracking-[0.16em] sm:ml-1 sm:pl-3 lg:hidden ${escuro ? "text-marfim" : "text-tinta"}`}
            >
              <span className="sr-only sm:not-sr-only">{aberto ? "Fechar" : "Menu"}</span>
              <span className="relative block h-3 w-6" aria-hidden="true">
                <span className={`absolute left-0 h-px w-6 bg-current transition-all duration-500 ${aberto ? "top-1.5 rotate-45" : "top-0"}`} />
                <span className={`absolute left-0 h-px bg-current transition-all duration-500 ${aberto ? "top-1.5 w-6 -rotate-45" : "top-3 w-4"}`} />
              </span>
            </button>
          </div>
        </div>
      </header>

      <div id="menu-mobile" ref={menuRef} role="dialog" aria-modal="true" aria-label="Menu" hidden={!aberto} className="escuro fixed inset-0 z-[65] overflow-y-auto lg:hidden">
        <div aria-hidden="true" className="pointer-events-none absolute -right-24 top-10 h-96 w-96 rounded-full bg-champagne/15 blur-3xl" />
        <div className="container-gj relative flex min-h-full flex-col pb-10 pt-28">
          <nav aria-label="Menu principal">
            <ul>
              {[{ href: "/", rotulo: "Início" }, ...navegacao, { href: "/colecoes/?favoritos=1", rotulo: "Favoritos" }].map((n, i) => (
                <li key={n.href} className="surge border-b border-marfim/10" style={{ animationDelay: `${0.05 * i}s` }}>
                  <Link
                    href={n.href}
                    onClick={() => setAberto(false)}
                    aria-current={(n.href === "/" ? pathname === "/" : ativo(n.href)) ? "page" : undefined}
                    className="flex items-baseline justify-between py-4 font-display text-[2.3rem] font-light leading-tight aria-[current=page]:italic aria-[current=page]:text-champagne"
                  >
                    {n.rotulo}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="mt-auto space-y-5 pt-10">
            <a href={linkWhatsapp(`Olá! Estava explorando a demonstração digital da ${loja.nome} e gostaria de falar com a equipe.`)} target="_blank" rel="noopener noreferrer" className="btn btn-claro w-full">
              <IconeWhatsapp />
              <span>Falar com a Gabrielly</span>
              <span className="sr-only"> (abre em nova aba)</span>
            </a>
            <p className="text-sm text-nevoa">{enderecoCompleto}</p>
            {demo.ativo && <p className="text-xs uppercase tracking-[0.16em] text-champagne">{demo.rotulo} · {demo.desenvolvedora}</p>}
          </div>
        </div>
      </div>
    </>
  );
}
