/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#f3f8ff",
          100: "#dbeafe",
          500: "#0f766e",
          600: "#0b5d57",
          700: "#134e4a",
        },
      },
      boxShadow: {
        panel: "0 24px 80px rgba(15, 23, 42, 0.24)",
      },
      backgroundImage: {
        "mesh-glow":
          "radial-gradient(circle at top left, rgba(45, 212, 191, 0.22), transparent 35%), radial-gradient(circle at bottom right, rgba(249, 115, 22, 0.16), transparent 30%)",
      },
    },
  },
  plugins: [],
};
