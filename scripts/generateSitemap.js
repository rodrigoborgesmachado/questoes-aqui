import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buildSitemap, getStaticLocs, SITE_URL } from '../src/utils/sitemap.js';
import { provaPage, questaoPage, renderPage, tipoPage } from '../src/utils/prerender.js';
import tiposProva from '../src/pages/client/Provas/ProvasPage/tiposProva.js';
import { PROJECT_TOKEN } from '../src/services/apiServices/projectToken.js';

const API_URL = 'https://apisunsale.azurewebsites.net/api/PublicQuestoes';
const QUANTITY = 1000;
const MAX_PAGES = 1000;

const fetchAll = async (endpoint, params = '') => {
    const items = [];
    for (let page = 1; ; page++) {
        const response = await fetch(`${API_URL}/${endpoint}?page=${page}&quantity=${QUANTITY}${params}`, {
            headers: { 'X-Project-Token': process.env.VITE_PROJECT_TOKEN || PROJECT_TOKEN, Origin: SITE_URL },
        });
        if (!response.ok) {
            throw new Error(`${endpoint} retornou ${response.status}`);
        }
        const data = await response.json();
        const pageItems = data.object || [];
        items.push(...pageItems);
        if (!pageItems.length || items.length >= (data.total || 0)) {
            return items;
        }
    }
};

const hasTipo = (prova, descricao) => (prova?.tipoProvaAssociado || []).some((associado) => associado.tipoProva?.descricao === descricao);

const prerender = async (provas, questoes) => {
    const template = await readFile('dist/index.html', 'utf8');
    const questoesPorProva = Map.groupBy(
        [...questoes].sort((a, b) => a.numeroQuestao - b.numeroQuestao || a.Id - b.Id),
        (questao) => questao.codigoProva
    );
    const pages = [
        ...tiposProva.map((tipo) => tipoPage(
            tipo,
            provas.filter((prova) => hasTipo(prova, tipo.descricao)),
            [...new Set(questoes.filter((questao) => hasTipo(questao.prova, tipo.descricao)).map((questao) => questao.materia).filter(Boolean))].sort()
        )),
        ...provas.map((prova) => provaPage(prova, questoesPorProva.get(prova.Id) || [])),
        ...questoes.map((questao) => questaoPage(questao, questoesPorProva.get(questao.codigoProva) || [])),
    ];
    for (const page of pages.slice(0, MAX_PAGES)) {
        await mkdir(`dist${page.path}`, { recursive: true });
        await writeFile(`dist${page.path}/index.html`, renderPage(template, page));
    }
    console.log(`${Math.min(pages.length, MAX_PAGES)} páginas pré-renderizadas.`);
    if (pages.length > MAX_PAGES) {
        console.warn(`${pages.length - MAX_PAGES} páginas não foram pré-renderizadas para não sobrecarregar o deploy no Azure Static Web Apps.`);
    }
};

try {
    const staticLocs = getStaticLocs(await readFile('public/sitemap.xml', 'utf8'));
    const provas = await fetchAll('provas-pagged');
    const questoes = await fetchAll('questoes-pagged', '&anexos=false');
    const tipos = tiposProva.map((tipo) => tipo.descricao);
    await writeFile('dist/sitemap.xml', buildSitemap(staticLocs, provas, questoes, tipos));
    console.log(`sitemap.xml gerado com ${staticLocs.length + tipos.length + provas.length + questoes.length} URLs.`);
    await prerender(provas, questoes);
} catch (error) {
    console.warn(`Não foi possível gerar o sitemap dinâmico, mantendo o fixo: ${error.message}`);
}
