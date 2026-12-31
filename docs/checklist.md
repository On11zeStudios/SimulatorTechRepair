# Checklist do Projeto

> Acompanhamento das fases. Fonte de verdade do que foi entregue; o `roadmap.md` guarda o plano
> original e pode ser ajustado conforme o escopo evolui.

## Fase 0 — Setup, documentação e boilerplate ✅

- [x] Vite + React em JavaScript puro (`.js` / `.jsx`)
- [x] Tailwind CSS v4 com tokens do design system
- [x] Estrutura de pastas (`components/3d`, `components/ui`, `models`, `store`, `utils`)
- [x] Store Zustand em slices com persistência versionada
- [x] Documentos de arquitetura, branding, requisitos, GDD e roadmap

## Fase 1 — Cena 3D e câmera ✅

- [x] Canvas R3F com luzes, sombras e piso
- [x] Bancada e torre placeholder em primitivas
- [x] OrbitControls com limites de órbita, zoom e pan
- [x] HUD sobreposto sem bloquear a cena

## Fase 2 — HUD, Zustand e core loop ✅

- [x] Fila de recepção com ordens mock
- [x] Aceitar ordem → dispositivo na bancada (`stage: repairing`)
- [x] Concluir ordem → pagamento, extrato e bancada liberada
- [x] Painel da bancada e caixa em tempo real
- [x] Save versionado com migração

## Fase 3 — Interação 3D ✅

- [x] Picking por mesh com hover via `useRef` (sem re-render)
- [x] Parafusos removíveis, tampa lateral e armazenamento interno
- [x] Regras: remover peça só com a tampa aberta
- [x] Inventário no HUD com instalação de peças
- [x] `validateRepair` bloqueando devolução incompleta

## Fase 4 — Economia, limpeza e polimento ✅

- [x] Loja de peças (`PartsStoreModal`) com compra e feedback de saldo
- [x] `buyPart` debitando caixa, registrando extrato e repondo estoque
- [x] Representação visual de poeira proporcional ao nível
- [x] Limpeza com ar comprimido (`cleanDevice`) e validação de ordens de limpeza
- [x] Efeitos sonoros procedurais (Web Audio API, sem assets)
- [x] Preferência de som persistida no `shopSlice`
- [x] Migração de save v3 e validação headless do fluxo

**Divergências registradas:** upgrades de ferramentas/bancada e os playtests de balanceamento
foram movidos para o backlog pós-MVP. O áudio foi implementado com Web Audio procedural em vez de
`Howler`.

## Fase 5 — Persistência e progressão

### Persistência

- [x] Persistir economia (saldo e extrato), inventário, loja (configurações, reputação, nível, som) e histórico de ordens concluídas
- [x] Não persistir `benchSlice` nem `uiSlice`
- [x] Bancada inicia limpa (`stage: 'idle'`, `device: null`) ao abrir o jogo
- [x] Migração de save v4 descartando bancada e ordem ativa

### Progressão

- [x] Reputação e Nível da Oficina (1–5) no `shopSlice`
- [x] Nível evolui conforme reparos concluídos
- [x] Gerador de ordens escala por nível (1 defeito no início, múltiplos defeitos e pagamentos maiores nos níveis altos)
- [x] HUD superior com nível e barra/contador para o próximo nível

### Tela inicial, pausa e reset

- [x] Overlay de tela inicial ao abrir o jogo
- [x] `Esc` abre/fecha a pausa quando nenhum modal está aberto
- [x] Continuar mantém o progresso salvo
- [x] Nova Oficina com confirmação, resetando slices e `localStorage`
- [x] Som Ativado/Mudo sincronizado com `shop.soundEnabled`

### Validação

- [x] Teste CDP: concluir reparo, subir nível, recarregar e confirmar persistência com bancada limpa
- [x] Teste CDP: abrir pausa com `Esc` e executar reset
- [x] `pnpm lint` e `pnpm build` sem erros

## Fase 6 — Oficina 3D, clientes automáticos e upgrades permanentes

### Cenário e câmera

- [x] `WorkshopRoom`: piso, paredes, vitrine frontal de vidro, porta, teto e luminárias LED
- [x] Recepção, estantes de estoque, pôsteres e caixas organizadoras low-poly
- [x] Bancada e torre preservadas com iluminação de precisão
- [x] `cameraMode` (`bench` / `shop`) no `uiSlice`
- [x] `CameraRig` com transição por lerp em `useFrame` (sem re-render)
- [x] Atalhos `C` / `Tab` e botão “Visão” no HUD

### Clientes automáticos

- [x] Botão manual “+ Gerar Cliente” removido
- [x] `useCustomerSpawner`: chegada a cada 20–35 s, respeitando pausa e reputação
- [x] Limite da fila respeitado pelo `addOrder`
- [x] `CustomerQueue3D` com avatares low-poly coloridos por cliente
- [x] Animação de entrada pela porta até a posição na fila

### Upgrades permanentes

- [x] Catálogo `models/upgrades.js` com 4 upgrades data-driven
- [x] `shop.upgrades` como mapa de níveis + `buyUpgrade` com débito e toasts
- [x] `UpgradesModal` no design system + botão “Upgrades” no HUD
- [x] Parafusadeira Elétrica: remove/recoloca os 4 parafusos de uma vez
- [x] Soprador de Ar: limpeza instantânea + 15% de bônus em ordens de limpeza
- [x] Expansão da Recepção: fila 3 → 5 → 7
- [x] Ferramentas de Precisão: +3 de reputação por reparo e destaque do slot defeituoso
- [x] Persistência v5 com migração da lista antiga de upgrades

### Validação

- [x] Teste CDP: cliente nasce sozinho, avatar na recepção e câmera alternando
- [x] Teste CDP: compra da parafusadeira, débito, persistência e remoção dos 4 parafusos com 1 clique
- [x] Teste CDP: fila limitada em 3 e expandida para 5 após `queueCapacity`
- [x] Teste CDP: bônus de 15% do soprador em ordem de limpeza
- [x] Reload preservando upgrades, caixa e nível, com bancada limpa
- [x] `pnpm lint` e `pnpm build` sem erros

## Fase 7 — Multi-dispositivo: smartphones na bancada

### Modelos e catálogo

- [x] `models/devices.js` com os tipos `pc` e `smartphone` e helpers de acesso
- [x] Peças de celular no catálogo: `screen-oled`, `battery-liion`, `charging-port`
- [x] Campo `category` (PC/Celular) nas peças e estoque inicial de celular
- [x] Badges de categoria no inventário e na loja de peças

### Bancada 3D

- [x] `SmartphoneDevice` com chassi deitado, tela frontal e 2 parafusos pentalobe
- [x] Tela como acesso principal: só abre com os parafusos soltos
- [x] Rachaduras visuais na tela quando a falha é `cracked_screen`
- [x] Tela removida vai ao inventário ou é descartada quando danificada
- [x] Bateria e conector USB-C clicáveis apenas com a tela aberta
- [x] Poeira interna limpável pelo soprador
- [x] `<PcTower/>` ou `<SmartphoneDevice/>` renderizado conforme `deviceType`
- [x] `useHoverHighlight` / `InteractiveMesh` extraídos e reutilizados

### Ordens e validação

- [x] Ordens de celular no gerador: tela, bateria, conector e combos por nível
- [x] Badge PC/Celular no `OrderBoard`
- [x] `validateRepair` valida tela encaixada, parafusos e peças novas por falha
- [x] Persistência v6 com migração de `deviceType` nas ordens antigas

### Validação

- [x] Teste CDP: ordem de celular aceita e `SmartphoneDevice` renderizado
- [x] Teste CDP: soltar parafusos, abrir tela, trocar bateria e tela, fechar e apertar
- [x] Teste CDP: concluir a ordem, receber pagamento e reputação, sem erros no console
- [x] `pnpm lint` e `pnpm build` sem erros

## Fase 8 — Realismo visual de hardware e clareza de interação 3D

### Tooltip 3D

- [x] `usePartHover`: store externo com `useSyncExternalStore` (atualiza só na troca de alvo)
- [x] `PartHoverLabel` com `<Html>` do Drei, `pointer-events-none` e estética Navy/Bright Blue
- [x] `useHoverHighlight` e `InteractiveMesh` recebem nome/status da peça
- [x] Tooltip exibido para parafusos, tampa, tela, armazenamento, RAM, placa-mãe, GPU, PSU e componentes do celular

### Interior do PC

- [x] Chassi com bandeja de placa-mãe, passa-cabos, baia frontal e tampa de vidro temperado
- [x] Fonte de alimentação com grade de ventilação e etiqueta
- [x] Cabos curvos (TubeGeometry + CatmullRomCurve3) ligando PSU, placa-mãe, GPU e armazenamento
- [x] Placa-mãe com PCB texturizado, soquete, cooler com ventoinha, slots de RAM com travas e conectores 24-pin/SATA/VRM
- [x] Placa de vídeo com backplate, coolers e conector PCIe
- [x] Armazenamento com HDD 3.5" (carcaça metálica, etiqueta e prato) e SSD 2.5" (chassi fino e conector dourado)
- [x] Baia vazia com contorno de encaixe
- [x] Pentes de RAM com chips pretos e contatos dourados

### Interior do Smartphone

- [x] Chassi com bordas arredondadas, ilha de câmeras, botões, grade do alto-falante e USB-C
- [x] Placa lógica compacta com blindagens EMI e conectores flex
- [x] Bateria Li-Ion com rótulo procedural e cabo flat
- [x] Sub-placa de carga com receptáculo USB-C, contatos dourados, bobina e alto-falante
- [x] Conjunto de tela com moldura, câmera frontal, vidro reflexivo e teia de rachaduras especular
- [x] Texturas procedurais via CanvasTexture (PCB, etiquetas e bateria)

### Iluminação

- [x] Luminária articulada de bancada com cabeça, lâmpada emissiva e spot dedicado
- [x] Intensidade reforçada no modo de câmera `bench` e suave no modo `shop`

### Validação

- [x] Teste CDP: hover 3D identifica peças no PC e no celular
- [x] Teste CDP: reparo completo de PC e celular sem regressões
- [x] `pnpm lint` e `pnpm build` sem erros

## Fase 9 — Ciclo de dias e ergonomia do smartphone

### Acesso traseiro do celular

- [x] `phoneFlipped` transitório no `benchSlice` com `togglePhoneFlip()`
- [x] Rotação de 180° animada com lerp em `useFrame` (sem re-render por frame)
- [x] Botão “Virar Celular (Frente / Verso)” no `BenchControls`
- [x] Tampa traseira removível pelo verso após soltar os 2 parafusos
- [x] Tampa removida apoiada no tapete, clicável para recolocar
- [x] Tela frontal independente: só é removida em ordens de troca de tela
- [x] Acesso por slot: tela pela frente, bateria/conector pela tampa traseira
- [x] `validateRepair` exige tampa traseira recolocada, tela encaixada e parafusos apertados

### Ciclo de dias

- [x] Relógio de expediente 08:00–18:00 (48 s reais por hora de jogo)
- [x] Relógio avança apenas com o jogo rodando e o resumo fechado
- [x] HUD com Dia atual, Relógio e botão “Encerrar Dia”
- [x] Encerramento manual bloqueado com reparo ativo
- [x] `DaySummaryModal` automático às 18:00
- [x] Balanço com receita, gastos, aluguel/energia, lucro líquido e saldo
- [x] Aluguel de R$ 120,00 cobrado uma única vez por dia, com lançamento no extrato
- [x] “Iniciar Dia N+1” zera acumuladores e reinicia o relógio às 08:00
- [x] Persistência v7 do dia, relógio, histórico diário e acumuladores

### Validação

- [x] Teste CDP: troca de bateria 100% pelo verso, sem remover a tela
- [x] Teste CDP: relógio avança, fecha às 18:00, cobra aluguel e inicia o Dia 2
- [x] Teste CDP: fechar o dia duas vezes não cobra aluguel duplicado
- [x] Reload preserva Dia 2, relógio zerado e histórico, com bancada limpa
- [x] `pnpm lint` e `pnpm build` sem erros

## Fase 10 — Repaginação da oficina, personagens e gestão

### Oficina

- [x] Piso porcelanato com textura procedural, paredes acetinadas, rodapés metálicos e faixa arquitetônica
- [x] Vitrine com esquadrias metálicas pretas, portas duplas de vidro, puxadores inox e adesivos técnicos
- [x] Letreiro luminoso 3D com o nome da loja via CanvasTexture emissiva
- [x] Edição do nome da loja no HUD e na pausa, atualizando o letreiro em tempo real
- [x] Balcão com tampo amadeirado, frente ripada e terminal de atendimento
- [x] Estantes industriais com caixas proporcionais ao estoque total
- [x] Monitor de diagnóstico articulado com tela dinâmica (standby/telemetria)
- [x] Rádio 3D no balcão

### Personagens

- [x] `HumanCharacter3D` com rosto, olhos, sobrancelhas, cabelo, pescoço, tronco, braços articulados, pernas e calçados
- [x] Materiais de tecido fosco e pele natural
- [x] `TechnicianAvatar3D` com jaleco Navy, crachá, headset e óculos
- [x] Técnico na bancada durante reparos e na recepção no modo loja com bancada livre (lerp em useFrame)
- [x] Clientes remodelados na fila e no fluxo de saída

### Atendimento

- [x] Cliente que chega carrega a maleta de transporte
- [x] Ao aceitar a ordem, o cliente caminha até o balcão e sai pela porta
- [x] Maleta no balcão enquanto a ordem está ativa
- [x] Feedback positivo ao concluir o reparo
- [x] Fila zerada ao encerrar o expediente (`availableOrders = []`)

### Gestão e áudio

- [x] `LedgerModal` com dia, descrição, categoria, valor colorido e resumo
- [x] Saldo do caixa clicável e feedback flutuante de +R$ / -R$ por 1,8 s
- [x] Rádio procedural via Web Audio API com 3 faixas
- [x] Controles de ligar/desligar e trocar faixa no HUD, respeitando o mute
- [x] Persistência v8 de `shopName`, `radioEnabled` e `radioTrack`

### Validação

- [x] Teste CDP: nome editado no HUD persistido no save v8
- [x] Teste CDP: `LedgerModal` abre pelo saldo
- [x] Teste CDP: rádio liga e troca de faixa sem erros
- [x] Teste CDP: encerrar o dia com 2 clientes zera a fila e inicia o Dia 2 às 08:00
- [x] Reload preserva nome, rádio e dia, com bancada limpa
- [x] `pnpm lint` e `pnpm build` sem erros

## Fase 11 — Identidade visual, bundle e produção

### Identidade e metadados

- [x] Favicon SVG próprio (Navy + microchip + chave de precisão)
- [x] `index.html` com `lang="pt-BR"`, título descritivo e `theme-color`
- [x] Descrição, Open Graph (`og:title`, `og:description`, `og:url`, `og:type`)
- [x] Link do favicon apontando para `/favicon.svg`

### Bundle e produção

- [x] Chunks separados: `vendor-three`, `vendor-r3f`, `vendor-react`
- [x] `chunkSizeWarningLimit` ajustado após medir os tamanhos
- [x] `vercel.json` com rewrite SPA, cache imutável de `/assets/*` e headers de segurança
- [x] Cache de longo prazo entre deploys na Vercel

### Documentação

- [x] `README.md` completo (visão geral, link, mecânicas, stack, execução local)
- [x] `docs/roadmap.md` e `docs/checklist.md` atualizados

### Validação

- [x] `pnpm lint` e `pnpm build` sem erros
- [x] Teste CDP: `/favicon.svg` retorna 200 (`image/svg+xml`)
- [x] Teste CDP: título, idioma, theme-color e Open Graph corretos
- [x] Teste CDP: jogo inicia sem erros no console com os chunks separados

## Fase 12 — Intro 3D de abertura e planejamento Android APK

### Intro 3D

- [x] `on11ze-intro-3d.mp4` movido para `public/media/` (1280×720, 10,027 s, 3.591.337 bytes,
      H.264/AAC)
- [x] `IntroOverlay` em tela cheia com fundo `#080B12` e vídeo `object-contain`
- [x] `z-index` acima do HUD e da pausa, mantendo a cena 3D carregando em segundo plano
- [x] Autoplay com som e fallback automático para muted com botão “Ativar som”
- [x] Botão “Pular intro” e atalhos `Esc`, `Enter` e `Espaço`
- [x] Fade-out suave em `onEnded`, pulo e `onError`, liberando o `PauseOverlay`
- [x] Flag de sessão em `src/utils/introSession.js`: intro só na abertura inicial da página e
      sem interferência no `resetGame()`

### Planejamento Android APK

- [x] `docs/mobile-apk-plan.md` com abordagem Capacitor e prós/contras vs TWA/PWA
- [x] Adaptação touch/UI (OrbitControls, alvos maiores, HUD/modais responsivos, landscape e
      `safe-area-inset`) mapeada
- [x] Performance 3D Android (DPR `[1, 1.5]`, sombras, texturas procedurais e fallback de GPU)
- [x] Mídia, áudio e persistência offline (vídeo local no APK, Web Audio procedural,
      `localStorage`)
- [x] Roadmap de configuração/build, ícones/splash do branding, APK debug/release assinado e
      checklist de testes em aparelho físico

### Validação

- [x] `pnpm lint` e `pnpm build` sem erros
- [x] Teste headless: vídeo da intro carrega sem 404 (GET 200 / ranges 206) e sem erros no
      console
- [x] Teste headless: pular/encerrar intro revela o `PauseOverlay` e libera o jogo; reset não
      reexibe a intro na mesma sessão
- [x] `docs/mobile-apk-plan.md` criado e revisado
