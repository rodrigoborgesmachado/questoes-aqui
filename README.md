# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

## Treino de redação UFU

O módulo autenticado `/redacao/ufu` reúne 22 propostas com filtros por tema/edição e gênero, textos motivadores, editor, salvamento automático de rascunhos e histórico paginado. A rota `/redacao/ufu/:slug?tentativa=<guid>` abre uma tentativa específica. As propostas e imagens foram aproveitadas da marca UFU do Aprova-if; uma redação exemplo não integra o pedido de avaliação.

Treinar e corrigir exige Premium no frontend e na API. O histórico próprio permanece consultável após o fim da assinatura. A avaliação por IA estima a nota UFU de 0 a 80, apresenta critérios e orientações e não constitui nota oficial. Cada nova escrita cria outra tentativa; versões corrigidas ficam preservadas. O resumo aparece na home e no desempenho, separado das questões. O módulo também aparece nos menus web/app, no guia UFU, na apresentação da plataforma e nos benefícios da assinatura.

O frontend utiliza `/api/Redacoes` com Bearer JWT SunSale. É necessário publicar a alteração correspondente na SunSaleAPI e criar a tabela antes de liberar o frontend: veja `../SunSaleAPI/docs/RedacoesHistorico.md`. O banco relaciona usuário, instituição, exame, proposta e edição, permitindo futuros corretores ENEM e de outras instituições.

O texto é salvo na API após um segundo sem digitação, com botão para salvar imediatamente. Uma cópia local por usuário/tentativa permite recuperar edições quando a conexão falha. Uma cópia local divergente exige a escolha explícita de recuperação. Em caso de conflito entre abas/dispositivos, atualize a tentativa e confira a cópia antes de enviar novamente. As rotas de prática usam `noindex` e não entram no sitemap.

Valide com `npm test`, `npm run lint` e `npx vite build`. Para os testes de navegador: `npx playwright install chromium` e `npm run test:e2e`. Os cenários de desktop/celular simulam a API e não enviam redações ao serviço real de IA.

O admin tem a seção **Redações** (`/redacoes`), com filtros por usuário, instituição, exame, proposta, edição, situação e período, além de consulta do texto, avaliação e material original. O dashboard exibe volumes de escrita e correção, usuários e notas por instituição/exame/matriz. Essas consultas usam `/api/Admin/Redacoes` e exigem administrador na API.
