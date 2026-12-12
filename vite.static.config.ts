import path from 'node:path';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

export default defineConfig({
    plugins: [
        react(),
        babel({
            presets: [reactCompilerPreset()],
        }),
        tailwindcss(),
    ],
    resolve: {
        alias: {
            '@inertiajs/react': path.resolve(
                __dirname,
                'resources/js/static/inertia-shim.tsx',
            ),
            '@/routes/api': path.resolve(
                __dirname,
                'resources/js/static/routes-api-shim.ts',
            ),
            '@/routes': path.resolve(
                __dirname,
                'resources/js/static/routes-shim.ts',
            ),
            '@': path.resolve(__dirname, 'resources/js'),
        },
    },
    publicDir: path.resolve(__dirname, 'resources/static-public'),
    build: {
        outDir: path.resolve(__dirname, 'dist'),
        emptyOutDir: true,
    },
});
