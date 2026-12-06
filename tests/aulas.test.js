import test from 'node:test';
import assert from 'node:assert/strict';
import { aulaPath, aulasPath, aulaVista, AULAS_VISTAS_KEY, lerAulasVistas, marcarAulaVista, videoEmbedUrl } from '../src/utils/aulas.js';

const criarStorage = (inicial = {}) => {
    const dados = { ...inicial };
    return {
        getItem: (chave) => dados[chave] ?? null,
        setItem: (chave, valor) => { dados[chave] = valor; },
    };
};

test('aula paths hang under the prova', () => {
    assert.equal(aulasPath(12), '/provas/12/aulas');
    assert.equal(aulaPath(12, 5), '/provas/12/aulas/5');
});

test('youtube and vimeo links become embeddable urls', () => {
    assert.equal(videoEmbedUrl('https://www.youtube.com/watch?v=abc_12-X&t=10'), 'https://www.youtube-nocookie.com/embed/abc_12-X');
    assert.equal(videoEmbedUrl('https://youtu.be/abc123'), 'https://www.youtube-nocookie.com/embed/abc123');
    assert.equal(videoEmbedUrl('https://m.youtube.com/shorts/abc123'), 'https://www.youtube-nocookie.com/embed/abc123');
    assert.equal(videoEmbedUrl('https://www.youtube.com/embed/abc123'), 'https://www.youtube-nocookie.com/embed/abc123');
    assert.equal(videoEmbedUrl('https://vimeo.com/76979871'), 'https://player.vimeo.com/video/76979871');
});

test('other links are not embedded', () => {
    assert.equal(videoEmbedUrl('https://exemplo.com/video.mp4'), null);
    assert.equal(videoEmbedUrl('https://www.youtube.com/watch'), null);
    assert.equal(videoEmbedUrl('https://www.youtube.com/watch?v=<script>'), null);
    assert.equal(videoEmbedUrl('não é link'), null);
    assert.equal(videoEmbedUrl(null), null);
});

test('watched aulas are kept once per prova and tema', () => {
    const storage = criarStorage();
    assert.deepEqual(lerAulasVistas(storage), []);

    marcarAulaVista(storage, 12, 5);
    marcarAulaVista(storage, 12, 5);
    const vistas = marcarAulaVista(storage, 13, 5);

    assert.deepEqual(vistas, ['12-5', '13-5']);
    assert.equal(aulaVista(lerAulasVistas(storage), 12, 5), true);
    assert.equal(aulaVista(lerAulasVistas(storage), 12, 6), false);
});

test('invalid stored progress is ignored', () => {
    assert.deepEqual(lerAulasVistas(criarStorage({ [AULAS_VISTAS_KEY]: '{quebrado' })), []);
    assert.deepEqual(lerAulasVistas(criarStorage({ [AULAS_VISTAS_KEY]: '{"a":1}' })), []);
});
