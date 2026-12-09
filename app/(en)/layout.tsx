import type { Metadata, Viewport } from "next";
import "../globals.css";

/* The studio type is self-hosted (see app/(ru)/layout.tsx and app/globals.css). */

/*
 * The English pages (/en/, /en/services/): the same site in English, as real pages rather than a query
 * parameter. Before, the English text was swapped in by a script, so a crawler saw Russian in every English
 * address and indexed one page twice; now each language has its own HTML, its own canonical and an hreflang pair.
 */
export const metadata: Metadata = {
  metadataBase: new URL("https://ivanbogush.ru"),
  title: {
    template: "%s · Ivan Bogush",
    default: "Ivan Bogush - websites, content and customer acquisition",
  },
  description:
    "Websites, content and acquisition channels as one system for small projects and independent professionals. Cases with numbers: Trouvère, ArtЛогос, Southern Sky of Tavrida, ProDostoyanie.Crimea. Moscow and remote.",
  applicationName: "Ivan Bogush",
  authors: [{ name: "Ivan Bogush", url: "https://ivanbogush.ru" }],
  creator: "Ivan Bogush",
  publisher: "Ivan Bogush",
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
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
