# Simulator Tech Repair

Simulador 3D de assistência técnica de computadores e celulares. Você gerencia a oficina,
conserta equipamentos peça por peça na bancada, atende clientes e reinveste o lucro em
ferramentas e melhorias.

**Jogue online:** [https://simulatortechrepair.vercel.app](https://simulatortechrepair.vercel.app)

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Three.js](https://img.shields.io/badge/Three.js-R3F-000000?logo=three.js&logoColor=white)
![Zustand](https://img.shields.io/badge/Zustand-5-2D3748)
![Tailwind](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
[![CI](https://github.com/On11zeStudios/SimulatorTechRepair/actions/workflows/ci.yml/badge.svg)](https://github.com/On11zeStudios/SimulatorTechRepair/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-2ed47a.svg)](LICENSE)

## Visão geral

O jogo combina uma cena 3D interativa (React Three Fiber) com um HUD de gestão em DOM/Tailwind.
O jogador recebe ordens de serviço, abre o gabinete ou o celular, diagnostica falhas, troca peças,
limpa poeira e devolve o equipamento funcionando. No fim do dia, um balanço financeiro mostra
receita, despesas, aluguel e lucro.

## Principais mecânicas

- **Bancada 3D interativa** para PCs e smartphones: parafusos, tampas, placa-mãe, bateria,
  conector USB-C, tela, poeira e instalação de peças pelo inventário.
- **Atendimento automático de clientes**: fila na recepção, maleta de transporte, ordem de
  serviço e pagamento ao concluir o reparo.
- **Loja de peças e inventário** com peças de PC e de celular.
- **Upgrades permanentes**: parafusadeira elétrica, soprador de ar, expansão da recepção e
  ferramentas de precisão.
- **Ciclo diário** das 08:00 às 18:00 com relógio, encerramento de expediente e balanço
  financeiro (aluguel e energia incluídos).
- **Letreiro personalizável** com o nome da oficina editável no HUD e na pausa.
- **Rádio lo-fi procedural** (Web Audio API) com três faixas e controles no HUD.
- **Livro-caixa** detalhado com receitas, despesas e resultado.
- **Progressão por reputação** (níveis 1 a 5) e ordens que escalam com a oficina.
- **Persistência local** do progresso (Zustand `persist` + `localStorage`, save versionado).

## Screenshots / Demonstração

| Tela | Arquivo |
|---|---|
| Oficina na visão Loja | `docs/screenshots/oficina-loja.png` |
| Bancada 3D — PC aberto | `docs/screenshots/bancada-pc.png` |
| Bancada 3D — Smartphone | `docs/screenshots/bancada-smartphone.png` |
| HUD e gestão | `docs/screenshots/hud.png` |

> As imagens ficam em `docs/screenshots/`. Até serem adicionadas, a tabela serve como guia de captura.
> A demonstração ao vivo está em [simulatortechrepair.vercel.app](https://simulatortechrepair.vercel.app).

## Stack tecnológica

| Camada | Tecnologia |
|---|---|
| UI | React 19 + Tailwind CSS v4 |
| Build/dev server | Vite 8 + pnpm |
| 3D | Three.js + React Three Fiber + Drei |
| Estado global | Zustand 5 (slices + persist) |
| Áudio | Web Audio API (SFX e rádio sintetizados, sem arquivos externos) |
| Linguagem | JavaScript puro (`.js` / `.jsx`) |

## Como rodar localmente

Pré-requisitos: Node.js 20+ e pnpm.

```bash
pnpm install     # instala as dependências
pnpm dev         # servidor de desenvolvimento (http://localhost:5173)
pnpm build       # build de produção em dist/
pnpm preview     # pré-visualiza o build
pnpm lint        # oxlint
pnpm test        # testes unitários (Vitest)
pnpm format      # formata com Prettier
pnpm format:check # verifica a formatação
```

## Estrutura do projeto

```text
src/
├── components/
│   ├── 3d/          # cena, dispositivos, oficina e personagens (R3F)
│   └── ui/          # HUD, painéis e modais (DOM + Tailwind)
├── hooks/           # hooks de fluxo (relógio, rádio, spawner de clientes)
├── models/          # catálogo de peças, dispositivos, progressão e regras
├── store/           # Zustand: slices e persistência
├── utils/           # funções puras, texturas procedurais, áudio e validação
├── App.jsx
└── main.jsx
```

## Documentação

| Documento | Conteúdo |
|---|---|
| [Arquitetura](docs/arquitetura.md) | Camadas, pastas e gerenciamento de estado |
| [Branding](docs/branding.md) | Design system do HUD |
| [Requisitos](docs/requisitos.md) | Escopo do MVP |
| [GDD Core](docs/gdd-core.md) | Core loop e interação 3D |
| [Roadmap](docs/roadmap.md) | Fases de desenvolvimento |
| [Checklist](docs/checklist.md) | Entregas por fase |
| [Plano Android APK](docs/mobile-apk-plan.md) | Empacotamento Android com Capacitor |
| [Padrões](docs/standards/naming-conventions.md) | Nomenclatura e organização de código |

## Deploy

O projeto é publicado na Vercel como SPA estática:

- `vercel.json` faz o rewrite de rotas para `index.html`.
- Assets em `/assets/*` recebem cache imutável de 1 ano.
- Headers de segurança básicos (`nosniff` e `strict-origin-when-cross-origin`).

## Licença

Distribuído sob a licença MIT. Veja [LICENSE](LICENSE).

Copyright (c) 2026 Davi Ferreira.

## Autor

**Davi Ferreira** · [LinkedIn](https://www.linkedin.com/in/davirobertoferreira/)
