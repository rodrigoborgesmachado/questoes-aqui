import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { preview } from 'vite';
import { getStaticLocs, SITE_URL } from '../src/utils/sitemap.js';
import { renderPage } from '../src/utils/prerender.js';

const PORT = 4184;
const BLOQUEADOS = ['googlesyndication.com', 'googletagmanager.com', 'google-analytics.com', 'doubleclick.net'];
const REMOVER = ['[aria-label="Cupom de desconto"]', '.Toastify', '.modal', '.modal-backdrop', 'ins.adsbygoogle'];

await copyFile('dist/index.html', 'dist/spa.html');
const template = await readFile('dist/spa.html', 'utf8');
const paths = getStaticLocs(await readFile('public/sitemap.xml', 'utf8')).map((loc) => loc.replace(SITE_URL, '') || '/');

let server;
let browser;
try {
    const { chromium } = await import('@playwright/test');
    server = await preview({ preview: { port: PORT, strictPort: true }, logLevel: 'warn' });
    browser = await chromium.launch();
    const page = await browser.newPage();
    await page.route('**/*', (route) => (BLOQUEADOS.some((host) => route.request().url().includes(host)) ? route.abort() : route.continue()));
    const pages = [];
    for (const path of paths) {
        try {
            await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: 'networkidle', timeout: 60000 });
            await page.waitForFunction(() => document.querySelector('main')?.textContent.trim() && !document.body.innerText.includes('Carregando'), null, { timeout: 60000 });
            const result = await page.evaluate((selectors) => {
                document.querySelectorAll(selectors.join(',')).forEach((element) => element.remove());
                return {
                    title: document.title,
                    description: document.querySelector('meta[name="description"]')?.getAttribute('content') || '',
                    body: document.getElementById('root').innerHTML,
                };
            }, REMOVER);
            pages.push({ ...result, path, visible: true });
        } catch (error) {
            console.warn(`Pré-renderização de ${path} ignorada: ${error.message}`);
        }
    }
    for (const item of pages) {
        await mkdir(`dist${item.path}`, { recursive: true });
        await writeFile(`dist${item.path}/index.html`, renderPage(template, item));
    }
    console.log(`Páginas estáticas pré-renderizadas: ${pages.length}/${paths.length}.`);
} catch (error) {
    console.warn(`Pré-renderização das páginas estáticas incompleta: ${error.message}`);
} finally {
    await browser?.close();
    await new Promise((resolve) => (server ? server.httpServer.close(resolve) : resolve()));
}
