import type { MetadataRoute } from "next";

/*
 * The web app manifest: the name and icons a phone uses when the site is added to the home screen, and the colour
 * of its toolbar. The icons are drawn by scripts/make-icons.py.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Иван Богуш - сайты, контент и привлечение клиентов",
    short_name: "Иван Богуш",
    description:
      "Сайты, контент и каналы привлечения как одна система для небольших проектов и частных специалистов.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#111111",
    lang: "ru",
    dir: "ltr",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
