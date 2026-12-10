import { test, expect } from '@playwright/test';
import { essayCorrection } from '../tests/fixtures/essayCorrection.js';

async function setup(page, { premium = true, authenticated = true, failCorrection = false } = {}) {
    await page.addInitScript(({ authenticated }) => {
        if (authenticated) { localStorage.setItem('token', 'test-token'); localStorage.setItem('code', '7'); localStorage.setItem('name', 'Aluno'); localStorage.setItem('admin', '0'); }
    }, { authenticated });
    const rows = new Map();
    let corrections = 0;
    await page.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.origin === 'http://127.0.0.1:4183') return route.continue();
        if (!url.pathname.startsWith('/api/')) return route.abort();
        const path = url.pathname.replace('/api', '');
        const fulfill = (json, status = 200) => route.fulfill({ json, status });
        if (path === '/Assinaturas/minha') return fulfill({ success: true, object: { active: premium } });
        if (path === '/Assinaturas/limiteDiario') return fulfill({ success: true, object: { limite: 20, respondidasHoje: 0 } });
        if (path === '/Redacoes/resumo') {
            const done = [...rows.values()].filter((r) => r.correcao);
            return fulfill({ rascunhos: rows.size - done.length, corrigidas: done.length, propostas: new Set(done.map((r) => r.propostaId)).size, media: done.length ? 65 : null, melhor: done.length ? 65 : null, notaMaxima: done.length ? 80 : null });
        }
        if (path === '/Redacoes') return fulfill({ items: [...rows.values()].reverse(), total: rows.size, page: 1, quantity: 30 });
        if (path.startsWith('/Redacoes/')) {
            expect(route.request().headers().authorization).toBe('Bearer test-token');
            const id = path.split('/')[2];
            const existing = rows.get(id);
            if (route.request().method() === 'PUT') {
                const body = route.request().postDataJSON();
                const row = { ...body, id, status: 'rascunho', versao: (existing?.versao || 0) + 1, updatedAt: new Date().toISOString(), material: existing?.material || { proposta: body.proposta, textosMotivadores: body.textosMotivadores } };
                rows.set(id, row);
                return fulfill(row);
            }
            if (path.endsWith('/corrigir')) {
                corrections++;
                if (failCorrection && failCorrection !== 'saved' && (failCorrection === true || corrections === 1)) return fulfill({ title: 'Correção indisponível' }, failCorrection === true ? 504 : 502);
                const row = { ...existing, status: 'corrigida', correcao: essayCorrection, nota: 65, notaMaxima: 80, versao: existing.versao + 2 };
                rows.set(id, row);
                if (failCorrection === 'saved') return fulfill({ title: 'Falha de comunicação' }, 502);
                return fulfill(row);
            }
            return existing ? fulfill(existing) : fulfill({}, 404);
        }
        return fulfill({ success: true, object: {} });
    });
    return { rows, corrections: () => corrections };
}

test('premium: catálogo, apoio, autosave, correção, nova tentativa, histórico e desempenho', async ({ page }) => {
    const server = await setup(page);
    await page.goto('/redacao/ufu');
    await expect(page.getByRole('heading', { name: 'Treine sua redação para a UFU' })).toBeVisible();
    await expect(page.locator('.essay-theme-card')).toHaveCount(22);
    await page.setViewportSize({ width: 1024, height: 900 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.getByRole('button', { name: 'Escrever sobre este tema' }).first().click();
    await expect(page).toHaveURL(/tentativa=/);
    await expect(page.getByRole('heading', { name: 'Material de apoio', exact: true })).toBeVisible();
    await expect(page.locator('.essay-image').first()).toBeVisible();
    const writing = page.getByLabel('Sua redação', { exact: true });
    const text = 'Uma proposta de texto para exercitar a escrita e desenvolver os argumentos.';
    await writing.fill(text);
    await expect.poll(() => [...server.rows.values()][0]?.texto).toBe(text);
    await expect(page.getByRole('status').filter({ hasText: 'Salvo na conta' })).toBeVisible();
    await page.getByRole('button', { name: 'Receber correção por IA' }).click();
    await expect(page.getByRole('region', { name: 'Avaliação da redação' })).toContainText('65');
    await expect(writing).toHaveAttribute('readonly');
    expect(server.corrections()).toBe(1);
    await page.screenshot({ path: 'test-results/redacao-desktop.png', fullPage: true });
    await page.getByRole('button', { name: 'Escrever uma nova tentativa' }).click();
    await expect(writing).toHaveValue('');
    expect(server.rows.size).toBe(2);
    await page.getByRole('link', { name: '← Temas e minhas redações' }).click();
    await expect(page.getByRole('region', { name: 'Histórico de redações' })).toContainText('65 / 80');
    await page.goto('/desempenho');
    await expect(page.getByRole('region', { name: 'Progresso em redação UFU' })).toContainText('65 / 80');
});

test('gratuito: exige assinatura para escrever', async ({ page }) => {
    const server = await setup(page, { premium: false });
    await page.goto('/redacao/ufu');
    await expect(page.getByRole('heading', { name: 'Treino de redação é Premium' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'Escrever sobre este tema' }).first()).toBeDisabled();
    expect(server.corrections()).toBe(0);
});

test('anônimo volta à proposta depois do login', async ({ page }) => {
    await setup(page, { authenticated: false });
    await page.goto('/redacao/ufu/2026-2-situacao-a?tentativa=teste');
    await expect(page).toHaveURL(/entrar\?returnUrl=/);
    expect(new URL(page.url()).searchParams.get('returnUrl')).toBe('/redacao/ufu/2026-2-situacao-a?tentativa=teste');
});

test('mobile: falha preserva texto e permite recuperar cópia local', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    const server = await setup(page, { failCorrection: true });
    await page.goto('/redacao/ufu/2026-2-situacao-a');
    await page.getByRole('button', { name: 'Começar uma tentativa' }).click();
    const writing = page.getByLabel('Sua redação', { exact: true });
    await writing.fill('Texto preservado quando a correção demora.');
    await page.getByRole('button', { name: 'Receber correção por IA' }).click();
    await expect(page.getByRole('alert').filter({ hasText: 'demorou' })).toBeVisible();
    await expect(writing).toHaveValue('Texto preservado quando a correção demora.');
    expect([...server.rows.values()][0].texto).toBe('Texto preservado quando a correção demora.');
    await page.getByRole('button', { name: 'Material de apoio', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Material de apoio', exact: true })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
    await page.screenshot({ path: 'test-results/redacao-mobile.png', fullPage: true });
    const id = [...server.rows.keys()][0];
    await page.evaluate((id) => localStorage.setItem(`redacao:7:ufu:${id}`, 'Texto recuperado do navegador.'), id);
    await page.reload();
    await page.getByRole('button', { name: 'Recuperar texto local' }).click();
    await expect(writing).toHaveValue('Texto recuperado do navegador.');
});

test('falha anterior desaparece quando a mesma redação é corrigida com sucesso', async ({ page }) => {
    const server = await setup(page, { failCorrection: 'once' });
    await page.goto('/redacao/ufu/2026-2-situacao-a');
    await page.getByRole('button', { name: 'Começar uma tentativa' }).click();
    const writing = page.getByLabel('Sua redação', { exact: true });
    await writing.fill('Adoção exige acompanhamento e suporte às famílias.');
    const submit = page.getByRole('button', { name: 'Receber correção por IA' });
    await submit.click();
    const error = page.getByRole('alert').filter({ hasText: 'avaliação válida' });
    await expect(error).toBeVisible();
    await expect(submit).toBeEnabled();
    // Sem alterar o texto: o salvamento será pulado na segunda chamada.
    await submit.click();
    await expect(page.getByRole('region', { name: 'Avaliação da redação' })).toContainText('65');
    await expect(error).toHaveCount(0);
    await expect(writing).toHaveAttribute('readonly');
    expect(server.corrections()).toBe(2);
});

test('recuperar uma correção salva após falha de comunicação remove o alerta', async ({ page }) => {
    await setup(page, { failCorrection: 'saved' });
    await page.goto('/redacao/ufu/2026-2-situacao-a');
    await page.getByRole('button', { name: 'Começar uma tentativa' }).click();
    await page.getByLabel('Sua redação', { exact: true }).fill('Texto que foi corrigido antes da conexão cair.');
    await page.getByRole('button', { name: 'Receber correção por IA' }).click();
    await expect(page.getByRole('region', { name: 'Avaliação da redação' })).toContainText('65');
    await expect(page.getByRole('alert').filter({ hasText: 'avaliação válida' })).toHaveCount(0);
});
