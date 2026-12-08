# Convenções de Nomenclatura

> Padrão pessoal do projeto (Davi's Code & Naming Standards). Aplica-se a código, arquivos,
> classes CSS e chaves de estado. Idioma: identificadores em **inglês**; textos de interface em
> **pt-BR**.

## 1. Resumo

| Elemento | Convenção | Exemplo |
|---|---|---|
| Componente React | `PascalCase` | `OrderBoard`, `BenchControls` |
| Arquivo de componente | `PascalCase.jsx` | `InventoryPanel.jsx` |
| Hook | `camelCase` com prefixo `use` | `useHoverPart`, `usePointerDrag` |
| Variável / função | `camelCase` | `activeOrder`, `installPart` |
| Constante | `UPPER_SNAKE_CASE` | `MAX_TOASTS`, `CASE_WIDTH` |
| Tipo / formato de dados | `PascalCase` (documentado em JSDoc) | `BenchDevice` |
| Slice do Zustand | `camelCase` + sufixo `Slice` | `createBenchSlice` |
| Classe CSS customizada | `kebab-case` **semântico** | `order-card`, `repair-action-btn` |
| Chave de persistência | `kebab-case` | `str-save` |
| Branch | `tipo/escopo-curto` | `feat/phase-3-3d-picking` |

## 2. JavaScript / JSX

### 2.1 Componentes

```jsx
// ✅
export default function OrderBoard() { /* ... */ }

// ❌ nome genérico, minúsculo ou abreviado
export default function orderBrd() { /* ... */ }
```

- Um componente por arquivo (exceto subcomponentes privados do mesmo arquivo 3D).
- O nome do componente descreve **o que ele é**, não onde está: `InventoryPanel`, não `RightBox`.

### 2.2 Variáveis e funções

- `camelCase`, sem abreviações desnecessárias: `availableOrders`, não `avOrds`.
- Booleanos com prefixo semântico: `is`, `has`, `can`, `should`, `needs`.
  - ✅ `isBenchBusy`, `hasPendingScrews`, `canInstallPart`
  - ❌ `busy`, `screwsFlag`, `ok2`
- Handlers de evento com prefixo `handle`: `handleAcceptOrder`, `handleScrewClick`.
- Funções que retornam valor descrevem o resultado: `validateRepair`, `getPartById`.
- Ações do store no imperativo: `acceptOrder`, `removePart`, `installPart`.

### 2.3 Constantes

- `UPPER_SNAKE_CASE` para valores que não mudam em runtime e são compartilhados:
  `MAX_LEDGER_ENTRIES`, `HOVER_EMISSIVE`, `SCREW_IDS`.
- Constantes locais de geometria/animação podem ficar no topo do arquivo do componente.
- Toda constante de **gameplay** (preço, prazo, pagamento) vive em `src/models/`, nunca inline.

### 2.4 Tipos documentados

Como o projeto é JavaScript puro, os formatos de dados são descritos com JSDoc quando não são
óbvios:

```js
/**
 * @typedef {Object} InstalledPart
 * @property {string} partId
 * @property {number} condition  0–100
 * @property {boolean} isNew
 */
```

## 3. Arquivos e pastas

| Tipo | Padrão | Exemplo |
|---|---|---|
| Componente | `PascalCase.jsx` | `src/components/ui/HUD.jsx` |
| Módulo JS | `camelCase.js` | `src/store/slices/benchSlice.js` |
| Dados / catálogo | `camelCase.js` | `src/models/partCatalog.js` |
| Pasta | `kebab-case` (domínio) | `src/components/3d`, `docs/standards` |
| Documento | `kebab-case.md` | `naming-conventions.md` |
| Pasta de assets 3D | `kebab-case` | `public/models/parts/` |

Subcomponentes 3D reutilizáveis ficam em `src/components/3d/` em `PascalCase.jsx`. Barrels
(`index.js`) só reexportam; não contêm lógica.

## 4. Classes CSS customizadas

Regra de ouro: **a classe descreve função ou elemento, nunca aparência**.

```css
/* ✅ descreve função/elemento */
.order-card { /* ... */ }
.repair-action-btn { /* ... */ }
.inventory-slot--empty { /* ... */ }
.hud-toast--success { /* ... */ }

/* ❌ descreve aparência */
.blue-button { /* ... */ }
.big-shadow-box { /* ... */ }
.red-text { /* ... */ }
.round-corner-10 { /* ... */ }
```

- Metodologia base: BEM (`block`, `block__element`, `block--modifier`).
- Estados como modificadores: `--empty`, `--active`, `--disabled`, não classes soltas.
- **Tailwind é o padrão** para estilos. Classes customizadas existem apenas para algo
  reutilizável, complexo ou que não cabe em utilitários (ex.: keyframes de poeira 3D). Nesse caso,
  semânticas.
- Nunca criar classe customizada que apenas repete utilitários (`blue-button` = `bg-brand`).

## 5. Estado (Zustand)

```js
// estado: substantivo no singular/plural claro
orders: { availableOrders: [], activeOrder: null, completedOrders: [] }

// ação: verbo no imperativo
acceptOrder: (orderId) => { /* ... */ }
removePart: (slot) => { /* ... */ }
```

- Ações que podem falhar retornam `{ ok: boolean, reason?: string }`.
- Campos derivados não são armazenados (use selectors).
- Estados efêmeros de UI ficam em `uiSlice` (`activePanel`, `dragPayload`, `toasts`).

## 6. Git

- Branches: `feat/`, `fix/`, `docs/`, `chore/`, `refactor/` + escopo curto em inglês.
- Commits em inglês, Conventional Commits:
  - `feat: implement 3d part picking and screw mechanics`
  - `fix: prevent storage removal while side panel is closed`
  - `docs: add personal naming and code organization standards`
- Nunca push direto na `main`: toda mudança vai por branch dedicada e é publicada nela para
  revisão/PR.
