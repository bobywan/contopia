/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  // Must stay 'class': with 'media', NativeWind throws on web when navigation sets the color scheme.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "#1F2933",
        parchment: "#FFF8EC",
        night: "#1F3A5F",
        treasure: "#E0A526",
        leaf: "#3F7D58",
        coral: "#B33A1F",
        mist: "#E7ECF2",
      },
      borderRadius: {
        card: "20px",
      },
    },
  },
  plugins: [],
};
