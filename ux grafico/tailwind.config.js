/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    darkMode: 'class', // Enable class-based dark mode for theme switching
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'system-ui', 'sans-serif'],
            },
            colors: {
                // Semantic colors mapped to CSS variables
                background: 'var(--background)',
                surface: 'var(--surface)',
                accent: 'var(--accent)',
                'accent-foreground': 'var(--accent-foreground)',
                text: {
                    primary: 'var(--text-primary)',
                    secondary: 'var(--text-secondary)',
                },

                // Hardcoded palettes from plan (optional usage)
                dark: {
                    bg: '#0d0e12',
                    surface: '#1a1b26',
                },
                blue: {
                    bg: '#0f172a',
                    surface: '#1e293b',
                }
            },
            backdropBlur: {
                xs: '2px',
            }
        },
    },
    plugins: [],
}
