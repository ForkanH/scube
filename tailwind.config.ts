import type { Config } from "tailwindcss";

const config: Config = {
    darkMode: "class",
    content: [
        "./pages/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                border: "hsl(var(--border))",
                input: "hsl(var(--input))",
                ring: "hsl(var(--ring))",
                background: "hsl(var(--background))",
                foreground: "hsl(var(--foreground))",
                primary: {
                    DEFAULT: "hsl(var(--primary))",
                    foreground: "hsl(var(--primary-foreground))",
                    light: "#FFB733",
                    dark: "#B37A00",
                },
                secondary: {
                    DEFAULT: "hsl(var(--secondary))",
                    foreground: "hsl(var(--secondary-foreground))",
                },
                destructive: {
                    DEFAULT: "hsl(var(--destructive))",
                    foreground: "hsl(var(--destructive-foreground))",
                },
                muted: {
                    DEFAULT: "hsl(var(--muted))",
                    foreground: "hsl(var(--muted-foreground))",
                },
                accent: {
                    DEFAULT: "hsl(var(--accent))",
                    foreground: "hsl(var(--accent-foreground))",
                },
                popover: {
                    DEFAULT: "hsl(var(--popover))",
                    foreground: "hsl(var(--popover-foreground))",
                },
                card: {
                    DEFAULT: "hsl(var(--card))",
                    foreground: "hsl(var(--card-foreground))",
                },
                // SCube Brand Colors - Extended
                scube: {
                    primary: {
                        DEFAULT: "#E69D00",
                        light: "#FFB733",
                        dark: "#B37A00",
                        accent: "#FFD480",
                    },
                    secondary: {
                        DEFAULT: "#4D4D4D",
                        dark: "#1A1A1A",
                        light: "#808080",
                    },
                },
            },
            borderRadius: {
                "3xl": "1.5rem",
                "4xl": "2rem",
                lg: "var(--radius)",
                md: "calc(var(--radius) - 2px)",
                sm: "calc(var(--radius) - 4px)",
            },
            boxShadow: {
                premium: "0 10px 40px -10px rgba(0, 0, 0, 0.05)",
                "premium-hover": "0 20px 50px -12px rgba(0, 0, 0, 0.08)",
                "glass-sm": "0 8px 32px 0 rgba(0, 0, 0, 0.05)",
            },
            fontFamily: {
                sans: ["var(--font-sans)", "system-ui", "sans-serif"],
                display: ["var(--font-display)", "system-ui", "sans-serif"],
                mono: ["var(--font-mono)", "monospace"],
            },
            letterSpacing: {
                "brand": "-0.06em",
                "ui": "-0.02em",
                "tightest": "-0.05em",
                "widest-plus": "0.3em",
            },
            backgroundImage: {
                "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
                "gradient-conic":
                    "conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))",
                "scube-gradient": "linear-gradient(135deg, #E69D00 0%, #FFB733 100%)",
                "scube-gradient-dark": "linear-gradient(135deg, #B37A00 0%, #E69D00 100%)",
            },
        },
    },
    plugins: [],
};
export default config;
