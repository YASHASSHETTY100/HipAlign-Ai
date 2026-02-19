export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        medical: {
          blue: "#0B5C9E",
          teal: "#0AA6A6",
          pass: "#56C89A",
          fail: "#E96A6A",
          ink: "#11324D",
          mist: "#F2F8FC",
        },
      },
      boxShadow: {
        glass: "0 16px 40px rgba(8, 43, 74, 0.12)",
      },
      fontFamily: {
        sans: ["Manrope", "Segoe UI", "sans-serif"],
        display: ["Space Grotesk", "Manrope", "sans-serif"],
      },
      keyframes: {
        pulseBorder: {
          "0%, 100%": { boxShadow: "0 0 0 0 rgba(233,106,106,0.25)" },
          "50%": { boxShadow: "0 0 0 8px rgba(233,106,106,0.06)" },
        },
      },
      animation: {
        pulseBorder: "pulseBorder 1.6s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};
