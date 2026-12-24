import { mkdir, readFile, readdir, stat, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { buildSitemap, getStaticLocs, SITE_URL } from '../src/utils/sitemap.js';
import { prerenderFile, provaPage, questaoPage, renderPage, shortUrlPage, stableEntry, temaPage, tipoPage } from '../src/utils/prerender.js';
import { PRERENDER_LIMITS, selectPrerender } from '../src/utils/prerenderSelection.js';
import tiposProva from '../src/pages/client/Provas/ProvasPage/tiposProva.js';
import { PROJECT_TOKEN } from '../src/services/apiServices/projectToken.js';

const API_URL = 'https://apisunsale.azurewebsites.net/api/PublicQuestoes';
const QUANTITY = 1000;
const startedAt = performance.now();

const fetchAll = async (endpoint, params = '') => {
    const items = [];
    for (let page = 1; ; page++) {
        const response = await fetch(`${API_URL}/${endpoint}?page=${page}&quantity=${QUANTITY}${params}`, {
            headers: { 'X-Project-Token': process.env.VITE_PROJECT_TOKEN || PROJECT_TOKEN, Origin: SITE_URL },
            signal: AbortSignal.timeout(30000),
        });
        if (!response.ok) {
            throw new Error(`${endpoint} retornou ${response.status}`);
        }
        const data = await response.json();
        if (data.success === false || !Array.isArray(data.object)) throw new Error(`${endpoint} retornou dados inválidos`);
        const pageItems = data.object;
        items.push(...pageItems);
        if (!pageItems.length || items.length >= (data.total || 0)) {
            return items;
        }
    }
};

const hasTipo = (prova, descricao) => (prova?.tipoProvaAssociado || []).some((associado) => associado.tipoProva?.descricao === descricao);

const prerender = async (selection, provas, questoes) => {
    const { template, files } = stableEntry(await readFile('dist/index.html', 'utf8'));
    if (!Object.keys(files).length) console.warn('Arquivos de entrada não identificados; páginas mantidas com as referências da versão.');
    for (const [name, content] of Object.entries(files)) await writeFile(`dist/${name}`, content);
    const { questoesPorProva } = selection;
    // Render lazily after selection: unselected questions never produce page objects.
    const pages = [
        ...selection.tipos.map((tipo) => () => tipoPage(
            tipo,
            provas.filter((prova) => hasTipo(prova, tipo.descricao)),
            [...new Set(questoes.filter((questao) => hasTipo(questao.prova, tipo.descricao)).map((questao) => questao.materia).filter(Boolean))].sort()
        )),
        ...selection.provas.map((prova) => () => provaPage(prova, questoesPorProva.get(prova.Id) || [])),
        ...selection.temas.map((tema) => () => temaPage(tema)),
        ...selection.questoes.map((questao) => () => questaoPage(questao, questoesPorProva.get(questao.codigoProva) || [])),
    ];
    for (const createPage of pages) {
        const page = createPage();
        const file = `dist${prerenderFile(page.path)}`;
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, renderPage(template, page));
    }
    const shortPages = selection.shortCandidates.map(({ item, kind }) => shortUrlPage(item, kind)).filter(Boolean);
    for (const page of shortPages) {
        await mkdir(`dist${page.shortPath}`, { recursive: true });
        await writeFile(`dist${page.shortPath}/index.html`, renderPage(template, page));
    }
    console.log(`Pré-renderização: ${selection.tipos.length} categorias, ${selection.provas.length} provas, ${selection.temas.length} temas, ${selection.questoes.length} questões e ${shortPages.length} URLs curtas (${pages.length + shortPages.length}/${PRERENDER_LIMITS.total} arquivos).`);
};

try {
    const staticLocs = getStaticLocs(await readFile('public/sitemap.xml', 'utf8'));
    const [provas, questoes] = await Promise.all([
        fetchAll('provas-pagged'),
        fetchAll('questoes-pagged', '&anexos=false'),
    ]);
    const selection = selectPrerender(provas, questoes, tiposProva);
    const tipos = tiposProva.map((tipo) => tipo.descricao);
    await writeFile('dist/sitemap.xml', buildSitemap(staticLocs, provas, questoes, tipos, selection.allTemas));
    console.log(`sitemap.xml gerado com todas as URLs públicas: ${staticLocs.length + tipos.length + provas.length + questoes.length + selection.allTemas.length}.`);
    await prerender(selection, provas, questoes);
} catch (error) {
    console.warn(`Geração de SEO incompleta; páginas restantes continuam disponíveis pelo React: ${error.message}`);
}

const entries = await readdir('dist', { recursive: true, withFileTypes: true });
const files = entries.filter((entry) => entry.isFile());
const sizes = await Promise.all(files.map((entry) => stat(`${entry.parentPath}/${entry.name}`).then((info) => info.size)));
const bytes = sizes.reduce((sum, size) => sum + size, 0);
console.log(`SEO concluído em ${((performance.now() - startedAt) / 1000).toFixed(1)}s. Artefato: ${files.length} arquivos em ${entries.length - files.length} pastas, ${(bytes / 1024 / 1024).toFixed(1)} MiB.`);
if (files.length > 15000 || bytes > 250 * 1024 * 1024) throw new Error('Artefato excede os limites conservadores do Azure Static Web Apps.');
