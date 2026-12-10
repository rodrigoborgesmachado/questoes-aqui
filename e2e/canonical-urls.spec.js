import { test, expect } from '@playwright/test';

test('URLs públicas curtas abrem a versão completa preservando parâmetros e sem loop', async ({ page }) => {
    const prova = { Id: 31, nomeProva: 'PC RJ 2021' };
    const questao = { Id: 12674, codigoProva: 31, prova, numeroQuestao: 4, campoQuestao: '<p>Enunciado de teste</p>', respostasQuestoes: [] };
    await page.route('**/*', async (route) => {
        const url = new URL(route.request().url());
        if (url.origin === 'http://127.0.0.1:4183') return route.continue();
        if (!url.pathname.startsWith('/api/')) return route.abort();
        let object = {};
        if (url.pathname.endsWith('/prova-by-id')) object = prova;
        if (url.pathname.endsWith('/questao-by-id')) object = questao;
        if (url.pathname.endsWith('/questoes-pagged')) object = [questao];
        return route.fulfill({ json: { success: true, object, total: 1 } });
    });
    for (const [short, full] of [
        ['/provas/31', '/provas/31/pc-rj-2021'],
        ['/questoes/12674', '/questoes/12674/pc-rj-2021-questao-4'],
    ]) {
        await page.goto(`${short}?utm_source=google&inicio=2#conteudo`);
        await expect(page).toHaveURL(`http://127.0.0.1:4183${full}?utm_source=google&inicio=2#conteudo`);
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.questoesaqui.com${full}`);
        await expect(page.getByText('Enunciado de teste', { exact: true })).toBeVisible();
        await page.reload();
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', `https://www.questoesaqui.com${full}`);
        await expect(page).toHaveURL(`http://127.0.0.1:4183${full}?utm_source=google&inicio=2#conteudo`);
    }
});
