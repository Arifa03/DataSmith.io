import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          base: "#F5F5F7",
          raised: "#FFFFFF",
          overlay: "rgba(255,255,255,0.72)",
          sunken: "#EBEBED",
          inverse: "#1D1D1F",
        },
        ink: {
          primary: "#1D1D1F",
          secondary: "#6E6E73",
          tertiary: "#86868B",
          disabled: "#C7C7CC",
          inverse: "#F5F5F7",
          code: "#E8E8ED",
        },
        accent: {
          DEFAULT: "#0071E3",
          hover: "#0077ED",
          pressed: "#006AD6",
          subtle: "rgba(0,113,227,0.08)",
          muted: "rgba(0,113,227,0.16)",
          text: "#0066CC",
        },
        border: {
          subtle: "rgba(0,0,0,0.06)",
          default: "rgba(0,0,0,0.10)",
          strong: "rgba(0,0,0,0.18)",
          accent: "rgba(0,113,227,0.30)",
        },
        status: {
          success: "#34C759",
          successSubtle: "rgba(52,199,89,0.10)",
          warning: "#FF9F0A",
          warningSubtle: "rgba(255,159,10,0.10)",
          error: "#FF3B30",
          errorSubtle: "rgba(255,59,48,0.10)",
          info: "#0071E3",
          infoSubtle: "rgba(0,113,227,0.10)",
        },
      },
      fontFamily: {
        sans: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "JetBrains Mono", "Menlo", "monospace"],
      },
      boxShadow: {
        xs: "0 1px 2px rgba(0,0,0,0.04)",
        sm: "0 2px 8px rgba(0,0,0,0.06), 0 0 0 1px rgba(0,0,0,0.04)",
        md: "0 4px 16px rgba(0,0,0,0.08), 0 0 0 1px rgba(0,0,0,0.05)",
        lg: "0 12px 40px rgba(0,0,0,0.10), 0 0 0 1px rgba(0,0,0,0.05)",
        focus: "0 0 0 3px rgba(0,113,227,0.30)",
        inset: "inset 0 1px 3px rgba(0,0,0,0.08)",
      },
      borderRadius: {
        input: "8px",
        card: "16px",
        modal: "20px",
        button: "8px",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
