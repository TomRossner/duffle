import type { MetadataRoute } from "next";
import { THEME_COLORS } from "@/lib/theme";

/** Lets browsers install Packstork as an app. Served at /manifest.webmanifest and linked from every page. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Packstork",
    short_name: "Packstork",
    description: "Plan a shared trip: map, weather, schedule, money, documents, and packing.",
    start_url: "/trips",
    scope: "/",
    display: "standalone",
    background_color: THEME_COLORS.light,
    theme_color: THEME_COLORS.light,
    categories: ["travel", "productivity"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Trips", url: "/trips", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Closet", url: "/closet", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
