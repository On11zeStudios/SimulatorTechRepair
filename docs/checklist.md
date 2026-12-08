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
