import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-geist-sans)", "system-ui", "-apple-system", "sans-serif"],
        serif: ["var(--font-geist-serif)", "Georgia", "serif"],
      },
      colors: {
        pink: "var(--pink)",
        pinkdarker: "#DA103F",
        purple: "var(--purple)",
        orange: "#F24A25",
        grey: "var(--grey)",
        textGrey: "var(--textGrey)",
        blue: "var(--blue)",
        textPurple: "var(--textPurple)",
        lightblue: "#F1F8FC",
        lightpink: "#FEF1F4",
        homegrey: "#535353",
        homeblack: "#333333",
        middleblue: "#32BBFF",
        bluedarker: "#045e8b",
      },
    },
  },
};

export default config;
