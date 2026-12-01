// Prefixes root-absolute URLs with the site base path after the build:
//   - public files ("/assets/...", "/logo.svg") in HTML, CSS and JS;
//   - internal links/sources written as href="/es/#..." or src="/..." in HTML.
// Content in src/data/*.json and several components hardcode these as root-relative paths,
// which only works when the site is served from the domain root. On GitHub Pages
// (https://user.github.io/repo/) they must become "/repo/...". With base "/" it does nothing.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const TEXT_EXTENSIONS = new Set(['.html', '.css', '.js', '.json', '.xml', '.txt', '.svg']);
// Only URLs that start a value: preceded by a quote, "(", "=", "," or whitespace.
// "/grupod/assets/..." is never matched because "/assets/" must directly follow that delimiter.
// "&quot;" / "&#39;" / "&#34;" cover props that Astro serializes into HTML attributes for
// interactive components (e.g. data-astro-props='{&quot;image&quot;:[0,&quot;/assets/...&quot;]}').
const PUBLIC_URL = /(["'`(=,\s]|&quot;|&#39;|&#34;)\/(assets\/|logo\.svg)/g;
// href="/..." and src="/..." in HTML (not protocol-relative "//", not already prefixed).
const HTML_ROOT_URL = /(\b(?:href|src)=")(\/[^"]*)"/g;

function walk(dir) {
    return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
        const full = path.join(dir, entry.name);
        return entry.isDirectory() ? walk(full) : [full];
    });
}

export default function basePathAssets() {
    let base = '/';
    return {
        name: 'base-path-assets',
        hooks: {
            'astro:config:done': ({ config }) => {
                base = config.base.endsWith('/') ? config.base : `${config.base}/`;
            },
            'astro:build:done': ({ dir }) => {
                if (base === '/') return;
                const root = fileURLToPath(dir);
                let changed = 0;
                for (const file of walk(root)) {
                    if (!TEXT_EXTENSIONS.has(path.extname(file).toLowerCase())) continue;
                    const original = fs.readFileSync(file, 'utf8');
                    let updated = original.replace(PUBLIC_URL, (_m, lead, rest) => `${lead}${base}${rest}`);
                    if (path.extname(file).toLowerCase() === '.html') {
                        const prefix = base.slice(0, -1);
                        updated = updated.replace(HTML_ROOT_URL, (match, lead, url) => {
                            if (url.startsWith('//') || url === prefix || url.startsWith(`${prefix}/`)) return match;
                            return `${lead}${prefix}${url}"`;
                        });
                    }
                    if (updated !== original) {
                        fs.writeFileSync(file, updated);
                        changed++;
                    }
                }
                console.log(`base-path-assets: prefijo "${base}" aplicado en ${changed} archivos`);
            },
        },
    };
}