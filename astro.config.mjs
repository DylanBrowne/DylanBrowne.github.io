import { defineConfig, fontProviders } from "astro/config";

const ysabeau = {
  provider: fontProviders.fontsource(),
  weights: ["300 700"],
  styles: ["normal"],
  subsets: ["latin"],
  fallbacks: ["Segoe UI", "sans-serif"],
};

export default defineConfig({
  site: "https://dylanbrowne.github.io",
  fonts: [
    { ...ysabeau, name: "Ysabeau", cssVariable: "--font-display" },
    { ...ysabeau, name: "Ysabeau Office", cssVariable: "--font-text" },
  ],
});
