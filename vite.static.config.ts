import path from 'node:path';
import babel from '@rolldown/plugin-babel';
import tailwindcss from '@tailwindcss/vite';
import react, { reactCompilerPreset } from '@vitejs/plugin-react';
import { defineConfig } from 'vite-plus';

const rawHost =
    process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';
const siteOrigin = rawHost ? `https://${rawHost}` : '';

export default defineConfig({
    plugins: [
        react(),
        babel({
            presets: [reactCompilerPreset()],
        }),
        tailwindcss(),
        {
            name: 'inject-og-site-origin',
            transformIndexHtml(html) {
                return html.replaceAll('__SITE_ORIGIN__', siteOrigin);
            },
        },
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
