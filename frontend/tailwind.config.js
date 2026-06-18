/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Token warna ini diambil persis dari landing page (RPD Bagian 7.1)
        // supaya seluruh halaman lain tetap konsisten secara visual.
        "bg-deep": "#0B1220",
        "bg-panel": "#101A2C",
        "bg-panel-light": "#16223A",
        "line": "rgba(148, 175, 209, 0.14)",
        "line-bright": "rgba(148, 175, 209, 0.28)",
        "text-primary": "#EDF2FA",
        "text-secondary": "#9FB1CC",
        "text-muted": "#5E7090",
        "teal": "#2DD4BF",
        "teal-dim": "rgba(45, 212, 191, 0.14)",
        "blue": "#38BDF8",
        "amber": "#F5B454",
        "rose": "#F2737A",
        "normal-green": "#34D399",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        body: ["Inter", "sans-serif"],
        mono: ["JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
