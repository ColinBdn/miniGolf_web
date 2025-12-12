import { defineConfig } from "vite";


// https://vite.dev/config/
export default defineConfig({
    root: 'src',
    plugins: [],
    server: {
        port: 8080,
        open: true,
    },
    define: {
        APP_VERSION: JSON.stringify(process.env.npm_package_version),
    },
    build: {
        target: "esnext",
        outDir: '../build',
        emptyOutDir: true,
        rollupOptions: {
            input: {
                main: 'src/index.html', // the redirect page
                menu: 'src/menu/index.html',
                game: 'src/game/index.html',
            }
        }
    },
});
