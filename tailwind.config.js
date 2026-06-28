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
        // 主色调
        brand: {
          50: "#E6F0FF",
          100: "#CCE0FF",
          200: "#99C2FF",
          300: "#66A3FF",
          400: "#3385FF",
          500: "#0066FF", // 主科技蓝
          600: "#0052CC",
          700: "#003D99",
          800: "#002966",
          900: "#001433",
        },
        cyan: {
          glow: "#00D4FF", // 青蓝（数据/连线）
        },
        // 强调色
        accent: {
          warning: "#FF8800",
          success: "#00C896",
          danger: "#FF4D4F",
        },
        // 中性色 - 深色基调
        ink: {
          950: "#0A0E1A", // 主背景（深空蓝黑）
          900: "#13182A", // 面板背景
          800: "#1A2138", // 卡片背景
          700: "#1F2740", // 边框
          600: "#2A3556", // 悬停
          500: "#3D4870", // 次级边框
        },
        text: {
          primary: "#E6EAF2",
          secondary: "#8B95B0",
          tertiary: "#5C6885",
        },
      },
      fontFamily: {
        display: ['"Space Grotesk"', "system-ui", "sans-serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(0, 102, 255, 0.4)",
        "glow-cyan": "0 0 16px rgba(0, 212, 255, 0.5)",
        "glow-success": "0 0 16px rgba(0, 200, 150, 0.5)",
        "glow-warning": "0 0 16px rgba(255, 136, 0, 0.5)",
        panel: "0 8px 32px rgba(0, 0, 0, 0.4)",
        "panel-inset": "inset 0 1px 0 rgba(255, 255, 255, 0.04)",
      },
      backgroundImage: {
        "grid-dark":
          "linear-gradient(rgba(31,39,64,0.4) 1px, transparent 1px), linear-gradient(90deg, rgba(31,39,64,0.4) 1px, transparent 1px)",
        "radial-glow":
          "radial-gradient(circle at 50% 0%, rgba(0,102,255,0.15) 0%, transparent 60%)",
      },
      backgroundSize: {
        grid: "32px 32px",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "spin-slow": "spin 20s linear infinite",
        "float": "float 6s ease-in-out infinite",
        "shimmer": "shimmer 2s linear infinite",
      },
      keyframes: {
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
