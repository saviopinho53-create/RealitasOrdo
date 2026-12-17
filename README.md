# C.R.I.S. // RealitasOrdo — Ordem Paranormal RPG

Aplicativo web/PWA em Português (BR) para gestão completa de fichas, campanhas em tempo real, combate e bestiário de **Ordem Paranormal RPG** (**Livro Base v1.3** + **Sobrevivendo ao Horror**).

## Principais Recursos

- **Motor de Regras Completo**: Classes base (*Combatente*, *Especialista*, *Ocultista*), *Mundano* e *Sobrevivente* (Estágios 1–5 com *Treinamento Especial*), modo padrão (`PE + SAN`) e modo opcional `PD` (*Jogando sem Sanidade*), Nível separado de NEX, proficiências com penalidade automática (`-2d20`), limites de patente e vestimentas, e *Custo do Paranormal*.
- **Dossiê na Mesa**: Ficha visual organizada em formato de pasta confidencial da Ordo Realitas sobre a mesa (com folha inclinada, aba de status, clipe e opção de alinhar em 1 clique no menu `⋯`), além de impressão limpa em PDF (`@media print`).
- **Oficina, Rituais & Rolagens**: Modificações/maldições de armas e equipamentos, rituais por elemento/círculo com manutenção de rituais sustentados, barra de *Turno Rápido* e gaveta de rolagens com filtros e rolagem secreta do Mestre.
- **Campanhas em Tempo Real (Firebase)**: Sincronização offline-first com transações atômicas no Firestore, feed de dados ao vivo, rastreador de combate com ocultação de stats de inimigos para jogadores, dano/cura em área com desconto automático de RD, contagem regressiva de condições por rodada e backup completo da campanha em JSON.
- **PWA Instalável & Acessível**: Service Worker com cache versionado (`realitas-ordo-v2`), aviso de atualização automática, foco por teclado (`:focus-visible`), suporte a `prefers-reduced-motion` e atalhos (`Esc`, `/` para busca, `R` para gaveta de dados).

## Arquitetura (Zero Build / GitHub Pages)

```
├── index.html          # Shell principal leve (ES Modules + PWA)
├── style.css           # Tema Dossiê na Mesa, acessibilidade e @media print
├── data.js             # Base de dados v1.3 + Sobrevivendo ao Horror
├── firebase.js         # Camada Local + Firestore (persistência offline e transações)
├── sw.js               # Service Worker v2 (cache + fallback seguro de navegação)
├── manifest.json       # Manifesto PWA
└── js/
    ├── main.js         # Bootstrap, atalhos de teclado e atualização do PWA
    ├── state.js        # Estado global e utilitários
    ├── rules.js        # Cálculo derivado, proficiências e pré-requisitos
    ├── dice.js         # Motor de dados, armas e gaveta de rolagens
    ├── ui.js           # Temas, toasts, debounce de salvamento e modais globais
    ├── library.js      # Biblioteca de agentes
    ├── creator.js      # Recrutamento guiado de novos agentes
    ├── sheet.js        # Cabeçalho, vitais, pasta do dossiê e upgrades de NEX
    ├── sheet-tabs.js   # Abas da ficha (Perícias, Poderes, Inventário, Rituais, Bio)
    ├── creatures.js    # Bestiário e gerador de NPCs
    └── campaigns.js    # Campanhas, combate tático, AoE e backup JSON
```

## Como Rodar Localmente

Como o projeto usa ES Modules nativos (`type="module"`), abra via servidor HTTP local (ex.: Live Server do VS Code ou Python):

```bash
python3 -m http.server 8080
```

Depois acesse `http://localhost:8080`.
