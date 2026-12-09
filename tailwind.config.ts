import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#151310",
        body: "#5C574F",
        muted: "#8A857B",
        line: "rgba(21, 19, 16, 0.16)",
        paper: "#ffffff",
        accent: "#E63B1F",
        accentSoft: "#F4F2EE",
      },
      fontFamily: {
        sans: [
          '"Inter Tight Variable"',
          '"Inter Tight"',
          '"Helvetica Neue"',
          "Helvetica",
          "Arial",
          "-apple-system",
          "sans-serif",
        ],
        serif: ['"Spectral"', "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};
export default config;
