import type { Metadata, Viewport } from "next";
import "../globals.css";

/*
 * The studio type is self-hosted (Fontsource, imported in app/globals.css): Inter Tight carries the
 * headlines, the body and every number; Spectral (italic) is only a quiet editorial accent. Both have
 * Cyrillic, so the Russian pages set in the same voices as the English ones.
 */

/*
 * The Russian pages: the site's own language, and the address every other language points back to.
 * The English pages have their own root layout in app/(en)/layout.tsx, so <html lang> is right in the HTML a
 * crawler reads, and each language gets its own title suffix.
 */
export const metadata: Metadata = {
  metadataBase: new URL("https://ivanbogush.ru"),
  title: {
    template: "%s — Иван Богуш",
    default: "Иван Богуш - сайты, контент и привлечение клиентов",
  },
  description:
    "Делаю сайт, контент и каналы привлечения как одну систему для небольших проектов и частных специалистов. Кейсы с цифрами: Trouvère, ArtЛогос, «Южное небо Тавриды», ПроДостояние.Крым. Москва и удалённо.",
  applicationName: "Иван Богуш",
  authors: [{ name: "Иван Богуш", url: "https://ivanbogush.ru" }],
  creator: "Иван Богуш",
  publisher: "Иван Богуш",
  category: "technology",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  manifest: "/manifest.webmanifest",
  formatDetection: { telephone: false, address: false, email: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="ru">
      <body>
        <a className="skip-link" href="#main">
          Перейти к содержимому
        </a>
        {children}
      </body>
    </html>
  );
}
