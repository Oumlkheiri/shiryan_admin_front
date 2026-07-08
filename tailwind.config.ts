import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#96112a",
          hover: "#b0203c",
          light: "#f9e8ec",
        },
        success: {
          DEFAULT: "#1f8f5f",
          light: "#e8f5ef",
        },
        cream: "#f7f7d5",
        sidebar: "#1a0a0f",
      },
      boxShadow: {
        card: "0 14px 30px rgba(150,17,42,0.22)",
        "card-sm": "0 4px 16px rgba(150,17,42,0.12)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
