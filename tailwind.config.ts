import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111111",
        body: "#525252",
        muted: "#737373",
        line: "rgba(17, 17, 17, 0.14)",
        paper: "#ffffff",
        accent: "#111111",
        accentSoft: "#f3f3f3",
      },
      fontFamily: {
        sans: ['"Helvetica Neue"', "Helvetica", "Arial", "-apple-system", "sans-serif"],
      },
    },
  },
  plugins: [],
};
export default config;
