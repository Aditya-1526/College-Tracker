import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./features/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#5d6b82",
        line: "#d8dee8",
        brand: {
          50: "#eef7ff",
          100: "#d9ecff",
          600: "#1468b8",
          700: "#105593"
        },
        accent: "#1b8a78"
      },
      boxShadow: {
        soft: "0 14px 35px rgba(23, 32, 51, 0.08)"
      }
    }
  },
  plugins: []
};

export default config;
