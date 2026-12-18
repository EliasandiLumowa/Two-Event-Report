import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#faf8f3",
          100: "#f3efe2",
          200: "#e6ddc3",
          300: "#d4c59b",
          400: "#beaa73",
          500: "#a89254",
          600: "#8c7742",
          700: "#6f5e35",
          800: "#594b2d",
          900: "#4a3f28",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        serif: ["'Times New Roman'", "Times", "Georgia", "serif"],
      },
    },
  },
  plugins: [],
};

export default config;
