import conteudoExames from '../data/exames/index.js';
import { proximasEdicoes } from './exames.js';
import { formatarDataProcesso } from './vestibularUfu.js';
import { provaPath, questaoPath, tipoPath } from './slug.js';
import { SITE_URL } from './sitemap.js';
import { temaPath } from './materias.js';
import { SITE_NAME, getQuestaoLinks, htmlToText, provaDescription, provaJsonLd, questaoDescription, questaoJsonLd, questaoLabel, questaoTitle, tipoDescription, tipoTitle } from './seo.js';

const escapeHtml = (value) => String(value ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const link = (path, text) => `<a href="${escapeHtml(path)}">${escapeHtml(text)}</a>`;

const list = (items) => (items.length ? `<ul>${items.map((item) => `<li>${item}</li>`).join('')}</ul>` : '');

export const temaPage = (tema) => ({
    path: temaPath(tema),
    title: `${tema.tema} - ${tema.materia}`,
    description: `Questões de provas anteriores sobre ${tema.tema}, em ${tema.materia}. Consulte enunciados e alternativas para estudar.`,
    body: [
        `<h1>${escapeHtml(tema.tema)}</h1>`,
        `<p>${escapeHtml(tema.materia)} · ${tema.questoes.length} questões</p>`,
        link('/materias', 'Matérias e temas'),
        ...tema.questoes.slice(0, 10).map((questao) => `<article><h2>${link(questaoPath(questao), `${questaoLabel(questao)} – ${questao.prova?.nomeProva || 'Prova'}`)}</h2><p>${escapeHtml(htmlToText(questao.campoQuestao))}</p></article>`),
    ].join(''),
});

// Short URLs need a canonical before JavaScript loads, including questions
// outside the full prerender budget. Keep these documents small.
export const shortUrlPage = (item, kind) => {
    const path = kind === 'provas' ? provaPath(item) : questaoPath(item);
    const shortPath = `/${kind}/${item.Id}`;
    if (path === shortPath) return null;
    return {
        shortPath,
        path,
        title: kind === 'provas' ? item.nomeProva : questaoTitle(item),
        description: kind === 'provas' ? provaDescription(item) : questaoDescription(item),
        body: `<p>${link(path, 'Ver prova ou questão completa')}</p>`,
    };
};

// One folder less per page than path/index.html, to lighten the Azure deploy.
export const prerenderFile = (path) => `${path}.html`;

// Fixed names keep the pages identical between deploys: Azure only redistributes changed files.
export const stableEntry = (template) => {
    const tags = template.match(/[ \t]*<(?:script type="module"[^>]*><\/script>|link rel="(?:modulepreload|stylesheet)"[^>]*>)\r?\n?/g) || [];
    const urls = (pattern) => tags.map((tag) => tag.match(pattern)?.[1]).filter(Boolean);
    const scripts = [...urls(/rel="modulepreload".*href="(\/assets\/[^"]+)"/), ...urls(/<script.*src="(\/assets\/[^"]+)"/)];
    const styles = urls(/rel="stylesheet".*href="(\/assets\/[^"]+)"/);
    if (!scripts.length || !styles.length || scripts.length + styles.length !== tags.length) {
        return { template, files: {} };
    }
    const entry = '<link rel="stylesheet" href="/entrada.css" />\n    <script type="module" src="/entrada.js"></script>';
    return {
        template: tags.reduce((html, tag) => html.replace(tag, ''), template).replace('</head>', () => `  ${entry}\n  </head>`),
        files: {
            'entrada.js': scripts.map((url) => `import '${url}';\n`).join(''),
            'entrada.css': styles.map((url) => `@import url('${url}');\n`).join(''),
        },
    };
};

export const renderPage = (template, { title, description, path, jsonLd, body, visible = false }) => {
    const fullTitle = title.includes(SITE_NAME) ? title : `${title} | ${SITE_NAME}`;
    const url = `${SITE_URL}${path}`;
    const head = [
        `<link rel="canonical" href="${escapeHtml(url)}" data-prerender />`,
        `<meta property="og:type" content="website" data-prerender />`,
        `<meta property="og:site_name" content="${SITE_NAME}" data-prerender />`,
        `<meta property="og:title" content="${escapeHtml(fullTitle)}" data-prerender />`,
        `<meta property="og:description" content="${escapeHtml(description)}" data-prerender />`,
        `<meta property="og:url" content="${escapeHtml(url)}" data-prerender />`,
        jsonLd && `<script type="application/ld+json" data-prerender>${JSON.stringify(jsonLd).replace(/</g, '\\u003c')}</script>`,
    ].filter(Boolean).join('\n    ');
    return template
        .replace(/<title>([^<]*)<\/title>/, (_, defaultTitle) => `<title data-default="${defaultTitle}">${escapeHtml(fullTitle)}</title>`)
        .replace(/<meta name="description" content="([^"]*)" \/>/, (_, defaultDescription) => `<meta name="description" content="${escapeHtml(description)}" data-default="${defaultDescription}" />`)
        .replace('</head>', `  ${head}\n  </head>`)
        .replace('<div id="root"></div>', () => (visible ? `<div id="root">${body}</div>` : `<div id="root"><div class="visually-hidden">${body}</div></div>`));
};

const datasTexto = (edicao) => edicao.datas.map((data) => `${data.label}: ${formatarDataProcesso(data)}`).join(' · ');

const topicos = (itens) => itens.map(([titulo, texto]) => `<h3>${escapeHtml(titulo)}</h3><p>${escapeHtml(texto)}</p>`).join('');

const conteudoExame = (conteudo) => {
    if (!conteudo) {
        return '';
    }
    const proximas = proximasEdicoes(conteudo.calendario);
    return [
        ...(proximas.length ? ['<h2>Próximas datas</h2>', list(proximas.map((edicao) => escapeHtml(`${edicao.titulo} (${edicao.situacao}) – ${datasTexto(edicao)}`))), `<p>${escapeHtml(conteudo.avisoCalendario)}</p>`] : []),
        '<h2>Como funciona o exame</h2>',
        list(conteudo.destaques.map(([nome, valor]) => escapeHtml(`${nome}: ${valor}`))),
        topicos(conteudo.comoFunciona),
        '<h2>Editais, cadernos e gabaritos oficiais</h2>',
        conteudo.avisoEdicoes ? `<p>${escapeHtml(conteudo.avisoEdicoes)}</p>` : '',
        list(conteudo.edicoes.map((edicao) => `${escapeHtml(`${edicao.titulo} – ${[datasTexto(edicao), edicao.resumo].filter(Boolean).join(' · ')}`)} ${edicao.links.map((item) => link(item.url, item.label)).join(' ')}`)),
        '<h2>Dúvidas comuns</h2>',
        topicos(conteudo.duvidas),
    ].join('');
};

export const tipoPage = (tipo, provas, materias) => ({
    title: tipoTitle(tipo),
    description: tipoDescription(tipo),
    path: tipoPath(tipo.descricao),
    body: [
        `<h1>${escapeHtml(tipoTitle(tipo))}</h1>`,
        `<p>${escapeHtml(tipoDescription(tipo))}</p>`,
        '<h2>Provas</h2>',
        list(provas.map((prova) => link(provaPath(prova), prova.nomeProva))),
        '<h2>Disciplinas</h2>',
        list(materias.map((materia) => link(`/questoes?${new URLSearchParams({ tipos: tipo.descricao, materias: materia })}`, materia))),
        conteudoExame(conteudoExames[tipo.descricao]),
    ].join(''),
});

export const provaPage = (prova, questoes) => ({
    title: prova.nomeProva || 'Prova',
    description: provaDescription(prova),
    path: provaPath(prova),
    jsonLd: provaJsonLd(prova),
    body: [
        `<h1>${escapeHtml(prova.nomeProva)}</h1>`,
        `<p>${escapeHtml(provaDescription(prova))}</p>`,
        list(questoes.map((questao) => link(questaoPath(questao), [questaoLabel(questao), questao.materia].filter(Boolean).join(' – ')))),
    ].join(''),
});

export const questaoPage = (questao, questoesProva) => {
    const { anterior, proxima, mesmaMateria } = getQuestaoLinks(questoesProva, questao);
    return {
        title: questaoTitle(questao),
        description: questaoDescription(questao),
        path: questaoPath(questao),
        jsonLd: questaoJsonLd(questao),
        body: [
            `<h1>${escapeHtml(questaoTitle(questao))}</h1>`,
            `<p>${escapeHtml(htmlToText(questao.campoQuestao))}</p>`,
            `<ol type="A">${(questao.respostasQuestoes || []).map((resposta) => `<li>${escapeHtml(htmlToText(resposta.textoResposta))}</li>`).join('')}</ol>`,
            list([
                anterior && link(questaoPath(anterior), `Anterior: ${questaoLabel(anterior)}`),
                proxima && link(questaoPath(proxima), `Próxima: ${questaoLabel(proxima)}`),
                questao.prova && link(provaPath(questao.prova), questao.prova.nomeProva),
            ].filter(Boolean)),
            list(mesmaMateria.map((item) => link(questaoPath(item), `${questaoLabel(item)} – ${item.materia}`))),
        ].join(''),
    };
};
