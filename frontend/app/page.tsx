import { api } from "@/lib/api";
import { DEMO } from "@/lib/demo";
import { produtosFallback, regrasFallback } from "@/lib/fallback";
import type { Produto, Regras } from "@/lib/types";
import Aviso from "@/components/Aviso";
import AbaVendas from "@/components/AbaVendas";
import Cabecalho from "@/components/Cabecalho";
import CarrosselMarcas from "@/components/CarrosselMarcas";
import Catalogo from "@/components/Catalogo";
import Categorias from "@/components/Categorias";
import Checkout from "@/components/Checkout";
import HeroParallax from "@/components/HeroParallax";
import LojaProvider from "@/components/LojaProvider";
import Sacola from "@/components/Sacola";
import Lookbook from "@/components/Lookbook";
import { Newsletter, Rodape } from "@/components/Secoes";

// Sempre busca os dados na hora: estoque e preços aparecem atualizados a cada acesso.
export const dynamic = "force-dynamic";

async function carregar() {
  if (DEMO) return { produtos: produtosFallback, regras: regrasFallback, offline: true };
  try {
    const [produtos, regras] = await Promise.all([
      api<Produto[]>("/api/produtos", { cache: "no-store" }),
      api<Regras>("/api/loja", { cache: "no-store" }),
    ]);
    return { produtos, regras, offline: false };
  } catch {
    return { produtos: produtosFallback, regras: regrasFallback, offline: true };
  }
}

export default async function Home() {
  const { produtos, regras, offline } = await carregar();

  return (
    <LojaProvider produtos={produtos} regras={regras} offline={offline}>
      {DEMO ? (
        <p className="aviso-demo">
          Demo de portfólio · checkout simulado, nenhum dado é enviado.
        </p>
      ) : offline && (
        <p className="aviso-offline" role="status">
          API desligada: mostrando o catálogo de exemplo (a compra só funciona com o backend). Rode o backend no IntelliJ.
        </p>
      )}
      <Cabecalho />
      <main>
        <HeroParallax />
        <Categorias />
        <CarrosselMarcas />
        <Catalogo />
        <Lookbook />
        <Newsletter />
      </main>
      <Rodape />

      <AbaVendas />
      <Sacola />
      <Checkout />
      <Aviso />
    </LojaProvider>
  );
}
