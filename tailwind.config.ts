import type { Config } from "tailwindcss";

const plum = "#36124a";
const ink = "#1f1029";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink,
        sub: "#6b5f75",
        line: "#e5dfea",
        mist: "#f5f2f8",
        lilac: "#dccdf3",
        plum: { DEFAULT: plum, deep: "#280b38" },
        ember: "#b92c0a",
        leaf: "#17733b",
        // Names the shared form controls expect
        border: "#e5dfea",
        input: "#cfc6d6",
        ring: plum,
        background: "#ffffff",
        foreground: ink,
        primary: { DEFAULT: plum, foreground: "#ffffff" },
        secondary: { DEFAULT: "#f5f2f8", foreground: ink },
        muted: { DEFAULT: "#f5f2f8", foreground: "#6b5f75" },
        accent: { DEFAULT: "#f5f2f8", foreground: ink },
        destructive: { DEFAULT: "#b3261e", foreground: "#ffffff" },
        card: { DEFAULT: "#ffffff", foreground: ink },
        popover: { DEFAULT: "#ffffff", foreground: ink },
      },
      fontFamily: { sans: ["var(--font-onest)", "system-ui", "sans-serif"] },
      borderRadius: { lg: "10px", md: "8px", sm: "5px" },
    },
  },
  corePlugins: { container: false }, // defined in globals.css
  plugins: [require("tailwindcss-animate")],
};
export default config;
