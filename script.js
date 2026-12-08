const STORAGE_KEY = 'portfolio-language';
const DEFAULT_LANGUAGE = 'en';

const translations = {
  en: {
    htmlLang: 'en',
    title: 'Maxsuel Einstein — Software Developer',
    description: 'Portfolio of Maxsuel Einstein, a software developer focused on system architecture and AI-driven development: multi-tenant SaaS, APIs, TDD and published projects in PHP, TypeScript, Java and Rust.',
    skipLink: 'Skip to content',
    brandLabel: 'Go to the beginning',
    navLabel: 'Primary navigation',
    languageSelector: 'Language selector',
    navAbout: 'About',
    navExperience: 'Experience',
    navProjects: 'Projects',
    navContact: 'Contact',
    menuButton: 'Menu',
    heroEyebrow: 'Software · Architecture · AI-driven development',
    heroTitleBefore: 'Solid code, from',
    heroTitleEmphasis: 'domain',
    heroTitleAfter: 'to interface.',
    heroText: 'I am Maxsuel Einstein, a software developer with Full Stack experience. My work is the design of the system: layers, API contracts, data isolation and tests that hold the rules. I build with AI agents through a process that keeps quality under control, and I treat the language as a tool, with projects shipped in PHP, TypeScript, Java and Rust.',
    heroPrimary: 'Explore projects',
    heroSecondary: 'More about me',
    heroPanelLabel: 'Professional summary',
    codeFocusArchitecture: '"Architecture"',
    codeFocusAi: '"AI-driven development"',
    codeFocusQuality: '"Tests that hold the rules"',
    heroCaption: 'Aracaju, Brazil · open to the world',
    aboutIndex: '02 / ABOUT',
    aboutTitle: 'I build software with more than the next delivery in mind.',
    aboutParagraphOne: 'My path started in web development and evolved into Full Stack work. I have worked on custom systems, educational platforms, and a legacy construction management system, using PHP, Laravel, MySQL, and business rules processed through stored procedures.',
    aboutParagraphTwo: 'Today my focus is the big picture: how the system is split, what each layer is allowed to do and how it evolves without breaking whoever depends on it. I develop with AI agents in a fixed cycle of spec, plan, TDD and adversarial review, with context and skills written to work across tools and LLMs, and I turn architecture rules into tests so they cannot come back in silence.',
    skillsLabel: 'Technologies and skills',
    skillContext: 'Context engineering',
    skillAiAgents: 'AI agents',
    skillSpecDriven: 'Spec-driven development',
    experienceIndex: '03 / EXPERIENCE',
    experienceTitle: 'Experience across both sides of the application.',
    alfamaPeriod: '2024 — present',
    fullStackRole: 'Full Stack Developer',
    alfamaDescription: 'Lead developer of SGW, a multi-tenant SaaS platform (headless CMS and back-office) that powers the websites of four industry-sector organizations and a real estate client. Built with AI agents in a spec, plan, TDD and review cycle: about 3,950 commits in four months, test coverage raised to 92.6% on the API and 91.8% on the front-end, from 2,566 automated tests at the end of the first phase to 13,358 today, 91 API operations documented in OpenAPI and the legacy content migrated with the real dumps as load tests (up to 1,393 media files per portal, images optimized from 1.3 GB to 230 MB). I also created the team skills package for AI agents, reusable across LLMs, and a multi-agent flow (PM, Dev, Reviewer and QA) on OpenBot that builds WordPress sites from Figma.',
    internRole: 'Software Development Intern',
    innovatechDescription: 'Maintenance of a legacy construction management system, Back-end work with PHP 7 and MySQL, and creation of stored procedures for business rules and complex data flows.',
    educazRole: 'Full Stack Developer',
    educazDescription: 'Maintenance of educational platforms, bug fixing, and Back-end development with PHP, Laravel, and SQL databases.',
    projectsIndex: '04 / PROJECTS',
    projectsTitle: 'Personal projects',
    projectsIntro: 'What I build outside work, published and in use. Each one exercises a different architecture.',
    projectStatus: 'Product page',
    projectType: 'Hexagonal architecture',
    strategaDescription: 'A financial planning API with multi-currency wallets, dashboards, savings goals, group expenses with suggested settlement transfers and recurring entries, keeping the domain apart from the framework.',
    technologiesLabel: 'Technologies',
    architectureSkill: 'Architecture',
    strategaLinksLabel: 'Stratega project links',
    liveAppLink: 'Live app',
    backendRepoLink: 'Back-end repo',
    frontendRepoLink: 'Front-end repo',
    cuponomiaStatus: 'Product page',
    cuponomiaType: 'Event-driven microservices',
    cuponomiaDescription: 'A coupon platform split into management and checkout validation services, each with its own database, Kafka events keeping a local projection and coupon rules isolated from Spring and persistence. Swagger examples ready for hands-on review.',
    cuponomiaLinksLabel: 'Cuponomia project links',
    githubRepoLink: 'GitHub repo',
    demoGuideLink: 'Demo guide',
    prumoStatus: 'In daily use',
    prumoType: 'Personal finance product',
    prumoDescription: 'A personal finance product that grew out of Stratega, Rende and a fork of the open source Recta into a project of its own, with a new name: OFX, CSV and XLSX statement import with deduplication, Open Finance via Pluggy, an investment portfolio, an Android app with over-the-air updates, more than 7,000 automated tests (API and app) and a public demo with fictitious data.',
    prumoLinksLabel: 'Prumo project links',
    liveDemoLink: 'Live demo',
    dockyardStatus: 'Release 1.1.1',
    dockyardType: 'Desktop app',
    dockyardDescription: 'A Windows desktop app that takes the place of the taskbar, with pinned apps, live previews, workspaces, widgets and a launcher. 12 ADRs, 34 specs, end-to-end tests and signed automatic updates.',
    dockyardLinksLabel: 'Dockyard project links',
    productPageLink: 'Product page',
    rendeStatus: 'Live',
    rendeType: 'Investment comparator',
    rendeDescription: 'Compares fixed income net of tax under the Focus bulletin scenarios, with a portfolio view, monthly income goals and stocks with market data from brapi. Runs on Cloudflare Pages Functions with Workers KV.',
    rendeLinksLabel: 'Rende project links',
    contactIndex: '05 / CONTACT',
    contactTitle: 'Shall we build something worth using?',
    contactText: 'I am open to conversations about software architecture, AI-driven development and new opportunities.',
    emailButton: 'Send email',
    footerText: 'Designed and developed with intention.'
  },
  'pt-BR': {
    htmlLang: 'pt-BR',
    title: 'Maxsuel Einstein — Desenvolvedor de Software',
    description: 'Portfólio de Maxsuel Einstein, desenvolvedor de software com foco em arquitetura de sistemas e desenvolvimento com IA, e experiência Full Stack.',
    skipLink: 'Ir para o conteúdo',
    brandLabel: 'Ir para o início',
    navLabel: 'Navegação principal',
    languageSelector: 'Seletor de idioma',
    navAbout: 'Sobre',
    navExperience: 'Experiência',
    navProjects: 'Projetos',
    navContact: 'Contato',
    menuButton: 'Menu',
    heroEyebrow: 'Software · Arquitetura · Desenvolvimento com IA',
    heroTitleBefore: 'Código sólido, do',
    heroTitleEmphasis: 'domínio',
    heroTitleAfter: 'à interface.',
    heroText: 'Sou Maxsuel Einstein, desenvolvedor de software com experiência Full Stack. Meu trabalho é o desenho do sistema: camadas, contratos de API, isolamento de dados e testes que seguram as regras. Desenvolvo com agentes de IA num processo que mantém a qualidade sob controle, e trato a linguagem como ferramenta, com projetos publicados em PHP, TypeScript, Java e Rust.',
    heroPrimary: 'Conhecer projetos',
    heroSecondary: 'Mais sobre mim',
    heroPanelLabel: 'Resumo profissional',
    codeFocusArchitecture: '"Arquitetura"',
    codeFocusAi: '"Desenvolvimento com IA"',
    codeFocusQuality: '"Testes que seguram as regras"',
    heroCaption: 'Aracaju, Brasil · aberto ao mundo',
    aboutIndex: '02 / SOBRE',
    aboutTitle: 'Desenvolvo software pensando além da próxima entrega.',
    aboutParagraphOne: 'Minha trajetória começou no desenvolvimento web e evoluiu para uma atuação Full Stack. Já trabalhei com sistemas personalizados, plataformas educacionais e um sistema legado de gestão de obras, atuando com PHP, Laravel, MySQL e regras de negócio processadas por procedures.',
    aboutParagraphTwo: 'Hoje meu foco é a visão do todo: como o sistema se divide, o que cada camada pode fazer e como ele evolui sem quebrar quem depende dele. Desenvolvo com agentes de IA num ciclo fixo de especificação, plano, TDD e revisão adversarial, com contexto e skills escritos para servir a qualquer ferramenta ou LLM, e transformo regras de arquitetura em testes para que não voltem em silêncio.',
    skillsLabel: 'Tecnologias e competências',
    skillContext: 'Engenharia de contexto',
    skillAiAgents: 'Agentes de IA',
    skillSpecDriven: 'Desenvolvimento guiado por spec',
    experienceIndex: '03 / EXPERIÊNCIA',
    experienceTitle: 'Experiência nos dois lados da aplicação.',
    alfamaPeriod: '2024 — atual',
    fullStackRole: 'Desenvolvedor Full Stack',
    alfamaDescription: 'Desenvolvedor principal do SGW, plataforma SaaS multi-tenant (CMS headless e back-office) que alimenta os sites de quatro entidades do setor industrial e de um cliente do setor imobiliário. Construída com agentes de IA num ciclo de especificação, plano, TDD e revisão: cerca de 3.950 commits em quatro meses, cobertura de testes elevada para 92,6% na API e 91,8% no frontend, de 2.566 testes automatizados no fim da primeira fase para 13.358 hoje, 91 operações da API documentadas em OpenAPI e o acervo legado migrado com os dumps reais como teste de carga (até 1.393 mídias por portal, imagens otimizadas de 1,3 GB para 230 MB). Também criei o pacote de skills do time para agentes de IA, reaproveitável em outras LLMs, e um fluxo multiagente (PM, Dev, Revisor e QA) no OpenBot que produz sites WordPress a partir do Figma.',
    internRole: 'Estagiário de Desenvolvimento de Software',
    innovatechDescription: 'Manutenção de sistema legado de gestão de obras, atuação no Back-end com PHP 7 e MySQL e criação de procedures para regras de negócio e dados complexos.',
    educazRole: 'Desenvolvedor Full Stack',
    educazDescription: 'Manutenção de plataformas educacionais, resolução de bugs e desenvolvimento Back-end com PHP, Laravel e banco de dados SQL.',
    projectsIndex: '04 / PROJETOS',
    projectsTitle: 'Projetos pessoais',
    projectsIntro: 'O que construo fora do trabalho, publicado e em uso. Cada um exercita uma arquitetura diferente.',
    projectStatus: 'Página do produto',
    projectType: 'Arquitetura hexagonal',
    strategaDescription: 'API de planejamento financeiro com carteiras multimoeda, dashboards, metas, despesas em grupo com sugestão de transferências para quitar dívidas e lançamentos recorrentes, com o domínio separado do framework.',
    technologiesLabel: 'Tecnologias',
    architectureSkill: 'Arquitetura',
    strategaLinksLabel: 'Links do projeto Stratega',
    liveAppLink: 'Aplicação online',
    backendRepoLink: 'Repo Back-end',
    frontendRepoLink: 'Repo Front-end',
    cuponomiaStatus: 'Página do produto',
    cuponomiaType: 'Microsserviços orientados a eventos',
    cuponomiaDescription: 'Plataforma de cupons dividida entre serviços de gestão e de validação de checkout, cada um com seu banco, eventos Kafka mantendo uma projeção local e regras de cupom isoladas do Spring e da persistência. Exemplos no Swagger prontos para avaliação prática.',
    cuponomiaLinksLabel: 'Links do projeto Cuponomia',
    githubRepoLink: 'Repo GitHub',
    demoGuideLink: 'Guia demo',
    prumoStatus: 'Em uso diário',
    prumoType: 'Produto de finanças pessoais',
    prumoDescription: 'Produto de finanças pessoais que nasceu do Stratega, do Rende e de um fork do Recta (open source) e virou projeto próprio, com novo nome: importação de extratos OFX, CSV e XLSX com deduplicação, Open Finance via Pluggy, carteira de investimentos, app Android com atualização pelo ar, mais de 7 mil testes automatizados (API e app) e uma demonstração pública com dados fictícios.',
    prumoLinksLabel: 'Links do projeto Prumo',
    liveDemoLink: 'Demonstração',
    dockyardStatus: 'Versão 1.1.1',
    dockyardType: 'App desktop',
    dockyardDescription: 'App desktop para Windows que ocupa o lugar da barra de tarefas, com apps fixados, prévias ao vivo, espaços de trabalho, widgets e lançador. 12 ADRs, 34 specs, testes de ponta a ponta e atualização automática assinada.',
    dockyardLinksLabel: 'Links do projeto Dockyard',
    productPageLink: 'Página do produto',
    rendeStatus: 'No ar',
    rendeType: 'Comparador de investimentos',
    rendeDescription: 'Compara renda fixa líquida de imposto nos cenários do Boletim Focus, com carteira, objetivos de renda mensal e renda variável com dados de mercado da brapi. Roda no Cloudflare Pages Functions com Workers KV.',
    rendeLinksLabel: 'Links do projeto Rende',
    contactIndex: '05 / CONTATO',
    contactTitle: 'Vamos construir algo que valha a pena usar?',
    contactText: 'Estou aberto a conversar sobre arquitetura de software, desenvolvimento com IA e novas oportunidades.',
    emailButton: 'Enviar e-mail',
    footerText: 'Projetado e desenvolvido com intenção.'
  }
};

const menuButton = document.querySelector('.menu-button');
const menu = document.querySelector('#menu');
const languageButtons = document.querySelectorAll('[data-lang]');

const readStoredLanguage = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

const storeLanguage = (language) => {
  try {
    localStorage.setItem(STORAGE_KEY, language);
  } catch {
    // Private browsing or storage restrictions should not break language switching.
  }
};

const getDictionary = (language) => translations[language] || translations[DEFAULT_LANGUAGE];

const applyLanguage = (language, shouldPersist = true) => {
  const dictionary = getDictionary(language);
  const resolvedLanguage = translations[language] ? language : DEFAULT_LANGUAGE;
  const description = document.querySelector('meta[name="description"]');

  document.documentElement.lang = dictionary.htmlLang;
  document.title = dictionary.title;
  if (description) {
    description.setAttribute('content', dictionary.description);
  }

  document.querySelectorAll('[data-i18n]').forEach((element) => {
    const key = element.dataset.i18n;
    if (dictionary[key]) {
      element.textContent = dictionary[key];
    }
  });

  document.querySelectorAll('[data-i18n-aria-label]').forEach((element) => {
    const key = element.dataset.i18nAriaLabel;
    if (dictionary[key]) {
      element.setAttribute('aria-label', dictionary[key]);
    }
  });

  languageButtons.forEach((button) => {
    const active = button.dataset.lang === resolvedLanguage;
    button.setAttribute('aria-pressed', String(active));
  });

  if (shouldPersist) {
    storeLanguage(resolvedLanguage);
  }
};

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') === 'true';
  menuButton.setAttribute('aria-expanded', String(!open));
  menu.classList.toggle('open', !open);
});

menu.addEventListener('click', (event) => {
  if (event.target.closest('a')) {
    menuButton.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
  }
});

languageButtons.forEach((button) => {
  button.addEventListener('click', () => {
    applyLanguage(button.dataset.lang);
  });
});

document.querySelector('#year').textContent = new Date().getFullYear();
const storedLanguage = readStoredLanguage();
applyLanguage(storedLanguage || DEFAULT_LANGUAGE, Boolean(storedLanguage));
