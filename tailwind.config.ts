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
        // Paleta extraída do site de referência (rotinasembriga.com)
        cream: "#FBF6ED", // fundo
        navy: "#17324D", // texto / títulos
        slate: "#5D6E79", // texto secundário
        coral: {
          DEFAULT: "#DF5B49", // CTA / atenção
          dark: "#B8392C",
          soft: "#FBE0DC",
        },
        success: {
          DEFAULT: "#247A57", // aprovado / 100%
          soft: "#DFF3E7", // menta
        },
        reward: {
          DEFAULT: "#F3BD4E", // dourado / pontos / mesada
          soft: "#FDE7C8", // pêssego
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-rounded", "system-ui", "sans-serif"],
      },
      borderRadius: {
        xl: "1rem",
        "2xl": "1.5rem",
      },
      boxShadow: {
        card: "0 2px 12px rgba(23, 50, 77, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
