/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        judge: {
          50: "#EAF0F7",
          100: "#CFDCEB",
          200: "#9FB8D7",
          300: "#6F94C3",
          400: "#3F70AF",
          500: "#1B3A5C",
          600: "#162E49",
          700: "#102337",
          800: "#0B1724",
          900: "#050B12",
        },
        seal: {
          50: "#FCEEEA",
          100: "#F7D3CA",
          200: "#EFA795",
          300: "#E67B61",
          400: "#DE4F2C",
          500: "#C0392B",
          600: "#992D22",
          700: "#72201A",
          800: "#4B1511",
          900: "#250A09",
        },
        gilded: {
          50: "#FBF6E6",
          100: "#F6EDCC",
          200: "#EDDB99",
          300: "#E4C966",
          400: "#DCB733",
          500: "#D4AF37",
          600: "#AA8C2C",
          700: "#7F6921",
          800: "#554616",
          900: "#2A230B",
        },
        slatejudge: {
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
        },
      },
      fontFamily: {
        serifsc: ['"Source Han Serif SC"', '"Noto Serif SC"', 'Georgia', 'serif'],
        sanssc: ['"Source Han Sans SC"', '"Noto Sans SC"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'Consolas', 'monospace'],
      },
      boxShadow: {
        'judge-glow': '0 0 20px rgba(27, 58, 92, 0.3)',
        'seal-glow': '0 0 12px rgba(192, 57, 43, 0.35)',
        'gilded-glow': '0 0 14px rgba(212, 175, 55, 0.45)',
      },
      backgroundImage: {
        'judge-gradient': 'linear-gradient(135deg, #1B3A5C 0%, #102337 100%)',
        'seal-gradient': 'linear-gradient(135deg, #C0392B 0%, #72201A 100%)',
        'gilded-gradient': 'linear-gradient(135deg, #D4AF37 0%, #7F6921 100%)',
      },
      animation: {
        'fade-in-up': 'fadeInUp 0.6s ease-out forwards',
        'fade-in-down': 'fadeInDown 0.6s ease-out forwards',
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-in-right': 'slideInRight 0.4s ease-out forwards',
        'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
        'stagger-fade': 'staggerFade 0.5s ease-out forwards',
      },
      keyframes: {
        fadeInUp: {
          '0%': { opacity: '0', transform: 'translateY(16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeInDown: {
          '0%': { opacity: '0', transform: 'translateY(-16px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideInRight: {
          '0%': { opacity: '0', transform: 'translateX(40px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        pulseGlow: {
          '0%, 100%': { boxShadow: '0 0 8px rgba(212, 175, 55, 0.4)' },
          '50%': { boxShadow: '0 0 20px rgba(212, 175, 55, 0.7)' },
        },
        staggerFade: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
