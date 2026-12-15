# Portfólio — Maxsuel Einstein

[English version](README.md)

Este repositório contém meu portfólio pessoal como desenvolvedor de software. O site apresenta minha trajetória profissional, foco técnico, experiências e projetos pessoais de forma direta, responsiva e acessível.

O conteúdo principal foi estruturado em inglês porque estou me preparando para buscar oportunidades internacionais. O site também oferece uma opção em português, com a preferência do visitante salva localmente para acessos futuros.

## Sobre O Site

- Portfólio estático desenvolvido com HTML, CSS e JavaScript.
- Conteúdo principal em inglês com alternância para português.
- Preferência de idioma persistida em `localStorage`.
- Layout do arquivo "ME" no Figma, com versões para desktop, tablet e celular.
- Hero "Pixel City": um boot de terminal, uma cidade noturna pixelada cuja foto real o ponteiro revela, e um botão TEST que roda uma suíte simulada e ilumina a cidade inteira por alguns segundos.
- Animações da documentação do Figma: janela de código sendo digitada, contadores de métricas, parallax no scroll, vídeos em loop dos projetos, a cabeça do Einstein no contato e o nome que se decodifica no rodapé. Todas respeitam `prefers-reduced-motion`.
- Imagens WebP responsivas e vídeos MP4 leves (720 px e 480 px), carregados só quando entram na tela.
- Seções de apresentação, trajetória, experiência, projetos e contato.

## Desenvolvimento

- `npm test` roda a suíte de testes (test runner nativo do Node, sem dependências).
- `python scripts/build-assets.py` gera de novo `assets/img` e `assets/video` a partir dos exports do Figma e do Magnific em `assets-src/` (fora do git). Precisa de Pillow e ffmpeg.
- `python scripts/build-product-pages.py` gera de novo as páginas dos produtos (`/prumo/`, `/stratega/`, `/rende/`, `/cuponomia/`, `/dockyard/`) e os textos EN/PT a partir de `content/products/*.json`. Edite o JSON, não as páginas geradas.
- `python scripts/build-og-images.py` gera as imagens de compartilhamento (`assets/og/*.jpg`, 1200x630) a partir de `scripts/og/template.html`, com o Chrome sem janela. Rode depois de mudar o título ou os números de uma página.
- Qualquer servidor estático serve para ver localmente, por exemplo `python -m http.server`.

## Foco Profissional

- Arquitetura de sistemas: camadas, contratos de API que evoluem sem quebrar cliente, isolamento de dados e SaaS multi-tenant.
- Desenvolvimento com agentes de IA: especificação, plano, TDD, subagentes e revisão adversarial, com o contexto do projeto escrito para agentes.
- Regras de arquitetura transformadas em testes, além de testes de contrato, CI/CD e análise estática.
- A linguagem é ferramenta: projetos publicados em PHP, TypeScript, Java e Rust.

## Projetos

**Prumo** é um produto de finanças pessoais que nasceu do Stratega, do Rende e de um fork do Recta (open source) e virou projeto próprio, com novo nome: importação de extratos (OFX, CSV, XLSX), Open Finance via Pluggy, carteira de investimentos, app Android com atualização pelo ar e backup diário criptografado no GitHub Actions.

- Demonstração (dados fictícios): [prumo.maxsueleinstein.dev/demo](https://prumo.maxsueleinstein.dev/demo)
- Página do produto: [maxsueleinstein.dev/prumo](https://maxsueleinstein.dev/prumo/)
- Repositório Back-end: [github.com/maxeinstein-dev/prumo-backend](https://github.com/maxeinstein-dev/prumo-backend)
- Repositório Front-end: [github.com/maxeinstein-dev/prumo-frontend](https://github.com/maxeinstein-dev/prumo-frontend)

**Stratega** é uma API de planejamento financeiro em Java e Spring Boot com arquitetura hexagonal: carteiras multimoeda, dashboards, metas, despesas em grupo e lançamentos recorrentes.

- Página do produto: [maxsueleinstein.dev/stratega](https://maxsueleinstein.dev/stratega/)
- Repositório Back-end: [github.com/maxeinstein-dev/Stratega](https://github.com/maxeinstein-dev/Stratega)
- Repositório Front-end: [github.com/maxeinstein-dev/Stratega-Front](https://github.com/maxeinstein-dev/Stratega-Front)

**Rende** é um comparador de investimentos: renda fixa líquida de imposto nos cenários do Boletim Focus, carteira, objetivos de renda mensal e renda variável com dados de mercado da brapi, no Cloudflare Pages Functions com Workers KV.

- Aplicação online: [rende.maxsueleinstein.dev](https://rende.maxsueleinstein.dev/)
- Página do produto: [maxsueleinstein.dev/rende](https://maxsueleinstein.dev/rende/)
- Repositório: [github.com/maxeinstein-dev/onde-investir](https://github.com/maxeinstein-dev/onde-investir)

**Cuponomia** é uma plataforma de cupons orientada a eventos, com serviços separados de gestão e validação de checkout, eventos Kafka, bancos independentes, exemplos no Swagger e um guia demo para avaliação técnica.

- Página do produto: [maxsueleinstein.dev/cuponomia](https://maxsueleinstein.dev/cuponomia/)
- Repositório: [github.com/maxeinstein-dev/Cuponomia](https://github.com/maxeinstein-dev/Cuponomia)
- Guia demo: [Cuponomia demo guide](https://github.com/maxeinstein-dev/Cuponomia/blob/master/docs/DEMO_GUIDE.md)

**Dockyard** é um app desktop para Windows em Rust, Tauri 2 e React que ocupa o lugar da barra de tarefas, com decisões registradas em ADRs e instalador no GitHub Releases.

- Página do produto: [maxsueleinstein.dev/dockyard](https://maxsueleinstein.dev/dockyard/)
- Repositório: [github.com/maxeinstein-dev/Dockyard](https://github.com/maxeinstein-dev/Dockyard)

## Contato

- LinkedIn: [linkedin.com/in/maxsuel-einstein](https://linkedin.com/in/maxsuel-einstein)
- GitHub: [github.com/maxeinstein-dev](https://github.com/maxeinstein-dev)
- E-mail: [maxsueleinstein.dev@gmail.com](mailto:maxsueleinstein.dev@gmail.com)
