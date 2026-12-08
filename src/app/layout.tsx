import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { cookies } from "next/headers";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "ProMove — movimento profissional",
    template: "%s · ProMove",
  },
  description:
    "Gerenciador de candidaturas a vagas de emprego com kanban, análise SWOT, histórico e métricas.",
};

export const viewport: Viewport = {
  themeColor: "#2563eb",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // O tema escolhido no botão da barra superior fica no cookie `theme` (ver ThemeToggle). Com ele o
  // servidor já entrega a página no tema certo: sem piscar e sem perder o escuro quando o React
  // precisa redesenhar a página depois de carregar.
  const dark = (await cookies()).get("theme")?.value === "dark";

  return (
    <html
      lang="pt-BR"
      className={`${inter.variable} h-full antialiased${dark ? " dark" : ""}`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
