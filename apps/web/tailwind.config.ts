import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        civic: {
          primary: "#2563EB",
          secondary: "#0F172A",
          success: "#16A34A",
          warning: "#F59E0B",
          danger: "#DC2626",
          background: "#F8FAFC",
          card: "#FFFFFF",
          border: "#E2E8F0",
          text: "#1E293B",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(2,6,23,0.06), 0 8px 24px rgba(2,6,23,0.06)",
      },
      borderRadius: {
        card: "12px",
      },
    },
  },
  plugins: [],
};

export default config;
