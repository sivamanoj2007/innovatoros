export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        surface: "#0d0d0d",
        bg: "#050505",
        accent: "#A3FF6F",
        muted: "#A1A1AA",
      },
      boxShadow: {
        glow: "0 20px 60px rgba(163, 255, 111, 0.15)",
      },
      borderRadius: {
        xl: "1.25rem",
      },
    },
  },
  plugins: [],
};
