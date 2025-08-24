import type { Config } from "tailwindcss";

export default {
  darkMode: ["class"],
  content: ["./client/index.html", "./client/src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: {
          DEFAULT: "var(--card)",
          foreground: "var(--card-foreground)",
        },
        popover: {
          DEFAULT: "var(--popover)",
          foreground: "var(--popover-foreground)",
        },
        primary: {
          DEFAULT: "var(--primary)",
          foreground: "var(--primary-foreground)",
        },
        secondary: {
          DEFAULT: "var(--secondary)",
          foreground: "var(--secondary-foreground)",
        },
        muted: {
          DEFAULT: "var(--muted)",
          foreground: "var(--muted-foreground)",
        },
        accent: {
          DEFAULT: "var(--accent)",
          foreground: "var(--accent-foreground)",
        },
        destructive: {
          DEFAULT: "var(--destructive)",
          foreground: "var(--destructive-foreground)",
        },
        border: "var(--border)",
        input: "var(--input)",
        ring: "var(--ring)",
        chart: {
          "1": "var(--chart-1)",
          "2": "var(--chart-2)",
          "3": "var(--chart-3)",
          "4": "var(--chart-4)",
          "5": "var(--chart-5)",
        },
        sidebar: {
          DEFAULT: "var(--sidebar)",
          foreground: "var(--sidebar-foreground)",
          primary: "var(--sidebar-primary)",
          "primary-foreground": "var(--sidebar-primary-foreground)",
          accent: "var(--sidebar-accent)",
          "accent-foreground": "var(--sidebar-accent-foreground)",
          border: "var(--sidebar-border)",
          ring: "var(--sidebar-ring)",
        },
        // UK Standard Bin Colors
        binBlue: "var(--bin-blue)",
        binBrown: "var(--bin-brown)", 
        binGreen: "var(--bin-green)",
        binBlack: "var(--bin-black)",
        binYellow: "var(--bin-yellow)",
        binPink: "var(--bin-pink)",
        binOrange: "var(--bin-orange)",
        binPurple: "var(--bin-purple)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        serif: ["var(--font-serif)"],
        mono: ["var(--font-mono)"],
      },
      keyframes: {
        "accordion-down": {
          from: {
            height: "0",
          },
          to: {
            height: "var(--radix-accordion-content-height)",
          },
        },
        "accordion-up": {
          from: {
            height: "var(--radix-accordion-content-height)",
          },
          to: {
            height: "0",
          },
        },
        "fade-in": {
          "0%": {
            opacity: "0",
            transform: "translateY(10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "slide-up": {
          "0%": {
            opacity: "0",
            transform: "translateY(20px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "pulse-smart": {
          "0%, 100%": {
            opacity: "1",
          },
          "50%": {
            opacity: "0.8",
          },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-in": "fade-in 0.3s ease-out",
        "slide-up": "slide-up 0.4s ease-out",
        "pulse-smart": "pulse-smart 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
      spacing: {
        "18": "4.5rem",
        "88": "22rem",
        "128": "32rem",
      },
      boxShadow: {
        "smart": "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        "smart-lg": "0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)",
        "smart-xl": "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
        "smart-2xl": "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
        "smart-inner": "inset 0 2px 4px 0 rgba(0, 0, 0, 0.06)",
      },
      backdropBlur: {
        "smart": "8px",
        "smart-lg": "16px",
      },
      gridTemplateColumns: {
        "calendar": "repeat(7, minmax(0, 1fr))",
        "bin-colors": "repeat(auto-fit, minmax(200px, 1fr))",
      },
      zIndex: {
        "60": "60",
        "70": "70",
        "80": "80",
        "90": "90",
        "100": "100",
      },
    },
  },
  plugins: [
    require("tailwindcss-animate"), 
    require("@tailwindcss/typography"),
    // Custom plugin for UK bin colors
    function({ addUtilities }: { addUtilities: any }) {
      const newUtilities = {
        '.bg-bin-blue': {
          backgroundColor: 'var(--bin-blue)',
        },
        '.bg-bin-brown': {
          backgroundColor: 'var(--bin-brown)',
        },
        '.bg-bin-green': {
          backgroundColor: 'var(--bin-green)',
        },
        '.bg-bin-black': {
          backgroundColor: 'var(--bin-black)',
        },
        '.bg-bin-yellow': {
          backgroundColor: 'var(--bin-yellow)',
        },
        '.bg-bin-pink': {
          backgroundColor: 'var(--bin-pink)',
        },
        '.bg-bin-orange': {
          backgroundColor: 'var(--bin-orange)',
        },
        '.bg-bin-purple': {
          backgroundColor: 'var(--bin-purple)',
        },
        '.text-bin-blue': {
          color: 'var(--bin-blue)',
        },
        '.text-bin-brown': {
          color: 'var(--bin-brown)',
        },
        '.text-bin-green': {
          color: 'var(--bin-green)',
        },
        '.text-bin-black': {
          color: 'var(--bin-black)',
        },
        '.text-bin-yellow': {
          color: 'var(--bin-yellow)',
        },
        '.text-bin-pink': {
          color: 'var(--bin-pink)',
        },
        '.text-bin-orange': {
          color: 'var(--bin-orange)',
        },
        '.text-bin-purple': {
          color: 'var(--bin-purple)',
        },
        '.border-bin-blue': {
          borderColor: 'var(--bin-blue)',
        },
        '.border-bin-brown': {
          borderColor: 'var(--bin-brown)',
        },
        '.border-bin-green': {
          borderColor: 'var(--bin-green)',
        },
        '.border-bin-black': {
          borderColor: 'var(--bin-black)',
        },
        '.border-bin-yellow': {
          borderColor: 'var(--bin-yellow)',
        },
        '.border-bin-pink': {
          borderColor: 'var(--bin-pink)',
        },
        '.border-bin-orange': {
          borderColor: 'var(--bin-orange)',
        },
        '.border-bin-purple': {
          borderColor: 'var(--bin-purple)',
        },
      }
      
      addUtilities(newUtilities)
    }
  ],
} satisfies Config;
