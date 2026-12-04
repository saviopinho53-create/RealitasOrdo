// ============================================================================
// ORDEM PARANORMAL RPG (v1.3) — BASE DE DADOS COMPLETA
// ============================================================================

window.OP_DATA = {
  ELEMENTS: {
    conhecimento: {
      id: "conhecimento",
      name: "Conhecimento",
      color: "#eab308",
      glow: "rgba(234, 179, 8, 0.35)",
      oppressor: "sangue",
      opposes: "energia",
      motto: "Saber tudo é perder tudo."
    },
    energia: {
      id: "energia",
      name: "Energia",
      color: "#a855f7",
      glow: "rgba(168, 85, 247, 0.35)",
      oppressor: "conhecimento",
      opposes: "morte",
      motto: "O caos é inevitável."
    },
    morte: {
      id: "morte",
      name: "Morte",
      color: "#94a3b8",
      glow: "rgba(148, 163, 184, 0.3)",
      oppressor: "energia",
      opposes: "sangue",
      motto: "Todas as coisas precisam de um fim."
    },
    sangue: {
      id: "sangue",
      name: "Sangue",
      color: "#ef4444",
      glow: "rgba(239, 68, 68, 0.35)",
      oppressor: "morte",
      opposes: "conhecimento",
      motto: "Tudo começa pelo Sangue."
    },
    medo: {
      id: "medo",
      name: "Medo",
      color: "#e2e8f0",
      glow: "rgba(226, 232, 240, 0.35)",
      oppressor: null,
      opposes: null,
      motto: "O Medo é impossível."
    }
  },

  NEX_STEPS: [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99],

  PATENTES: [
    { id: "recruta", name: "Recruta", minPP: 0, credit: "Baixo", limits: { I: 2, II: 0, III: 0, IV: 0 }, cursedAllowed: false },
    { id: "operador", name: "Operador", minPP: 20, credit: "Médio", limits: { I: 3, II: 1, III: 0, IV: 0 }, cursedAllowed: false },
    { id: "agente_especial", name: "Agente Especial", minPP: 50, credit: "Médio", limits: { I: 3, II: 2, III: 1, IV: 0 }, cursedAllowed: true },
    { id: "oficial_operacoes", name: "Oficial de Operações", minPP: 100, credit: "Alto", limits: { I: 3, II: 3, III: 2, IV: 1 }, cursedAllowed: true },
    { id: "agente_elite", name: "Agente de Elite", minPP: 200, credit: "Ilimitado", limits: { I: 3, II: 3, III: 3, IV: 2 }, cursedAllowed: true }
  ],

  PERICIAS: [
    { id: "acrobacia", name: "Acrobacia", attr: "AGI", onlyTrained: false, carga: true, kit: false },
    { id: "adestramento", name: "Adestramento", attr: "PRE", onlyTrained: true, carga: false, kit: false },
    { id: "artes", name: "Artes", attr: "PRE", onlyTrained: true, carga: false, kit: false },
    { id: "atletismo", name: "Atletismo", attr: "FOR", onlyTrained: false, carga: false, kit: false },
    { id: "atualidades", name: "Atualidades", attr: "INT", onlyTrained: false, carga: false, kit: false },
    { id: "ciencias", name: "Ciências", attr: "INT", onlyTrained: true, carga: false, kit: false },
    { id: "crime", name: "Crime", attr: "AGI", onlyTrained: true, carga: true, kit: true },
    { id: "diplomacia", name: "Diplomacia", attr: "PRE", onlyTrained: false, carga: false, kit: false },
    { id: "enganacao", name: "Enganação", attr: "PRE", onlyTrained: false, carga: false, kit: true },
    { id: "fortitude", name: "Fortitude", attr: "VIG", onlyTrained: false, carga: false, kit: false },
    { id: "furtividade", name: "Furtividade", attr: "AGI", onlyTrained: false, carga: true, kit: false },
    { id: "iniciativa", name: "Iniciativa", attr: "AGI", onlyTrained: false, carga: false, kit: false },
    { id: "intimidacao", name: "Intimidação", attr: "PRE", onlyTrained: false, carga: false, kit: false },
    { id: "intuicao", name: "Intuição", attr: "PRE", onlyTrained: false, carga: false, kit: false },
    { id: "investigacao", name: "Investigação", attr: "INT", onlyTrained: false, carga: false, kit: false },
    { id: "luta", name: "Luta", attr: "FOR", onlyTrained: false, carga: false, kit: false },
    { id: "medicina", name: "Medicina", attr: "INT", onlyTrained: false, carga: false, kit: true },
    { id: "ocultismo", name: "Ocultismo", attr: "INT", onlyTrained: true, carga: false, kit: false },
    { id: "percepcao", name: "Percepção", attr: "PRE", onlyTrained: false, carga: false, kit: false },
    { id: "pilotagem", name: "Pilotagem", attr: "AGI", onlyTrained: true, carga: false, kit: false },
    { id: "pontaria", name: "Pontaria", attr: "AGI", onlyTrained: false, carga: false, kit: false },
    { id: "profissao", name: "Profissão", attr: "INT", onlyTrained: true, carga: false, kit: false },
    { id: "reflexos", name: "Reflexos", attr: "AGI", onlyTrained: false, carga: false, kit: false },
    { id: "religiao", name: "Religião", attr: "PRE", onlyTrained: true, carga: false, kit: false },
    { id: "sobrevivencia", name: "Sobrevivência", attr: "INT", onlyTrained: false, carga: false, kit: false },
    { id: "tatica", name: "Tática", attr: "INT", onlyTrained: true, carga: false, kit: false },
    { id: "tecnologia", name: "Tecnologia", attr: "INT", onlyTrained: true, carga: false, kit: true },
    { id: "vontade", name: "Vontade", attr: "PRE", onlyTrained: false, carga: false, kit: false }
  ],

  ORIGENS: [
    { id: "academico", name: "Acadêmico", skills: ["ciencias", "investigacao"], power: "Saber é Poder", desc: "Quando faz um teste usando Intelecto, pode gastar 2 PE para receber +5 nesse teste." },
    { id: "agente_saude", name: "Agente de Saúde", skills: ["intuicao", "medicina"], power: "Técnica Medicinal", desc: "Sempre que cura um personagem, adiciona seu Intelecto no total de PV curados." },
    { id: "amnesico", name: "Amnésico", skills: [], power: "Vislumbres do Passado", desc: "Duas perícias à escolha do mestre. 1x/sessão, teste de Intelecto (DT 10) para reconhecer algo; se passar, recebe 1d4 PE temporários." },
    { id: "artista", name: "Artista", skills: ["artes", "enganacao"], power: "Magnum Opus", desc: "1x/missão, pode determinar que uma pessoa em cena de interação o reconheça (+5 em testes de PRE contra ela)." },
    { id: "atleta", name: "Atleta", skills: ["acrobacia", "atletismo"], power: "110%", desc: "Quando faz um teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria), pode gastar 2 PE para receber +5." },
    { id: "chef", name: "Chef", skills: ["fortitude", "profissao"], power: "Ingrediente Secreto", desc: "Em cenas de interlúdio, ao cozinhar na ação alimentar-se, você e aliados recebem o benefício de dois pratos." },
    { id: "criminoso", name: "Criminoso", skills: ["crime", "furtividade"], power: "O Crime Compensa", desc: "No final de uma missão, escolha um item encontrado; na próxima missão pode incluí-lo fora do limite de patente." },
    { id: "cultista_arrependido", name: "Cultista Arrependido", skills: ["ocultismo", "religiao"], power: "Traços do Outro Lado", desc: "Possui um poder paranormal à sua escolha, mas começa o jogo com metade da Sanidade normal para sua classe." },
    { id: "desgarrado", name: "Desgarrado", skills: ["fortitude", "sobrevivencia"], power: "Calejado", desc: "Você recebe +1 PV para cada 5% de NEX." },
    { id: "engenheiro", name: "Engenheiro", skills: ["profissao", "tecnologia"], power: "Ferramenta Favorita", desc: "Um item à sua escolha (exceto armas) conta como uma categoria abaixo." },
    { id: "executivo", name: "Executivo", skills: ["diplomacia", "profissao"], power: "Processo Otimizado", desc: "Em testes estendidos ou para revisar documentos, pode pagar 2 PE para receber +5 no teste." },
    { id: "investigador", name: "Investigador", skills: ["investigacao", "percepcao"], power: "Faro para Pistas", desc: "1x/cena, ao procurar pistas, pode gastar 1 PE para receber +5 nesse teste." },
    { id: "lutador", name: "Lutador", skills: ["luta", "reflexos"], power: "Mão Pesada", desc: "Você recebe +2 em rolagens de dano com ataques corpo a corpo." },
    { id: "magnata", name: "Magnata", skills: ["diplomacia", "pilotagem"], power: "Patrocinador da Ordem", desc: "Seu limite de crédito é sempre considerado um acima do atual." },
    { id: "mercenario", name: "Mercenário", skills: ["iniciativa", "intimidacao"], power: "Posição de Combate", desc: "No primeiro turno de cada cena de ação, pode gastar 2 PE para receber uma ação de movimento adicional." },
    { id: "militar", name: "Militar", skills: ["pontaria", "tatica"], power: "Para Bellum", desc: "Você recebe +2 em rolagens de dano com armas de fogo." },
    { id: "operario", name: "Operário", skills: ["fortitude", "profissao"], power: "Ferramenta de Trabalho", desc: "Escolha uma arma simples ou tática ligada à profissão; sabe usá-la e recebe +1 em ataque, dano e margem de ameaça." },
    { id: "policial", name: "Policial", skills: ["percepcao", "pontaria"], power: "Patrulha", desc: "Você recebe +2 em Defesa." },
    { id: "religioso", name: "Religioso", skills: ["religiao", "vontade"], power: "Acalentar", desc: "Recebe +5 em Religião para acalmar. Ao acalmar, o alvo recupera 1d6 + PRE de Sanidade." },
    { id: "servidor_publico", name: "Servidor Público", skills: ["intuicao", "vontade"], power: "Espírito Cívico", desc: "Sempre que faz um teste para ajudar, pode gastar 1 PE para aumentar o bônus concedido em +2." },
    { id: "teorico", name: "Teórico da Conspiração", skills: ["investigacao", "ocultismo"], power: "Eu Já Sabia", desc: "Você recebe resistência a dano mental igual ao seu Intelecto." },
    { id: "ti", name: "T.I.", skills: ["investigacao", "tecnologia"], power: "Motor de Busca", desc: "Com acesso à internet, pode gastar 2 PE para substituir qualquer teste de perícia por Tecnologia." },
    { id: "trabalhador_rural", name: "Trabalhador Rural", skills: ["adestramento", "sobrevivencia"], power: "Desbravador", desc: "Gasta 2 PE para +5 em Adestramento/Sobrevivência e ignora penalidade de deslocamento por terreno difícil." },
    { id: "trambiqueiro", name: "Trambiqueiro", skills: ["crime", "enganacao"], power: "Impostor", desc: "1x/cena, pode gastar 2 PE para substituir um teste de perícia qualquer por Enganação." },
    { id: "universitario", name: "Universitário", skills: ["atualidades", "investigacao"], power: "Dedicação", desc: "Recebe +1 PE e +1 PE adicional a cada NEX ímpar (15%, 25%...). Limite de PE por turno aumenta em +1." },
    { id: "vitima", name: "Vítima", skills: ["reflexos", "vontade"], power: "Cicatrizes Psicológicas", desc: "Você recebe +1 de Sanidade para cada 5% de NEX." }
  ],

  CLASSES: {
    mundano: {
      id: "mundano",
      name: "Mundano (NEX 0%)",
      pvBase: 8, pvPerNex: 0,
      peBase: 1, pePerNex: 0,
      sanBase: 8, sanPerNex: 0,
      baseSkillsCount: 1,
      fixedSkillChoices: [],
      proficiencies: ["Armas simples"],
      grauTreinamentoBase: 0,
      baseAbility: { name: "Empenho", desc: "Quando faz um teste de perícia, você pode gastar 1 PE para receber +2 nesse teste." },
      powers: [],
      tracks: []
    },
    combatente: {
      id: "combatente",
      name: "Combatente",
      pvBase: 20, pvPerNex: 4,
      peBase: 2, pePerNex: 2,
      sanBase: 12, sanPerNex: 3,
      baseSkillsCount: 1,
      fixedSkillChoices: [
        { label: "Combate", options: ["luta", "pontaria"] },
        { label: "Resistência", options: ["fortitude", "reflexos"] }
      ],
      proficiencies: ["Armas simples", "Armas táticas", "Proteções leves"],
      grauTreinamentoBase: 2,
      baseAbility: {
        name: "Ataque Especial",
        desc: "Ao atacar, gaste 2 PE para +5 no ataque ou dano. Em NEX 25% (3 PE, +10), NEX 55% (4 PE, +15), NEX 85% (5 PE, +20), podendo dividir em bônus de +5."
      },
      powers: [
        { id: "armamento_pesado", name: "Armamento Pesado", req: "For 2", desc: "Você recebe proficiência com armas pesadas." },
        { id: "artista_marcial", name: "Artista Marcial", req: null, desc: "Seus ataques desarmados causam 1d6 de dano (1d8 em NEX 35%, 1d10 em NEX 70%), podem causar dano letal e se tornam ágeis." },
        { id: "ataque_oportunidade", name: "Ataque de Oportunidade", req: null, desc: "Quando um ser sai voluntariamente de um espaço adjacente, gaste reação e 1 PE para fazer um ataque corpo a corpo." },
        { id: "combater_duas_armas", name: "Combater com Duas Armas", req: "Agi 3, Luta ou Pontaria", desc: "Empunhando duas armas (ao menos uma leve), pode fazer dois ataques na ação agredir sofrendo -1d20 nos ataques." },
        { id: "combate_defensivo", name: "Combate Defensivo", req: "Int 2", desc: "Ao usar agredir, sofre -1d20 nos ataques e recebe +5 na Defesa até seu próximo turno." },
        { id: "golpe_demolidor", name: "Golpe Demolidor", req: "For 2, Luta", desc: "Ao usar quebrar ou atacar um objeto, gaste 1 PE para causar +2 dados de dano do mesmo tipo." },
        { id: "golpe_pesado", name: "Golpe Pesado", req: null, desc: "Enquanto empunhar uma arma corpo a corpo, o dano dela aumenta em mais um dado do mesmo tipo." },
        { id: "incansavel", name: "Incansável", req: null, desc: "1x/cena, gaste 2 PE para fazer uma ação de investigação adicional usando Força ou Agilidade." },
        { id: "presteza_atletica", name: "Presteza Atlética", req: null, desc: "Ao facilitar investigação, gaste 1 PE para usar Força ou Agilidade; se passar, próximo aliado ganha +1d20." },
        { id: "protecao_pesada", name: "Proteção Pesada", req: "NEX 30%", desc: "Você recebe proficiência com Proteções Pesadas." },
        { id: "reflexos_defensivos", name: "Reflexos Defensivos", req: "Agi 2", desc: "Você recebe +2 em Defesa e em testes de resistência." },
        { id: "saque_rapido", name: "Saque Rápido", req: "Iniciativa", desc: "Saca ou guarda itens como ação livre. Com contagem de munição, recarrega 1x/rodada como ação livre." },
        { id: "segurar_gatilho", name: "Segurar o Gatilho", req: "NEX 60%", desc: "Ao acertar com arma de fogo, pode fazer outro ataque pagando 2 PE por cada ataque já feito no turno." },
        { id: "sentido_tatico", name: "Sentido Tático", req: "Int 2, Percepção, Tática", desc: "Gaste ação de movimento e 2 PE para ganhar bônus igual ao Intelecto em Defesa e resistências até o fim da cena." },
        { id: "tanque_guerra", name: "Tanque de Guerra", req: "Proteção Pesada", desc: "Usando proteção pesada, a Defesa e a resistência a dano que ela fornece aumentam em +2." },
        { id: "tiro_certeiro", name: "Tiro Certeiro", req: "Pontaria", desc: "Com arma de disparo, soma Agilidade no dano e ignora penalidade contra alvos em combate corpo a corpo." },
        { id: "tiro_cobertura", name: "Tiro de Cobertura", req: null, desc: "Ação padrão e 1 PE: Pontaria vs Vontade; alvo não sai do lugar e sofre -5 em ataques." },
        { id: "transcender", name: "Transcender", req: null, isTranscend: true, desc: "Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX." },
        { id: "treinamento_pericia", name: "Treinamento em Perícia", req: null, repeatable: true, desc: "Escolha duas perícias para se tornar treinado (veterano em NEX 35%+, expert em NEX 70%+)." }
      ],
      tracks: [
        {
          id: "aniquilador", name: "Aniquilador",
          abilities: {
            10: { name: "A Favorita", desc: "Escolha uma arma para ser sua favorita. A categoria da arma escolhida é reduzida em I." },
            40: { name: "Técnica Secreta", desc: "Categoria reduzida em II. Ao atacar com ela, gaste 2 PE para Amplo (alvo adjacente) ou Destruidor (+1 multiplicador crítico)." },
            65: { name: "Técnica Sublime", desc: "Adiciona Letal (+2 margem de ameaça, ou +5 se escolhido 2x) e Perfurante (ignora 5 RD) à Técnica Secreta." },
            99: { name: "Máquina de Matar", desc: "Categoria reduzida em III, +2 margem de ameaça e +1 dado de dano do mesmo tipo." }
          }
        },
        {
          id: "comandante_campo", name: "Comandante de Campo",
          abilities: {
            10: { name: "Inspirar Confiança", desc: "Reação e 2 PE: aliado em alcance curto rola novamente um teste recém realizado." },
            40: { name: "Estrategista", desc: "Ação padrão e 1 PE/aliado (até INT): aliados em alcance curto ganham ação de movimento adicional." },
            65: { name: "Brecha na Guarda", desc: "1x/rodada, reação e 2 PE: aliado em alcance curto faz ataque adicional no mesmo inimigo. Alcance aumenta para médio." },
            99: { name: "Oficial Comandante", desc: "Ação padrão e 5 PE: cada aliado visível em alcance médio recebe ação padrão adicional no próximo turno." }
          }
        },
        {
          id: "guerreiro", name: "Guerreiro",
          abilities: {
            10: { name: "Técnica Letal", desc: "Você recebe +2 na margem de ameaça com todos os seus ataques corpo a corpo." },
            40: { name: "Revidar", desc: "Sempre que bloquear um ataque, pode gastar reação e 2 PE para fazer um ataque corpo a corpo no atacante." },
            65: { name: "Força Opressora", desc: "Ao acertar corpo a corpo, gaste 1 PE para derrubar ou empurrar como ação livre (+5 por 10 de dano ao empurrar; +1 PE ataque extra se derrubar)." },
            99: { name: "Potência Máxima", desc: "Quando usa Ataque Especial com armas corpo a corpo, todos os bônus numéricos são dobrados." }
          }
        },
        {
          id: "operacoes_especiais", name: "Operações Especiais",
          abilities: {
            10: { name: "Iniciativa Aprimorada", desc: "Você recebe +5 em Iniciativa e uma ação de movimento adicional na primeira rodada." },
            40: { name: "Ataque Extra", desc: "1x/rodada, quando faz um ataque, pode gastar 2 PE para fazer um ataque adicional." },
            65: { name: "Surto de Adrenalina", desc: "1x/rodada, pode gastar 5 PE para realizar uma ação padrão ou de movimento adicional." },
            99: { name: "Sempre Alerta", desc: "Você recebe uma ação padrão adicional no início de cada cena de combate." }
          }
        },
        {
          id: "tropa_choque", name: "Tropa de Choque",
          abilities: {
            10: { name: "Casca Grossa", desc: "Você recebe +1 PV para cada 5% de NEX e, ao bloquear, soma seu Vigor na RD recebida." },
            40: { name: "Cai Dentro", desc: "Reação e 1 PE: oponente em alcance curto atacando aliado faz Vontade (DT Vig) ou deve atacar você." },
            65: { name: "Duro de Matar", desc: "Reação e 2 PE: reduz dano não paranormal à metade (em NEX 85%, também reduz dano paranormal)." },
            99: { name: "Inquebrável", desc: "Machucado: +5 Defesa e RD 5. Morrendo: não fica indefeso e ainda pode agir." }
          }
        }
      ]
    },
    especialista: {
      id: "especialista",
      name: "Especialista",
      pvBase: 16, pvPerNex: 3,
      peBase: 3, pePerNex: 3,
      sanBase: 16, sanPerNex: 4,
      baseSkillsCount: 7,
      fixedSkillChoices: [],
      proficiencies: ["Armas simples", "Proteções leves"],
      grauTreinamentoBase: 5,
      baseAbility: {
        name: "Eclético & Perito",
        desc: "Eclético: gaste 2 PE para ser treinado em qualquer perícia num teste (Engenhosidade: +2 PE veterano em 40%, +4 PE expert em 75%). Perito: +1d6 em 2 perícias treinadas por 2 PE (+1d8 em 25%, +1d10 em 55%, +1d12 em 85%)."
      },
      powers: [
        { id: "artista_marcial_esp", name: "Artista Marcial", req: null, desc: "Seus ataques desarmados causam 1d6 de dano (1d8 em NEX 35%, 1d10 em NEX 70%), podem causar dano letal e contam como ágeis." },
        { id: "balistica_avancada", name: "Balística Avançada", req: null, desc: "Proficiência com armas táticas de fogo e +2 em rolagens de dano com armas de fogo." },
        { id: "conhecimento_aplicado", name: "Conhecimento Aplicado", req: "Int 2", desc: "Gaste 2 PE para mudar o atributo-base de uma perícia (exceto Luta e Pontaria) para Intelecto." },
        { id: "hacker", name: "Hacker", req: "Tecnologia", desc: "+5 em Tecnologia para invadir sistemas e reduz o tempo de hackear para ação completa." },
        { id: "maos_rapidas", name: "Mãos Rápidas", req: "Agi 3, Crime", desc: "Ao fazer um teste de Crime, pode pagar 1 PE para fazê-lo como ação livre." },
        { id: "mochila_utilidades", name: "Mochila de Utilidades", req: null, desc: "Um item à sua escolha (exceto armas) conta como uma categoria abaixo e ocupa 1 espaço a menos." },
        { id: "movimento_tatico", name: "Movimento Tático", req: "Atletismo", desc: "Gaste 1 PE para ignorar penalidade de deslocamento por terreno difícil e escalar até o fim do turno." },
        { id: "na_trilha_certa", name: "Na Trilha Certa", req: null, desc: "Ao ter sucesso em procurar pistas, gaste 1 PE para +1d20 no próximo teste (cumulativo)." },
        { id: "nerd", name: "Nerd", req: null, desc: "1x/cena, gaste 2 PE para Atualidades (DT 20) e receber uma informação útil para a cena." },
        { id: "ninja_urbano", name: "Ninja Urbano", req: null, desc: "Proficiência com armas táticas corpo a corpo e de disparo (exceto fogo) e +2 no dano com elas." },
        { id: "pensamento_agil", name: "Pensamento Ágil", req: null, desc: "1x/rodada em investigação, gaste 2 PE para uma ação de procurar pistas adicional." },
        { id: "perito_explosivos", name: "Perito em Explosivos", req: null, desc: "Soma Intelecto na DT de seus explosivos e exclui até INT alvos da explosão." },
        { id: "primeira_impressao", name: "Primeira Impressão", req: null, desc: "Recebe +2d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição em uma cena." },
        { id: "transcender", name: "Transcender", req: null, isTranscend: true, desc: "Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX." },
        { id: "treinamento_pericia", name: "Treinamento em Perícia", req: null, repeatable: true, desc: "Escolha duas perícias para se tornar treinado (veterano em NEX 35%+, expert em NEX 70%+)." }
      ],
      tracks: [
        {
          id: "atirador_elite", name: "Atirador de Elite",
          abilities: {
            10: { name: "Mira de Elite", desc: "Proficiência com armas de fogo que usam balas longas e soma Intelecto no dano com elas." },
            40: { name: "Disparo Letal", desc: "Ao mirar, gaste 1 PE para +2 na margem de ameaça do próximo ataque até o fim do próximo turno." },
            65: { name: "Disparo Impactante", desc: "Ao atacar com arma de fogo, gaste 2 PE para fazer manobra derrubar, desarmar, empurrar ou quebrar em vez de dano." },
            99: { name: "Atirar para Matar", desc: "Quando faz um acerto crítico com arma de fogo, causa dano máximo sem precisar rolar dados." }
          }
        },
        {
          id: "infiltrador", name: "Infiltrador",
          abilities: {
            10: { name: "Ataque Furtivo", desc: "1x/rodada contra alvo desprevenido ou flanqueado: gaste 1 PE para +1d6 de dano (+2d6 em 40%, +3d6 em 65%, +4d6 em 99%)." },
            40: { name: "Gatuno", desc: "+5 em Atletismo e Crime e percorre deslocamento normal ao se esconder sem penalidade." },
            65: { name: "Assassinar", desc: "Movimento e 3 PE: dobra dados do próximo Ataque Furtivo e deixa o alvo inconsciente ou morrendo (Fortitude DT Agi evita)." },
            99: { name: "Sombra Fugaz", desc: "Ao fazer Furtividade após atacar, gaste 3 PE para não sofrer a penalidade de -3d20." }
          }
        },
        {
          id: "medico_campo", name: "Médico de Campo",
          abilities: {
            10: { name: "Paramédico", desc: "Requer Medicina e kit. Padrão e 2 PE: cura 2d10 PV (+1d10 em 40/65/99% por +1 PE/dado) em si ou aliado adjacente." },
            40: { name: "Equipe de Trauma", desc: "Padrão e 2 PE: remove uma condição negativa (exceto morrendo) de um aliado adjacente." },
            65: { name: "Resgate", desc: "1x/rodada, aproxima-se como ação livre de aliado machucado/morrendo; curar/remover condição dá +5 Defesa a ambos. Carga de corpo reduzida à metade." },
            99: { name: "Reanimação", desc: "1x/cena, ação completa e 10 PE: traz de volta à vida personagem morto na mesma cena (exceto dano massivo)." }
          }
        },
        {
          id: "negociador", name: "Negociador",
          abilities: {
            10: { name: "Eloquência", desc: "Completa e 1 PE/alvo em alcance curto: Diplomacia/Enganação/Intimidação vs Vontade deixa alvos fascinados enquanto se concentrar." },
            40: { name: "Discurso Motivador", desc: "Padrão e 4 PE: você e aliados em alcance curto ganham +1d20 em testes de perícia até o fim da cena (8 PE para +2d20 em NEX 65%)." },
            65: { name: "Eu Conheço um Cara", desc: "1x/missão, ativa rede de contatos para trocar equipamentos, conseguir descanso ou resgate." },
            99: { name: "Truque de Mestre", desc: "Gaste 5 PE para simular o efeito de qualquer habilidade vista em um aliado durante a cena." }
          }
        },
        {
          id: "tecnico", name: "Técnico",
          abilities: {
            10: { name: "Inventário Otimizado", desc: "Você soma seu Intelecto à sua Força para calcular sua capacidade de carga." },
            40: { name: "Remendão", desc: "Completa e 1 PE: remove condição quebrado de equipamento. Equipamentos gerais têm categoria reduzida em I." },
            65: { name: "Improvisar", desc: "Completa e 2 PE + 2 PE/cat: improvisa um equipamento geral funcional até o fim da cena." },
            99: { name: "Preparado para Tudo", desc: "Movimento e 3 PE/cat: lembra que colocou qualquer item (exceto armas) no fundo da bolsa!" }
          }
        }
      ]
    },
    ocultista: {
      id: "ocultista",
      name: "Ocultista",
      pvBase: 12, pvPerNex: 2,
      peBase: 4, pePerNex: 4,
      sanBase: 20, sanPerNex: 5,
      baseSkillsCount: 3,
      fixedSkillChoices: [
        { label: "Obrigatória", options: ["ocultismo"] },
        { label: "Obrigatória", options: ["vontade"] }
      ],
      proficiencies: ["Armas simples"],
      grauTreinamentoBase: 3,
      baseAbility: {
        name: "Escolhido pelo Outro Lado",
        desc: "Começa com 3 rituais de 1º círculo e aprende +1 ritual de círculo acessível a cada novo NEX (2º círculo em 25%, 3º em 55%, 4º em 85%)."
      },
      powers: [
        { id: "camuflar_ocultismo", name: "Camuflar Ocultismo", req: null, desc: "Ação livre esconde sigilos. Ao lançar ritual, gaste +2 PE para conjurar sem componentes nem gestos (DT 25 Ocultismo para notar)." },
        { id: "criar_selo", name: "Criar Selo", req: null, desc: "Fabrica selos paranormais em ação de interlúdio gastando PE do ritual (máx. igual à Presença)." },
        { id: "envolto_misterio", name: "Envolto em Mistério", req: null, desc: "+5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo." },
        { id: "especialista_elemento", name: "Especialista em Elemento", req: null, desc: "Escolha um elemento. A DT para resistir aos seus rituais desse elemento aumenta em +2." },
        { id: "ferramentas_paranormais", name: "Ferramentas Paranormais", req: null, desc: "Reduz a categoria de um item paranormal em I e ativa itens paranormais sem pagar seu custo em PE." },
        { id: "fluxo_poder", name: "Fluxo de Poder", req: "NEX 60%", desc: "Pode manter dois efeitos sustentados de rituais ativos ao mesmo tempo pagando cada custo." },
        { id: "guiado_paranormal", name: "Guiado pelo Paranormal", req: null, desc: "1x/cena, gaste 2 PE para fazer uma ação de investigação adicional." },
        { id: "identificacao_paranormal", name: "Identificação Paranormal", req: null, desc: "+10 em testes de Ocultismo para identificar criaturas, objetos ou rituais." },
        { id: "improvisar_componentes", name: "Improvisar Componentes", req: null, desc: "1x/cena, ação completa e Investigação (DT 15) para encontrar componentes ritualísticos de um elemento." },
        { id: "intuicao_paranormal", name: "Intuição Paranormal", req: null, desc: "Ao facilitar investigação, soma seu Intelecto ou Presença no teste." },
        { id: "mestre_elemento", name: "Mestre em Elemento", req: "Especialista em Elemento, NEX 45%", desc: "O custo para lançar rituais do elemento escolhido diminui em -1 PE." },
        { id: "ritual_potente", name: "Ritual Potente", req: "Int 2", desc: "Você soma seu Intelecto nas rolagens de dano ou nos efeitos de cura de seus rituais." },
        { id: "ritual_predileto", name: "Ritual Predileto", req: null, desc: "Escolha um ritual conhecido. Reduz em -1 PE o custo dele (cumulativo com outras fontes)." },
        { id: "tatuagem_ritualistica", name: "Tatuagem Ritualística", req: null, desc: "Reduz em -1 PE o custo de rituais de alcance pessoal que têm você como alvo." },
        { id: "transcender", name: "Transcender", req: null, isTranscend: true, desc: "Escolha um poder paranormal. Você recebe o poder escolhido, mas não ganha Sanidade neste aumento de NEX." },
        { id: "treinamento_pericia", name: "Treinamento em Perícia", req: null, repeatable: true, desc: "Escolha duas perícias para se tornar treinado (veterano em NEX 35%+, expert em NEX 70%+)." }
      ],
      tracks: [
        {
          id: "conduite", name: "Conduíte",
          abilities: {
            10: { name: "Ampliar Ritual", desc: "Ao lançar ritual, gaste +2 PE para aumentar o alcance em um passo ou dobrar a área de efeito." },
            40: { name: "Acelerar Ritual", desc: "1x/rodada, aumente o custo do ritual em +4 PE para conjurá-lo como ação livre." },
            65: { name: "Anular Ritual", desc: "Quando alvo de ritual, gaste PE igual ao custo dele e faça teste oposto de Ocultismo para anulá-lo." },
            99: { name: "Canalizar o Medo", desc: "Você aprende o ritual Canalizar o Medo." }
          }
        },
        {
          id: "flagelador", name: "Flagelador",
          abilities: {
            10: { name: "Poder do Flagelo", desc: "Ao conjurar ritual, pode pagar PE com seus próprios PV à taxa de 2 PV por PE (recupera só com descanso)." },
            40: { name: "Abraçar a Dor", desc: "Ao sofrer dano não paranormal, gaste reação e 2 PE para reduzir esse dano à metade." },
            65: { name: "Absorver Agonia", desc: "Quando reduz um ou mais inimigos a 0 PV com ritual, ganha PE temporários igual ao círculo do ritual." },
            99: { name: "Medo Tangível", desc: "Você aprende o ritual Medo Tangível." }
          }
        },
        {
          id: "graduado", name: "Graduado",
          abilities: {
            10: { name: "Saber Ampliado", desc: "Aprende +1 ritual de 1º círculo e +1 de cada novo círculo desbloqueado (não conta no limite)." },
            40: { name: "Grimório Ritualístico", desc: "Cria grimório (1 espaço) com rituais de 1º/2º círculo igual a INT (+1 por novo círculo)." },
            65: { name: "Rituais Eficientes", desc: "A DT para resistir a todos os seus rituais aumenta em +5." },
            99: { name: "Conhecendo o Medo", desc: "Você aprende o ritual Conhecendo o Medo." }
          }
        },
        {
          id: "intuitivo", name: "Intuitivo",
          abilities: {
            10: { name: "Mente Sã", desc: "Você recebe resistência paranormal +5 (+5 em testes de resistência contra efeitos paranormais)." },
            40: { name: "Presença Poderosa", desc: "Adiciona sua Presença ao limite de PE por turno apenas para conjurar rituais." },
            65: { name: "Inabalável", desc: "Resistência a dano mental e paranormal 10. Se passar em Vontade para reduzir paranormal à metade, não sofre dano." },
            99: { name: "Presença do Medo", desc: "Você aprende o ritual Presença do Medo." }
          }
        },
        {
          id: "lamina_paranormal", name: "Lâmina Paranormal",
          abilities: {
            10: { name: "Lâmina Maldita", desc: "Aprende Amaldiçoar Arma (se já conhece, +1 PE reduz para movimento). Pode usar Ocultismo para atacar com a arma amaldiçoada." },
            40: { name: "Gladiador Paranormal", desc: "Ao acertar ataque corpo a corpo em inimigo, ganha 2 PE temporários (máx. por cena igual ao limite de PE)." },
            65: { name: "Conjuração Marcial", desc: "1x/rodada, ao lançar ritual de ação padrão, gaste 2 PE para fazer um ataque corpo a corpo como ação livre." },
            99: { name: "Lâmina do Medo", desc: "Você aprende o ritual Lâmina do Medo." }
          }
        }
      ]
    }
  },

  PARANORMAL_POWERS: [
    { id: "aprender_ritual", name: "Aprender Ritual", element: "variavel", req: null, repeatable: true, desc: "Aprende 1 ritual de 1º círculo (2º em NEX 45%+, 3º em NEX 75%+). Conta no limite de rituais (máx. igual ao Intelecto). Conta como poder do elemento escolhido.", affinity: "Não possui efeito adicional de afinidade." },
    { id: "resistir_elemento", name: "Resistir a Elemento", element: "variavel", req: null, repeatable: true, desc: "Escolha Conhecimento, Energia, Morte ou Sangue. Recebe resistência 10 contra esse elemento.", affinity: "Aumenta a resistência para 20." },
    // Conhecimento
    { id: "expansao_conhecimento", name: "Expansão de Conhecimento", element: "conhecimento", req: { element: "conhecimento", count: 1 }, desc: "Você aprende um poder de classe que não pertença à sua classe (cumprindo pré-requisitos).", affinity: "Você aprende um segundo poder de classe que não pertença à sua classe." },
    { id: "percepcao_paranormal", name: "Percepção Paranormal", element: "conhecimento", req: null, desc: "Em investigação, ao procurar pistas, pode rolar novamente um dado com resultado menor que 10.", affinity: "Pode rolar novamente até dois dados com resultado menor que 10." },
    { id: "precognicao", name: "Precognição", element: "conhecimento", req: { element: "conhecimento", count: 1 }, desc: "Você recebe +2 em Defesa e em testes de resistência.", affinity: "Você fica imune à condição desprevenido." },
    { id: "sensitivo", name: "Sensitivo", element: "conhecimento", req: null, desc: "Você recebe +5 em testes de Diplomacia, Intimidação e Intuição.", affinity: "Quando faz teste oposto usando uma dessas perícias, o oponente sofre -1d20." },
    { id: "visao_oculto", name: "Visão do Oculto", element: "conhecimento", req: null, desc: "Você recebe +5 em testes de Percepção e enxerga no escuro.", affinity: "Você ignora camuflagem." },
    // Energia
    { id: "afortunado", name: "Afortunado", element: "energia", req: null, desc: "1x/rolagem, pode rolar novamente um resultado 1 em qualquer dado que não seja d20.", affinity: "1x/teste, pode rolar novamente um resultado 1 em d20." },
    { id: "campo_protetor", name: "Campo Protetor", element: "energia", req: { element: "energia", count: 1 }, desc: "Ao usar esquiva, gaste 1 PE para receber +5 em Defesa.", affinity: "Também recebe +5 em Reflexos e, se passar em Reflexos para reduzir à metade, não sofre dano." },
    { id: "causalidade_fortuita", name: "Causalidade Fortuita", element: "energia", req: null, desc: "Em investigação, a DT para procurar pistas diminui em -5 até encontrar uma pista.", affinity: "A DT para procurar pistas sempre diminui em -5 para você." },
    { id: "golpe_sorte", name: "Golpe de Sorte", element: "energia", req: { element: "energia", count: 1 }, desc: "Seus ataques recebem +1 na margem de ameaça.", affinity: "Seus ataques recebem +1 no multiplicador de crítico." },
    { id: "manipular_entropia", name: "Manipular Entropia", element: "energia", req: { element: "energia", count: 1 }, desc: "Quando outro ser em alcance curto faz teste de perícia, gaste 2 PE para fazê-lo rolar novamente um dos dados.", affinity: "O alvo rola novamente todos os dados que você escolher." },
    // Morte
    { id: "encarar_morte", name: "Encarar a Morte", element: "morte", req: null, desc: "Durante cenas de ação, seu limite de gasto de PE aumenta em +1.", affinity: "Durante cenas de ação, seu limite de gasto de PE aumenta em +2 (total +3)." },
    { id: "escapar_morte", name: "Escapar da Morte", element: "morte", req: { element: "morte", count: 1 }, desc: "1x/cena, quando receber dano que o deixaria com 0 PV (exceto dano massivo), fica com 1 PV.", affinity: "Evita completamente o dano (em dano massivo, fica com 1 PV)." },
    { id: "potencial_aprimorado", name: "Potencial Aprimorado", element: "morte", req: null, desc: "Você recebe +1 ponto de esforço por NEX (atualiza ao subir de NEX).", affinity: "Você recebe +1 PE adicional por NEX (total +2 PE por NEX)." },
    { id: "potencial_reaproveitado", name: "Potencial Reaproveitado", element: "morte", req: null, desc: "1x/rodada, quando passa num teste de resistência, ganha 2 PE temporários.", affinity: "Você ganha 3 PE temporários, em vez de 2." },
    { id: "surto_temporal", name: "Surto Temporal", element: "morte", req: { element: "morte", count: 2 }, desc: "1x/cena, durante seu turno, gaste 3 PE para realizar uma ação padrão adicional.", affinity: "Pode usar este poder uma vez por turno." },
    // Sangue
    { id: "anatomia_insana", name: "Anatomia Insana", element: "sangue", req: { element: "sangue", count: 2 }, desc: "Você tem 50% de chance (par em 1d4) de ignorar dano adicional de acerto crítico ou ataque furtivo.", affinity: "Você é imune aos efeitos de acertos críticos e ataques furtivos." },
    { id: "arma_sangue", name: "Arma de Sangue", element: "sangue", req: null, desc: "Movimento e 2 PE: cria arma leve corpo a corpo (1d6 Sangue). Ao usar agredir, gaste 1 PE para ataque adicional com ela.", affinity: "Torna-se permanente e causa 1d10 pontos de dano de Sangue." },
    { id: "sangue_ferro", name: "Sangue de Ferro", element: "sangue", req: null, desc: "Você recebe +2 pontos de vida por NEX (atualiza ao subir de NEX).", affinity: "Você recebe +5 em Fortitude e se torna imune a venenos e doenças." },
    { id: "sangue_fervente", name: "Sangue Fervente", element: "sangue", req: { element: "sangue", count: 2 }, desc: "Enquanto estiver machucado, recebe +1 em Agilidade ou Força.", affinity: "O bônus aumenta para +2 em Agilidade ou Força." },
    { id: "sangue_vivo", name: "Sangue Vivo", element: "sangue", req: { element: "sangue", count: 1 }, desc: "Na 1ª vez que ficar machucado na cena, recebe cura acelerada 2 (até metade dos PV).", affinity: "A cura acelerada aumenta para 5." }
  ],

  RITUAIS: [
    // 1º CÍRCULO
    { id: "amaldiçoar_arma", name: "Amaldiçoar Arma", circle: 1, element: "variavel", exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo ou pacote de munição", duration: "Cena", res: "Nenhuma", desc: "Imbui a arma ou munição com o elemento escolhido ao aprender, causando +1d6 de dano do elemento.", discente: "+2 PE: +2d6 de dano. Requer 2º círculo.", verdadeiro: "+5 PE: +4d6 de dano. Requer 3º círculo e afinidade." },
    { id: "compreensao_paranormal", name: "Compreensão Paranormal", circle: 1, element: "conhecimento", exec: "Padrão", range: "Toque", target: "1 ser ou objeto", duration: "Cena", res: "Vontade anula (veja texto)", desc: "Entende qualquer linguagem humana escrita ou falada, ou sentimentos básicos de animais.", discente: "+2 PE: alcance curto, alvos escolhidos. Requer 2º círculo.", verdadeiro: "+5 PE: pessoal, fala, entende e escreve qualquer idioma humano. Requer 3º círculo." },
    { id: "enfeiticar", name: "Enfeitiçar", circle: 1, element: "conhecimento", exec: "Padrão", range: "Curto", target: "1 pessoa", duration: "Cena", res: "Vontade anula", desc: "Torna o alvo prestativo (+10 em Diplomacia). Alvo hostil ganha +5 na resistência.", discente: "+2 PE: sugere uma ação aceitável e o alvo obedece. Requer 2º círculo.", verdadeiro: "+5 PE: afeta todos os alvos no alcance. Requer 3º círculo." },
    { id: "ouvir_sussurros", name: "Ouvir os Sussurros", circle: 1, element: "conhecimento", exec: "Completa", range: "Pessoal", target: "Você", duration: "Instantânea", res: "Nenhuma", desc: "Faz uma pergunta de 'sim' ou 'não' sobre evento na mesma cena. 2-6 em 1d6 responde com verdade.", discente: "+2 PE: execução 1 min, pergunta até 1 dia no futuro. Requer 2º círculo.", verdadeiro: "+5 PE: execução 10 min, 1 pergunta/rodada por 5 rodadas. Requer 3º círculo." },
    { id: "perturbacao", name: "Perturbação", circle: 1, element: "conhecimento", exec: "Padrão", range: "Curto", target: "1 pessoa", duration: "1 rodada", res: "Vontade anula", desc: "Dá uma ordem imediata (Fuja, Largue, Pare, Sente-se ou Venha).", discente: "+2 PE: alvo '1 ser', adiciona comando 'Sofra' (3d8 Conhecimento + abalado).", verdadeiro: "+5 PE: até 5 seres ou comando 'Ataque'. Requer 3º círculo e afinidade." },
    { id: "tecer_ilusao", name: "Tecer Ilusão", circle: 1, element: "conhecimento", exec: "Padrão", range: "Médio", target: "Ilusão até 4 cubos de 1,5m", duration: "Cena", res: "Vontade desacredita", desc: "Cria ilusão visual ou sonora simples.", discente: "+2 PE: até 8 cubos, sustentada, combina imagem, som, odor e textura. Requer 2º círculo.", verdadeiro: "+5 PE: ilusão de perigo mortal (6d6 Conhecimento/turno). Requer 3º círculo." },
    { id: "terceiro_olho", name: "Terceiro Olho", circle: 1, element: "conhecimento", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Enxerga auras paranormais em alcance longo e identifica poder aproximado. Movimento analisa ser em alcance médio.", discente: "+2 PE: muda duração para 1 dia.", verdadeiro: "+5 PE: enxerga objetos e seres invisíveis." },

    { id: "amaldicoar_tecnologia", name: "Amaldiçoar Tecnologia", circle: 1, element: "energia", exec: "Padrão", range: "Toque", target: "1 acessório ou arma de fogo", duration: "Cena", res: "Nenhuma", desc: "O item recebe uma modificação à sua escolha.", discente: "+2 PE: duas modificações. Requer 2º círculo.", verdadeiro: "+5 PE: três modificações. Requer 3º círculo e afinidade." },
    { id: "coincidencia_forcada", name: "Coincidência Forçada", circle: 1, element: "energia", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", res: "Nenhuma", desc: "O alvo recebe +2 em testes de perícias.", discente: "+2 PE: aliados à escolha. Requer 2º círculo.", verdadeiro: "+5 PE: aliados à escolha e bônus +5. Requer 3º círculo e afinidade." },
    { id: "eletrocussao", name: "Eletrocussão", circle: 1, element: "energia", exec: "Padrão", range: "Curto", target: "1 ser ou objeto", duration: "Instantânea", res: "Fortitude parcial", desc: "Causa 3d6 de dano de eletricidade e deixa vulnerável por 1 rodada (dobro contra eletrônicos).", discente: "+2 PE: linha de 30m, 6d6 de Energia. Requer 2º círculo.", verdadeiro: "+5 PE: alvos escolhidos, 8d6 de Energia cada. Requer 3º círculo." },
    { id: "embaralhar", name: "Embaralhar", circle: 1, element: "energia", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Cria 3 cópias ilusórias (+6 Defesa; perde -2 cada vez que um ataque erra).", discente: "+2 PE: 5 cópias (+10 Defesa). Requer 2º círculo.", verdadeiro: "+5 PE: 8 cópias (+16 Defesa) e clarão ofuscante. Requer 3º círculo." },
    { id: "luz", name: "Luz", circle: 1, element: "energia", exec: "Padrão", range: "Curto", target: "1 objeto", duration: "Cena", res: "Vontade anula", desc: "Objeto emite luz brilhante em 9m de raio.", discente: "+2 PE: 4 esferas flutuantes que revelam silhuetas. Requer 2º círculo.", verdadeiro: "+5 PE: luz cálida (+1d20 Vontade aliados, ofusca inimigos). Requer 3º círculo." },
    { id: "polarizacao_caotica", name: "Polarização Caótica", circle: 1, element: "energia", exec: "Padrão", range: "Curto", target: "Você", duration: "Sustentada", res: "Vontade anula", desc: "Atrai objeto metálico (espaço 2) ou repele objetos (RD 5 a balístico, corte, impacto e perfuração).", discente: "+2 PE: instantânea, arremessa até 10 objetos/espaços (até 1d6/espaço).", verdadeiro: "+5 PE: levita e move ser ou objeto de espaço 10 por 9m." },

    { id: "cicatrizacao", name: "Cicatrização", circle: 1, element: "morte", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Nenhuma", desc: "O alvo recupera 3d8+3 PV, mas envelhece 1 ano automaticamente.", discente: "+2 PE: cura 5d8+5 PV. Requer 2º círculo.", verdadeiro: "+9 PE: alcance curto, seres escolhidos, cura 7d8+7 PV. Requer 4º círculo e afinidade." },
    { id: "consumir_manancial", name: "Consumir Manancial", circle: 1, element: "morte", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Instantânea", res: "Nenhuma", desc: "Recebe 3d6 pontos de vida temporários até o final da cena.", discente: "+2 PE: 6d6 PV temporários. Requer 2º círculo.", verdadeiro: "+5 PE: esfera de 6m, 3d6 de Morte nos seres e ganha PV temp igual ao dano total. Requer 3º círculo e afinidade." },
    { id: "decadencia", name: "Decadência", circle: 1, element: "morte", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Fortitude reduz à metade", desc: "Causa 2d8+2 pontos de dano de Morte.", discente: "+2 PE: sem resistência, 3d8+3 somado a um ataque corpo a corpo.", verdadeiro: "+5 PE: explosão de 6m ao redor de você, 8d8+8 de Morte. Requer 3º círculo." },
    { id: "definhar", name: "Definhar", circle: 1, element: "morte", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", res: "Fortitude parcial", desc: "Alvo fica fatigado (se passar, fica vulnerável).", discente: "+2 PE: alvo fica exausto (passar: fatigado). Requer 2º círculo.", verdadeiro: "+5 PE: como discente, até 5 seres. Requer 3º círculo e afinidade." },
    { id: "espirais_perdicao", name: "Espirais da Perdição", circle: 1, element: "morte", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", res: "Nenhuma", desc: "O alvo sofre -1d20 em testes de ataque.", discente: "+2 PE: penalidade de -2d20. Requer 2º círculo.", verdadeiro: "+8 PE: -2d20 em seres escolhidos. Requer 3º círculo." },
    { id: "nuvem_cinzas", name: "Nuvem de Cinzas", circle: 1, element: "morte", exec: "Padrão", range: "Curto", target: "Nuvem 6m raio", duration: "Cena", res: "Nenhuma", desc: "Camuflagem leve até 1,5m e total a partir de 3m.", discente: "+2 PE: aliados escolhidos enxergam através da nuvem. Requer 2º círculo.", verdadeiro: "+5 PE: deslocamento reduzido a 3m e -2 nos ataques dentro da nuvem. Requer 3º círculo." },

    { id: "arma_atroz", name: "Arma Atroz", circle: 1, element: "sangue", exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo", duration: "Sustentada", res: "Nenhuma", desc: "Arma recebe +2 em testes de ataque e +1 na margem de ameaça.", discente: "+2 PE: +5 em ataque. Requer 2º círculo.", verdadeiro: "+5 PE: +5 ataque, +2 margem de ameaça e +2 multiplicador crítico. Requer 3º círculo e afinidade." },
    { id: "armadura_sangue", name: "Armadura de Sangue", circle: 1, element: "sangue", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Carapaça fornece +5 em Defesa (não acumula com equipamento).", discente: "+5 PE: +10 Defesa e RD 5 balístico, corte, impacto, perfuração. Requer 3º círculo.", verdadeiro: "+9 PE: +15 Defesa e RD 10. Requer 4º círculo e afinidade." },
    { id: "corpo_adaptado", name: "Corpo Adaptado", circle: 1, element: "sangue", exec: "Padrão", range: "Toque", target: "1 pessoa ou animal", duration: "Cena", res: "Nenhuma", desc: "Imune a calor/frio extremos, respira na água e não sufoca em fumaça.", discente: "+2 PE: duração 1 dia.", verdadeiro: "+5 PE: alcance curto, pessoas/animais escolhidos." },
    { id: "distorcer_aparencia", name: "Distorcer Aparência", circle: 1, element: "sangue", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Vontade desacredita", desc: "Muda aparência completamente (+10 em Enganação para disfarce).", discente: "+2 PE: alcance curto, alvo 1 ser.", verdadeiro: "+5 PE: seres escolhidos. Requer 3º círculo." },
    { id: "fortalecimento_sensorial", name: "Fortalecimento Sensorial", circle: 1, element: "sangue", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Recebe +1d20 em Investigação, Luta, Percepção e Pontaria.", discente: "+2 PE: inimigos sofrem -1d20 ao atacar você. Requer 2º círculo.", verdadeiro: "+5 PE: imune a surpreendido/desprevenido e +10 Defesa e Reflexos. Requer 4º círculo e afinidade." },
    { id: "odio_incontrolavel", name: "Ódio Incontrolável", circle: 1, element: "sangue", exec: "Padrão", range: "Toque", target: "1 pessoa", duration: "Cena", res: "Nenhuma", desc: "+2 ataque e dano corpo a corpo, RD 5 físico; não pode conjurar nem usar Furtividade, deve atacar.", discente: "+2 PE: pode fazer ataque corpo a corpo adicional ao agredir.", verdadeiro: "+5 PE: +5 ataque/dano e metade do dano físico. Requer 3º círculo e afinidade." },

    { id: "cineraria", name: "Cinerária", circle: 1, element: "medo", exec: "Padrão", range: "Curto", target: "Nuvem 6m raio", duration: "Cena", res: "Nenhuma", desc: "Rituais conjurados dentro da névoa têm DT aumentada em +5.", discente: "+2 PE: rituais na névoa custam -2 PE.", verdadeiro: "+5 PE: rituais na névoa causam dano maximizado." },

    // 2º CÍRCULO
    { id: "aprimorar_mente", name: "Aprimorar Mente", circle: 2, element: "conhecimento", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Cena", res: "Nenhuma", desc: "Alvo recebe +1 em Intelecto ou Presença (afeta PE, perícias e graus).", discente: "+3 PE: bônus +2. Requer 3º círculo.", verdadeiro: "+7 PE: bônus +3. Requer 4º círculo e afinidade." },
    { id: "deteccao_ameacas", name: "Detecção de Ameaças", circle: 2, element: "conhecimento", exec: "Padrão", range: "Pessoal", target: "Esfera 18m raio", duration: "Cena", res: "Nenhuma", desc: "Sensação de perigo quando ser hostil ou armadilha entra na área (Percepção DT 20 revela direção/distância).", discente: "+3 PE: não fica desprevenido e +5 contra armadilhas. Requer 3º círculo.", verdadeiro: "+5 PE: duração 1 dia. Requer 4º círculo." },
    { id: "esconder_olhos", name: "Esconder dos Olhos", circle: 2, element: "conhecimento", exec: "Livre", range: "Pessoal", target: "Você", duration: "1 rodada", res: "Nenhuma", desc: "Invisível (camuflagem total e +15 Furtividade). Termina se atacar.", discente: "+3 PE: sustentada, esfera de 3m inclui aliados. Requer 3º círculo.", verdadeiro: "+7 PE: padrão, toque, sustentada, não dissipa ao atacar. Requer 4º círculo e afinidade." },
    { id: "invadir_mente", name: "Invadir Mente", circle: 2, element: "conhecimento", exec: "Padrão", range: "Médio/Toque", target: "1 ser ou 2 pessoas", duration: "Instantânea / 1 dia", res: "Vontade parcial / Nenhuma", desc: "Rajada Mental (6d6 Conhecimento + atordoado 1 rodada) OU Ligação Telepática à distância.", discente: "+3 PE: 10d6 ou ver/ouvir pelos sentidos. Requer 3º círculo.", verdadeiro: "+7 PE: 10d6 em seres escolhidos ou elo até 5 pessoas. Requer 4º círculo." },
    { id: "localizacao", name: "Localização", circle: 2, element: "conhecimento", exec: "Padrão", range: "Pessoal", target: "Círculo 90m raio", duration: "Cena", res: "Nenhuma", desc: "Indica direção e distância de uma pessoa ou objeto.", discente: "+3 PE: toque, 1h, descobre caminho mais direto.", verdadeiro: "+7 PE: área 1km de raio. Requer 4º círculo." },

    { id: "chamas_caos", name: "Chamas do Caos", circle: 2, element: "energia", exec: "Padrão", range: "Curto", target: "Veja texto", duration: "Cena", res: "Veja texto", desc: "Chamejar (+1d6 fogo na arma), Esquentar (1d6/rodada), Extinguir ou Modelar (3d6 fogo).", discente: "+3 PE: sustentada, projeta labareda 4d6 Energia/rodada.", verdadeiro: "+7 PE: como discente, 8d6 Energia. Requer 3º círculo." },
    { id: "contencao_fantasmagorica", name: "Contenção Fantasmagórica", circle: 2, element: "energia", exec: "Padrão", range: "Médio", target: "1 ser", duration: "Cena", res: "Reflexos anula", desc: "3 laços de Energia agarram o alvo (Defesa 10, 10 PV, RD 5 cada).", discente: "+3 PE: 6 laços, pode dividir alvos. Requer 3º círculo.", verdadeiro: "+5 PE: cada laço destruído causa 2d6+2 Energia. Requer 3º círculo e afinidade." },
    { id: "dissonancia_acustica", name: "Dissonância Acústica", circle: 2, element: "energia", exec: "Padrão", range: "Médio", target: "Esfera 6m raio", duration: "Sustentada", res: "Nenhuma", desc: "Todos na área ficam surdos e impedidos de conjurar rituais.", discente: "+1 PE: alvo 1 objeto emana silêncio em 3m.", verdadeiro: "+3 PE: duração cena, som não sai da área mas conjura dentro. Requer 3º círculo." },
    { id: "sopro_caos", name: "Sopro do Caos", circle: 2, element: "energia", exec: "Padrão", range: "Médio", target: "Varia", duration: "Sustentada", res: "Veja texto", desc: "Ascender (levita alvo Médio), Sopro (empurra em cone 4,5m) ou Vento forte.", discente: "+3 PE: afeta alvos Grandes.", verdadeiro: "+9 PE: afeta alvos Enormes." },
    { id: "tela_ruido", name: "Tela de Ruído", circle: 2, element: "energia", exec: "Padrão / Reação", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Recebe 30 PV temporários contra dano físico OU reação para RD 15 contra um dano.", discente: "+3 PE: 60 PV temporários / RD 30.", verdadeiro: "+7 PE: cria esfera imóvel que aprisiona 1 ser/objeto. Requer 4º círculo." },

    { id: "desacelerar_impacto", name: "Desacelerar Impacto", circle: 2, element: "morte", exec: "Reação", range: "Curto", target: "1 ser ou 10 espaços", duration: "Até solo/cena", res: "Nenhuma", desc: "Anula dano de queda ou reduz dano de projétil à metade.", verdadeiro: "+3 PE: até 100 espaços." },
    { id: "eco_espiral", name: "Eco Espiral", circle: 2, element: "morte", exec: "Padrão", range: "Curto", target: "1 ser", duration: "2 rodadas", res: "Fortitude metade", desc: "Concentra no 2º turno e descarrega no 3º causando dano de Morte igual ao dano sofrido pelo alvo na rodada de concentração.", discente: "+3 PE: até 5 seres.", verdadeiro: "+7 PE: concentra 2 rodadas e soma ambas. Requer 4º círculo e afinidade." },
    { id: "miasma_entropico", name: "Miasma Entrópico", circle: 2, element: "morte", exec: "Padrão", range: "Médio", target: "Nuvem 6m raio", duration: "Instantânea", res: "Fortitude parcial", desc: "Causa 4d8 de dano químico e deixa enjoado por 1 rodada.", discente: "+3 PE: muda o dano para 6d8 de Morte.", verdadeiro: "+7 PE: como discente, dura 3 rodadas. Requer 3º círculo." },
    { id: "paradoxo", name: "Paradoxo", circle: 2, element: "morte", exec: "Padrão", range: "Médio", target: "Esfera 6m raio", duration: "Instantânea", res: "Fortitude metade", desc: "Implosão temporal causa 6d6 pontos de dano de Morte na área.", discente: "+3 PE: esfera móvel de 1,5m por cena (4d6 Morte/rodada).", verdadeiro: "+7 PE: 13d6 de Morte; reduzidos a 0 PV viram cinzas se falharem. Requer 4º círculo." },
    { id: "velocidade_mortal", name: "Velocidade Mortal", circle: 2, element: "morte", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Sustentada", res: "Nenhuma", desc: "O alvo pode realizar uma ação de movimento adicional por turno.", discente: "+3 PE: recebe uma ação padrão adicional por turno.", verdadeiro: "+7 PE: alvos escolhidos. Requer 4º círculo e afinidade." },

    { id: "aprimorar_fisico", name: "Aprimorar Físico", circle: 2, element: "sangue", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Cena", res: "Nenhuma", desc: "Alvo recebe +1 em Agilidade ou Força.", discente: "+3 PE: bônus +2. Requer 3º círculo.", verdadeiro: "+7 PE: bônus +3. Requer 4º círculo e afinidade." },
    { id: "descarnar", name: "Descarnar", circle: 2, element: "sangue", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Fortitude parcial", desc: "Causa 6d8 (metade corte, metade Sangue) e hemorragia (2d8/turno).", discente: "+3 PE: 10d8 direto e 4d8 hemorragia. Requer 3º círculo.", verdadeiro: "+7 PE: pessoal, sustentada, +4d8 Sangue + hemorragia em ataques corpo a corpo. Requer 3º círculo e afinidade." },
    { id: "flagelo_sangue", name: "Flagelo de Sangue", circle: 2, element: "sangue", exec: "Padrão", range: "Toque", target: "1 pessoa", duration: "Cena", res: "Fortitude parcial", desc: "Marca ordem; desobedecer causa 10d6 de Sangue e enjoado.", discente: "+3 PE: alvo '1 ser (exceto Sangue)'. Requer 3º círculo.", verdadeiro: "+7 PE: como discente, duração 1 dia. Requer 4º círculo e afinidade." },
    { id: "hemofagia", name: "Hemofagia", circle: 2, element: "sangue", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Fortitude metade", desc: "Causa 6d6 de Sangue e recupera PV igual à metade do dano causado.", discente: "+3 PE: sem resistência, somado a ataque corpo a corpo.", verdadeiro: "+7 PE: cena, ação padrão para tocar e causar 4d6 curando metade. Requer 4º círculo." },
    { id: "transfusao_vital", name: "Transfusão Vital", circle: 2, element: "sangue", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Nenhuma", desc: "Transfere até 30 dos seus PV para curar outro ser.", discente: "+3 PE: até 50 PV. Requer 3º círculo.", verdadeiro: "+7 PE: até 100 PV. Requer 4º círculo." },

    { id: "protecao_rituais", name: "Proteção contra Rituais", circle: 2, element: "medo", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Cena", res: "Nenhuma", desc: "Resistência a dano paranormal 5 e +5 em resistências contra rituais e habilidades paranormais.", discente: "+3 PE: até 5 seres. Requer 3º círculo.", verdadeiro: "+6 PE: até 5 seres, RD 10 e +10. Requer 4º círculo." },
    { id: "rejeitar_nevoa", name: "Rejeitar Névoa", circle: 2, element: "medo", exec: "Padrão", range: "Curto", target: "Nuvem 6m raio", duration: "Cena", res: "Nenhuma", desc: "Rituais na área custam +2 PE/círculo e execução aumenta em um passo.", discente: "+2 PE: DT de rituais na área diminui em -5.", verdadeiro: "+5 PE: dano de rituais na névoa é sempre mínimo." },

    // 3º CÍRCULO
    { id: "alterar_memoria", name: "Alterar Memória", circle: 3, element: "conhecimento", exec: "Padrão", range: "Toque", target: "1 pessoa", duration: "Instantânea", res: "Vontade anula", desc: "Altera ou apaga memórias de até 1 hora atrás (recupera em 1d4 dias).", verdadeiro: "+4 PE: memórias de até 24 horas atrás. Requer 4º círculo." },
    { id: "contato_paranormal", name: "Contato Paranormal", circle: 3, element: "conhecimento", exec: "Completa", range: "Pessoal", target: "Você", duration: "1 dia", res: "Nenhuma", desc: "Recebe 6d6 para somar em perícias; rolar 6 faz perder 2 SAN.", discente: "+4 PE: dados d8 (8 toma 3 SAN). Requer 4º círculo.", verdadeiro: "+9 PE: dados d12 (12 toma 5 SAN). Requer 4º círculo e afinidade." },
    { id: "mergulho_mental", name: "Mergulho Mental", circle: 3, element: "conhecimento", exec: "Padrão", range: "Toque", target: "1 pessoa", duration: "Sustentada", res: "Vontade parcial", desc: "Alvo deve responder perguntas de sim/não sem mentir.", verdadeiro: "+4 PE: execução 1 dia, ilimitado com cuba de ouro e máscara. Requer 4º círculo." },
    { id: "videncia", name: "Vidência", circle: 3, element: "conhecimento", exec: "Completa", range: "Ilimitado", target: "1 ser", duration: "5 rodadas", res: "Vontade anula", desc: "Vê e ouve um ser à distância através de superfície reflexiva." },

    { id: "convocacao_instantanea", name: "Convocação Instantânea", circle: 3, element: "energia", exec: "Padrão", range: "Ilimitado", target: "1 objeto até 2 espaços", duration: "Instantânea", res: "Vontade anula", desc: "Invoca um objeto preparado de qualquer lugar para sua mão.", discente: "+4 PE: objeto de até 10 espaços.", verdadeiro: "+9 PE: recipiente de 10 espaços guardado no Outro Lado (-1 PE perm)." },
    { id: "salto_fantasma", name: "Salto Fantasma", circle: 3, element: "energia", exec: "Padrão", range: "Médio", target: "Você", duration: "Instantânea", res: "Nenhuma", desc: "Teletransporta você para um ponto em alcance médio que já tenha observado.", discente: "+2 PE: reação, salta 1,5m ganhando +10 Defesa e Reflexos.", verdadeiro: "+4 PE: alcance longo, você + 2 seres voluntários." },
    { id: "transfigurar_agua", name: "Transfigurar Água", circle: 3, element: "energia", exec: "Padrão", range: "Longo", target: "Esfera 30m raio", duration: "Cena", res: "Veja texto", desc: "Congelar, Derreter, Enchente, Evaporar (5d8 Energia) ou Partir.", verdadeiro: "+5 PE: Enchente +12m e Evaporar 10d8." },
    { id: "transfigurar_terra", name: "Transfigurar Terra", circle: 3, element: "energia", exec: "Padrão", range: "Longo", target: "9 cubos de 1,5m", duration: "Instantânea", res: "Veja texto", desc: "Amolecer (10d6 impacto), Modelar ou Solidificar.", discente: "+3 PE: 15 cubos.", verdadeiro: "+7 PE: afeta minerais e metais. Requer 4º círculo." },

    { id: "ancora_temporal", name: "Âncora Temporal", circle: 3, element: "morte", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", res: "Vontade parcial", desc: "Alvo falha em Vontade no início do turno e não pode se deslocar.", verdadeiro: "+4 PE: seres à sua escolha. Requer 4º círculo." },
    { id: "poeira_podridao", name: "Poeira da Podridão", circle: 3, element: "morte", exec: "Padrão", range: "Médio", target: "Nuvem 6m raio", duration: "Sustentada", res: "Fortitude metade", desc: "4d8 de Morte por turno e impede recuperação de PV se falhar.", verdadeiro: "+4 PE: dano 4d8+16." },
    { id: "tentaculos_lodo", name: "Tentáculos de Lodo", circle: 3, element: "morte", exec: "Padrão", range: "Médio", target: "Círculo 6m raio", duration: "Cena", res: "Nenhuma", desc: "Agarra com Ocultismo e esmaga causando 4d6 (impacto/Morte) por turno.", verdadeiro: "+5 PE: raio 9m e dano 6d6." },
    { id: "zerar_entropia", name: "Zerar Entropia", circle: 3, element: "morte", exec: "Padrão", range: "Curto", target: "1 pessoa", duration: "Cena", res: "Vontade parcial", desc: "Alvo fica paralisado (passar: lento).", discente: "+4 PE: alvo '1 ser'. Requer 4º círculo.", verdadeiro: "+11 PE: seres escolhidos. Requer 4º círculo e afinidade." },

    { id: "ferver_sangue", name: "Ferver Sangue", circle: 3, element: "sangue", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Sustentada", res: "Fortitude parcial", desc: "4d8 de Sangue e fica fraco no início de cada turno se falhar.", verdadeiro: "+4 PE: seres escolhidos. Requer 4º círculo e afinidade." },
    { id: "forma_monstruosa", name: "Forma Monstruosa", circle: 3, element: "sangue", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Tamanho Grande, +5 ataque/dano corpo a corpo, 30 PV temp; fúria selvagem.", discente: "+3 PE: imune a atordoamento, fadiga, sangramento, sono, veneno.", verdadeiro: "+9 PE: +10 ataque/dano e 50 PV temp. Requer 4º círculo e afinidade." },
    { id: "purgatorio", name: "Purgatório", circle: 3, element: "sangue", exec: "Padrão", range: "Curto", target: "Área 6m raio", duration: "Sustentada", res: "Fortitude parcial", desc: "Inimigos na área ficam vulneráveis a dano físico; sair causa 6d6 Sangue e impede movimento." },
    { id: "vomitar_pestes", name: "Vomitar Pestes", circle: 3, element: "sangue", exec: "Padrão", range: "Médio", target: "Enxame Grande (3m)", duration: "Sustentada", res: "Reflexos metade", desc: "Enxame causa 5d12 pontos de dano de Sangue no fim do seu turno.", discente: "+2 PE: quem falhar fica agarrado.", verdadeiro: "+5 PE: enxame Enorme com voo 18m." },

    { id: "dissipar_ritual", name: "Dissipar Ritual", circle: 3, element: "medo", exec: "Padrão", range: "Médio", target: "1 ser/objeto ou 3m", duration: "Instantânea", res: "Nenhuma", desc: "Teste de Ocultismo anula rituais ativos com DT <= resultado ou suprime item amaldiçoado por 1 dia." },

    // 4º CÍRCULO
    { id: "controle_mental", name: "Controle Mental", circle: 4, element: "conhecimento", exec: "Padrão", range: "Médio", target: "1 pessoa ou animal", duration: "Sustentada", res: "Vontade parcial", desc: "Domina a mente do alvo para obedecer comandos.", discente: "+5 PE: até 5 pessoas/animais.", verdadeiro: "+10 PE: até 10 pessoas/animais. Requer afinidade." },
    { id: "inexistir", name: "Inexistir", circle: 4, element: "conhecimento", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Vontade parcial", desc: "Causa 10d12+10 de Conhecimento (passar: 2d12 + debilitado). Se reduzir a 0 PV, apaga da existência.", discente: "+5 PE: 15d12+15 / 3d12.", verdadeiro: "+10 PE: 20d12+20 / 4d12. Requer afinidade." },
    { id: "possessao", name: "Possessão", circle: 4, element: "conhecimento", exec: "Padrão", range: "Longo", target: "1 pessoa viva ou morta", duration: "1 dia", res: "Vontade anula", desc: "Transfere sua consciência para o corpo do alvo, usando atributos físicos dele." },

    { id: "alterar_destino", name: "Alterar Destino", circle: 4, element: "energia", exec: "Reação", range: "Pessoal", target: "Você", duration: "Instantânea", res: "Nenhuma", desc: "Recebe +15 em um teste de resistência ou na Defesa contra um ataque.", verdadeiro: "+5 PE: alcance curto, alvo 1 aliado." },
    { id: "deflagracao_energia", name: "Deflagração de Energia", circle: 4, element: "energia", exec: "Completa", range: "Pessoal", target: "Explosão 15m raio", duration: "Instantânea", res: "Fortitude parcial", desc: "3d10 x 10 de Energia na área e quebra itens tecnológicos.", verdadeiro: "+5 PE: afeta apenas alvos à sua escolha." },
    { id: "teletransporte", name: "Teletransporte", circle: 4, element: "energia", exec: "Padrão", range: "Toque", target: "Até 5 seres voluntários", duration: "Instantânea", res: "Nenhuma", desc: "Teletransporta até 1.000km (teste de Ocultismo DT 25/30/35).", verdadeiro: "+5 PE: qualquer local na Terra." },

    { id: "convocar_algoz", name: "Convocar o Algoz", circle: 4, element: "morte", exec: "Padrão", range: "1,5m", target: "1 pessoa", duration: "Sustentada", res: "Vontade/Fortitude parcial", desc: "Algoz implacável persegue a vítima e pode deixá-la com 0 PV ou 6d6 Morte." },
    { id: "distorcao_temporal", name: "Distorção Temporal", circle: 4, element: "morte", exec: "Padrão", range: "Pessoal", target: "Você", duration: "3 rodadas", res: "Nenhuma", desc: "Cria bolsão temporal de 3 rodadas onde pode agir sem interagir com seres/objetos externos." },
    { id: "fim_inevitavel", name: "Fim Inevitável", circle: 4, element: "morte", exec: "Completa", range: "Extremo", target: "Buraco negro 1,5m", duration: "4 rodadas", res: "Fortitude parcial", desc: "Puxa tudo em 90m e causa 100 de Morte por rodada a quem tocar o vácuo.", discente: "+5 PE: 5 rodadas, não afeta você. Requer afinidade.", verdadeiro: "+10 PE: 6 rodadas, não afeta escolhidos. Requer afinidade." },

    { id: "capturar_coracao", name: "Capturar o Coração", circle: 4, element: "sangue", exec: "Padrão", range: "Curto", target: "1 pessoa", duration: "Cena", res: "Vontade parcial", desc: "Desperta paixão obsessiva; alvo age para ajudá-lo." },
    { id: "involucro_carne", name: "Invólucro de Carne", circle: 4, element: "sangue", exec: "Padrão", range: "Curto", target: "1 clone seu", duration: "Cena", res: "Nenhuma", desc: "Cria cópia física sua com equipamento mundano que obedece ordens simples." },
    { id: "vinculo_sangue", name: "Vínculo de Sangue", circle: 4, element: "sangue", exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", res: "Fortitude anula", desc: "Divide todo dano sofrido por você com o alvo (ou efeito inverso)." },

    { id: "canalizar_medo", name: "Canalizar o Medo", circle: 4, element: "medo", exec: "Padrão", range: "Toque", target: "1 pessoa", duration: "Até descarregar", res: "Nenhuma", desc: "Transfere 1 ritual de até 3º círculo para outro conjurar 1x sem custo base (requer Trilha Conduíte 99%)." },
    { id: "conhecendo_medo", name: "Conhecendo o Medo", circle: 4, element: "medo", exec: "Padrão", range: "Toque", target: "1 pessoa", duration: "Instantânea", res: "Vontade parcial", desc: "Reduz SAN a 0 (enlouquecendo) ou 10d6 mental + apavorado (requer Trilha Graduado 99%)." },
    { id: "lamina_medo", name: "Lâmina do Medo", circle: 4, element: "medo", exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", res: "Fortitude parcial", desc: "Reduz a 0 PV (morrendo) ou 10d8 de Medo ignorando RD (requer Trilha Lâmina Paranormal 99%)." },
    { id: "medo_tangivel", name: "Medo Tangível", circle: 4, element: "medo", exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", res: "Nenhuma", desc: "Imune a condições, doenças, venenos, críticos/furtivos e dano físico não reduz abaixo de 1 PV (requer Trilha Flagelador 99%)." },
    { id: "presenca_medo", name: "Presença do Medo", circle: 4, element: "medo", exec: "Padrão", range: "Pessoal", target: "Emanação 9m raio", duration: "Sustentada", res: "Vontade metade", desc: "5d8 mental + 5d8 Medo e atordoado por 1 rodada (requer Trilha Intuitivo 99%)." }
  ],

  ITEMS_CATALOG: [
    // Armas Simples
    { id: "faca", name: "Faca", type: "arma", subtype: "cac_leve", prof: "simples", cat: 0, spaces: 1, dmg: "1d4", crit: "19/x2", range: "Curto", dmgType: "C", agile: true, desc: "Arma ágil, pode ser arremessada." },
    { id: "martelo", name: "Martelo", type: "arma", subtype: "cac_leve", prof: "simples", cat: 0, spaces: 1, dmg: "1d6", crit: "20/x2", range: "—", dmgType: "I", desc: "Ferramenta comum." },
    { id: "punhal", name: "Punhal", type: "arma", subtype: "cac_leve", prof: "simples", cat: 0, spaces: 1, dmg: "1d4", crit: "20/x3", range: "—", dmgType: "P", agile: true, desc: "Arma ágil usada em rituais." },
    { id: "bastao", name: "Bastão", type: "arma", subtype: "cac_1m", prof: "simples", cat: 0, spaces: 1, dmg: "1d6/1d8", crit: "20/x2", range: "—", dmgType: "I", desc: "1d6 com uma mão ou 1d8 com duas mãos." },
    { id: "machete", name: "Machete", type: "arma", subtype: "cac_1m", prof: "simples", cat: 0, spaces: 1, dmg: "1d6", crit: "19/x2", range: "—", dmgType: "C", desc: "Lâmina longa e larga." },
    { id: "lanca", name: "Lança", type: "arma", subtype: "cac_1m", prof: "simples", cat: 0, spaces: 1, dmg: "1d6", crit: "20/x2", range: "Curto", dmgType: "P", desc: "Pode ser arremessada." },
    { id: "cajado", name: "Cajado", type: "arma", subtype: "cac_2m", prof: "simples", cat: 0, spaces: 2, dmg: "1d6/1d6", crit: "20/x2", range: "—", dmgType: "I", agile: true, desc: "Arma ágil; funciona com Combater com Duas Armas." },
    { id: "arco", name: "Arco", type: "arma", subtype: "disparo_2m", prof: "simples", cat: 0, spaces: 2, dmg: "1d6", crit: "20/x3", range: "Médio", dmgType: "P", desc: "Usa flechas." },
    { id: "besta", name: "Besta", type: "arma", subtype: "disparo_2m", prof: "simples", cat: 0, spaces: 2, dmg: "1d8", crit: "19/x2", range: "Médio", dmgType: "P", desc: "Usa flechas; movimento para recarregar." },
    { id: "pistola", name: "Pistola", type: "arma", subtype: "fogo_leve", prof: "simples", cat: 1, spaces: 1, dmg: "1d12", crit: "18/x2", range: "Curto", dmgType: "B", desc: "Usa balas curtas." },
    { id: "revolver", name: "Revólver", type: "arma", subtype: "fogo_leve", prof: "simples", cat: 1, spaces: 1, dmg: "2d6", crit: "19/x3", range: "Curto", dmgType: "B", desc: "Usa balas curtas." },
    { id: "fuzil_caca", name: "Fuzil de Caça", type: "arma", subtype: "fogo_2m", prof: "simples", cat: 1, spaces: 2, dmg: "2d8", crit: "19/x3", range: "Médio", dmgType: "B", desc: "Usa balas longas." },

    // Armas Táticas
    { id: "machadinha", name: "Machadinha", type: "arma", subtype: "cac_leve", prof: "tatica", cat: 0, spaces: 1, dmg: "1d6", crit: "20/x3", range: "Curto", dmgType: "C", desc: "Pode ser arremessada." },
    { id: "nunchaku", name: "Nunchaku", type: "arma", subtype: "cac_leve", prof: "tatica", cat: 0, spaces: 1, dmg: "1d8", crit: "20/x2", range: "—", dmgType: "I", agile: true, desc: "Arma ágil." },
    { id: "corrente", name: "Corrente", type: "arma", subtype: "cac_1m", prof: "tatica", cat: 0, spaces: 1, dmg: "1d8", crit: "20/x2", range: "—", dmgType: "I", desc: "+2 em testes para desarmar e derrubar." },
    { id: "espada", name: "Espada", type: "arma", subtype: "cac_1m", prof: "tatica", cat: 1, spaces: 1, dmg: "1d8/1d10", crit: "19/x2", range: "—", dmgType: "C", desc: "1d8 (1 mão) ou 1d10 (2 mãos)." },
    { id: "florete", name: "Florete", type: "arma", subtype: "cac_1m", prof: "tatica", cat: 1, spaces: 1, dmg: "1d6", crit: "18/x2", range: "—", dmgType: "C", agile: true, desc: "Arma ágil." },
    { id: "machado", name: "Machado", type: "arma", subtype: "cac_1m", prof: "tatica", cat: 1, spaces: 1, dmg: "1d8", crit: "20/x3", range: "—", dmgType: "C", desc: "Machado de combate." },
    { id: "maca", name: "Maça", type: "arma", subtype: "cac_1m", prof: "tatica", cat: 1, spaces: 1, dmg: "2d4", crit: "20/x2", range: "—", dmgType: "I", desc: "Bastão com cabeça metálica." },
    { id: "acha", name: "Acha", type: "arma", subtype: "cac_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "1d12", crit: "20/x3", range: "—", dmgType: "C", desc: "Machado grande e pesado." },
    { id: "gadanho", name: "Gadanho", type: "arma", subtype: "cac_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "2d4", crit: "20/x4", range: "—", dmgType: "C", desc: "Foice de duas mãos." },
    { id: "katana", name: "Katana", type: "arma", subtype: "cac_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "1d10", crit: "19/x2", range: "—", dmgType: "C", agile: true, desc: "Arma ágil. Veterano em Luta usa com 1 mão." },
    { id: "marreta", name: "Marreta", type: "arma", subtype: "cac_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "3d4", crit: "20/x2", range: "—", dmgType: "I", desc: "Demolição." },
    { id: "montante", name: "Montante", type: "arma", subtype: "cac_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "2d6", crit: "19/x2", range: "—", dmgType: "C", desc: "Espada enorme de 1,5m." },
    { id: "motosserra", name: "Motosserra", type: "arma", subtype: "cac_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "3d6", crit: "20/x2", range: "—", dmgType: "C", desc: "6 no dado rola dado extra. Impõe -1d20 no ataque." },
    { id: "arco_composto", name: "Arco Composto", type: "arma", subtype: "disparo_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "1d10", crit: "20/x3", range: "Médio", dmgType: "P", desc: "Aplica Força no dano." },
    { id: "balestra", name: "Balestra", type: "arma", subtype: "disparo_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "1d12", crit: "19/x2", range: "Médio", dmgType: "P", desc: "Movimento para recarregar." },
    { id: "submetralhadora", name: "Submetralhadora", type: "arma", subtype: "fogo_1m", prof: "tatica", cat: 1, spaces: 1, dmg: "2d6", crit: "19/x3", range: "Curto", dmgType: "B", desc: "Automática, empunhada com 1 mão." },
    { id: "espingarda", name: "Espingarda", type: "arma", subtype: "fogo_2m", prof: "tatica", cat: 1, spaces: 2, dmg: "4d6", crit: "20/x3", range: "Curto", dmgType: "B", desc: "Metade do dano em alcance médio+." },
    { id: "fuzil_assalto", name: "Fuzil de Assalto", type: "arma", subtype: "fogo_2m", prof: "tatica", cat: 2, spaces: 2, dmg: "2d10", crit: "19/x3", range: "Médio", dmgType: "B", desc: "Automática, balas longas." },
    { id: "fuzil_precisao", name: "Fuzil de Precisão", type: "arma", subtype: "fogo_2m", prof: "tatica", cat: 3, spaces: 2, dmg: "2d10", crit: "19/x3", range: "Longo", dmgType: "B", desc: "Veterano em Pontaria + mirar dá +5 margem de ameaça." },

    // Armas Pesadas
    { id: "bazuca", name: "Bazuca", type: "arma", subtype: "fogo_2m", prof: "pesada", cat: 3, spaces: 2, dmg: "10d8", crit: "20/x2", range: "Médio", dmgType: "I", desc: "Raio de 3m (Reflexos DT Agi metade). Movimento recarrega." },
    { id: "lanca_chamas", name: "Lança-chamas", type: "arma", subtype: "fogo_2m", prof: "pesada", cat: 3, spaces: 2, dmg: "6d6", crit: "20/x2", range: "Curto", dmgType: "Fogo", desc: "Linha 1,5m, deixa em chamas." },
    { id: "metralhadora", name: "Metralhadora", type: "arma", subtype: "fogo_2m", prof: "pesada", cat: 2, spaces: 2, dmg: "2d12", crit: "19/x3", range: "Médio", dmgType: "B", desc: "Automática. Requer FOR 4 ou tripé (movimento)." },

    // Munições
    { id: "balas_curtas", name: "Balas Curtas", type: "municao", subtype: "municao", cat: 0, spaces: 1, desc: "Pacote dura 2 cenas (pistolas, revólveres, submetralhadoras)." },
    { id: "balas_longas", name: "Balas Longas", type: "municao", subtype: "municao", cat: 1, spaces: 1, desc: "Pacote dura 1 cena (fuzis e metralhadoras)." },
    { id: "cartuchos", name: "Cartuchos", type: "municao", subtype: "municao", cat: 1, spaces: 1, desc: "Pacote dura 1 cena (espingardas)." },
    { id: "combustivel", name: "Combustível", type: "municao", subtype: "municao", cat: 1, spaces: 1, desc: "Dura 1 cena (lança-chamas)." },
    { id: "flechas", name: "Flechas", type: "municao", subtype: "municao", cat: 0, spaces: 1, desc: "Dura uma missão inteira (arcos e bestas)." },
    { id: "foguete", name: "Foguete", type: "municao", subtype: "municao", cat: 1, spaces: 1, desc: "Dura 1 disparo (bazuca)." },

    // Proteções
    { id: "protecao_leve", name: "Proteção Leve", type: "protecao", subtype: "leve", def: 5, rd: 0, cat: 1, spaces: 2, desc: "Jaqueta pesada ou colete de kevlar. +5 Defesa." },
    { id: "protecao_pesada", name: "Proteção Pesada", type: "protecao", subtype: "pesada", def: 10, rd: 2, cat: 2, spaces: 5, desc: "+10 Defesa, RD 2 físico, impõe -5 em perícias de carga." },
    { id: "escudo", name: "Escudo", type: "protecao", subtype: "escudo", def: 2, rd: 0, cat: 1, spaces: 2, desc: "+2 Defesa (acumula com proteção). Conta como proteção pesada." },

    // Acessórios
    { id: "kit_pericia", name: "Kit de Perícia", type: "acessorio", subtype: "acessorio", cat: 0, spaces: 1, desc: "Ferramentas para Crime, Enganação, Medicina ou Tecnologia (sem kit: -5)." },
    { id: "utensilio", name: "Utensílio", type: "acessorio", subtype: "acessorio", cat: 1, spaces: 1, desc: "Item empunhado que fornece +2 em uma perícia (exceto Luta/Pontaria)." },
    { id: "vestimenta", name: "Vestimenta", type: "acessorio", subtype: "acessorio", cat: 1, spaces: 1, desc: "Roupa que fornece +2 em uma perícia (máx. 2 vestimentas)." },

    // Explosivos
    { id: "granada_atordoamento", name: "Granada de Atordoamento", type: "explosivo", subtype: "explosivo", cat: 0, spaces: 1, desc: "Raio 6m: atordoado 1 rodada (Fortitude DT Agi reduz)." },
    { id: "granada_fragmentacao", name: "Granada de Fragmentação", type: "explosivo", subtype: "explosivo", cat: 1, spaces: 1, desc: "Raio 6m: 8d6 perfuração (Reflexos DT Agi metade)." },
    { id: "granada_fumaca", name: "Granada de Fumaça", type: "explosivo", subtype: "explosivo", cat: 0, spaces: 1, desc: "Raio 6m: cegos e camuflagem total por 2 rodadas." },
    { id: "granada_incendiaria", name: "Granada Incendiária", type: "explosivo", subtype: "explosivo", cat: 1, spaces: 1, desc: "Raio 6m: 6d6 fogo e em chamas (Reflexos DT Agi metade)." },
    { id: "mina_antipessoal", name: "Mina Antipessoal", type: "explosivo", subtype: "explosivo", cat: 1, spaces: 1, desc: "Cone 6m: 12d6 perfuração (Reflexos DT Int metade)." },

    // Operacionais
    { id: "algemas", name: "Algemas", type: "operacional", subtype: "operacional", cat: 0, spaces: 1, desc: "Prende pulsos (-5 mãos, impede conjuração; Acrobacia DT 30 escapa)." },
    { id: "bandoleira", name: "Bandoleira", type: "operacional", subtype: "operacional", cat: 1, spaces: 1, desc: "1x/rodada, saca ou guarda item como ação livre." },
    { id: "binoculos", name: "Binóculos", type: "operacional", subtype: "operacional", cat: 0, spaces: 1, desc: "+5 em Percepção para observar coisas distantes." },
    { id: "cicatrizante", name: "Cicatrizante", type: "operacional", subtype: "operacional", cat: 1, spaces: 1, desc: "Ação padrão: cura 2d8+2 PV em você ou ser adjacente." },
    { id: "corda", name: "Corda (10m)", type: "operacional", subtype: "operacional", cat: 0, spaces: 1, desc: "+5 em Atletismo para descer/subir." },
    { id: "equip_sobrevivencia", name: "Equip. de Sobrevivência", type: "operacional", subtype: "operacional", cat: 0, spaces: 2, desc: "+5 em Sobrevivência para acampar/orientar-se sem treinamento." },
    { id: "lanterna_tatica", name: "Lanterna Tática", type: "operacional", subtype: "operacional", cat: 1, spaces: 1, desc: "Cone 9m; movimento pode ofuscar ser em alcance curto." },
    { id: "mascara_gas", name: "Máscara de Gás", type: "operacional", subtype: "operacional", cat: 0, spaces: 1, desc: "+10 em Fortitude contra efeitos de respiração." },
    { id: "mochila_militar", name: "Mochila Militar", type: "operacional", subtype: "operacional", cat: 1, spaces: 0, bonusCapacity: 2, desc: "Não ocupa espaço e aumenta sua capacidade de carga em +2 espaços." },
    { id: "oculos_termica", name: "Óculos de Visão Térmica", type: "operacional", subtype: "operacional", cat: 1, spaces: 1, desc: "Elimina penalidade em testes por camuflagem." },
    { id: "pe_cabra", name: "Pé de Cabra", type: "operacional", subtype: "operacional", cat: 0, spaces: 1, desc: "+5 em Força para arrombar portas (atua como bastão)." },
    { id: "soqueira", name: "Soqueira", type: "operacional", subtype: "operacional", cat: 0, spaces: 1, desc: "+1 dano desarmado, torna letal. Pode receber modificações/maldições de corpo a corpo." },
    { id: "taser", name: "Taser", type: "operacional", subtype: "operacional", cat: 1, spaces: 1, desc: "Padrão: 1d6 eletricidade e atordoado 1 rodada (2 usos)." },
    { id: "traje_hazmat", name: "Traje Hazmat", type: "operacional", subtype: "operacional", cat: 1, spaces: 2, desc: "+5 resistências ambientais e RD químico 10." },

    // Paranormais
    { id: "componentes_ritualisticos", name: "Componentes Ritualísticos", type: "paranormal", subtype: "paranormal", cat: 0, spaces: 1, desc: "Necessários para conjurar rituais do elemento escolhido (exceto Medo)." },
    { id: "amarras_elemento", name: "Amarras de Elemento", type: "paranormal", subtype: "paranormal", cat: 2, spaces: 1, desc: "Imobiliza criaturas vulneráveis ao elemento." },
    { id: "camera_aura", name: "Câmera de Aura Paranormal", type: "paranormal", subtype: "paranormal", cat: 2, spaces: 1, desc: "Padrão e 1 PE: revela auras paranormais em fotos." },
    { id: "emissor_pulsos", name: "Emissor de Pulsos Paranormais", type: "paranormal", subtype: "paranormal", cat: 2, spaces: 1, desc: "Atrai criaturas do mesmo elemento e afasta do oposto." },
    { id: "escuta_ruidos", name: "Escuta de Ruídos Paranormais", type: "paranormal", subtype: "paranormal", cat: 2, spaces: 1, desc: "+5 em Ocultismo para identificar criatura." },
    { id: "medidor_membrana", name: "Medidor de Estabilidade da Membrana", type: "paranormal", subtype: "paranormal", cat: 2, spaces: 1, desc: "Avalia o estado da Membrana em uma área." },
    { id: "scanner_manifestacao", name: "Scanner de Manifestação Paranormal", type: "paranormal", subtype: "paranormal", cat: 2, spaces: 1, desc: "1 PE/rodada: detecta direção de manifestações em alcance longo." },

    // Itens Amaldiçoados Especiais
    { id: "coracao_pulsante", name: "Coração Pulsante", type: "especial_amaldicoado", element: "sangue", cat: 2, spaces: 1, desc: "Reação reduz dano à metade (Fortitude DT 15+5/uso ou destrói)." },
    { id: "coroa_espinhos", name: "Coroa de Espinhos", type: "especial_amaldicoado", element: "sangue", cat: 2, spaces: 1, desc: "Reação transforma dano mental em dano de Sangue (não recupera SAN por descanso)." },
    { id: "perola_sangue", name: "Pérola de Sangue", type: "especial_amaldicoado", element: "sangue", cat: 2, spaces: 1, desc: "Movimento: +5 em AGI, FOR e VIG até o fim da cena (Fortitude DT 20 ao fim)." },
    { id: "punhos_enraivecidos", name: "Punhos Enraivecidos", type: "especial_amaldicoado", element: "sangue", cat: 2, spaces: 1, desc: "Ataques desarmados +1d8 Sangue e letais; ataques extras por 2/4/6 PE." },
    { id: "cranio_espiral", name: "Crânio Espiral", type: "especial_amaldicoado", element: "morte", cat: 2, spaces: 1, desc: "1x/rodada livre: +1 ação padrão (Vontade DT 15+5/uso ou envelhece 1d4 anos)." },
    { id: "casaco_lodo", name: "Casaco de Lodo", type: "especial_amaldicoado", element: "morte", cat: 2, spaces: 1, desc: "RD 5 corte, impacto, Morte e perfuração; vulnerabilidade a balístico e Energia." },
    { id: "mascara_sombras", name: "Máscara das Pessoas nas Sombras", type: "especial_amaldicoado", element: "conhecimento", cat: 2, spaces: 1, desc: "RD Conhecimento 10; movimento e 2 PE para teletransportar entre sombras." },
    { id: "lanterna_reveladora", name: "Lanterna Reveladora", type: "especial_amaldicoado", element: "conhecimento", cat: 2, spaces: 1, desc: "Padrão e 1 PE: emite luz com efeito de Terceiro Olho." },
    { id: "arcabuz_moretti", name: "Arcabuz dos Moretti", type: "especial_amaldicoado", element: "energia", cat: 2, spaces: 1, desc: "Arma simples fogo 1 mão, +2 ataque, dano 1d6->2d4..2d20 Energia, x3, sem munição." },
    { id: "peitoral_segunda_chance", name: "Peitoral da Segunda Chance", type: "especial_amaldicoado", element: "energia", cat: 2, spaces: 1, desc: "Ao chegar a 0 PV, gasta 5 PE para reanimar com 4d10 PV (10% de chance de explodir)." },
    { id: "relogio_arnaldo", name: "Relógio de Arnaldo", type: "especial_amaldicoado", element: "energia", cat: 2, spaces: 1, desc: "1x/rodada, gaste 1 PE (+1/uso) para rolar novamente qualquer dado com resultado 1." },
    { id: "jaqueta_verissimo", name: "Jaqueta de Veríssimo", type: "especial_amaldicoado", element: "medo", cat: 4, spaces: 1, desc: "RD paranormal 15; reação e 2 PE para receber dano no lugar de aliado adjacente." },
    { id: "selo_paranormal", name: "Selo Paranormal", type: "especial_amaldicoado", element: "variavel", cat: 1, spaces: 1, desc: "Contém um ritual pronto para conjuração única (categoria = círculo do ritual)." }
  ],

  MODIFICACOES: {
    arma_cac: [
      { id: "certeira", name: "Certeira", effect: "+2 em testes de ataque." },
      { id: "cruel", name: "Cruel", effect: "+2 em rolagens de dano." },
      { id: "discreta", name: "Discreta", effect: "+5 em Crime para ocultar e reduz espaço em -1." },
      { id: "perigosa", name: "Perigosa", effect: "+2 em margem de ameaça." },
      { id: "tatica", name: "Tática", effect: "Pode sacar como ação livre." }
    ],
    arma_fogo: [
      { id: "alongada", name: "Alongada", effect: "+2 em testes de ataque." },
      { id: "calibre_grosso", name: "Calibre Grosso", effect: "Aumenta o dano em mais um dado do mesmo tipo." },
      { id: "compensador", name: "Compensador", effect: "Anula penalidade por rajadas (apenas automáticas)." },
      { id: "discreta", name: "Discreta", effect: "+5 em Crime para ocultar e reduz espaço em -1." },
      { id: "ferrolho_automatico", name: "Ferrolho Automático", effect: "A arma se torna automática." },
      { id: "mira_laser", name: "Mira Laser", effect: "+2 em margem de ameaça." },
      { id: "mira_telescopica", name: "Mira Telescópica", effect: "Aumenta alcance em 1 categoria e Ataque Furtivo em qualquer alcance." },
      { id: "silenciador", name: "Silenciador", effect: "Reduz em -2d20 penalidade de Furtividade após atacar." },
      { id: "tatica", name: "Tática", effect: "Pode sacar como ação livre." },
      { id: "visao_calor", name: "Visão de Calor", effect: "Ignora camuflagem." }
    ],
    municao: [
      { id: "dum_dum", name: "Dum Dum", effect: "+1 em multiplicador de crítico." },
      { id: "explosiva", name: "Explosiva", effect: "Aumenta o dano em +2d6." }
    ],
    protecao: [
      { id: "antibombas", name: "Antibombas", effect: "+5 em resistência contra efeitos de área (apenas pesada)." },
      { id: "blindada", name: "Blindada", effect: "Aumenta RD para 5 e espaço em +1 (apenas pesada)." },
      { id: "discreta_prot", name: "Discreta", effect: "+5 em ocultar e reduz espaço em -1 (apenas leve)." },
      { id: "reforcada", name: "Reforçada", effect: "Aumenta Defesa em +2 e espaço em +1." }
    ],
    acessorio: [
      { id: "aprimorado", name: "Aprimorado", effect: "Aumenta um bônus em perícia para +5." },
      { id: "discreto_ac", name: "Discreto", effect: "+5 em ocultar e reduz espaço em -1." },
      { id: "funcao_adicional", name: "Função Adicional", effect: "Concede +2 a uma perícia adicional." },
      { id: "instrumental", name: "Instrumental", effect: "Funciona como um kit de perícia." }
    ]
  },

  MALDICOES: {
    arma: [
      { id: "antielemento", name: "Antielemento", element: "conhecimento", effect: "2 PE ao acertar criatura do elemento ligado: +4d8 de dano." },
      { id: "ritualistica", name: "Ritualística", element: "conhecimento", effect: "Armazena ritual e descarrega como ação livre ao acertar." },
      { id: "senciente", name: "Senciente", element: "conhecimento", effect: "Movimento e 2 PE: arma flutua e ataca sozinha (1 PE/turno)." },
      { id: "empuxo", name: "Empuxo", element: "energia", effect: "Corpo a corpo pode ser arremessada, causa +1 dado e volta voando." },
      { id: "energetica", name: "Energética", element: "energia", effect: "2 PE: +5 ataque, ignora RD e converte dano em Energia." },
      { id: "vibrante", name: "Vibrante", element: "energia", effect: "Concede Ataque Extra (ou reduz custo em -1 PE)." },
      { id: "consumidora", name: "Consumidora", element: "morte", effect: "Alvos ficam lentos; 2 PE deixa imóvel por 1 rodada." },
      { id: "erosiva", name: "Erosiva", element: "morte", effect: "+1d8 de Morte; 2 PE causa +2d4 Morte por 2 rodadas." },
      { id: "repulsora", name: "Repulsora", element: "morte", effect: "+2 Defesa empunhada; +5 Defesa ao bloquear (2 PE)." },
      { id: "lancinante", name: "Lancinante", element: "sangue", effect: "+1d8 de Sangue (multiplicado em acertos críticos)." },
      { id: "predadora", name: "Predadora", element: "sangue", effect: "Ignora camuflagem/cobertura leve, +1 alcance e duplica margem de ameaça." },
      { id: "sanguinaria", name: "Sanguinária", element: "sangue", effect: "Causa sangramento cumulativo; crítico deixa fraco e dá 2d10 PV temp." }
    ],
    protecao: [
      { id: "abascanta", name: "Abascanta", element: "conhecimento", effect: "+5 resistência contra rituais; 1x/cena reflete ritual." },
      { id: "profetica", name: "Profética", element: "conhecimento", effect: "RD Conhecimento 10; 2 PE rola novamente teste de resistência." },
      { id: "sombria", name: "Sombria", element: "conhecimento", effect: "+5 Furtividade, ignora carga na perícia e disfarça como roupa." },
      { id: "cinetica", name: "Cinética", element: "energia", effect: "+2 Defesa e RD 2 (leve/escudo) ou RD 5 (pesada)." },
      { id: "lepida", name: "Lépida", element: "energia", effect: "+10 Atletismo e +3m deslocamento; 2 PE ignora terreno difícil/queda 9m." },
      { id: "voltaica", name: "Voltaica", element: "energia", effect: "RD Energia 10; movimento e 2 PE causa 2d6 Energia adjacentes." },
      { id: "letargica", name: "Letárgica", element: "morte", effect: "+2 Defesa e 25% (leve) ou 50% (pesada) de ignorar crítico/furtivo." },
      { id: "repulsiva", name: "Repulsiva", element: "morte", effect: "RD Morte 10; movimento e 2 PE causa 2d8 Morte em atacantes corpo a corpo." },
      { id: "regenerativa", name: "Regenerativa", element: "sangue", effect: "RD Sangue 10; movimento e 1 PE recupera 1d12 PV." },
      { id: "sadica", name: "Sádica", element: "sangue", effect: "+1 ataque e dano para cada 10 PV sofridos desde seu último turno." }
    ],
    acessorio: [
      { id: "carisma", name: "Carisma", element: "conhecimento", effect: "+1 em Presença (não dá PE)." },
      { id: "conjuracao", name: "Conjuração", element: "conhecimento", effect: "Contém 1 ritual de 1º círculo (-1 PE se já conhecer)." },
      { id: "escudo_mental", name: "Escudo Mental", element: "conhecimento", effect: "Resistência a dano mental 10." },
      { id: "reflexao", name: "Reflexão", element: "conhecimento", effect: "1x/rodada reflete ritual de volta ao conjurador." },
      { id: "sagacidade", name: "Sagacidade", element: "conhecimento", effect: "+1 em Intelecto (não dá perícias/treinamento)." },
      { id: "defesa_ac", name: "Defesa", element: "energia", effect: "+5 na Defesa." },
      { id: "destreza", name: "Destreza", element: "energia", effect: "+1 em Agilidade." },
      { id: "potencia", name: "Potência", element: "energia", effect: "+1 na DT de habilidades, poderes e rituais." },
      { id: "esforco_adicional", name: "Esforço Adicional", element: "morte", effect: "+5 PE máximos (após 1 dia de uso)." },
      { id: "disposicao", name: "Disposição", element: "sangue", effect: "+1 em Vigor." },
      { id: "pujanca", name: "Pujança", element: "sangue", effect: "+1 em Força." },
      { id: "vitalidade", name: "Vitalidade", element: "sangue", effect: "+15 PV máximos (após 1 dia de uso)." },
      { id: "protecao_elemental", name: "Proteção Elemental", element: "variavel", effect: "RD 10 contra um elemento escolhido." }
    ]
  }
};

// ============================================================================
// EXPANSÃO SOBREVIVENDO AO HORROR (v1.2) — INTEGRADO SEM CONFLITOS
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D) return;

  // 1. 20 Novas Origens (Sobrevivendo ao Horror)
  D.ORIGENS.push(
    { id: 'amigo_dos_animais', name: 'Amigo dos Animais', skills: ['adestramento', 'percepcao'], power: 'Companheiro Animal', desc: 'Entende intenções de animais e possui um aliado animal (+2 em 1 perícia; em NEX 35% bônus de aliado; em NEX 70% habilidade de aliado).' },
    { id: 'astronauta', name: 'Astronauta', skills: ['ciencias', 'fortitude'], power: 'Acostumado ao Extremo', desc: 'Quando sofre dano de fogo, frio ou mental, gaste 1 PE para reduzir em 5 (+1 PE por uso na mesma cena).' },
    { id: 'chef_outro_lado', name: 'Chef do Outro Lado', skills: ['ocultismo', 'profissao'], power: 'Fome do Outro Lado', desc: 'Prepara pratos com ingredientes de criaturas (DT 15+O): fornece RD 10 contra o elemento (ou vulnerabilidade em falha). Perde 1 SAN perm por refeição.' },
    { id: 'colegial', name: 'Colegial', skills: ['atualidades', 'tecnologia'], power: 'Poder da Amizade', desc: 'Escolha um melhor amigo. Em alcance médio e podendo trocar olhares, recebe +2 em todos os testes de perícia.' },
    { id: 'cosplayer', name: 'Cosplayer', skills: ['artes', 'vontade'], power: 'Não É Fantasia, É Cosplay!', desc: 'Pode usar Artes para disfarce e recebe +2 em testes de perícia relacionados ao cosplay que estiver vestindo.' },
    { id: 'diplomata', name: 'Diplomata', skills: ['atualidades', 'diplomacia'], power: 'Conexões', desc: '+2 em Diplomacia. Pode gastar 10 min e 2 PE para substituir testes ligados a um NPC aliado por Diplomacia.' },
    { id: 'explorador', name: 'Explorador', skills: ['fortitude', 'sobrevivencia'], power: 'Manual do Sobrevivente', desc: 'Gaste 2 PE para +5 ao resistir a armadilhas, clima, doenças, fome, venenos, etc. Sono precário conta como normal.' },
    { id: 'experimento', name: 'Experimento', skills: ['atletismo', 'fortitude'], power: 'Mutação', desc: 'Recebe RD 2 e +2 em uma perícia de FOR, AGI ou VIG à escolha. Sofre -1d20 em Diplomacia.' },
    { id: 'fanatico_criaturas', name: 'Fanático por Criaturas', skills: ['investigacao', 'ocultismo'], power: 'Conhecimento Oculto', desc: 'Pode usar Ocultismo para identificar criaturas por rastros/imagens e recebe +2 em todos os testes contra a criatura identificada na missão.' },
    { id: 'fotografo', name: 'Fotógrafo', skills: ['artes', 'percepcao'], power: 'Através da Lente', desc: 'Gaste 2 PE para +5 em Investigação ou Percepção ao analisar fotos ou olhar através de uma câmera.' },
    { id: 'inventor_paranormal', name: 'Inventor Paranormal', skills: ['profissao', 'vontade'], power: 'Invenção Paranormal', desc: 'Possui um invento (Cat 0, 1 esp.) que executa 1 ritual de 1º círculo sem gastar PE via Profissão (engenheiro) DT 15 (+5 por ativação).' },
    { id: 'jovem_mistico', name: 'Jovem Místico', skills: ['ocultismo', 'religiao'], power: 'A Culpa é das Estrelas', desc: 'Escolha um número da sorte (1-6). No início da cena, gaste 1 PE e role 1d6: se acertar, +2 em perícias na cena.' },
    { id: 'legista', name: 'Legista do Turno da Noite', skills: ['ciencias', 'medicina'], power: 'Luto Habitual', desc: 'Sofre metade do dano mental por cenas de cadáveres/morte; gaste 2 PE para +5 em Medicina (primeiros socorros/necropsia).' },
    { id: 'mateiro', name: 'Mateiro', skills: ['percepcao', 'sobrevivencia'], power: 'Mapa Celeste', desc: 'Sempre sabe os pontos cardeais sob o céu; gaste 2 PE para rolar novamente Sobrevivência.' },
    { id: 'mergulhador', name: 'Mergulhador', skills: ['atletismo', 'fortitude'], power: 'Fôlego de Nadador', desc: '+5 PV, prende a respiração por 2x VIG rodadas e nada com deslocamento normal.' },
    { id: 'motorista', name: 'Motorista', skills: ['pilotagem', 'reflexos'], power: 'Mãos no Volante', desc: 'Sem penalidade em ataques em veículos em movimento; gaste 2 PE para +5 em Pilotagem ou resistência enquanto pilota.' },
    { id: 'nerd_entusiasta', name: 'Nerd Entusiasta', skills: ['ciencias', 'tecnologia'], power: 'O Inteligentão', desc: 'O bônus da ação de interlúdio Ler aumenta em +1 dado (de +1d6 para +2d6).' },
    { id: 'profetizado', name: 'Profetizado', skills: ['vontade'], power: 'Luta ou Fuga', desc: '+2 em Vontade (+1 perícia ligada à premonição). Quando surge referência à sua premonição, ganha +2 PE/PD temporários na cena.' },
    { id: 'psicologo', name: 'Psicólogo', skills: ['intuicao', 'profissao'], power: 'Terapia', desc: 'Usa Profissão (psicólogo) como Diplomacia; 1x/rodada gaste 2 PE para substituir teste de resistência mental falho em alcance curto.' },
    { id: 'reporter_investigativo', name: 'Repórter Investigativo', skills: ['atualidades', 'investigacao'], power: 'Encontrar a Verdade', desc: 'Usa Investigação para persuadir/mudar atitude; gaste 2 PE para +5 em Investigação.' }
  );

  // 2. Nova Classe: O Sobrevivente (Estágios 1 a 5)
  D.CLASSES.sobrevivente = {
    id: 'sobrevivente',
    name: 'Sobrevivente',
    isSurvivor: true,
    pvBase: 8,
    pvPerNex: 2,
    peBase: 2,
    pePerNex: 1,
    sanBase: 8,
    sanPerNex: 2,
    baseSkillsCount: 1,
    fixedSkillChoices: [],
    proficiencies: ['Armas simples'],
    grauTreinamentoBase: 0,
    baseAbility: {
      name: 'Empenho & Cicatrizado',
      desc: 'Estágio 1: Empenho (gaste 1 PE para +2 em teste de perícia). Estágio 3: Aumento de Atributo (+1 até máx. 3). Estágio 5: Cicatrizado (sacrifica 1 PV perm para ignorar dano mental/PE ou 1 PE perm para metade dano físico).'
    },
    powers: [],
    tracks: [
      {
        id: 'durao',
        name: 'Durão',
        abilities: {
          '2': { name: 'Durão (Estágio 2)', desc: 'Você recebe +4 PV (e +2 PV adicionais ao subir para o 3º estágio).' },
          '4': { name: 'Pancada Forte (Estágio 4)', desc: 'Ao atacar, gaste 1 PE para +1d20. Se virar Combatente, Ataque Especial custa -1 PE.' }
        }
      },
      {
        id: 'esperto',
        name: 'Esperto',
        abilities: {
          '2': { name: 'Esperto (Estágio 2)', desc: 'Você se torna treinado em uma perícia adicional à sua escolha.' },
          '4': { name: 'Entendido (Estágio 4)', desc: 'Escolha 2 perícias treinadas: gaste 1 PE para +1d4. Se virar Especialista, Perito custa -1 PE.' }
        }
      },
      {
        id: 'esoterico',
        name: 'Esotérico',
        abilities: {
          '2': { name: 'Esotérico (Estágio 2)', desc: 'Gaste ação padrão e 1 PE para sentir energias paranormais em alcance curto.' },
          '4': { name: 'Iniciado (Estágio 4)', desc: 'Aprende e pode conjurar 1 ritual de 1º círculo (soma aos 3 rituais se virar Ocultista).' }
        }
      }
    ]
  };

  // 3. Novos Poderes e Trilhas das Classes Principais
  D.CLASSES.combatente.powers.push(
    { id: 'apego_angustiado', name: 'Apego Angustiado', req: null, desc: 'Não fica inconsciente por estar morrendo, mas perde 2 SAN por rodada consciente nessa condição.' },
    { id: 'caminho_para_forca', name: 'Caminho para Forca', req: null, desc: 'Em perseguição, gaste 1 PE na ação sacrifício para +2d20 aos aliados; em furtividade, reduzir visibilidade em -2.' },
    { id: 'ciente_das_cicatrizes', name: 'Ciente das Cicatrizes', req: 'Treinado em Luta ou Pontaria', desc: 'Usa Luta ou Pontaria para pistas sobre armas, ferimentos ou necropsia.' },
    { id: 'correria_desesperada', name: 'Correria Desesperada', req: null, desc: '+3m de deslocamento e +1d20 em testes para fugir em perseguições.' },
    { id: 'engolir_o_choro', name: 'Engolir o Choro', req: null, desc: 'Não sofre penalidades por condições em testes para fugir e Furtividade.' },
    { id: 'instinto_de_fuga', name: 'Instinto de Fuga', req: 'Treinado em Intuição', desc: '+2 em todos os testes de perícia durante cenas de perseguição.' },
    { id: 'mochileiro', name: 'Mochileiro', req: 'Vig 2', desc: 'Limite de carga aumenta em +5 espaços e beneficia-se de uma vestimenta adicional.' },
    { id: 'paranoia_defensiva', name: 'Paranoia Defensiva', req: null, desc: '1x/cena, gaste 1 rodada e 3 PE para dar +5 Defesa no próximo ataque ou +5 em 1 teste para o grupo.' },
    { id: 'sacrificar_os_joelhos', name: 'Sacrificar os Joelhos', req: 'Treinado em Atletismo', desc: '1x/cena de perseguição, gaste 2 PE em esforço extra para passar automaticamente.' },
    { id: 'sem_tempo_irmao', name: 'Sem Tempo, Irmão', req: null, desc: '1x/cena de investigação, passa automaticamente em facilitar investigação, mas rola evento de investigação.' },
    { id: 'valentao', name: 'Valentão', req: null, desc: 'Usa Força no lugar de Presença para Intimidação; 1x/cena gaste 1 PE para assustar como ação livre.' }
  );

  D.CLASSES.combatente.tracks.push(
    {
      id: 'agente_secreto',
      name: 'Agente Secreto',
      abilities: {
        '10': { name: 'Carteirada', desc: 'Treinamento/+2 em Diplomacia ou Enganação e documentos oficiais que dão acesso e porte legal.' },
        '40': { name: 'O Sorriso', desc: '+2 em Diplomacia e Enganação; gaste 2 PE para repetir rolagem falha; 1x/cena acalma a si mesmo com Diplomacia.' },
        '65': { name: 'Método Investigativo', desc: 'Urgência de investigação +1 rodada; gaste 2 PE para anular evento de investigação.' },
        '99': { name: 'Multifacetado', desc: '1x/cena gaste 5 SAN para receber habilidades até NEX 65% de outra trilha de combatente ou especialista.' }
      }
    },
    {
      id: 'cacador',
      name: 'Caçador',
      abilities: {
        '10': { name: 'Rastrear o Paranormal', desc: 'Treinamento/+2 em Sobrevivência e usa para identificar criaturas, rastros e pistas paranormais.' },
        '40': { name: 'Estudar Fraquezas', desc: 'Em interlúdio com pista do alvo, descobre fraqueza e ganha +1 por pista em testes contra o ser.' },
        '65': { name: 'Atacar das Sombras', desc: 'Sem penalidade de movimento em Furtividade; ataque silencioso reduz penalidade para -1d20; visibilidade inicial -1.' },
        '99': { name: 'Estudar a Presa', desc: 'Transforma um tipo de criatura em presa: +1d20 em perícias, +1 margem/multiplicador crítico e RD 5.' }
      }
    },
    {
      id: 'monstruoso',
      name: 'Monstruoso',
      abilities: {
        '10': { name: 'Ser Amaldiçoado', desc: 'Treinamento/+2 em Ocultismo. Escolha 1 elemento e cumpra etapa diária para ganhar RD 5 e bônus elementais.' },
        '40': { name: 'Ser Macabro', desc: 'RD aumenta para 10; ganha atributo alternativo para PE e poderes elementais avançados.' },
        '65': { name: 'Ser Assustador', desc: 'RD 15, -1 PRE permanente, e manifestações físicas extremas (mordida, regeneração no crítico, etc.).' },
        '99': { name: 'Ser Aterrorizante', desc: 'RD 20, conta como criatura paranormal, efeitos permanentes e ritual supremo do elemento.' }
      }
    }
  );

  D.CLASSES.especialista.powers.push(
    { id: 'acolher_o_terror', name: 'Acolher o Terror', req: null, desc: 'Pode se entregar para o medo uma vez adicional por sessão.' },
    { id: 'contatos_oportunos', name: 'Contatos Oportunos', req: 'Treinado em Crime', desc: 'Em interlúdio, recruta um aliado temporário até o fim da missão.' },
    { id: 'disfarce_sutil', name: 'Disfarce Sutil', req: 'Pre 2, treinado em Enganação', desc: 'Gaste 1 PE para disfarce em ação completa sem kit (+5 com kit).' },
    { id: 'esconderijo_desesperado', name: 'Esconderijo Desesperado', req: null, desc: 'Sem penalidade em Furtividade ao se mover normal; esconder-se reduz visibilidade em -2.' },
    { id: 'especialista_diletante', name: 'Especialista Diletante', req: 'NEX 30%', desc: 'Aprende 1 poder que não pertença à sua classe (exceto trilha/paranormal).' },
    { id: 'flashback', name: 'Flashback', req: null, desc: 'Recebe o poder de uma segunda origem à sua escolha.' },
    { id: 'leitura_fria', name: 'Leitura Fria', req: 'Treinado em Intuição', desc: 'Em interlúdio, faz 3 perguntas a um NPC; ganha +2 PE temp por pergunta não respondida.' },
    { id: 'maos_firmes', name: 'Mãos Firmes', req: 'Treinado em Furtividade', desc: 'Gaste 2 PE para +1d20 em Furtividade ao esconder-se ou manipular objetos.' },
    { id: 'plano_de_fuga', name: 'Plano de Fuga', req: null, desc: 'Usa Intelecto para criar obstáculos em perseguição; 1x/cena gaste 2 PE para sucesso automático.' },
    { id: 'remoer_memorias', name: 'Remoer Memórias', req: 'Int 1', desc: '1x/cena gaste 2 PE para substituir teste de INT/PRE por teste de Intelecto DT 15.' },
    { id: 'resistir_a_pressao', name: 'Resistir à Pressão', req: 'Treinado em Investigação', desc: '1x/cena de investigação gaste 5 PE para +1 rodada de urgência e +2 em perícias para todos.' }
  );

  D.CLASSES.especialista.tracks.push(
    {
      id: 'bibliotecario',
      name: 'Bibliotecário',
      abilities: {
        '10': { name: 'Conhecimento Prático', desc: 'Gaste 2 PE (1 PE com Conhecimento Aplicado) para usar Intelecto em qualquer perícia exceto Luta/Pontaria.' },
        '40': { name: 'Leitor Contumaz', desc: 'Dados de interlúdio Ler viram 1d8 e aplicam-se a qualquer perícia (+1d8 por 2 PE).' },
        '65': { name: 'Rato de Biblioteca', desc: '1x/cena em local com livros, recebe benefícios de Ler ou Revisar Caso em minutos/1 rodada.' },
        '99': { name: 'A Força do Saber', desc: '+1 Intelecto, soma INT no total de PE e muda atributo-base de 1 perícia para INT.' }
      }
    },
    {
      id: 'perseverante',
      name: 'Perseverante',
      abilities: {
        '10': { name: 'Soluções Improvisadas', desc: 'Gaste 2 PE para rolar novamente 1 dado de um teste recém-realizado.' },
        '40': { name: 'Fuga Obstinada', desc: '+1d20 em testes para fugir; em perseguição suporta até 4 falhas.' },
        '65': { name: 'Determinação Inquestionável', desc: '1x/cena gaste 5 PE e ação padrão para remover condição de medo, mental ou paralisia.' },
        '99': { name: 'Só Mais um Passo...', desc: '1x/rodada, ao cair a 0 PV, gaste 5 PE para ficar com 1 PV (exceto dano massivo).' }
      }
    },
    {
      id: 'muambeiro',
      name: 'Muambeiro',
      abilities: {
        '10': { name: 'Mascate', desc: 'Treinamento em Profissão (armeiro, engenheiro ou químico), +5 espaços de carga e -10 DT em itens improvisados.' },
        '40': { name: 'Fabricação Própria', desc: 'Leva metade do tempo para fabricar itens mundanos em campo.' },
        '65': { name: 'Laboratório de Campo', desc: 'Treinamento/+5 em Profissão e pode fabricar/consertar itens paranormais (3 ações de interlúdio).' },
        '99': { name: 'Achado Conveniente', desc: 'Gaste ação completa e 5 PE para produzir item até Cat III (exceto paranormal) até o fim da cena.' }
      }
    }
  );

  D.CLASSES.ocultista.powers.push(
    { id: 'deixe_os_sussurros', name: 'Deixe os Sussurros Guiarem', req: null, desc: '1x/cena gaste 2 PE e 1 rodada para +2 em investigação, mas perde 1 SAN ao falhar em testes.' },
    { id: 'dominio_esoterico', name: 'Domínio Esotérico', req: 'Int 3', desc: 'Pode combinar os efeitos de até dois catalisadores ritualísticos ao lançar um ritual.' },
    { id: 'estalos_macabros', name: 'Estalos Macabros', req: null, desc: 'Gaste 1 PE para usar Ocultismo ao distrair/fintar (+5 contra pessoas ou animais).' },
    { id: 'minha_dor_impulsiona', name: 'Minha Dor me Impulsiona', req: 'Vig 2', desc: 'Se tiver sofrido ao menos 5 de dano, gaste 1 PE para +1d6 em Acrobacia, Atletismo ou Furtividade.' },
    { id: 'nos_olhos_do_monstro', name: 'Nos Olhos do Monstro', req: null, desc: 'Gaste 1 rodada e 3 PE encarando uma criatura para +5 em testes contra ela (exceto ataque).' },
    { id: 'olhar_sinistro', name: 'Olhar Sinistro', req: 'Pre 1', desc: 'Usa Presença para Ocultismo e pode usar Ocultismo para coagir.' },
    { id: 'sentido_premonitorio', name: 'Sentido Premonitório', req: null, desc: 'Gaste 3 PE (+1 PE/rodada) fora de combate para prever eventos de investigação/furtividade/perseguição.' },
    { id: 'sincronia_paranormal', name: 'Sincronia Paranormal', req: 'Pre 2', desc: 'Gaste ação padrão e 2 PE (+1 PE/rodada) para distribuir PRE dados de bônus em testes de INT/PRE aos aliados.' },
    { id: 'tracado_conjuratorio', name: 'Traçado Conjuratório', req: null, desc: 'Gaste 1 PE e ação completa para traçar símbolo no chão: +2 Ocultismo, resistência e DT de rituais.' }
  );

  D.CLASSES.ocultista.tracks.push(
    {
      id: 'exorcista',
      name: 'Exorcista',
      abilities: {
        '10': { name: 'Revelação do Mal', desc: 'Treinamento/+2 em Religião e usa no lugar de Investigação, Percepção e Ocultismo para rastros/seres paranormais.' },
        '40': { name: 'Poder da Fé', desc: 'Veterano/+1d20 em Religião; gaste 2 PE ao falhar em resistência para repetir usando Religião.' },
        '65': { name: 'Parareligiosidade', desc: 'Ao conjurar um ritual, gaste +2 PE para adicionar efeito de um catalisador ritualístico.' },
        '99': { name: 'Chagas da Resistência', desc: 'Quando SAN é reduzida a 0, pode gastar 10 PV para ficar com SAN 1.' }
      }
    },
    {
      id: 'possuido',
      name: 'Possuído',
      abilities: {
        '10': { name: 'Poder Não Desejado', desc: 'Recebe Transcender no lugar de poderes de ocultista e ganha Pontos de Possessão (3 + 2 por Transcender) para curar PV/PE.' },
        '40': { name: 'As Sombras Dentro de Mim', desc: 'Recupera 2 PP por dormir; gaste 2 PE para +1d20 em Acrobacia/Atletismo/Furtividade.' },
        '65': { name: 'Ele Me Ensina', desc: 'Escolha entre Transcender ou 1º poder de outra trilha de ocultista.' },
        '99': { name: 'Tornamo-nos Um', desc: 'Recebe dádiva suprema conforme sua afinidade elemental (Obsessão, Tempo, Saber ou Espaço).' }
      }
    },
    {
      id: 'parapsicologo',
      name: 'Parapsicólogo',
      abilities: {
        '10': { name: 'Terapia', desc: 'Usa Profissão (psicólogo) como Diplomacia e gaste 2 PE para substituir resistência mental falha em alcance curto.' },
        '40': { name: 'Palavras-chave', desc: 'Ao acalmar, gaste até seu limite de PE para curar 1 SAN (ou 1 PD) por PE gasto.' },
        '65': { name: 'Reprogramação Mental', desc: 'Gaste 5 PE e interlúdio para conceder 1 poder geral, de classe ou 10% de trilha a um aliado voluntário.' },
        '99': { name: 'A Sanidade Está Lá Fora', desc: 'Gaste movimento e 5 PE para remover todas as condições de medo/mentais de um alvo adjacente.' }
      }
    }
  );

  // 4. Seção de Poderes Gerais (34 novos + 4 do livro básico)
  D.GENERAL_POWERS = [
    { id: 'acrobatico', name: 'Acrobático', req: 'Agi 2', desc: 'Treinado/+2 Acrobacia; terreno difícil não reduz deslocamento nem impede investidas.' },
    { id: 'as_do_volante', name: 'Ás do Volante', req: 'Agi 2', desc: 'Treinado/+2 Pilotagem; 1x/rodada evita dano ao veículo com teste de Pilotagem.' },
    { id: 'atletico', name: 'Atlético', req: 'For 2', desc: 'Treinado/+2 Atletismo e recebe +3m em seu deslocamento.' },
    { id: 'atraente', name: 'Atraente', req: 'Pre 2', desc: '+5 em Artes, Diplomacia, Enganação e Intimidação contra alvos potencialmente atraídos.' },
    { id: 'dedos_ageis', name: 'Dedos Ágeis', req: 'Agi 2', desc: 'Treinado/+2 Crime; arromba com ação padrão, furta com livre (1x/rodada) e sabota com completa.' },
    { id: 'detector_de_mentiras', name: 'Detector de Mentiras', req: 'Pre 2', desc: 'Treinado/+2 Intuição; outros seres sofrem -10 em Enganação para mentir para você.' },
    { id: 'especialista_emergencias', name: 'Especialista em Emergências', req: 'Int 2', desc: 'Treinado/+2 Medicina; aplica cicatrizantes/medicamentos com ação de movimento.' },
    { id: 'estigmado', name: 'Estigmado', req: null, desc: 'Pode converter dano mental de efeitos de medo em perda de PV.' },
    { id: 'foco_em_pericia', name: 'Foco em Perícia', req: 'Treinado na perícia', desc: 'Escolha uma perícia (exceto Luta/Pontaria): rola +1d20 nela. Repetível.' },
    { id: 'inventario_organizado', name: 'Inventário Organizado', req: 'Int 2', desc: 'Soma seu Intelecto ao limite de espaços de carga; itens de 0,5 espaço passam a ocupar 0,25.' },
    { id: 'informado', name: 'Informado', req: 'Int 2', desc: 'Treinado/+2 Atualidades; pode usar Atualidades para testes de informação.' },
    { id: 'interrogador', name: 'Interrogador', req: 'For 2', desc: 'Treinado/+2 Intimidação; coagir como ação padrão (1x/cena por pessoa).' },
    { id: 'mentiroso_nato', name: 'Mentiroso Nato', req: 'Pre 2', desc: 'Treinado/+2 Enganação; reduz penalidade por mentiras implausíveis para -1d20.' },
    { id: 'observador', name: 'Observador', req: 'Int 2', desc: 'Treinado/+2 Investigação e soma seu Intelecto em Intuição.' },
    { id: 'pai_de_pet', name: 'Pai de Pet', req: 'Pre 2', desc: 'Treinado/+2 Adestramento e possui pet aliado que dá +2 em duas perícias.' },
    { id: 'palavras_de_devocao', name: 'Palavras de Devoção', req: 'Pre 2', desc: 'Treinado/+2 Religião; 1x/cena gaste 3 PE e ação completa para dar RD mental 5 até 2x PRE alvos.' },
    { id: 'parceiro', name: 'Parceiro', req: 'Treinado em Diplomacia, NEX 30%', desc: 'Possui um parceiro aliado fiel de um tipo à sua escolha.' },
    { id: 'pensamento_tatico', name: 'Pensamento Tático', req: 'Int 2', desc: 'Treinado/+2 Tática; analisar terreno dá ação de movimento extra na 1ª rodada ao grupo.' },
    { id: 'personalidade_esoterica', name: 'Personalidade Esotérica', req: 'Int 2', desc: 'Recebe +3 PE (ou PD) e treinamento/+2 em Ocultismo.' },
    { id: 'persuasivo', name: 'Persuasivo', req: 'Pre 2', desc: 'Treinado/+2 Diplomacia; reduz penalidade por pedidos perigosos/custosos em -5.' },
    { id: 'pesquisador_cientifico', name: 'Pesquisador Científico', req: 'Int 2', desc: 'Treinado/+2 Ciências; usa Ciências para identificar criaturas e animais.' },
    { id: 'proativo', name: 'Proativo', req: 'Agi 2', desc: 'Treinado/+2 Iniciativa; ao tirar 19 ou 20 na Iniciativa, ganha 1 ação padrão extra no 1º turno.' },
    { id: 'provisoes_emergencia', name: 'Provisões de Emergência', req: null, desc: '1x/missão em interlúdio, recupera esconderijo com novos equipamentos da sua patente.' },
    { id: 'racionalidade_inflexivel', name: 'Racionalidade Inflexível', req: 'Int 3', desc: 'Usa Intelecto no lugar de Presença em Vontade e para calcular seus PE (ou PD).' },
    { id: 'rato_de_computador', name: 'Rato de Computador', req: 'Int 2', desc: 'Treinado/+2 Tecnologia; hackeia como ação completa e procura pistas no PC sem gastar rodada.' },
    { id: 'resposta_rapida', name: 'Resposta Rápida', req: 'Agi 2', desc: 'Treinado/+2 Reflexos; gaste 2 PE ao falhar em Percepção para evitar desprevenido usando Reflexos.' },
    { id: 'talentoso', name: 'Talentoso', req: 'Pre 2', desc: 'Treinado/+2 Artes; +1 bônus em impressionar a cada 5 pontos acima da DT.' },
    { id: 'teimosia_obstinada', name: 'Teimosia Obstinada', req: 'Pre 2', desc: 'Treinado/+2 Vontade; gaste 2 PE para +5 contra condição mental ou mudança de atitude.' },
    { id: 'tenacidade', name: 'Tenacidade', req: 'Vig 2', desc: 'Treinado/+2 Fortitude; morrendo mas consciente, testa Fortitude DT 20+10 como livre para encerrar morrendo.' },
    { id: 'sentidos_agucados', name: 'Sentidos Aguçados', req: 'Pre 2', desc: 'Treinado/+2 Percepção; não fica desprevenido contra invisíveis e rerrola falha de camuflagem.' },
    { id: 'sobrevivencialista', name: 'Sobrevivencialista', req: 'Int 2', desc: 'Treinado/+2 Sobrevivência; +2 contra clima e terreno difícil natural não atrapalha.' },
    { id: 'sorrateiro', name: 'Sorrateiro', req: 'Agi 2', desc: 'Treinado/+2 Furtividade; sem penalidade ao se mover normal furtivo ou seguir.' },
    { id: 'vitalidade_reforcada', name: 'Vitalidade Reforçada', req: 'Vig 2', desc: 'Recebe +1 PV para cada 5% de NEX (ou nível) e +2 em Fortitude.' },
    { id: 'vontade_inabalavel', name: 'Vontade Inabalável', req: 'Pre 2', desc: 'Recebe +1 PE (ou PD) para cada 10% de NEX e +2 em Vontade.' }
  ];

  // 5. Novos Poderes Paranormais (8)
  D.PARANORMAL_POWERS.push(
    { id: 'espreitar_da_besta', name: 'Espreitar da Besta', element: 'sangue', req: null, repeatable: false, desc: '+5 em Furtividade; em perseguição como caçador usa Furtividade; ações discretas sem -1d20.', affinity: 'Bônus em Furtividade aumenta para +10.' },
    { id: 'instintos_sanguinarios', name: 'Instintos Sanguinários', element: 'sangue', req: null, repeatable: false, desc: 'Recebe visão no escuro e faro.', affinity: 'Não pode ser flanqueado nem fica desprevenido; +5 contra armadilhas.' },
    { id: 'antecipar_vitalidade', name: 'Antecipar Vitalidade', element: 'morte', req: null, repeatable: false, desc: 'Acumula cargas (máx. VIG) para +1d20 em testes; perde 1 carga em vez de curar PV ao dormir.', affinity: 'Limite +2 cargas; perde 2 cargas por ação dormir.' },
    { id: 'aura_de_pavor', name: 'Aura de Pavor', element: 'morte', req: null, repeatable: false, desc: 'Gaste 2 PE e movimento para deixar 1 alvo em alcance médio apavorado (Von DT PRE reduz para abalado).', affinity: 'DT +5 e afeta quaisquer alvos escolhidos no alcance.' },
    { id: 'absorver_conhecimento', name: 'Absorver Conhecimento', element: 'conhecimento', req: null, repeatable: false, desc: 'Gaste 1 PE e completa com fonte escrita para resposta automática; aumenta dado de Ler em 1 passo.', affinity: 'Rituais de Conhecimento em 1 pessoa ao toque custam -1 PE.' },
    { id: 'apatia_herege', name: 'Apatia Herege', element: 'conhecimento', req: 'Conhecimento 1', repeatable: false, desc: 'Gaste 2 PE para rolar novamente teste contra condição de medo.', affinity: 'Pode decidir após saber o resultado e escolhe a melhor rolagem.' },
    { id: 'conexao_empatica', name: 'Conexão Empática', element: 'energia', req: 'Energia 1', repeatable: false, desc: 'Gaste ação completa e 2 PE para conversar com objeto elétrico ligado.', affinity: '+5 em perícias de INT ou PRE com o item.' },
    { id: 'valer_se_do_caos', name: 'Valer-se do Caos', element: 'energia', req: null, repeatable: false, desc: 'Adiciona +1d20 ao teste, mas se falhar ou dado extra <= 5, perde 1d4 SAN.', affinity: 'Só perde SAN se falhar ou dado extra for 1 ou 2.' }
  );

  // 6. Novos Rituais (16)
  D.RITUAIS.push(
    { id: 'esfolar', name: 'Esfolar', circle: 1, element: 'sangue', exec: 'Padrão', range: 'Curto', target: '1 ser', duration: 'Instantânea', res: 'Reflexos parcial', desc: 'Agulhas rubras causam 3d4+3 corte e deixam sangrando.', discente: '+2 PE: médio, 5d4+5, explosão 6m. Requer 2º círculo.', verdadeiro: '+5 PE: longo, 10d4+10, explosão 6m, não evita sangrando. Requer 3º círculo.' },
    { id: 'sede_de_adrenalina', name: 'Sede de Adrenalina', circle: 2, element: 'sangue', exec: 'Reação', range: 'Pessoal', target: 'Você', duration: 'Instantânea', res: 'Nenhuma', desc: 'Repete falha em Acrobacia/Atletismo usando PRE, ou reduz dano de impacto em 20 (fica 1 rodada atordoado).', discente: '+3 PE: reduz impacto em 40.', verdadeiro: '+7 PE: reduz impacto em 70. Requer 4º círculo e afinidade.' },
    { id: 'odor_da_cacada', name: 'Odor da Caçada', circle: 3, element: 'sangue', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Cena', res: 'Nenhuma', desc: 'Recebe faro e +5 em Atletismo em perseguições sem perder PV em esforço extra. Sofre fome/sede na próxima cena.', discente: '+4 PE: toque, 1 ser.', verdadeiro: '+9 PE: curto, até 5 seres. Requer afinidade.' },
    { id: 'martirio_de_sangue', name: 'Martírio de Sangue', circle: 4, element: 'sangue', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Veja texto', res: 'Nenhuma', desc: 'Sacrifício supremo: +10 ataque/dano CaC e Defesa, cura acelerada 10, 30 PV temp. Ao fim da cena, vira criatura de Sangue.', discente: '+5 PE: +20 bônus e 50 PV temp. Requer afinidade.', verdadeiro: null },
    { id: 'apagar_as_luzes', name: 'Apagar as Luzes', circle: 1, element: 'morte', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Instantânea', res: 'Nenhuma', desc: 'Apaga fontes de luz em alcance curto e concede visão no escuro até o fim da cena.', discente: '+2 PE: alcance longo. Requer 2º círculo.', verdadeiro: '+5 PE: longo + até 5 aliados ganham visão no escuro. Requer 3º círculo.' },
    { id: 'lingua_morta', name: 'Língua Morta', circle: 2, element: 'morte', exec: 'Padrão', range: 'Toque', target: '1 cadáver', duration: 'Sustentada', res: 'Nenhuma', desc: 'Cadáver responde 1 pergunta por rodada (até 3 rodadas), depois vira Esqueleto de Lodo.', discente: '+3 PE: 4 rodadas, vira Enraizado.', verdadeiro: '+7 PE: 5 rodadas, vira Marionete. Requer 4º círculo e afinidade.' },
    { id: 'fedor_putrido', name: 'Fedor Pútrido', circle: 3, element: 'morte', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Sustentada', res: 'Nenhuma', desc: '+5 Furtividade, +10 Enganação para fingir de morto, -3d20 Diplomacia. Sofre 1d4 Morte/rodada.', discente: '+4 PE: toque, 1 ser voluntário.', verdadeiro: '+9 PE: curto, até 5 voluntários. Requer afinidade.' },
    { id: 'singularidade_temporal', name: 'Singularidade Temporal', circle: 4, element: 'morte', exec: 'Padrão', range: 'Curto', target: '1 objeto Médio', duration: 'Instantânea', res: 'Fortitude anula (se em uso)', desc: 'Avança decomposição temporal de objeto, danificando-o (-5) ou destruindo-o.', discente: '+5 PE: objeto Grande.', verdadeiro: '+10 PE: objeto Enorme.' },
    { id: 'desfazer_sinapses', name: 'Desfazer Sinapses', circle: 1, element: 'conhecimento', exec: 'Padrão', range: 'Curto', target: '1 ser', duration: 'Instantânea', res: 'Vontade parcial', desc: 'Causa 2d6+2 Conhecimento e deixa frustrado por 1 rodada.', discente: '+2 PE: longo, 3d6+3, até 5 seres. Requer 2º círculo.', verdadeiro: '+5 PE: extremo, 8d6+8, esmorecido (frustrado se passar). Requer 3º círculo.' },
    { id: 'aurora_da_verdade', name: 'Aurora da Verdade', circle: 2, element: 'conhecimento', exec: 'Padrão', range: 'Curto', target: 'Esfera 3m', duration: 'Sustentada', res: 'Vontade parcial', desc: 'Todos na área são obrigados a falar a verdade e seres escondidos/invisíveis são revelados.', discente: '+3 PE: médio, 9m, exclui conjurador.', verdadeiro: '+7 PE: longo, cena, ouve tudo à distância. Requer 4º círculo e afinidade.' },
    { id: 'relembrar_fragmento', name: 'Relembrar Fragmento', circle: 3, element: 'conhecimento', exec: 'Padrão', range: 'Toque', target: '1 objeto escrito', duration: 'Instantânea', res: 'Nenhuma', desc: 'Restaura texto danificado enquanto você o tocar.', discente: '+4 PE: restaurado até o fim da missão.', verdadeiro: '+9 PE: altera o texto de forma imperceptível até o fim da missão. Requer afinidade.' },
    { id: 'pronunciar_sigilo', name: 'Pronunciar Sigilo', circle: 4, element: 'conhecimento', exec: 'Padrão', range: 'Curto', target: '1 ser', duration: 'Instantânea', res: 'Vontade parcial', desc: 'Pronuncia Sigilo causando Esquecer (atordoado 1d4+1), Cegar ou Inexistir (desaparece 1d4+1 rodadas).', discente: '+5 PE: extremo.', verdadeiro: '+10 PE: até 5 seres. Requer afinidade.' },
    { id: 'overclock', name: 'Overclock', circle: 1, element: 'energia', exec: 'Reação', range: 'Pessoal', target: 'Você', duration: 'Instantânea', res: 'Nenhuma', desc: 'Ao falhar em Tecnologia, força aparelho a entregar informação via desafio de estátua, inutilizando-o depois.', discente: '+2 PE: tolera 1 erro. Requer 2º círculo.', verdadeiro: '+5 PE: tolera 2 erros. Requer 3º círculo.' },
    { id: 'tremeluzir', name: 'Tremeluzir', circle: 2, element: 'energia', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Sustentada', res: 'Nenhuma', desc: 'Atravessa objetos sólidos (25% falha); sofre 1d4 Energia por rodada.', discente: '+3 PE: toque, 1 voluntário.', verdadeiro: '+7 PE: curto, até 5 voluntários. Requer 4º círculo.' },
    { id: 'mutar', name: 'Mutar', circle: 3, element: 'energia', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Cena', res: 'Nenhuma', desc: 'Inibe emissão e recepção de sons; +10 Furtividade e reduz ganho de visibilidade em 1.', discente: '+4 PE: toque, 1 ser.', verdadeiro: '+9 PE: curto, até 5 seres. Requer afinidade.' },
    { id: 'milagre_ionizante', name: 'Milagre Ionizante', circle: 3, element: 'energia', exec: 'Completa', range: 'Toque', target: '1 ser', duration: 'Instantânea', res: 'Nenhuma', desc: 'Cura uma condição negativa, doença ou veneno. Alvo testa Fortitude DT 30 ou contrai infectcídio.', discente: null, verdadeiro: null }
  );

  // 7. Novas Armas, Equipamentos, Modificações e Itens Amaldiçoados
  D.ITEMS_CATALOG.push(
    // Armas Simples
    { id: 'pregador_pneumatico', name: 'Pregador Pneumático', type: 'arma', subtype: 'arma_fogo', prof: 'simples', cat: 0, spaces: 1, dmg: '1d4', crit: 'x4', range: 'Curto', dmgType: 'Perfuração', desc: 'Dispara pregos (300/rolo). Conta como arma de fogo para poderes.' },
    { id: 'estilingue', name: 'Estilingue', type: 'arma', subtype: 'arma_disparo', prof: 'simples', cat: 0, spaces: 1, dmg: '1d4', crit: 'x2', range: 'Curto', dmgType: 'Impacto', desc: 'Soma FOR no dano. Pode arremessar granadas em alcance longo.' },
    { id: 'revolver_compacto', name: 'Revólver Compacto', type: 'arma', subtype: 'arma_fogo', prof: 'simples', cat: 1, spaces: 1, dmg: '2d4', crit: '19/x3', range: 'Curto', dmgType: 'Perfuração', desc: 'Se treinado em Crime, não ocupa espaço.' },
    // Armas Táticas
    { id: 'baioneta', name: 'Baioneta', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 0, spaces: 1, dmg: '1d4', crit: '19', range: 'Corpo a corpo', dmgType: 'Perfuração', agile: true, desc: 'Fixada em arma de fogo 2M vira ágil 1d6 (-1d20 nos tiros).' },
    { id: 'faca_tatica', name: 'Faca Tática', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 1, spaces: 1, dmg: '1d6', crit: '19', range: 'Curto', dmgType: 'Corte', agile: true, desc: '+2 em contra-ataque; sacrifique + 2 PE para +20 RD no bloqueio.' },
    { id: 'gancho_de_carne', name: 'Gancho de Carne', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 0, spaces: 1, dmg: '1d4', crit: 'x4', range: 'Corpo a corpo', dmgType: 'Perfuração', desc: 'Com corda/corrente ganha alcance 4,5m e ocupa 2 espaços.' },
    { id: 'bastao_policial', name: 'Bastão Policial', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 1, spaces: 1, dmg: '1d6', crit: 'x2', range: 'Corpo a corpo', dmgType: 'Impacto', agile: true, desc: 'Ágil. +1 na Defesa ao usar esquiva.' },
    { id: 'picareta', name: 'Picareta', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 0, spaces: 1, dmg: '1d6', crit: 'x4', range: 'Corpo a corpo', dmgType: 'Perfuração', desc: 'Ferramenta de mineração pesada improvisada para combate.' },
    { id: 'shuriken', name: 'Shuriken', type: 'arma', subtype: 'arma_disparo', prof: 'tatica', cat: 1, spaces: 0.5, dmg: '1d4', crit: 'x2', range: 'Curto', dmgType: 'Perfuração', agile: true, desc: 'Se veterano em Pontaria, gaste 1 PE para ataque extra no mesmo alvo.' },
    { id: 'pistola_pesada', name: 'Pistola Pesada', type: 'arma', subtype: 'arma_fogo', prof: 'tatica', cat: 1, spaces: 1, dmg: '2d8', crit: '18', range: 'Curto', dmgType: 'Balístico', desc: '-1d20 em ataque com 1 mão; 2 mãos anula penalidade.' },
    { id: 'espingarda_cano_duplo', name: 'Espingarda de Cano Duplo', type: 'arma', subtype: 'arma_fogo', prof: 'tatica', cat: 2, spaces: 2, dmg: '4d6', crit: 'x3', range: 'Curto', dmgType: 'Balístico', desc: 'Dispare os 2 canos (-1d20) para 6d6 dano. Recarga movimento.' },
    // Novos Acessórios, Explosivos, Operacionais & Paranormais
    { id: 'amuleto_sagrado', name: 'Amuleto Sagrado', type: 'acessorio', cat: 0, spaces: 1, desc: 'Item vestido: +2 em Religião e Vontade.' },
    { id: 'celular', name: 'Celular', type: 'acessorio', cat: 0, spaces: 1, desc: 'Com internet dá +2 em testes de informação; lanterna cone 4,5m.' },
    { id: 'chave_fenda_universal', name: 'Chave de Fenda Universal', type: 'acessorio', cat: 0, spaces: 1, desc: '+2 para criar/reparar objetos ou apoio técnico.' },
    { id: 'documentos_falsos', name: 'Documentos Falsos', type: 'acessorio', cat: 1, spaces: 1, desc: '+2 em Diplomacia, Enganação e Intimidação para se passar pela identidade.' },
    { id: 'manual_operacional', name: 'Manual Operacional', type: 'acessorio', cat: 1, spaces: 1, desc: 'Ler em interlúdio permite usar 1 perícia como treinado até o próximo interlúdio.' },
    { id: 'notebook', name: 'Notebook', type: 'acessorio', cat: 0, spaces: 2, desc: '+2 para informação com internet; +1 SAN ao relaxar no interlúdio.' },
    { id: 'dinamite', name: 'Dinamite', type: 'explosivo', cat: 1, spaces: 1, desc: 'Raio 6m: 4d6 impacto + 4d6 fogo e em chamas (Ref DT Agi).' },
    { id: 'explosivo_plastico', name: 'Explosivo Plástico', type: 'explosivo', cat: 1, spaces: 1, desc: 'Raio 3m: 16d6 impacto (dobro e ignora RD em objetos por especialista).' },
    { id: 'granada_sonifero', name: 'Granada de Gás Sonífero', type: 'explosivo', cat: 1, spaces: 1, desc: 'Raio 6m: deixa alvos inconscientes ou exaustos/fatigados.' },
    { id: 'granada_pem', name: 'Granada de PEM', type: 'explosivo', cat: 1, spaces: 1, desc: 'Raio 18m: desativa eletrônicos; 6d6 impacto e paralisia em criaturas de Energia.' },
    { id: 'alimento_energetico', name: 'Alimento Energético', type: 'operacional', cat: 2, spaces: 1, desc: 'Ação padrão: recupera 1d4 PE.' },
    { id: 'bracadeira_reforcada', name: 'Braçadeira Reforçada', type: 'operacional', cat: 1, spaces: 1, desc: 'Aumenta em +2 a RD recebida ao bloquear.' },
    { id: 'cao_adestrado', name: 'Cão Adestrado', type: 'operacional', cat: 1, spaces: 0, desc: 'Aliado: +2 em Investigação e Percepção; 1 PE dá +2 Defesa por 1 rodada.' },
    { id: 'coldre_saque_rapido', name: 'Coldre Saque Rápido', type: 'operacional', cat: 1, spaces: 1, desc: '1x/rodada saca/guarda arma de fogo leve como ação livre.' },
    { id: 'oculos_visao_noturna', name: 'Óculos de Visão Noturna', type: 'operacional', cat: 1, spaces: 1, desc: 'Visão no escuro, mas -1d20 contra ofuscado e luz.' },
    { id: 'catalisador_ampliador', name: 'Catalisador Ritualístico (Ampliador)', type: 'paranormal', cat: 1, spaces: 0.5, desc: 'Consumível: aumenta alcance do ritual em 1 passo ou dobra área.' },
    { id: 'catalisador_perturbador', name: 'Catalisador Ritualístico (Perturbador)', type: 'paranormal', cat: 1, spaces: 0.5, desc: 'Consumível: aumenta a DT do ritual em +2.' },
    { id: 'catalisador_potencializador', name: 'Catalisador Ritualístico (Potencializador)', type: 'paranormal', cat: 1, spaces: 0.5, desc: 'Consumível: +1 dado de dano do mesmo tipo.' },
    { id: 'catalisador_prolongador', name: 'Catalisador Ritualístico (Prolongador)', type: 'paranormal', cat: 1, spaces: 0.5, desc: 'Consumível: dobra duração do ritual (não instantâneo/sustentado).' },
    // Novos Itens Amaldiçoados (Tabela 1.6)
    { id: 'ampulheta_tempo_sofrido', name: 'Ampulheta do Tempo Sofrido', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Morte. Gaste 5 PE para receber imediatamente os benefícios de 1 ação de interlúdio.' },
    { id: 'arreio_neural', name: 'Arreio Neural', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Energia. Ao sofrer 5+ dano de eletricidade/Energia, recupera 1 PE (máx. 2x VIG/dia).' },
    { id: 'camera_obscura', name: 'Câmera Obscura', type: 'especial_amaldicoado', cat: 3, spaces: 1, desc: 'Conhecimento. Revela invisíveis/incorpóreos (DT +10) e causa 6d6 frio se falhar.' },
    { id: 'centrifugador_existencial', name: 'Centrifugador Existencial', type: 'especial_amaldicoado', cat: 3, spaces: 1, desc: 'Energia. 3 PE: ganha um turno adicional na rodada.' },
    { id: 'conector_membros', name: 'Conector de Membros', type: 'especial_amaldicoado', cat: 3, spaces: 1, desc: 'Sangue. Reconecta membro/cabeça decepada em até 3 rodadas.' },
    { id: 'dose_praga', name: "Dose d'A Praga", type: 'especial_amaldicoado', cat: 3, spaces: 1, desc: 'Sangue. Concede Arma de Sangue, Sangue de Ferro e Sangue Vivo até o fim da cena.' },
    { id: 'enxame_fantasmagorico', name: 'Enxame Fantasmagórico', type: 'especial_amaldicoado', cat: 3, spaces: 1, desc: 'Conhecimento. Manto que deixa invisível, mas causa 1 dano mental/turno.' },
    { id: 'espelho_refletor', name: 'Espelho Refletor', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Energia. +1d20 Percepção fora de visão; sacrifique para refletir dano de Energia.' },
    { id: 'fuzil_alheio', name: 'Fuzil Alheio', type: 'arma', subtype: 'arma_fogo', prof: 'tatica', cat: 4, spaces: 2, dmg: '2d10', crit: '19/3x', range: 'Longo', dmgType: 'Energia', desc: 'Energia. Fuzil de precisão com mira telescópica e laser; causa dano de Energia sem munição.' },
    { id: 'injecao_lodo', name: 'Injeção de Lodo', type: 'especial_amaldicoado', cat: 2, spaces: 0.5, desc: 'Morte. Vulnerabilidade a balístico/Energia, mas evita cair a 0 PV 1x na cena (fica com 1 PV).' },
    { id: 'instantaneo_mortal', name: 'Instantâneo Mortal', type: 'especial_amaldicoado', cat: 2, spaces: 0.5, desc: 'Morte. Gaste 1 PE para +1d20 em investigação ligada à foto.' },
    { id: 'mandibula_agonizante', name: 'Mandíbula Agonizante', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Sangue. Sucesso automático ao distrair e atrai criaturas de Sangue (Von DT 35).' },
    { id: 'primeira_adaga', name: 'A Primeira Adaga', type: 'especial_amaldicoado', cat: 3, spaces: 1, desc: 'Medo. Componente que aplica os 4 catalisadores e conjuração 1 rodada ao custo de metade dos PV totais.' },
    { id: 'projetil_lodo_curto', name: 'Projétil de Lodo (Curto)', type: 'especial_amaldicoado', cat: 1, spaces: 1, desc: 'Morte. Converte dano de arma curta para Morte (arma se desfaz ao fim da cena).' },
    { id: 'projetil_lodo_longo', name: 'Projétil de Lodo (Longo)', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Morte. Converte dano de arma longa para Morte (arma se desfaz ao fim da cena).' },
    { id: 'radio_chiador', name: 'Rádio Chiador', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Morte. Detecta criaturas paranormais em alcance extremo por estática.' },
    { id: 'repositorio_fracasso', name: 'Repositório do Fracasso', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Conhecimento. Acumula até 6 cargas em 1 natural de criaturas; gaste para +1d4 PE.' },
    { id: 'retalho_tenebroso', name: 'Retalho Tenebroso', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Sangue. Faro e visão no escuro, +1 dano cumulativo/dia.' },
    { id: 'tabula_saber_custoso', name: 'Tábula do Saber Custoso', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Conhecimento. Concede treinamento em 1 perícia por 1 teste ao custo de SAN igual ao atributo.' }
  );

  // 8. Novas Modificações
  D.MODIFICACOES.arma_fogo.push({ id: 'carregador_rapido', name: 'Carregador Rápido', effect: 'Recarrega arma de fogo como ação livre 1x/rodada.' });
  D.MODIFICACOES.acessorio.push(
    { id: 'bateria_potente', name: 'Bateria Potente', effect: 'Dobra duração/alcance de lanternas, celulares, notebooks ou taser (+5 DT, 1d8 dano).' },
    { id: 'lente_revelacao', name: 'Lente de Revelação', effect: 'Para câmera de aura: vê invisíveis/incorpóreos e remove camuflagem/incorporeidade (1 PE, Von DT PRE).' }
  );
})();
