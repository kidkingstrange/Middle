import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#7851A9',
          dark: '#5C3D8F',
          light: '#9B7CC5',
          faint: '#F5F2FA',
        },
        accent: {
          DEFAULT: '#C9A84C',
          hover: '#B89640',
        },
        text: {
          primary: '#1A1025',
          body: '#4A4458',
          muted: '#8B839A',
          onPurple: '#FFFFFF',
        },
        bg: {
          DEFAULT: '#FFFFFF',
          alt: '#FAFAFA',
          card: '#FFFFFF',
        },
        border: {
          light: '#EEEAF2',
          focus: '#7851A9',
          DEFAULT: '#EEEAF2', // For backward compatibility with shadcn
        },
        status: {
          success: '#16A34A',
          warning: '#F59E0B',
          error: '#DC2626',
          sale: '#E11D48',
        },

        // Shadcn UI base variants mapped to new variables
        background: '#FFFFFF',
        foreground: '#1A1025',
        card: {
          DEFAULT: '#FFFFFF',
          foreground: '#1A1025',
        },
        popover: {
          DEFAULT: '#FFFFFF',
          foreground: '#1A1025',
        },
        secondary: {
          DEFAULT: '#F5F2FA',
          foreground: '#4A4458',
        },
        muted: {
          DEFAULT: '#F5F2FA',
          foreground: '#8B839A',
        },
        destructive: {
          DEFAULT: '#DC2626',
          foreground: '#FFFFFF',
        },
        input: '#EEEAF2',
        ring: '#7851A9',

        // Retaining old colors for backwards compatibility temporarily
        success: '#16A34A',
        warning: '#F59E0B',
        error: '#DC2626',
        neutral: {
          900: '#1A1025',
          700: '#4A4458',
          500: '#4A4458',
          400: '#8B839A',
          100: '#FAFAFA',
          50: '#F5F2FA',
        }
      },
      borderRadius: {
        xl: '0.75rem',
        lg: '0.5rem',
        md: '0.375rem',
        sm: '0.25rem',
      },
      fontFamily: {
        sans: ['var(--font-dm-sans)', 'sans-serif'],
        mono: ['var(--font-space-mono)', 'monospace'],
        brand: ['var(--font-sora)', 'sans-serif'],
      },
      transitionTimingFunction: {
        'instant': 'cubic-bezier(0.2, 0, 0, 1)',
      },
      transitionDuration: {
        '30': '30ms',
        '50': '50ms',
        '150': '150ms',
      }
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
