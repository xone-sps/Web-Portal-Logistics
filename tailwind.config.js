import { defineConfig } from "tailwindcss";

export default defineConfig({
    content: [
        "./index.html",
        "./src/**/*.{vue,js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            fontFamily: {
                'noto-lao': ['"Noto Sans Lao Looped"', 'sans-serif'],
            },
        },
    },
    plugins: [],
});
