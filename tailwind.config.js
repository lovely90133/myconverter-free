/** @type {import('tailwindcss').Config} */
module.exports = {
    content: [
        "./src/renderer/index.html",
        "./src/renderer/src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                background: '#000000', // True Black for Max Contrast
                surface: '#0a0a0a',    // Slightly lighter surface
                // Override default colors with Ultra-Bright Neon Variants
                cyan: {
                    400: '#80e9ff', // Ultra Bright Cyan
                    500: '#00f0ff', // Electric Neon Cyan
                    600: '#00d4e6',
                },
                emerald: {
                    400: '#80ffd4', // Ultra Bright Mint
                    500: '#00ffb3', // Electric Neon Mint
                    600: '#00e6a0',
                },
                orange: {
                    400: '#ffcc66', // Brighter Orange
                    500: '#ffa500', // Vivid Neon Orange
                    600: '#ff8c00',
                },
                green: {
                    400: '#80ff80', // Ultra Bright Green
                    500: '#00ff55', // Electric Neon Green
                    600: '#00e64d',
                },
                purple: {
                    400: '#d580ff',
                    500: '#cc44ff', // Vivid Neon Purple
                    600: '#b800e6',
                },
                primary: '#00f0ff',    // Electric Cyan
                secondary: '#cc44ff',  // Vivid Purple
                accent: '#ff4d94',     // Brighter Pink
            },
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            }
        },
    },
    plugins: [],
}
