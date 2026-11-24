import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "URBAN STORE | Streetwear Without Rules",
  description: "Urban Store — streetwear contemporâneo, peças oversized, moletons, calças cargo e acessórios urbanos.",
  icons: { icon: "/icon.svg" },
};

export const viewport: Viewport = { themeColor: "#171717", colorScheme: "light dark" };

/*
 * Roda antes da página aparecer, para não piscar o tema errado.
 * Lê a escolha salva (light | dark | auto) e, no automático, segue o sistema operacional.
 * A mesma chave ("urbanTema") é usada em SeletorTema.tsx.
 */
const SCRIPT_TEMA = `(function(){try{var m=localStorage.getItem("urbanTema");if(m!=="light"&&m!=="dark")m="auto";var d=m==="dark"||(m==="auto"&&window.matchMedia("(prefers-color-scheme: dark)").matches);var r=document.documentElement;r.dataset.modo=m;r.dataset.tema=d?"dark":"light";}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Archivo+Black&family=Inter:wght@400;500;600;700;800&display=swap"
        />
        {/* Sem JavaScript, as letras do spray aparecem direto (sem o efeito) */}
        <noscript>
          <style>{`.sp-letra{opacity:1!important;transform:none!important;filter:none!important}`}</style>
        </noscript>
      </head>
      <body>{children}</body>
    </html>
  );
}
