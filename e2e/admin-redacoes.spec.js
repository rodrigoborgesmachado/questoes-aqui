import { test, expect } from '@playwright/test';
import { essayCorrection } from '../tests/fixtures/essayCorrection.js';

async function setupAdmin(page) {
    await page.addInitScript(() => {
        for (const [key, value] of Object.entries({ token: 'admin-test-token', code: '1', name: 'Admin', admin: '1' })) localStorage.setItem(key, value);
    });
    const now = new Date().toISOString();
    const rows = [
        { id: '11111111-1111-1111-1111-111111111111', codigoUsuario: 7, usuarioNome: 'Aluno Sete', usuarioEmail: 'aluno7@teste.com', status: 'corrigida', nota: 65, notaMaxima: 80, correcao: essayCorrection, texto: 'Redação corrigida do aluno sete.', instituicao: 'ufu', exame: 'vestibular', edicao: '2026-2', situacao: 'A', propostaId: '2026-2-situacao-a', generoTextual: 'Artigo de opinião', tema: 'Adoção e apoio às famílias', versaoMatriz: 'ufu-v1', createdAt: now, updatedAt: now, correctedAt: now, material: { proposta: 'Escreva um artigo de opinião.', textosMotivadores: ['Texto motivador da proposta original.'] } },
        { id: '22222222-2222-2222-2222-222222222222', codigoUsuario: 8, usuarioNome: 'Aluno Oito', usuarioEmail: 'aluno8@teste.com', status: 'rascunho', texto: 'Rascunho em andamento.', instituicao: 'ufu', exame: 'vestibular', edicao: '2025-2', situacao: 'B', propostaId: '2025-2-situacao-b', generoTextual: 'Carta', tema: 'Saúde pública', createdAt: now, updatedAt: now, material: { proposta: 'Escreva uma carta.', textosMotivadores: ['Texto de apoio.'] } },
    ];
    const filtersSeen = [];
    await page.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.origin === 'http://127.0.0.1:4183') return route.continue();
        if (!url.pathname.startsWith('/api/')) return route.abort();
        const path = url.pathname.replace('/api', '');
        const fulfill = (json, status = 200) => route.fulfill({ json, status });
        if (path === '/Assinaturas/minha') return fulfill({ success: true, object: { active: true } });
        if (path === '/Assinaturas/limiteDiario') return fulfill({ success: true, object: { limite: 20, respondidasHoje: 0 } });
        if (path === '/Admin/Redacoes/resumo') return fulfill({ total: 2, usuarios: 2, rascunhos: 1, corrigindo: 0, corrigidas: 1, tentativasRecentes: 2, corrigidasRecentes: 1, dias: 30, modalidades: [{ instituicao: 'ufu', exame: 'vestibular', versaoMatriz: 'ufu-v1', notaMaxima: 80, tentativas: 1, corrigidas: 1, media: 65, melhor: 65 }] });
        if (path === '/Admin/Redacoes') {
            filtersSeen.push(Object.fromEntries(url.searchParams));
            const items = rows.filter((r) => (!url.searchParams.get('busca') || `${r.usuarioNome} ${r.usuarioEmail}`.includes(url.searchParams.get('busca'))) && (!url.searchParams.get('status') || r.status === url.searchParams.get('status')));
            return fulfill({ items, total: items.length, page: 1, quantity: 30 });
        }
        if (path.startsWith('/Admin/Redacoes/')) {
            expect(route.request().headers().authorization).toBe('Bearer admin-test-token');
            const row = rows.find((r) => path.endsWith(r.id));
            return row ? fulfill({ ...row, usuario: { codigo: row.codigoUsuario, nome: row.usuarioNome, email: row.usuarioEmail } }) : fulfill({}, 404);
        }
        return fulfill({ success: true, object: {} });
    });
    return filtersSeen;
}

test('admin: dashboard, listagem filtrada, texto, avaliação e material original', async ({ page }) => {
    const filtersSeen = await setupAdmin(page);
    await page.goto('/');
    const summary = page.getByRole('region', { name: 'Indicadores de redações' });
    await expect(summary).toHaveCount(1);
    await expect(summary).toContainText('65 / 80');
    await page.getByRole('link', { name: 'Consultar redações' }).click();
    await expect(page.getByRole('heading', { name: 'Redações dos usuários' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver redação de Aluno Sete' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver redação de Aluno Oito' })).toBeVisible();
    await page.getByLabel('Buscar usuário, e-mail, tema ou proposta', { exact: true }).fill('Aluno Sete');
    await page.getByLabel('Instituição', { exact: true }).fill('ufu');
    await page.getByLabel('Situação da tentativa', { exact: true }).selectOption('corrigida');
    await page.getByRole('button', { name: 'Filtrar', exact: true }).click();
    await expect(page.getByRole('link', { name: 'Ver redação de Aluno Oito' })).toHaveCount(0);
    expect(filtersSeen.at(-1)).toMatchObject({ busca: 'Aluno Sete', instituicao: 'ufu', status: 'corrigida' });
    await page.getByRole('link', { name: 'Ver redação de Aluno Sete' }).click();
    await expect(page.getByRole('region', { name: 'Texto da redação' })).toContainText('Redação corrigida do aluno sete.');
    await expect(page.getByRole('region', { name: 'Avaliação da redação' })).toContainText('65');
    await page.getByText('Material utilizado nesta tentativa', { exact: true }).click();
    await expect(page.getByText('Texto motivador da proposta original.', { exact: true })).toBeVisible();
    await expect(page.getByRole('button', { name: /Excluir|Salvar|Corrigir/ })).toHaveCount(0);
    await page.screenshot({ path: 'test-results/admin-redacao-desktop.png', fullPage: true });
    await page.getByRole('link', { name: '← Voltar às redações' }).click();
    await expect(page.getByLabel('Buscar usuário, e-mail, tema ou proposta', { exact: true })).toHaveValue('Aluno Sete');
    await page.getByRole('button', { name: 'Limpar filtros' }).click();
    await expect(page.getByRole('link', { name: 'Ver redação de Aluno Oito' })).toBeVisible();
});

test('admin: mostra ausência de resultados e detalhe inexistente', async ({ page }) => {
    await setupAdmin(page);
    await page.goto('/redacoes?busca=ninguem');
    await expect(page.getByText('Nenhuma redação com esses filtros.')).toBeVisible();
    await page.goto('/redacoes/33333333-3333-3333-3333-333333333333');
    await expect(page.getByRole('alert')).toContainText('Tentativa não encontrada.');
});
