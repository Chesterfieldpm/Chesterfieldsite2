
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#111418",
        slate: "#1F2937",
        steel: "#374151",
        blue: "#2F73FF",
        mint: "#12D0A2",
        coral: "#FF6B6B"
      },
      borderRadius: { "2xl": "1.25rem" }
    }
  },
  plugins: []
};
