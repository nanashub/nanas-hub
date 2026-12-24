import type { MetadataRoute } from "next";

// Lets people add Nana's Hub to their phone's home screen as an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Nana's Hub",
    short_name: "Nana's Hub",
    description: "Find Black hair, beauty and grooming professionals near you.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#3D2F2A",
    theme_color: "#FBF8F5",
    categories: ["beauty", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Browse pros", url: "/pros", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "My account", url: "/account", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
