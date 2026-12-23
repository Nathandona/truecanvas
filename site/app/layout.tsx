import type { Metadata, Viewport } from "next";
import { JetBrains_Mono, Mona_Sans } from "next/font/google";
import { links } from "@/lib/links";
import "./globals.css";

const mona = Mona_Sans({ variable: "--font-mona", subsets: ["latin"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

/** Sentient, for the sample shop. The same files are declared in globals.css. */
const shopFont = [
  "https://cdn.fontshare.com/wf/RVTZPYAA57KV4AMXRX7ZIPJXSTYCRP7A/36OUS5CBIXRKI2QU7G7OUHOK7HHA53Y2/SIH66VPT4WS2HIF5PEJNDU4INNUF54LG.woff2",
  "https://cdn.fontshare.com/wf/XVVLA67EPQTZD7YHR3MQPW2IQXXDTGPX/IHGNDJMSP2Y53DG23KZTPBH753PUEUB2/RNUZPHMIVMPXFHVACRGCAJ32E6WUEDVU.woff2",
];

const url = "https://truecanvas.dev";
const title = "Truecanvas: a design canvas for your real React components";
const description =
  "Truecanvas puts your running React app on a canvas. Change a component once and every page follows, by hand or with Claude Code, Cursor or Codex. Free and open source.";

export const metadata: Metadata = {
  metadataBase: new URL(url),
  title,
  description,
  applicationName: "Truecanvas",
  authors: [{ name: "Altair Studio", url: links.studio }],
  alternates: { canonical: "/" },
  openGraph: { type: "website", url: "/", siteName: "Truecanvas", locale: "en_US", title, description },
  twitter: { card: "summary_large_image", title, description },
};

export const viewport: Viewport = { themeColor: "#fafafa" };

const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${url}/#website`, url, name: "Truecanvas", description, inLanguage: "en" },
    {
      "@type": "SoftwareApplication",
      "@id": `${url}/#app`,
      name: "Truecanvas",
      url,
      description,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Windows, Linux",
      softwareRequirements: "Node.js 22 or later, React 19",
      license: "https://opensource.org/license/mit",
      downloadUrl: links.npm,
      sameAs: [links.repo, links.npm],
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      author: { "@type": "Organization", name: "Altair Studio", url: links.studio },
    },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${mona.variable} ${jetbrains.variable} antialiased`}>
      <head>
        <link rel="preconnect" href="https://cdn.fontshare.com" crossOrigin="anonymous" />
        {shopFont.map((href) => (
          <link key={href} rel="preload" href={href} as="font" type="font/woff2" crossOrigin="anonymous" />
        ))}
      </head>
      <body>
        {children}
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      </body>
    </html>
  );
}
