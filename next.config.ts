import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  output: "standalone",
  outputFileTracingIncludes: {
    "/api/relatorios/[entidade]": ["./assets/fonts/**/*"],
  },
};

export default nextConfig;
