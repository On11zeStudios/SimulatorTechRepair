# Plano Técnico — Aplicativo Android (.apk) com Capacitor

> **Status:** planejamento concluído na Fase 12 (implementação nativa entra em uma fase própria).
> **Base atual:** React 19 + Vite 8 + React Three Fiber + Zustand, 100% JavaScript puro
> (`.js` / `.jsx`), sem backend e com áudio 100% procedural.
> **Objetivo:** empacotar o jogo como um app Android instalável, jogável em landscape, com
> vídeo da intro, rádio, SFX e save funcionando **sem internet**.

---

## 1. Abordagem recomendada: Capacitor

Empacotar a própria build estática do Vite (`dist/`) dentro de um WebView Android nativo usando
o **Capacitor**. O jogo continua sendo o mesmo código React/R3F; o Capacitor adiciona apenas a
casca nativa (Activity, WebView, ícone, splash, ciclo de vida e acesso a plugins nativos).

### 1.1 Como funciona

```
pnpm build  ──►  dist/  ──►  cap sync android  ──►  android/app/src/main/assets/public/
                                                              │
                                                              ▼
                                               WebView local (https://localhost)
                                                              │
                                                              ▼
                                               APK / AAB assinado para o Android
```

- O Vite gera `dist/index.html`, `dist/assets/*` (JS/CSS) e copia `public/` (incluindo
  `public/media/on11ze-intro-3d.mp4`) para `dist/media/`.
- O `cap sync` copia esse conteúdo para os assets do projeto Android. Nada é baixado da Vercel
  em runtime: o APK é autossuficiente.
- O WebView moderno do Android (Chromium/System WebView) suporta WebGL2, Canvas 2D, Web Audio
  API, `localStorage` e reprodução de MP4 H.264/AAC — exatamente o que o jogo já usa.
- O Capacitor serve os arquivos locais em `https://localhost` (`server.androidScheme: 'https'`),
  o que dá uma origem estável para o `localStorage` e evita bloqueios de conteúdo misto.

### 1.2 Comparação com alternativas

| Critério | **Capacitor (recomendado)** | TWA (Trusted Web Activity) | PWA instalável |
|---|---|---|---|
| Como empacota | `dist/` dentro do APK + WebView próprio | Abre o site publicado (Vercel) em Custom Tab confiável | Site + manifest + service worker, instalado pelo navegador |
| Funciona 100% offline | **Sim, nativamente** (assets no APK) | Depende de service worker e cache do Chrome; primeira abertura exige rede | Depende de service worker; cache pode ser despejado |
| Publicação na Play Store | Sim (APK/AAB assinado) | Sim (via Play Store ou PWABuilder), exigindo Digital Asset Links no domínio | Não tem pacote nativo; precisa de wrapper (TWA/PWABuilder) para loja |
| Controle nativo (orientação, splash, ícone, ciclo de vida) | Alto (manifest, plugins, splash Android 12+) | Baixo/médio (limitado ao que o navegador expõe) | Baixo |
| Dependência do navegador | WebView do sistema (atualizável pelo Play System WebView) | Chrome instalado/atualizado | Navegador escolhido pelo usuário |
| Tamanho do pacote | Maior: shell nativo + assets (~5–10 MB + 3,4 MB do vídeo) | Muito pequeno (shell do TWA) | Zero pacote; instalado pelo navegador |
| Atualização de conteúdo | Novo build + nova versão na loja (ou live update próprio) | Instantânea: basta publicar na Vercel | Instantânea: basta publicar na Vercel |
| Esforço de manutenção | Projeto `android/` + toolchain (JDK/SDK/Gradle) | Baixo, mas exige site HTTPS, manifest e asset links | Baixo, porém experiência e limites variam por fabricante |
| Acesso a APIs nativas (back button, status bar, orientação, arquivos) | Sim, via plugins oficiais/comunidade | Praticamente não | Limitado |

**Decisão:** Capacitor. O jogo já é uma SPA estática sem chamadas de rede; o maior valor do APK
é abrir offline, ter ícone/splash próprios, travar landscape e controlar o ciclo de vida. TWA/PWA
exigiriam service worker e cache de rede para algo que pode simplesmente viajar dentro do APK.

**Contras aceitos:** o APK cresce alguns MB, o build passa a exigir JDK + Android SDK + Gradle e
cada correção de código exige gerar/instalar um novo build (não há hot reload na loja).

---

## 2. Adaptação Mobile (Touch & UI)

### 2.1 Controles de câmera (`OrbitControls`)

Estado atual em `src/components/3d/WorkshopScene.jsx`: `OrbitControls` com damping,
`enablePan={false}`, limites de distância e ângulo. Ajustes para toque:

- Configurar explicitamente os gestos:

  ```jsx
  import * as THREE from 'three';

  <OrbitControls
    makeDefault
    enableDamping
    dampingFactor={0.08}
    target={[0, 1, 0]}
    enablePan={false}
    touches={{
      ONE: THREE.TOUCH.ROTATE,
      TWO: THREE.TOUCH.DOLLY_ROTATE,
    }}
    minDistance={1.6}
    maxDistance={13}
    minPolarAngle={0.3}
    maxPolarAngle={1.45}
    minAzimuthAngle={-2.75}
    maxAzimuthAngle={2.75}
  />
  ```

  - **1 dedo:** orbitar (rotação).
  - **2 dedos:** pinça para zoom (dolly), sem pan acidental.
- Aplicar `touch-action: none` no container do `<Canvas>` e `overscroll-behavior: none` no
  `html/body` para o WebView não interpretar arrasto/pinça como scroll ou zoom da página.
- Evitar conflito entre toque em peça e órbita: tratar `pointerdown` em peças interativas com
  `stopPropagation()` e, se necessário, desabilitar temporariamente o `OrbitControls` durante o
  toque em peça/arrasto de inventário (via ref do controle), reabilitando em `pointerup`.
- Diferenciar **tap** de **arrasto** por deslocamento mínimo (ex.: 8–10 px) e tempo: só executar
  a ação de peça se o dedo não tiver girado a câmera.
- Tooltips (`PartHoverLabel`) são hover-only no desktop. No touch, mostrar o rótulo da peça no
  primeiro toque/seleção (ou por um período curto após o tap) e permitir que o toque seguinte
  execute a ação.

### 2.2 Áreas clicáveis (parafusos pentalobe e peças internas)

Parafusos de smartphone e componentes internos de PC são pequenos em relação à tela de um
celular. Estratégia:

- Criar **hit proxies invisíveis** (mesh levemente maior, material transparente com
  `opacity={0}`, `depthWrite={false}` e `raycast` ativo) ao redor de cada parafuso pentalobe,
  tela, bateria, conector USB-C e peças internas do PC. O alvo visual continua pequeno, mas a
  área de toque efetiva fica maior.
- Meta prática: alvo mínimo de **44×44 px CSS** na câmera padrão da bancada (medir em 1280×720
  e 844×390). Para parafusos, considerar aumentar o proxy conforme a distância da câmera ou
  manter um raio mínimo de toque (ex.: `raycaster.params.Points`/esferas de colisão).
- Aumentar ligeiramente o tamanho visual dos parafusos pentalobe no modo touch, se necessário
  para legibilidade, sem perder a proporção realista.
- Revisar `InteractiveMesh`/`useHoverHighlight` para responder também a `onPointerDown`
  (toque) além de `onClick`, com feedback visual imediato (highlight/scale curto) e som.
- Garantir que peças sobrepostas (ex.: tela sobre bateria) só recebam toque quando acessíveis;
  manter a regra de jogo (tampa/tela removida antes) e `stopPropagation()` para não acionar
  peças atrás.
- No inventário/bancada, aumentar botões e slots para toque (mínimo 44 px de altura/largura em
  mobile) e evitar depender de drag & drop como única forma de instalar: oferecer fallback
  “tocar na peça → tocar no slot” ou botão de instalar.

### 2.3 Responsividade do HUD e modais

Componentes afetados diretamente: `HUD.jsx`, `OrderBoard.jsx`, `BenchControls.jsx`,
`InventoryPanel.jsx`, `PauseOverlay.jsx`, `PartsStoreModal.jsx`, `UpgradesModal.jsx`,
`LedgerModal.jsx`, `DaySummaryModal.jsx`.

- **Viewport:** usar `h-dvh`/`min-h-dvh` no lugar de `h-screen` (barra do Android/WebView) e
  layout que se adapta a alturas curtas de celular em landscape (ex.: 844×390, 915×412).
- **Header do HUD:** hoje concentra muitos botões em uma linha. Em telas estreitas:
  - agrupar ações secundárias em um menu “Mais” ou drawer;
  - permitir `overflow-x-auto` controlado no header como fallback;
  - manter sempre visíveis caixa, dia/relógio e “Encerrar Dia”;
  - reduzir paddings/gaps e tipografia mínima de 11–12 px.
- **OrderBoard:** em landscape de celular, transformar a fila em coluna compacta com scroll
  vertical interno (`max-h` + `overflow-y-auto`) ou bottom sheet recolhível; cards com alvo de
  toque maior.
- **BenchControls / InventoryPanel:** empilhar ou colapsar em painéis/drawers; inventário com
  grid rolável e botões ≥ 44 px; evitar que cubram a bancada 3D inteira.
- **Modais:** `max-h-[90dvh]`, `overflow-y-auto`, padding lateral menor em mobile e
  `padding-bottom` com `env(safe-area-inset-bottom)`; fundo/scrim cobrindo a tela toda e fechar
  por botão grande (não depender de Esc, que não existe no celular).
- **Textos de ajuda:** trocar “Scroll para zoom / Clique nas peças” por instruções de toque
  (“Arraste para girar · Pinça para zoom · Toque nas peças”).
- **Botão voltar do Android:** mapear para fechar modal ativo → fechar pausa → pausar jogo →
  sair (com confirmação), usando `@capacitor/app` (`backButton`), nunca fechar o app no meio de
  um reparo sem aviso.

### 2.4 Orientação landscape e safe areas

- Travar em landscape com suporte às duas rotações: `android:screenOrientation="sensorLandscape"`
  no `AndroidManifest.xml` (ou plugin `@capacitor/screen-orientation` com
  `lock({ orientation: 'landscape' })`).
- Adicionar `viewport-fit=cover` na meta viewport do `index.html` e usar as variáveis
  `env(safe-area-inset-left/right/top/bottom)` em HUD, modais e controles sobrepostos (notch,
  câmera no furo da tela e cantos arredondados).
- Status bar: fundo `#080B12`/`#070D17` (Midnight/Navy) e ícones claros; considerar overlay da
  status bar com padding de safe area, ou esconder em tela cheia durante a intro.
- O `<Canvas>` do R3F já reage ao resize do container; validar rotação de 180° (sensorLandscape)
  sem perder o estado do jogo.

---

## 3. Performance 3D em Android

GPUs móveis modestas (Mali-G5x/G7x, Adreno 6xx, PowerVR) têm menos fill rate e largura de banda
que desktop. Prioridades:

### 3.1 DPR e resolução adaptativa

- Alterar o `<Canvas>` de `dpr={[1, 2]}` para **`dpr={[1, 1.5]}`** (limite superior 1.5 em
  mobile; nunca 2 em telas 3x).
- Evolução opcional: usar `PerformanceMonitor` do `@react-three/drei` (ou detecção por tier)
  para cair de 1.5 → 1.25 → 1 em dispositivos fracos, e usar `AdaptiveDpr`/`AdaptiveEvents`
  com `pixelated` para manter o frame time estável.
- Em modo pausa/resumo/intro, considerar reduzir atualizações da cena (ex.: `frameloop` sob
  demanda ou pausar animações não essenciais) para economizar bateria — validar que `useFrame`
  com lerp continue funcionando ao retomar.

### 3.2 Sombras e iluminação

- `shadows` no Canvas + `directionalLight` com `shadow-mapSize` 1024 hoje. Em mobile:
  reduzir para **512** (ou desligar sombras em tier baixo) e limitar quais meshes têm
  `castShadow`/`receiveShadow` (bancada, dispositivos e personagens; não o cenário inteiro).
- Avaliar `shadows="basic"` vs PCF: o Three.js atual já emite warning de `PCFSoftShadowMap`
  removido; limpar esse warning e escolher o modo mais barato aceitável para o visual.
- Evitar sombras dinâmicas de luzes múltiplas; manter key/fill/rim simples, sem aumentar a
  contagem de luzes.
- Materiais compartilhados (já existentes em `pc/materials.js`) e evitar recompilar shaders a
  cada montagem/desmontagem de peça.

### 3.3 Texturas procedurais e geometria

- `src/utils/proceduralTextures.js` gera `CanvasTexture` em runtime. Em Android, geração de
  canvas grande no boot custa CPU/memória:
  - gerar uma vez e **cachear por chave** (ex.: `Map` em módulo) em vez de recriar por
    componente/montagem;
  - limitar texturas a 256–512 px (PCB, etiquetas, bateria, piso) e usar
    `texture.colorSpace = THREE.SRGBColorSpace`;
  - evitar `generateMipmaps` desnecessário em texturas de UI/labels e descartar texturas não
    usadas;
  - reutilizar materiais e geometrias entre instâncias (estantes, caixas, clientes).
- Reduzir contagem de partículas de poeira (`DustLayer`) em tier baixo e limitar a quantidade
  de objetos da fila/recepção simultâneos.
- Meta de orçamento móvel: ≤ 150k triângulos visíveis, ≤ 100 draw calls, sem alocações por
  frame dentro de `useFrame`.

### 3.4 Fallback para GPUs modestas

- Detectar suporte a WebGL2 antes de montar a cena; se ausente, exibir `SceneFallback` com
  mensagem clara (o `ErrorBoundary` já cobre falhas de render).
- Criar um “modo baixo” (manual ou automático por FPS/GPU): DPR 1, sombras desligadas ou 512,
  menos partículas, `antialias: false` e, se necessário, menor distância de fog.
- Usar `powerPreference: 'high-performance'` nas opções do Canvas/WebGL e tratar
  `webglcontextlost` (Android pode perder contexto ao ir para segundo plano): pausar áudio,
  evitar crash e recarregar a cena ao voltar.
- Medir com Chrome Remote Debugging (`chrome://inspect`) + Android Studio Profiler em pelo menos
  um aparelho low-end e um mid-range; meta mínima de **30 fps estáveis** (ideal 60 fps em
  mid-range) e abertura até o PauseOverlay em ≤ 5 s.

---

## 4. Mídia, Áudio e Persistência Offline

### 4.1 Vídeo da intro dentro do APK

- Arquivo atual: `public/media/on11ze-intro-3d.mp4`
  - **Resolução:** 1280×720 (16:9)
  - **Duração:** 10,027 s
  - **Tamanho:** 3.591.337 bytes (~3,42 MiB)
  - **Codecs:** vídeo H.264/AVC (`avc1`) + áudio AAC (`mp4a`)
- O Vite copia `public/media/` para `dist/media/`; o `cap sync` leva para
  `android/app/src/main/assets/public/media/on11ze-intro-3d.mp4`. Em runtime o componente
  `IntroOverlay` continua usando `/media/on11ze-intro-3d.mp4`, servido pelo WebView local — sem
  rede e fora do bundle JS principal.
- H.264/AAC é o caminho mais compatível com WebView Android (decode por hardware na maioria dos
  aparelhos). `playsInline` já está presente; manter `preload="auto"`.
- Política de autoplay: o WebView pode bloquear reprodução com som sem gesto do usuário. O
  `IntroOverlay` já tenta com som, cai automaticamente para `muted` e exibe “Ativar som”; em
  dispositivo físico, validar também o toque no botão (gesto real) desmutando o vídeo.
- Se o tamanho do APK for crítico, o vídeo pode ser recomprimido (ex.: CRF maior, ~1,5–2 MB)
  mantendo 1280×720; não é necessário para a primeira versão.
- A intro aparece uma vez por abertura da página (flag de sessão em `src/utils/introSession.js`)
  e não é reexibida por `resetGame()`.

### 4.2 Áudio offline (`ambientRadio.js` e `soundEffects.js`)

- Ambos usam **Web Audio API procedural** (osciladores, filtros, ruído gerado em buffer). Não há
  MP3/OGG externos nem requisições de rede: funcionam offline por construção dentro do WebView.
- O `AudioContext` nasce suspenso até um gesto do usuário (política do Chromium/WebView). O
  fluxo natural do app resolve isso: “Continuar / Jogar”, “Ativar som” e os botões do HUD são
  gestos válidos; manter `resume()` já existente em `soundEffects.js`/`ambientRadio.js`.
- No primeiro toque da intro/jogo, garantir `audioContext.resume()` se o rádio já estiver
  habilitado no save.
- Integrar `@capacitor/app` para `appStateChange`: ao ir para segundo plano, parar o rádio
  (`stopRadio()`) e suspender o contexto; ao voltar, retomar conforme preferência salva.
- Testar em aparelho físico: fone de ouvido, modo silencioso, volume de mídia e alternância
  mute/ativo (o `soundEnabled` já é persistido em `shopSlice`).

### 4.3 Fontes e outros recursos externos

- `index.html` carrega a fonte **Inter** do Google Fonts. Em modo avião isso vira fallback
  `system-ui` e gera requisição falha. Para um APK realmente offline:
  - baixar os `.woff2` da Inter para `public/fonts/` e declarar `@font-face` em `src/index.css`
    (ou aceitar o fallback do sistema);
  - remover `preconnect`/`link` para `fonts.googleapis.com` e `fonts.gstatic.com`;
  - não há imagens remotas no jogo (OG cover/favicon são apenas web).
- Nenhum outro asset de rede é necessário: cena 3D é procedural/geometry, texturas são
  `CanvasTexture`, áudio é sintetizado.

### 4.4 Persistência (`localStorage`)

- O Zustand `persist` usa `localStorage` com a chave `str-save` (versão atual 8, com migrações).
- No Capacitor, `localStorage` fica no armazenamento privado do WebView, na origem
  `https://localhost`. Ele persiste entre fechar/abrir o app e entre atualizações do APK,
  enquanto o usuário não limpar os dados do app nem desinstalar.
- **Não mudar** `server.androidScheme`/origem depois de publicado: trocar de `https://localhost`
  para outro esquema muda a origem e “perde” o save existente. Fixar `https` desde o primeiro
  build.
- Evitar plugins/rotinas que chamem `clearCache`/limpeza de dados do WebView.
- `resetGame()` continua limpando apenas `str-save` e resetando slices; a flag da intro é de
  sessão e não vai para o store.
- Opcional futuro: migrar o storage do Zustand para `@capacitor/preferences` mantendo leitura de
  `str-save` do `localStorage` como fallback (mais resistente a limpeza de cache do WebView).
- Validar: concluir reparo → forçar parada do app → reabrir e conferir caixa, dia, estoque,
  upgrades e histórico; atualizar APK por cima e conferir que o save permanece.

---

## 5. Roadmap de Execução e Build

### 5.1 Pré-requisitos de ambiente

- Node.js 22+ e pnpm 9.15.9 (mesmos do projeto web).
- Android Studio (ou Command Line Tools) com Android SDK Platform e Build-Tools compatíveis com
  a versão do Capacitor escolhida.
- JDK exigido pela versão do Capacitor (JDK 17 no Capacitor 6; JDK 21 no Capacitor 7+) com
  `JAVA_HOME` configurado; `ANDROID_HOME`/`ANDROID_SDK_ROOT` apontando para o SDK.
- Em Windows, usar `gradlew.bat`; em macOS/Linux, `./gradlew`.

### 5.2 Passo a passo de configuração

1. **Instalar dependências** (versões alinhadas entre si):

   ```bash
   pnpm add @capacitor/core @capacitor/android @capacitor/app @capacitor/splash-screen
   pnpm add -D @capacitor/cli @capacitor/assets
   ```

   Opcionais para a camada mobile: `@capacitor/screen-orientation`, `@capacitor/status-bar`.

2. **Inicializar o Capacitor** (projeto continua em JS puro; usar `capacitor.config.js` ou
   `.json`):

   ```bash
   pnpm exec cap init "Simulator Tech Repair" com.on11zestudios.simulatortechrepair --web-dir dist
   ```

   `capacitor.config.js` sugerido:

   ```js
   const config = {
     appId: 'com.on11zestudios.simulatortechrepair',
     appName: 'Simulator Tech Repair',
     webDir: 'dist',
     server: {
       androidScheme: 'https',
     },
     android: {
       backgroundColor: '#080B12',
       allowMixedContent: false,
     },
     plugins: {
       SplashScreen: {
         launchAutoHide: true,
         launchShowDuration: 1200,
         backgroundColor: '#080B12',
         androidScaleType: 'CENTER_CROP',
         showSpinner: false,
       },
     },
   };

   export default config;
   ```

3. **Adicionar a plataforma Android** (depois do primeiro `pnpm build`):

   ```bash
   pnpm build
   pnpm exec cap add android
   pnpm exec cap sync android
   ```

   A pasta `android/` gerada deve ser versionada no Git para manter manifest, ícones, splash e
   configuração de assinatura reproduzíveis.

4. **Scripts úteis no `package.json`:**

   ```json
   {
     "scripts": {
       "cap:sync": "pnpm build && cap sync android",
       "android:open": "cap open android",
       "android:run": "cap run android",
       "apk:debug": "pnpm cap:sync && cd android && gradlew.bat assembleDebug"
     }
   }
   ```

   (Em macOS/Linux, trocar `gradlew.bat` por `./gradlew` ou manter um script por SO.)

5. **Configuração nativa** (`android/app/src/main/AndroidManifest.xml`):
   - `android:screenOrientation="sensorLandscape"` na Activity principal;
   - manter aceleração de hardware habilitada (padrão do template);
   - `usesCleartextTraffic="false"` (tudo é local em `https://localhost`);
   - revisar permissões: o jogo offline não precisa de câmera/localização; a permissão
     `INTERNET` pode ser removida se não houver nenhuma chamada externa (ou mantida apenas se
     houver telemetria/fontes remotas — preferir remover e self-host da fonte).
   - `android:configChanges` do template já cobre rotação; validar troca de orientação.

6. **Ícones e splash com o branding** (paleta Midnight `#080B12` / Navy `#070D17` /
   superfície `#0E1728` / acento `#2E7BFF`; símbolo do microchip + chave de precisão do
   `public/favicon.svg`):
   - criar pasta `assets/` na raiz com:
     - `icon-only.png` 1024×1024 (ícone legado);
     - `icon-foreground.png` 1024×1024 com transparência (respeitar zona segura de ~66% para
       ícones adaptativos Android);
     - `icon-background.png` 1024×1024 sólido `#070D17` (ou gradiente navy sutil);
     - `splash.png` 2732×2732 com logo centralizado em fundo `#080B12` (e `splash-dark.png` se
       desejado);
   - gerar os recursos nativos:

     ```bash
     pnpm exec capacitor-assets generate --android
     ```

   - Android 12+ usa a splash do sistema (ícone + cor de fundo); conferir que não há flash
     branco entre a splash e o `IntroOverlay` (fundo `#080B12` no WebView e no tema nativo).

7. **Build de debug:**

   ```bash
   pnpm exec cap sync android
   cd android
   gradlew.bat assembleDebug
   ```

   Saída: `android/app/build/outputs/apk/debug/app-debug.apk`. Instalar em aparelho físico com
   `adb install -r android/app/build/outputs/apk/debug/app-debug.apk` (ou `pnpm exec cap run
   android`).

8. **Build de release assinado:**
   - Gerar keystore (guardar fora do repositório e fazer backup seguro):

     ```bash
     keytool -genkeypair -v -keystore str-release.keystore -alias str-release -keyalg RSA -keysize 2048 -validity 10000
     ```

   - Criar `android/keystore.properties` (adicionar ao `.gitignore`, nunca commitar):
     `storeFile`, `storePassword`, `keyAlias`, `keyPassword` — de preferência lidos de
     variáveis de ambiente/CI.
   - Em `android/app/build.gradle`, configurar `signingConfigs.release` a partir desse arquivo
     e aplicar em `buildTypes.release` (`minifyEnabled`/`shrinkResources` podem ser avaliados
     com cuidado para não quebrar o WebView; testar).
   - Atualizar `versionCode` (inteiro crescente) e `versionName` a cada release.
   - Gerar APK e/ou AAB (Play Store):

     ```bash
     gradlew.bat assembleRelease   # APK: android/app/build/outputs/apk/release/app-release.apk
     gradlew.bat bundleRelease     # AAB: android/app/build/outputs/bundle/release/app-release.aab
     ```

   - Verificar assinatura: `apksigner verify --verbose --print-certs
     android/app/build/outputs/apk/release/app-release.apk`.

9. **CI/CD (opcional, GitHub Actions):** job com JDK 21 + `android-actions/setup-android`,
   cache do Gradle, `pnpm install --frozen-lockfile`, `pnpm lint`, `pnpm test`, `pnpm build`,
   `cap sync android`, `gradlew assembleDebug` e upload do APK como artifact. Release assinado
   usa secrets (`KEYSTORE_BASE64`, senhas) e só roda em tag/versão.

### 5.3 Checklist de testes em aparelho físico

**Instalação e abertura**
- [ ] APK de debug instala limpo e abre sem tela branca/flash.
- [ ] Splash e ícone usam o branding (Navy/Midnight + azul `#2E7BFF`), ícone adaptativo sem
      cortes em launcher redondo/quadrado.
- [ ] App trava em landscape (ambas as orientações) e respeita notch/safe areas.
- [ ] Intro toca o `on11ze-intro-3d.mp4` local (sem rede), tenta som; se bloqueado, cai para
      muted com botão “Ativar som” que funciona com toque real.
- [ ] “Pular intro” e o fim natural do vídeo fazem fade-out e revelam o `PauseOverlay`.
- [ ] Erro de carregamento do vídeo (simular arquivo ausente) não trava a abertura.
- [ ] Intro não reaparece ao continuar, pausar ou usar “Nova Oficina”; reaparece ao reabrir o app.

**Touch e UI**
- [ ] 1 dedo orbita a câmera; pinça faz zoom; não há scroll/zoom da página.
- [ ] Tocar em parafusos pentalobe (celular) e peças internas (PC) acerta o alvo sem esforço.
- [ ] Arrastar peça do inventário não gira a câmera por engano; instalar por toque funciona.
- [ ] HUD, `OrderBoard`, `BenchControls`, `InventoryPanel` e modais cabem em 844×390 sem
      sobreposição crítica e com scroll quando necessário.
- [ ] Botão voltar do Android fecha modal → pausa → confirma saída, sem perder reparo.
- [ ] Textos de ajuda refletem gestos de toque.

**3D e performance**
- [ ] 30+ fps estáveis em aparelho low-end e 60 fps em mid-range (medir com Chrome Remote
      Debugging/Profiler).
- [ ] DPR limitado a 1.5 (ou fallback 1) e sem superaquecimento/throttling em sessão de 15 min.
- [ ] Cena recupera de background/foreground e de perda de contexto WebGL sem crash.
- [ ] Sem erros no console remoto; warning de sombras/Three.js limpo se possível.

**Offline, áudio e save**
- [ ] Modo avião do início ao fim: intro, cena 3D, rádio procedural, SFX, loja, reparo e save.
- [ ] Som do vídeo e rádio param/retomam ao ir para segundo plano; mute do HUD funciona.
- [ ] Concluir reparo, forçar parada e reabrir: save preservado (caixa, dia, estoque, upgrades,
      histórico, nome da oficina, rádio).
- [ ] Instalar novo APK por cima mantendo o save; desinstalar limpa os dados.
- [ ] `resetGame()` limpa `str-save` e não reabre a intro na mesma sessão.

**Release**
- [ ] Release assinado instala em aparelho limpo (sem debug anterior) e abre sem erro.
- [ ] `apksigner verify` confirma assinatura; `versionCode` incrementado.
- [ ] Tamanho do APK aceitável (medir contribuição de `assets/public/media`, JS e libs).

---

## 6. Riscos e mitigações

| Risco | Prob. | Impacto | Mitigação |
|---|---|---|---|
| WebGL fraco/ausente em aparelhos antigos | Média | Alto | Detecção de WebGL2, modo baixo (DPR 1, sem sombras, menos partículas), fallback visual e teste em low-end |
| Autoplay do vídeo bloqueado no WebView | Alta | Baixo | Fallback muted + botão “Ativar som” (já implementado no `IntroOverlay`) |
| Fonte Inter externa quebrando offline | Alta | Baixo | Self-host dos `.woff2` em `public/fonts/` ou remover Google Fonts |
| Alvos de toque pequenos (parafusos/peças) | Alta | Alto | Hit proxies ≥ 44 px, tap-to-select, fallback de instalação sem drag, testes em 844×390 |
| `localStorage` perdido ao trocar origem/esquema | Baixa | Alto | Fixar `https://localhost` desde o primeiro build; não usar `clearCache` |
| Conflito entre toque em peça e `OrbitControls` | Média | Médio | Filtrar tap vs drag, pausar controle durante interação, `touch-action: none` |
| Build Android quebrando por JDK/SDK divergente | Média | Médio | Documentar versões, usar Gradle wrapper e CI com JDK/SDK fixos |
| APK maior pelo vídeo + WebView | Baixa | Baixo | Aceitar ~3,4 MB do vídeo; recomprimir se necessário |
| Perda de contexto WebGL ao alternar apps | Média | Médio | Tratar `webglcontextlost/restored`, pausar rádio e recriar cena |

---

## 7. Definição de Pronto (fase de implementação mobile)

- APK de debug e release assinado gerados de forma reproduzível a partir de `main`.
- Todos os itens do checklist de aparelho físico aprovados em pelo menos 2 aparelhos (low-end e
  mid-range).
- Jogo 100% jogável offline, com intro, áudio procedural e save persistindo entre sessões.
- Documentação de build/assinatura adicionada ao README ou a um `docs/mobile-build.md`.
