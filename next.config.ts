import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Bundle standalone para a imagem Docker (produção na VPS e Docker local).
  output: "standalone",
  // Dev mode acessado via Cloudflare Tunnel (trycloudflare) — sem isso o
  // Next bloqueia recursos de dev (chunks JS, fontes, HMR) por cross-origin
  // e a página não hidrata (cliques não respondem no celular).
  allowedDevOrigins: ["*.trycloudflare.com", "*.cloudflared.com"],
  experimental: {
    serverActions: {
      // Upload de currículos (limite da action; validação de 8 MB no servidor)
      bodySizeLimit: "10mb",
    },
  },
  async redirects() {
    return [
      // Rotas dos antigos quadros por seção (Nacional/Internacional) → quadro único
      {
        source: "/board/:section(nacional|internacional)",
        destination: "/board",
        permanent: false,
      },
    ];
  },
};

export default nextConfig;
