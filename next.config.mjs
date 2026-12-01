/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ["sharp", "@resvg/resvg-wasm"],
    // The PNG route reads these files with fs; nothing imports them, so tracing would skip them.
    outputFileTracingIncludes: {
      "/api/export/png": ["./node_modules/@resvg/resvg-wasm/index_bg.wasm", "./public/fonts/Untitled*.woff2", "./app/api/export/png/fallback/*.ttf"],
    },
  },
  // Instruments folded into others keep their old links working.
  async redirects() {
    return [
      { source: "/align", destination: "/photo?source=tritone", permanent: true },
      { source: "/image-treatment", destination: "/photo", permanent: true },
      { source: "/social-card", destination: "/event-series?template=note-typographic", permanent: true },
      // Retired 1 Dec 2026: no one used them. The regimes mark, option field and territory live on as Event Series embeds.
      ...["/three-regimes", "/option-field", "/territory", "/paper-cover"].map((source) => ({ source, destination: "/#instruments", permanent: false })),
    ];
  },
};

export default nextConfig;
