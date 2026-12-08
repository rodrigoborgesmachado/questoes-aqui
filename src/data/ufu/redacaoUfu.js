const redacaoUfu = {
    lead: 'A redação vale 80 pontos, decide a classificação e pode eliminar. Veja como ela funciona no Vestibular UFU 2027-2, como é corrigida e quais temas já caíram.',
    source: 'Regras do edital do Vestibular UFU 2027-2. As informações oficiais são as publicadas pela UFU no Portal de Seleção da DIRPS.',
    editalUrl: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/3d43cb0230c4f1ab6b9700689a881ec5',
    noEssayYears: 'Nos vestibulares de 2015-2 e 2016-2 a redação não fazia parte dos cadernos da Primeira Fase.',
    facts: [
        { icon: 'calendar-event', title: 'Mesmo dia da objetiva', text: 'A redação é a Segunda Fase do vestibular, mas é feita na mesma prova da objetiva, em 04/04/2027, com 5h30 para as duas.' },
        { icon: 'funnel', title: 'Correção para 6 por vaga', text: 'Só tem a redação corrigida quem fica entre os 6 candidatos por vaga do seu curso e modalidade na prova objetiva.' },
        { icon: 'award', title: '80 pontos', text: 'A redação vale 80 pontos e entra no escore final com o peso definido para o seu curso. Ela também é o primeiro critério de desempate.' },
        { icon: 'x-octagon', title: 'Nota zero elimina', text: 'Quem tira zero na redação é eliminado do vestibular, mesmo com boa nota na objetiva.' },
    ],
    format: [
        'São 2 situações, cada uma com textos motivadores e um gênero pedido. Você escolhe uma e marca a opção na Folha de Redação.',
        'A folha tem 34 linhas e o texto precisa ter pelo menos 15.',
        'A redação definitiva é escrita com caneta esferográfica azul ou preta. O rascunho pode ser feito no caderno, mas não é corrigido.',
        'Se o gênero pedir assinatura, siga a orientação da prova e não escreva o seu nome: qualquer identificação zera a redação.',
    ],
    genres: [
        'Carta de solicitação',
        'Carta de reclamação',
        'Carta aberta',
        'Artigo de opinião',
        'Resenha crítica',
        'Relato',
    ],
    zero: [
        'Não atender à proposta temática.',
        'Não atender ao gênero pedido.',
        'Deixar a folha de redação em branco.',
        'Escrever menos de 15 linhas.',
        'Escrever o texto, no todo ou em parte, em língua estrangeira.',
        'Defender, promover ou incitar discriminação ou violação de direitos fundamentais.',
        'Copiar integralmente os textos motivadores.',
        'Assinar ou usar nome, pseudônimo ou qualquer sinal que identifique o candidato.',
    ],
    criteria: [
        { name: 'Proposta temática', points: 20 },
        { name: 'Gênero do discurso', points: 20 },
        { name: 'Leitura e compreensão dos textos motivadores, diálogo com eles e repertório cultural', points: 8 },
        { name: 'Coesão e coerência textuais', points: 20 },
        { name: 'Convenções da escrita (ortografia, pontuação, concordância e regência)', points: 12 },
    ],
    editions: [
        {
            id: 'vestibular-2026-2',
            title: 'Vestibular UFU 2026-2',
            period: '2026-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/3ac44bdb7fb0bbd5c8b3f4db0218d05e',
            proposals: [
                { situation: 'A', genre: 'Artigo de opinião', theme: 'A importância de dar suporte adequado aos adotantes para que crianças e adolescentes encontrem lares acolhedores, como integrante de uma ONG que atua na adoção.' },
                { situation: 'B', genre: 'Carta de solicitação', theme: 'Ao ministro do Meio Ambiente e Mudança do Clima, como líder de um grupo de ativistas climáticos, pedindo mais comprometimento do Brasil com a agenda climática.' },
            ],
        },
        {
            id: 'vestibular-2025-2',
            title: 'Vestibular UFU 2025-2',
            period: '2025-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/bd722d51bdd676cc03c87b2ab18b7437',
            proposals: [
                { situation: 'A', genre: 'Notícia', theme: 'Um evento climático extremo, com as suas causas e consequências.' },
                { situation: 'B', genre: 'Carta argumentativa de reclamação', theme: 'Ao secretário de saúde da sua cidade, questionando as estratégias de prevenção, mobilização e conscientização da população contra a dengue.' },
            ],
        },
        {
            id: 'vestibular-2024-2',
            title: 'Vestibular UFU 2024-2',
            period: '2024-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/3f54346a0ad0508b8829bbecff61f297',
            proposals: [
                { situation: 'A', genre: 'Texto de opinião', theme: 'O impacto do etarismo na sociedade brasileira, no mercado de trabalho e nas relações sociais.' },
                { situation: 'B', genre: 'Carta de solicitação', theme: 'À Anvisa, cobrando uma postura sobre a regulação dos alimentos ultraprocessados no Brasil.' },
            ],
        },
        {
            id: 'vestibular-2023-2',
            title: 'Vestibular UFU 2023-2',
            period: '2023-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/a7ba5241462c95541aabd6790a8072ec',
            proposals: [
                { situation: 'A', genre: 'Carta aberta', theme: 'Ao ministro da Educação, com argumentos e medidas para o enfrentamento da violência nas escolas do Brasil.' },
                { situation: 'B', genre: 'Editorial', theme: 'A criação e a regulamentação do mercado de carbono no Brasil, para o portal de uma ONG ambiental.' },
            ],
        },
        {
            id: 'vestibular-2022-2',
            title: 'Vestibular UFU 2022-2',
            period: '2022-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/cd2018beeece5fb0a71a96308e567bde',
            proposals: [
                { situation: 'A', genre: 'Carta de reclamação', theme: 'À ANS, sobre o tratamento de uma criança com Transtorno do Espectro Autista interrompido pelos altos valores de coparticipação do plano de saúde.' },
                { situation: 'B', genre: 'Texto de opinião', theme: 'O metaverso será o futuro da humanidade?' },
            ],
        },
        {
            id: 'vestibular-2021-2',
            title: 'Vestibular UFU 2021-2',
            period: '2021-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/328bcd967480c1e8e902094e0a0d97a2',
            proposals: [
                { situation: 'A', genre: 'Carta de solicitação', theme: 'Ao Ministério da Justiça, pedindo a posição do Brasil sobre as tecnologias que aumentam o potencial humano e defendendo o seu uso.' },
                { situation: 'B', genre: 'Editorial', theme: 'A implantação de cidades inteligentes como opção para resolver problemas sociais.' },
            ],
        },
        {
            id: 'vestibular-2020-2',
            title: 'Vestibular UFU 2020-2',
            period: '2020-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/533d2891bb1b332f3845f7bfd09b78ef',
            proposals: [
                { situation: 'A', genre: 'Texto de opinião', theme: 'A possibilidade de estender indefinidamente a longevidade humana.' },
                { situation: 'B', genre: 'Carta aberta', theme: 'Aos médicos do SUS, sobre os riscos de ataques cibernéticos aos dados dos pacientes e a Lei Geral de Proteção de Dados (LGPD).' },
            ],
        },
        {
            id: 'vestibular-2019-2',
            title: 'Vestibular UFU 2019-2',
            period: '2019-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/f2617d00a4f462b47ee02e168ae3273b',
            proposals: [
                { situation: 'A', genre: 'Carta de solicitação', theme: 'Ao secretário do Meio Ambiente da sua cidade, pedindo medidas para o descarte e a reciclagem de resíduos plásticos.' },
                { situation: 'B', genre: 'Texto de opinião', theme: 'O estudo das universidades Stanford e de Nova York sobre os efeitos do Facebook na vida das pessoas.' },
                { situation: 'C', genre: 'Editorial', theme: 'O direito de criar uma cópia de um ser vivo, considerando a dor e o sofrimento envolvidos no processo.' },
            ],
        },
        {
            id: 'vestibular-2018-2',
            title: 'Vestibular UFU 2018-2',
            period: '2018-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/676b58765ad419a5b7af6a959d4de341',
            proposals: [
                { situation: 'A', genre: 'Texto de opinião', theme: 'A importância, ou não, de fazer testes genéticos.' },
                { situation: 'B', genre: 'Resumo', theme: 'Reportagem sobre transfusões de sangue de jovens para recuperar a sensação de juventude.' },
                { situation: 'C', genre: 'Carta aberta', theme: 'A posição da sua comunidade sobre a cobrança de franquias pelos planos de saúde.' },
            ],
        },
        {
            id: 'vestibular-2017-2',
            title: 'Vestibular UFU 2017-2',
            period: '2017-2',
            url: 'https://www.portalselecao.ufu.br/servicos/arquivo_administrativo/download/c900ced7451da79502d29aa37ebb7b60',
            proposals: [
                { situation: 'A', genre: 'Relato', theme: 'Em primeira pessoa, a sua vida como sobrevivente no Brasil depois de uma catástrofe que acabou com o mundo como você o conhecia.' },
                { situation: 'B', genre: 'Carta argumentativa', theme: 'Ao ministro da Saúde, criticando a “criação” de novas doenças e a medicalização de situações antes tidas como normais.' },
            ],
        },
    ],
};

export default redacaoUfu;
