import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AMBER COFFEE",
    short_name: "AMBER",
    description: "Кофейня в Ташкенте: меню, часы работы, ассистент.",
    start_url: "/",
    display: "standalone",
    background_color: "#eaf0ee",
    theme_color: "#2b1508",
    lang: "ru",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
