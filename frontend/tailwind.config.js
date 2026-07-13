/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["Shippori Mincho", "serif"],
        body:    ["Plus Jakarta Sans", "system-ui", "-apple-system", "sans-serif"],
      },
      colors: {
        bg:      "#efeae0",
        surface: "#fbf9f3",
        elevated:"#e5ddcc",

        accent: {
          DEFAULT: "#35566b",
          light:   "#e2e9ec",
          ink:     "#fbf9f3",
        },
        cta: {
          DEFAULT: "#6b8659",
          dark:    "#4f6741",
        },
        seal: {
          DEFAULT: "#b23a2c",
          dark:    "#8c2c21",
          light:   "#f3ded9",
          ink:     "#fbf9f3",
        },
        ink: {
          primary: "#211d17",
          muted:   "#5c564a",
          subtle:  "#948b79",
        },
      },
      boxShadow: {
        sm:    "0 1px 2px rgba(33,29,23,0.07)",
        card:  "0 1px 4px rgba(33,29,23,0.08)",
        hover: "0 8px 24px rgba(33,29,23,0.14)",
        xl:    "0 18px 48px rgba(33,29,23,0.18)",
        surface: "0 0 0 3px #efeae0, inset 0 0 0 1px rgba(33,29,23,0.26), 0 1px 2px rgba(33,29,23,0.07)",
      },
      borderColor: {
        DEFAULT: "rgba(33,29,23,0.12)",
        hover:   "rgba(33,29,23,0.26)",
      },
      borderRadius: {
        DEFAULT: "5px",
        sm:  "3px",
        md:  "6px",
        lg:  "10px",
        xl:  "14px",
      },
      backgroundImage: {
        grain: "radial-gradient(rgba(33,29,23,0.035) 1px, transparent 1px)",
      },
      backgroundSize: {
        grain: "14px 14px",
      },
      transitionTimingFunction: {
        spring: "cubic-bezier(0.22,1,0.36,1)",
      },
    },
  },
  plugins: [],
};
