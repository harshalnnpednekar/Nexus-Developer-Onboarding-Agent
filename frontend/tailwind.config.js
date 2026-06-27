/** @type {import('tailwindcss').Config} */
export default {
    darkMode: 'class',
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                'nex-cyan': '#22d3ee',
                'nex-deep': '#0a0a0f',
            },
        },
    },
    plugins: [],
}
