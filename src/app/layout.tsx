import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { profile } from "@/content/profile";
import { siteUrl } from "@/lib/site";
import "./globals.css";

const archivo = localFont({
  src: "../../node_modules/@fontsource-variable/archivo/files/archivo-latin-wdth-normal.woff2",
  variable: "--font-archivo",
  weight: "100 900",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

const plex = localFont({
  src: [
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2", weight: "400" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-500-normal.woff2", weight: "500" },
    { path: "../../node_modules/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2", weight: "600" },
  ],
  variable: "--font-plex",
});

const plexMono = localFont({
  src: "../../node_modules/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-400-normal.woff2",
  variable: "--font-plex-mono",
  weight: "400",
  preload: false,
});

const title = `${profile.name}, ${profile.role}`;

export const metadata: Metadata = {
  title,
  description: profile.description,
  authors: [{ name: profile.name, url: profile.github }],
  // Absolute URLs are only emitted once the site's address is known (see README).
  ...(siteUrl && {
    metadataBase: new URL(`${siteUrl}/`),
    alternates: { canonical: `${siteUrl}/` },
  }),
  openGraph: {
    type: "website",
    title,
    description: profile.description,
    ...(siteUrl && {
      url: `${siteUrl}/`,
      images: [{ url: `${siteUrl}/og.png`, width: 1200, height: 630, alt: title }],
    }),
  },
  twitter: { card: siteUrl ? "summary_large_image" : "summary", title, description: profile.description },
};

export const viewport: Viewport = { themeColor: "#03040a", colorScheme: "dark" };

const person = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  email: `mailto:${profile.email}`,
  affiliation: { "@type": "CollegeOrUniversity", name: profile.school },
  sameAs: [profile.github, profile.linkedin],
  ...(siteUrl && { url: `${siteUrl}/` }),
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${archivo.variable} ${plex.variable} ${plexMono.variable}`} data-scroll-behavior="smooth">
      <body>
        {children}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
        />
      </body>
    </html>
  );
}
