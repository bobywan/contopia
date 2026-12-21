/** Semantic tokens: values live in `src/ui/theme.ts` (CSS variables), set per color scheme at the root. */
const tokens = [
  "primary",
  "on-primary",
  "primary-container",
  "on-primary-container",
  "accent",
  "on-accent",
  "surface",
  "on-surface",
  "surface-container",
  "surface-container-low",
  "on-surface-variant",
  "outline",
  "success",
  "on-success",
  "error",
  "on-error",
  "warning",
  "on-warning",
  "warning-container",
  "on-warning-container",
];
const token = (name) => `rgb(var(--color-${name}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  // Must stay 'class': with 'media', NativeWind throws on web when navigation sets the color scheme.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ...Object.fromEntries(tokens.map((t) => [t, token(t)])),
        // Legacy names, aliases to the tokens until the components are restyled.
        ink: token("on-surface"),
        parchment: token("surface"),
        night: token("primary"),
        treasure: token("accent"),
        leaf: token("success"),
        coral: token("error"),
        mist: token("surface-container-low"),
        white: token("surface-container"),
      },
      borderRadius: {
        card: "20px",
      },
    },
  },
  plugins: [],
};
