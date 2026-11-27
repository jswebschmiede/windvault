import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ mode }) => {
    // `--mode demo` builds the demo page (index.html) instead of the library bundle
    if (mode === 'demo') {
        return {
            base: './',
            plugins: [tailwindcss()],
            build: {
                emptyOutDir: true,
                rollupOptions: {
                    input: 'index.html',
                },
            },
        };
    }

    return {
        base: './',
        plugins: [tailwindcss()],
        build: {
            emptyOutDir: true,
            lib: {
                entry: 'src/index.js',
                name: 'AppleStyleSlider',
                fileName: 'apple-style-slider',
                cssFileName: 'apple-style-slider',
                formats: ['es', 'umd'],
            },
        },
    };
});
