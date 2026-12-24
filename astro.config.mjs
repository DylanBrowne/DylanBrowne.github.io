import { defineConfig, fontProviders } from "astro/config";

const LATIN = [
  "U+0000-00FF", "U+0131", "U+0152-0153", "U+02BB-02BC", "U+02C6", "U+02DA", "U+02DC", "U+0304", "U+0308", "U+0329",
  "U+2000-206F", "U+20AC", "U+2122", "U+2191", "U+2193", "U+2212", "U+2215", "U+FEFF", "U+FFFD",
];

/**
 * The fonts are part of the project, so building the site doesn't depend on a font service.
 * Each file holds every weight, for the Latin characters listed above.
 */
const local = (name, cssVariable, file) => ({
  provider: fontProviders.local(),
  name,
  cssVariable,
  fallbacks: ["Segoe UI", "sans-serif"],
  options: {
    variants: [{ src: [`./src/assets/fonts/${file}`], weight: "1 1000", style: "normal", unicodeRange: LATIN }],
  },
});

export default defineConfig({
  site: "https://dylanbrowne.github.io",
  fonts: [
    local("Ysabeau", "--font-display", "ysabeau.woff2"),
    local("Ysabeau Office", "--font-text", "ysabeau-office.woff2"),
  ],
});
