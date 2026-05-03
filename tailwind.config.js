/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      animation: {
        'pulse-slow': 'pulse 8s ease-in-out infinite',
      },
      colors: {
        brand: {
          DEFAULT: "#041238", // navy
          light: "#3C4471",   // azul intermediário
          accent: "#D4AF37",  // dourado
          soft: "#E6E9F2",    // cinza-claro
        },
        background: {
          DEFAULT: "#FFFFFF",
          subtle: "#F8FAFC",
          soft: "#E6E9F2",
        },
        surface: {
          DEFAULT: "#FFFFFF",
          elevated: "#F1F5F9",
        },
        text: {
          primary: "#041238",
          secondary: "#3C4471",
          muted: "#6B7280",
          inverted: "#FFFFFF",
        },
        border: "#E2E8F0",
        success: "#16A34A",
        warning: "#FACC15",
        error: "#DC2626",
      },
      fontFamily: {
        sans: ["Poppins", "Inter", "sans-serif"],  // 👈 principal
        display: ["Bricolage Grotesque", "Poppins", "sans-serif"], // 👈 títulos criativos
        body: ["Poppins", "Inter", "sans-serif"],
      },
      boxShadow: {
        card: "0 4px 12px rgba(0,0,0,0.08)",
        smooth: "0 1px 4px rgba(0,0,0,0.06)",
      },
    },
  },
  plugins: [],
}
