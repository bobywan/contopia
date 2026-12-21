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
  "surface-tint",
  "header-bg",
  "on-header",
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
        card: "24px",
        field: "14px",
      },
      // One family per weight (see src/ui/fonts.ts); the system font is the fallback while loading or on error.
      fontFamily: {
        display: ["Fredoka_600SemiBold", "system-ui", "sans-serif"],
        headline: ["Fredoka_600SemiBold", "system-ui", "sans-serif"],
        title: ["Nunito_700Bold", "system-ui", "sans-serif"],
        body: ["Nunito_500Medium", "system-ui", "sans-serif"],
        label: ["Nunito_700Bold", "system-ui", "sans-serif"],
      },
      // The 9 styles of the design system; weight comes from the family.
      fontSize: {
        "display-lg": ["36px", { lineHeight: "42px", letterSpacing: "-0.2px" }],
        "display-lg-mobile": ["28px", { lineHeight: "34px", letterSpacing: "-0.1px" }],
        "headline-md": ["22px", { lineHeight: "28px", letterSpacing: "0px" }],
        "title-lg": ["18px", { lineHeight: "24px", letterSpacing: "0px" }],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "0px" }],
        "body-lg": ["18px", { lineHeight: "27px", letterSpacing: "0px" }],
        "body-md": ["16px", { lineHeight: "24px", letterSpacing: "0px" }],
        "label-lg": ["16px", { lineHeight: "20px", letterSpacing: "0.1px" }],
        "label-md": ["14px", { lineHeight: "18px", letterSpacing: "0.1px" }],
      },
    },
  },
  plugins: [],
};
