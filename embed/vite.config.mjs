import { createRequire } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const app = process.env.LETTUCE_APP_UI ?? path.resolve(here, "../../mobile-app/apps/ui");
const load = async (name) => (await import(pathToFileURL(createRequire(path.join(app, "package.json")).resolve(name)).href)).default;
const react = await load("@vitejs/plugin-react");
const tailwindcss = await load("@tailwindcss/vite");
const modules = path.join(app, "node_modules");
const shared = ["react-dom", "react-i18next", "i18next", "react", "framer-motion"];

export default {
    root: here,
    base: "/embed/",
    publicDir: false,
    plugins: [react(), tailwindcss()],
    resolve: {
        alias: [
            { find: /^@\//, replacement: `${app}/src/` },
            { find: /^@app\//, replacement: `${app}/src/` },
            { find: /^@lettuceai\/crisp$/, replacement: path.join(modules, "@lettuceai/crisp") },
            { find: /^@lettuceai\/crisp\/styles\.css$/, replacement: createRequire(path.join(app, "package.json")).resolve("@lettuceai/crisp/styles.css") },
            ...shared.map((name) => ({ find: new RegExp(`^${name}(?=/|$)`), replacement: path.join(modules, name) })),
        ],
    },
    build: { outDir: path.resolve(here, "../public/embed"), emptyOutDir: true, target: "es2022", assetsInlineLimit: 16384, chunkSizeWarningLimit: 1500 },
};
