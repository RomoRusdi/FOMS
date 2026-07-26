import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "FOMS · PT Kecap",
    short_name: "FOMS",
    description:
      "Financial Operation Management System — kwitansi, laporan, dan dashboard keuangan.",
    start_url: "/dashboard",
    scope: "/",
    display: "standalone",
    background_color: "#f4f6fa",
    theme_color: "#14294a",
    orientation: "portrait-primary",
    lang: "id",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
