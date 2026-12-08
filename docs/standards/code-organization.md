# Organização de Código

> Padrão pessoal do projeto (Davi's Code & Naming Standards). Complementa
> `naming-conventions.md` e `docs/arquitetura.md`.

## 1. Estrutura do projeto

```
src/
├── components/
│   ├── 3d/          # cena e modelos R3F (PascalCase.jsx)
│   └── ui/          # HUD em DOM + Tailwind (PascalCase.jsx)
├── models/          # dados estruturais: catálogo, templates, constantes
├── store/
│   ├── index.js     # create + persist
│   └── slices/      # um arquivo por domínio
├── utils/           # funções puras, sem React
├── App.jsx
└── main.jsx
```

### Regras de dependência

```
components ──► store ──► models ──► utils
     │            │
     └──► utils   └──► utils
```

- `components/` pode importar `store`, `models`, `utils`.
- `store/` importa `models`, `utils` e **nunca** `components`.
- `models/` e `utils/` não importam React, Three.js nem Zustand.

## 2. Ordem interna de um componente React

Todo componente segue **exatamente** esta ordem. Se uma seção não se aplica, ela é omitida.

```jsx
// 1. Imports
import { useRef } from 'react';

import { useGameStore } from '@/store';
import { formatCurrency } from '@/utils/format';

import BenchControls from './BenchControls';

// 2. Declaração do componente
export default function BenchControls() {
  // 3. Estados (useState / selectors do store)
  const stage = useGameStore((state) => state.bench.stage);
  const device = useGameStore((state) => state.bench.device);
  const completeOrder = useGameStore((state) => state.completeOrder);

  // 4. Efeitos (useEffect)
  useEffect(() => { /* ... */ }, []);

  // 5. Handlers / funções
  const handleFinishRepair = () => {
    const result = validateRepair(device);
    if (!result.ok) return result.messages.forEach(pushToast);
    completeOrder(activeOrder.id);
  };

  // 6. Helpers de renderização (funções que devolvem JSX)
  const renderFaultBadge = (fault) => <span key={fault}>{fault}</span>;

  // 7. Return JSX
  return (
    <aside>
      <button onClick={handleFinishRepair}>Concluir e Devolver</button>
      {device.faults.map(renderFaultBadge)}
    </aside>
  );

  // 8. Export (named exports auxiliares, se houver)
}
```

### Ordenação de imports

1. React e bibliotecas externas.
2. Aliases internos (`@/store`, `@/models`, `@/utils`).
3. Arquivos relativos do mesmo domínio.

Um grupo vazio é omitido; sempre uma linha em branco entre grupos.

## 3. Slices do Zustand

```js
import { clamp } from '@/utils/math';

const emptyBench = { device: null, stage: 'idle', selectedPartId: null };

export const createBenchSlice = (set, get) => ({
  bench: { ...emptyBench },

  // leitura pura
  setStage: (stage) => set((state) => ({ bench: { ...state.bench, stage } })),

  // regra de negócio: valida, altera estado e pode cruzar slices via get()
  removePart: (slot) => {
    const { device } = get().bench;
    if (!device) return { ok: false, reason: 'no_device' };
    // ...
    get().addItem(part);          // cruza inventorySlice
    set(/* ... */);               // uma única atualização atômica
    get().pushToast('info', 'Peça movida para o inventário.');
    return { ok: true };
  },
});
```

Regras:

- Uma slice só altera dados diretamente da própria fatia; ações compostas cruzam slices via `get()`.
- Toda ação que pode falhar retorna `{ ok, reason }`.
- Feedback ao jogador (toasts) é disparado na slice quando a regra de negócio falha, para que o
  HUD não replique validações.
- `set` com função quando o próximo estado depende do anterior; `set` com objeto quando é direto.
- Nunca guardar objetos Three.js, timers ou funções no estado persistido.

## 4. Componentes 3D (R3F)

- `useFrame` **só** anima (lerp, shake, highlight). Nunca altera o store nem chama ações.
- Hover/outline em 60 fps usa `useRef` + mutação do material (`material.emissive`), nunca
  `useState`.
- Cliques (`onClick`, `onPointerOver`) chamam ações do store ou `props` de callback.
- Geometria/material declarativos em JSX; materiais compartilhados quando não precisam de emissive.
- Sempre `event.stopPropagation()` em objetos interativos para evitar picking duplicado.
- Recurso visual condicional (ex.: peça interna) só é renderizado quando visível.
- Dispose e limpeza de cursores em `useEffect(() => () => { ... }, [])`.

## 5. Clean Code

### Obrigatório

- **Sem abreviações desnecessárias.** `screen` em vez de `scr`, `quantity` em vez de `qty` em
  modelos de domínio (abreviações consagradas como `id`, `url` são aceitas).
- **Sem `alert()` nativo.** Todo feedback ao jogador usa o sistema de toast do HUD
  (`pushToast(kind, message)`).
- **Comentários apenas para regra de negócio ou decisão não óbvia.**
  - ✅ `// Só é possível remover peças internas com a tampa aberta.`
  - ✅ `// Hover muta o material via ref para evitar re-render a 60 fps.`
  - ❌ `// incrementa contador`
  - ❌ `// retorna true`
- Funções curtas e com um propósito. Se precisa de “e” no nome, provavelmente são duas.
- Sem números mágicos: constantes nomeadas no topo do arquivo ou em `models/`.

### Evitar

- Estado duplicado (guardar cópia de algo que o store já tem).
- Aninhamento profundo de condicionais no JSX (extraia helpers de renderização).
- `useEffect` para derivar dado que pode ser calculado no render.
- `any` conceitual: formatos de dados sem contrato documentado.
- Otimização prematura fora dos pontos de 60 fps (cena 3D, hover, drag).

## 6. Formatação

- 2 espaços, aspas simples, ponto e vírgula, vírgula final em listas multilinha.
- Máximo de ~90 caracteres por linha em JS; JSX pode passar em atributos.
- Arquivos terminam com uma linha em branco.
- Prettier/oxlint são a fonte de verdade em conflito com este documento.
