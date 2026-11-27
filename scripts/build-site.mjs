/**
 * Builds the demo page of every package into <root>/dist/<package-dir>/
 * and writes an overview page to <root>/dist/index.html.
 *
 * Packages without an index.html are skipped. Each package is built with
 * `mode: 'demo'`, so a package whose regular build is a library bundle can
 * switch to an HTML build in its vite.config.js.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const rootDir = join(dirname(fileURLToPath(import.meta.url)), '..');
const packagesDir = join(rootDir, 'packages');
const outDir = join(rootDir, 'dist');

/**
 * Escapes a string for safe use in HTML text and attribute values
 * @param {string} value - Raw string
 * @returns {string} Escaped string
 */
function escapeHtml(value) {
    return value
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;');
}

/**
 * Reads the <title> of an HTML file
 * @param {string} htmlPath - Path to the HTML file
 * @param {string} fallback - Value returned when no title is found
 * @returns {Promise<string>} The page title
 */
async function readTitle(htmlPath, fallback) {
    const html = await readFile(htmlPath, 'utf8');
    const match = html.match(/<title>([\s\S]*?)<\/title>/i);
    return match?.[1].trim() || fallback;
}

/**
 * Renders the overview page that links to every demo
 * @param {{ dir: string, title: string }[]} demos - Built demos
 * @returns {string} HTML document
 */
function renderIndex(demos) {
    const items = demos
        .map(
            ({ dir, title }) => `            <li><a href="./${encodeURIComponent(dir)}/">${escapeHtml(title)}</a></li>`,
        )
        .join('\n');

    return `<!doctype html>
<html lang="en">
    <head>
        <meta charset="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>Windvault Components</title>
        <style>
            :root { color-scheme: light dark; font-family: system-ui, sans-serif; }
            body { margin: 0 auto; max-width: 40rem; padding: 3rem 1rem; }
            li { margin-block: 0.5rem; }
        </style>
    </head>
    <body>
        <h1>Windvault Components</h1>
        <ul>
${items}
        </ul>
    </body>
</html>
`;
}

await rm(outDir, { recursive: true, force: true });
await mkdir(outDir, { recursive: true });

const entries = await readdir(packagesDir, { withFileTypes: true });
const demos = [];

for (const entry of entries.filter((e) => e.isDirectory()).sort((a, b) => a.name.localeCompare(b.name))) {
    const pkgDir = join(packagesDir, entry.name);
    const htmlPath = join(pkgDir, 'index.html');

    if (!existsSync(htmlPath)) {
        console.log(`Skipping ${entry.name}: no index.html`);
        continue;
    }

    await build({
        root: pkgDir,
        mode: 'demo',
        build: {
            outDir: join(outDir, entry.name),
            emptyOutDir: true,
        },
    });

    demos.push({ dir: entry.name, title: await readTitle(htmlPath, entry.name) });
}

await writeFile(join(outDir, 'index.html'), renderIndex(demos));
console.log(`Built ${demos.length} demo(s) into ${outDir}`);
