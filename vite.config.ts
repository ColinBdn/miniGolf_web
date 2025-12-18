import { defineConfig } from "vite";
import { viteStaticCopy } from "vite-plugin-static-copy";


// https://vite.dev/config/
export default defineConfig({
    root: 'src',
    plugins: [
        viteStaticCopy({
            targets: [
                {
                    src: 'menu',
                    dest: ''
                },
                {
                    src: 'historique',
                    dest: ''
                },
                {
                    src: 'login',
                    dest: ''
                } ,
                {
                    src: 'historique',
                    dest: ''
                } ,
                {
                    src: 'signin',
                    dest: ''
                } ,
                {
                    src: 'classement',
                    dest: ''
                },
                {
                    src: 'monCompte',
                    dest: ''
                },
                {
                    src: 'game/recap.php',
                    dest: 'game/'
                },
                {
                    src: 'game/style.css',
                    dest: 'game/'
                },
                {
                    src: 'app.db',
                    dest: ''
                }
            ]
        })
    ],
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
                main: 'src/index.html',
                game: 'src/game/index.html',
            }
        }
    },
});
