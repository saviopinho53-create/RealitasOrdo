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

// ============================================================================
// ARQUIVOS SECRETOS #01 A #05 & CONTAGEM DE MUNIÇÃO (OPRPG + SAH)
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D) return;

  // 0. Tabela de Contagem de Munição (OPRPG p. 62)
  D.AMMO_DEFAULTS = {
    balas_curtas: { max: 20, label: 'balas' },
    balas_longas: { max: 15, label: 'balas' },
    cartuchos: { max: 10, label: 'cartuchos' },
    combustivel: { max: 20, label: 'usos' },
    flechas: { max: 20, label: 'flechas' },
    foguete: { max: 1, label: 'foguete' },
    combustivel_de_sangue: { max: 20, label: 'usos' }
  };

  // 1. Novos Elementos (Intenção - AS#02 / Transmissão - AS#05)
  D.ELEMENTS.intencao = {
    id: 'intencao',
    name: 'Intenção',
    color: '#f472b6',
    glow: 'rgba(244, 114, 182, 0.35)',
    oppressor: null,
    opposes: null,
    motto: 'O desejo molda a realidade.'
  };
  D.ELEMENTS.transmissao = {
    id: 'transmissao',
    name: 'Transmissão',
    color: '#2dd4bf',
    glow: 'rgba(45, 212, 191, 0.35)',
    oppressor: null,
    opposes: null,
    motto: 'O sinal conecta todas as mentes.'
  };

  // 2. Novas Origens (6)
  D.ORIGENS.push(
    {
      id: 'ferido_por_ritual',
      name: 'Ferido por Ritual (AS#01)',
      skills: ['ocultismo', 'vontade'],
      power: 'Mácula Ritualística',
      desc: 'Ocultismo + resistência do elemento que o feriu (Fortitude=Sangue, Vontade=Morte/Conhecimento, Reflexos=Energia). Aprende 1 ritual de 1º círculo do elemento (1x/cena sem custo), mas sofre -1d20 em resistências contra esse elemento.'
    },
    {
      id: 'transtornado_arrependido',
      name: 'Transtornado Arrependido (AS#01)',
      skills: ['luta', 'ocultismo'],
      power: 'Sofrimento de Sangue',
      desc: 'RD 2 a dano mental (+1 a cada 2 rituais/poderes de Sangue). Ao descansar, recupera PV e SAN como se o local fosse uma categoria pior.'
    },
    {
      id: 'influencer_paranormal',
      name: 'Influencer Paranormal (AS#04)',
      skills: ['enganacao', 'tecnologia'],
      power: 'Registrar o Paranormal',
      desc: '1x/cena, ação padrão + 2 PE para registrar criatura/ritual: +5 contra Presença Perturbadora na cena e pode memorizar 1 ritual no interlúdio.'
    },
    {
      id: 'cacador_recompensas',
      name: 'Caçador de Recompensas (AS#04)',
      skills: ['crime', 'investigacao'],
      power: 'Quem Não Arrisca, Não Petisca',
      desc: '+2 para resistir a condições mentais e de medo. Sempre que falhar em um teste de resistência contra esses efeitos, recebe +1d20 no próximo teste na mesma cena.'
    },
    {
      id: 'ufologo',
      name: 'Ufólogo (AS#05)',
      skills: ['ciencias', 'ocultismo'],
      power: 'Minha Teoria Absurda',
      desc: 'Formula uma tese no início da missão; se confirmada ao final, recebe +3 PE máximos e atuais permanentemente (ou +2 em Ciências/Ocultismo).'
    },
    {
      id: 'funcionario_beira_estrada',
      name: 'Funcionário de Beira de Estrada (AS#05)',
      skills: ['fortitude', 'intuicao'],
      power: 'Turno Invertido',
      desc: '1x/missão, recebe os benefícios da ação de interlúdio dormir sem precisar realizá-la e recebe +2 em testes contra inconsciente/fadiga.'
    }
  );

  // 3. Novas Trilhas (Maledictólogo, Granadeiro Blaster, Criptologista do Oculto, Performático)
  const performaticoAbilities = {
    '10': { name: 'Ensaio', desc: 'Escolha uma perícia de PRE ou AGI ligada à performance: gaste 2 PE para +5 no teste e motivar aliados em alcance curto (+1d20 na próxima rolagem).' },
    '40': { name: 'Frase de Efeito', desc: 'Ao acertar crítico ou eliminar ameaça, gaste 2 PE para conceder +2 em ataque e dano a aliados até o fim da cena.' },
    '65': { name: 'Mosh Pit', desc: 'Gaste 4 PE para criar zona caótica em alcance curto: inimigos sofrem -1d20 em ataques e aliados recebem +3m de deslocamento.' },
    '99': { name: 'Ritmo Contagiante', desc: '1x/cena, gaste 6 PE para conceder 1 ação padrão adicional a até PRE aliados em alcance médio.' }
  };

  D.CLASSES.combatente.tracks.push({
    id: 'performatico_cb',
    name: 'Performático (AS#03)',
    abilities: performaticoAbilities
  });

  D.CLASSES.especialista.tracks.push(
    {
      id: 'granadeiro_blaster',
      name: 'Granadeiro Blaster (AS#04)',
      abilities: {
        '10': { name: 'Meus Bebês', desc: 'Carrega +INT granadas com -1 espaço (mín. 0,5) e usa Pontaria para arremessar em alcance médio com +2 na DT.' },
        '40': { name: 'Fogo Amigo', desc: 'Pode excluir até INT aliados da área de seus explosivos sem causar dano a eles.' },
        '65': { name: 'O Calor do Momento', desc: 'Explosivos causam +2 dados de dano do mesmo tipo e deixam alvos em chamas ou atordoados por 1 rodada.' },
        '99': { name: 'Memória Muscular', desc: 'Arremessa até 2 granadas com uma única ação padrão pagando 4 PE.' }
      }
    },
    {
      id: 'performatico_es',
      name: 'Performático (AS#03)',
      abilities: performaticoAbilities
    }
  );

  D.CLASSES.ocultista.tracks.push(
    {
      id: 'maledictologo',
      name: 'Maledictólogo (AS#01)',
      abilities: {
        '10': { name: 'Identificação Macabra', desc: 'Usa Ocultismo com ação livre para identificar maldições e recebe +5 em testes para resistir a efeitos de itens amaldiçoados.' },
        '40': { name: 'Compreensão de Maldições', desc: 'Reduz em 1 o preço em SAN de maldições (mín. 1) e pode transferir 1 maldição entre itens em interlúdio.' },
        '65': { name: 'Reproduzir Maldição', desc: 'Gaste 4 PE para imbuir temporariamente uma arma ou proteção aliada com uma maldição conhecida por 1 cena.' },
        '99': { name: 'Maldição Suprema', desc: 'Pode portar itens com maldições de elementos opressores sem penalidade e soma +1 dado elemental em armas amaldiçoadas.' }
      }
    },
    {
      id: 'criptologista_oculto',
      name: 'Criptologista do Oculto (AS#05)',
      abilities: {
        '10': { name: 'Método Intuitivo', desc: 'Usa Ocultismo no lugar de Tecnologia/Investigação para decifrar códigos, selos e enigmas paranormais (+2 no teste).' },
        '40': { name: 'Caligrafia Eficiente', desc: 'Pode inscrever rituais como selos rápidos com metade do tempo e custo reduzido em -1 PE.' },
        '65': { name: 'Decifrar à Distância', desc: 'Conjura rituais de toque ou curtos através de símbolos escritos em alcance médio.' },
        '99': { name: 'Selo Supremo', desc: '1x/cena, ativa um selo preparado como ação livre sem pagar PE adicionais e com DT +5.' }
      }
    },
    {
      id: 'performatico_oc',
      name: 'Performático (AS#03)',
      abilities: performaticoAbilities
    }
  );

  // 4. Novos Poderes de Classe (Combatente, Especialista, Ocultista)
  D.CLASSES.combatente.powers.push(
    { id: 'predador_perfeito', name: 'Predador Perfeito (AS#02)', req: 'Luta ou Pontaria 10', desc: 'Ignora camuflagem leve e recebe +2 em ataque contra alvos machucados ou flanqueados.' },
    { id: 'golpes_de_arena', name: 'Golpes de Arena (AS#02)', req: null, desc: 'Manobras de combate (derrubar, empurrar, desarmar) recebem +5 e causam 1d6 de dano de impacto.' },
    { id: 'marteladas', name: 'Marteladas (AS#02)', req: 'FOR 3', desc: 'Com armas de impacto de duas mãos, gaste 2 PE para ignorar metade da RD do alvo no ataque.' },
    { id: 'guardiao_da_tropa', name: 'Guardião da Tropa (AS#03)', req: null, desc: 'Ao usar Proteger Aliado ou bloquear por aliado adjacente, reduz o dano em +5 e ganha +2 Defesa.' },
    { id: 'vitalidade_sofrida', name: 'Vitalidade Sofrida (AS#03)', req: 'VIG 2', desc: 'Altera seus PV iniciais para 24+VIG (+6+VIG por nível/NEX) e sua SAN inicial para 11 (+2 por nível/NEX).' },
    { id: 'chuva_de_balas', name: 'Chuva de Balas (AS#04)', req: 'Pontaria', desc: 'Gaste 2 PE para fazer ataque adicional com arma automática (-1d20). Na regra de Contagem de Munição, cada pacote ganha +10 balas.' },
    { id: 'combatente_esforcado', name: 'Combatente Esforçado (AS#04)', req: null, desc: 'Recebe +1 PE (ou PD) adicional por cada 5% de NEX (ou nível).' },
    { id: 'treinamento_militarizado', name: 'Treinamento Militarizado (AS#04)', req: null, desc: 'Recebe proficiência com armas pesadas ou +2 em Tática e Iniciativa.' },
    { id: 'aura_de_confianca', name: 'Aura de Confiança (AS#05)', req: 'PRE 2', desc: 'Aliados em alcance curto recebem +2 em testes de resistência contra medo e condições mentais.' },
    { id: 'folego_de_emergencia', name: 'Fôlego de Emergência (AS#05)', req: 'VIG 2', desc: '1x/cena quando ficar machucado, recupera 2d8+VIG PV temporários como reação.' },
    { id: 'parede_de_carne', name: 'Parede de Carne (AS#05)', req: 'FOR 3, VIG 3', desc: 'Conta como cobertura leve para aliados atrás de você e recebe RD 2 a dano físico.' }
  );

  D.CLASSES.especialista.powers.push(
    { id: 'assassinato_furtivo', name: 'Assassinato Furtivo (AS#02)', req: 'Furtividade', desc: 'Contra alvos desprevenidos, seus acertos críticos causam +2 dados de dano.' },
    { id: 'especialista_em_matar', name: 'Especialista em Matar (AS#02)', req: 'NEX 30%', desc: 'Pode gastar 2 PE para aplicar Perito em rolagens de dano com armas táticas ou de fogo.' },
    { id: 'analise_conturbada', name: 'Análise Conturbada (AS#04)', req: 'Investigação', desc: 'Mesmo sob condições mentais, pode usar Investigação e Tática gastando 1 PE para ignorar penalidades.' },
    { id: 'profissao_perigo', name: 'Profissão Perigo (AS#04)', req: null, desc: 'Recebe +2 em Reflexos e Acrobacia; ao falhar em teste de armadilha ou explosão, sofre apenas metade do dano.' },
    { id: 'quase_novo', name: 'Quase Novo (AS#04)', req: 'Profissão ou Tecnologia', desc: 'Em interlúdio, repara equipamentos quebrados ou recarrega itens consumíveis improvisados sem custo extra.' },
    { id: 'adepto_do_escuro', name: 'Adepto do Escuro (AS#05)', req: 'Furtividade', desc: 'Reduz penalidades de escuridão em 1 passo e recebe +2 em Furtividade e Percepção no escuro.' },
    { id: 'saudosista_hitech', name: 'Saudosista Hi-Tech (AS#05)', req: 'Tecnologia', desc: 'Equipamentos analógicos e antigos em suas mãos concedem +2 nos testes sem depender de energia elétrica.' },
    { id: 'treinado_nas_telas', name: 'Treinado nas Telas (AS#05)', req: 'Tecnologia', desc: 'Usa Tecnologia no lugar de Investigação para pesquisar arquivos digitais, câmeras e redes.' }
  );

  D.CLASSES.ocultista.powers.push(
    { id: 'acostumado_maldicao', name: 'Acostumado a Maldição (AS#01)', req: 'Ocultismo', desc: 'Escolha um elemento: reduz pela metade a perda de SAN causada pelo preço da maldição de itens desse elemento.' },
    { id: 'reter_ritual_combate', name: 'Reter Ritual de Combate (AS#01)', req: null, desc: 'Mantém 1 ritual sustentado sem gastar ação de movimento na primeira rodada.' },
    { id: 'ritual_intenso', name: 'Ritual Intenso (AS#01)', req: 'PRE 3', desc: 'Ao conjurar ritual de dano, gaste +2 PE para rerrolar resultados 1 nos dados de dano.' },
    { id: 'saude_sobrenatural', name: 'Saúde Sobrenatural (AS#01)', req: null, desc: 'Pode gastar PE no lugar de PV para resistir a doenças, venenos e fadiga.' },
    { id: 'dominar_habilidade_ritualistica', name: 'Dominar Habilidade Ritualística (AS#02)', req: 'NEX 30%', desc: 'Reduz em -1 PE o custo de aprimoramentos Discente de rituais do seu elemento favorito.' },
    { id: 'liturgia_fortalecimento_ritualistico', name: 'Liturgia de Fortalecimento Ritualístico (AS#02)', req: null, desc: 'Com 1 ação completa extra antes de conjurar, aumenta a DT do ritual em +2.' },
    { id: 'flagelo_bem_aproveitado', name: 'Flagelo Bem Aproveitado (AS#03)', req: null, desc: 'Ao sofrer dano para conjurar ou manter ritual, ganha +2 na DT ou +1 dado de dano.' },
    { id: 'recuperacao_flagelante', name: 'Recuperação Flagelante (AS#03)', req: null, desc: 'Ao recuperar PV por descanso ou cura, recupera também 1d4 PE.' },
    { id: 'explorador_da_nevoa', name: 'Explorador da Névoa (AS#04)', req: null, desc: 'Enxerga normalmente através de névoas paranormais e recebe +2 em Sobrevivência em zonas de Membrana fraca.' },
    { id: 'sinestesia_paranormal', name: 'Sinestesia Paranormal (AS#04)', req: 'Percepção', desc: 'Percebe auras de rituais e objetos amaldiçoados pelo cheiro, som ou cor sem precisar de Ocultismo.' },
    { id: 'terrores_noturnos', name: 'Terrores Noturnos (AS#04)', req: null, desc: 'Durante o sono, recebe presságios do Outro Lado (+2 em Iniciativa na próxima cena de ação).' },
    { id: 'catalogo_criaturas_ambulante', name: 'Catálogo de Criaturas Ambulante (AS#05)', req: 'Ocultismo', desc: '+5 em Ocultismo para identificar criaturas e vulnerabilidades elementais.' },
    { id: 'meditacao_ocultista', name: 'Meditação Ocultista (AS#05)', req: null, desc: 'Em interlúdio, pode meditar para recuperar +INT PE adicionais além do descanso.' },
    { id: 'ruido_de_comunicacao', name: 'Ruído de Comunicação (AS#05)', req: null, desc: 'Gaste 2 PE para embaralhar transmissões e sentidos de criaturas em alcance curto por 1 rodada.' }
  );

  // 5. Novos Poderes Gerais (AS#01 - AS#05)
  D.GENERAL_POWERS.push(
    { id: 'habilidade_aprimorada', name: '<Habilidade> Aprimorada (AS#01)', req: null, desc: 'Escolha uma habilidade de Origem ou Classe que custe PE: reduz o custo dela em -1 PE (mín. 1).' },
    { id: 'cicatrizes_expostas', name: 'Cicatrizes Expostas (AS#01)', req: null, desc: 'Recebe +2 em Intimidação e RD 1 a dano físico pelo calejamento.' },
    { id: 'curiosidade_oculta', name: 'Curiosidade Oculta (AS#01)', req: 'INT 2', desc: 'Treinado em Ocultismo (ou +2 se já for treinado) e +2 para decifrar textos antigos.' },
    { id: 'especialista_exoterico', name: 'Especialista Exotérico (AS#01)', req: 'Ocultismo', desc: 'Catalisadores e componentes ritualísticos em suas mãos têm efeito ampliado (+1 DT ou +1 dado).' },
    { id: 'instintos_urbanos', name: 'Instintos Urbanos (AS#01)', req: null, desc: 'Treinado em Crime (ou +2 se já for treinado) e +2 em Iniciativa em ambientes urbanos.' },
    { id: 'revidar_violento', name: 'Revidar Violento (AS#02)', req: 'FOR 2', desc: 'Quando sofre ataque corpo a corpo que erra ou é bloqueado, gaste 2 PE para contra-atacar como reação.' },
    { id: 'corpo_fechado', name: 'Corpo Fechado (AS#02)', req: 'VIG 2', desc: '+2 em Fortitude e resistência +5 contra venenos e doenças.' },
    { id: 'esquiva_tatica', name: 'Esquiva Tática (AS#02)', req: 'AGI 2', desc: 'Ao usar Esquiva, pode se mover 1,5m sem provocar ataques de oportunidade.' },
    { id: 'palpite_confiante', name: 'Palpite Confiante (AS#02)', req: 'INT 2', desc: '1x/cena, gaste 2 PE para substituir um teste de Atualidades ou Investigação por Intuição.' },
    { id: 'estagio_terminal', name: 'Estágio Terminal (AS#02)', req: null, desc: 'Quando está Morrendo, ainda pode realizar 1 ação de movimento ou padrão por turno antes de perder a consciência.' },
    { id: 'kian_vai_nos_salvar', name: 'Kian Vai Nos Salvar (AS#02)', req: null, desc: '1x/sessão, ao falhar em teste de resistência contra o Paranormal, rola novamente com +2.' },
    { id: 'tratamento_de_emergencia', name: 'Tratamento de Emergência (AS#02)', req: 'Medicina', desc: 'Usa Medicina para estabilizar morrendo como ação de movimento e cura +1d6 PV.' },
    { id: 'arte_musica_macabra', name: 'Arte da Música Macabra (AS#02)', req: 'Artes', desc: 'Usa Artes para acalmar ou perturbar mentes usando instrumentos musicais.' },
    { id: 'sintonizacao_arma', name: 'Sintonização Mental com Arma (AS#02)', req: 'Ocultismo', desc: 'Sintoniza 1 arma favorita: saca como ação livre e ignora penalidade de alcance curto.' },
    { id: 'sintonizacao_protecao', name: 'Sintonização Mental com Proteção (AS#02)', req: 'Ocultismo', desc: 'Veste sua proteção em metade do tempo e reduz a penalidade de carga dela em 1.' },
    { id: 'movimentacao_tatica', name: 'Movimentação Tática (AS#02)', req: 'AGI 2', desc: 'Ignora terreno difícil ao realizar ações de corrida ou flanqueamento.' },
    { id: 'sentido_tatico', name: 'Sentido Tático (AS#02)', req: 'INT 2', desc: 'Soma INT na Iniciativa e não fica surpreendido na primeira rodada.' },
    { id: 'especialista_correntes_seg', name: 'Especialista em Correntes — Segurança (AS#02)', req: null, desc: '+5 em testes para prender, amarrar ou evitar fuga usando correntes e algemas.' },
    { id: 'especialista_correntes_cmb', name: 'Especialista em Correntes — Combate (AS#02)', req: 'Luta', desc: 'Correntes contam como armas ágeis com alcance 3m e +2 em manobras de desarmar/derrubar.' },
    { id: 'pratica_materiais_ritualisticos', name: 'Prática com Materiais Ritualísticos (AS#02)', req: null, desc: 'Catalisadores e componentes ocupam metade do espaço e não se quebram em quedas.' },
    { id: 'ambidestria', name: 'Ambidestria (AS#03)', req: 'AGI 2', desc: 'Reduz para 0 a penalidade de lutar com duas armas leves/ágeis.' },
    { id: 'entrada_triunfal', name: 'Entrada Triunfal (AS#03)', req: 'PRE 2', desc: 'Na primeira rodada em que entra em cena chamativa, recebe +5 em Intimidação ou Diplomacia.' },
    { id: 'papinho_sedutor', name: 'Papinho Sedutor (AS#03)', req: 'PRE 2', desc: '+2 em Diplomacia e Enganação em interações sociais prolongadas.' },
    { id: 'gororoba', name: 'Gororoba (AS#04)', req: null, desc: 'Consegue preparar refeições nutritivas em interlúdio mesmo sem cozinha ou ingredientes ideais.' },
    { id: 'ruido_branco', name: 'Ruído Branco (AS#04)', req: null, desc: '+2 em Vontade contra efeitos auditivos e sussurros paranormais.' },
    { id: 'uma_ultima_olhada', name: 'Uma Última Olhada (AS#04)', req: 'Percepção', desc: 'Ao sair de um cômodo ou cena de investigação, faz um teste gratuito de Percepção/Investigação.' },
    { id: 'apaixonado_por_veiculos', name: 'Apaixonado por Veículos (AS#05)', req: null, desc: 'Treinado em Pilotagem (ou +2 se já for treinado) e reduz em 1 a categoria de modificações veiculares.' },
    { id: 'desafiar_o_ego', name: 'Desafiar o Ego (AS#05)', req: 'PRE 2', desc: 'Gaste 2 PE para provocar um inimigo (Vontade DT PRE); se falhar, ele foca os ataques em você.' },
    { id: 'direcao_defensiva', name: 'Direção Defensiva (AS#05)', req: 'AGI 2', desc: 'Treinado em Pilotagem (ou +2 se já for treinado) e concede +2 Defesa aos passageiros dentro de veículos.' }
  );

  // 6. Poderes de Sacrifício (Hexatombe - AS#03)
  D.SACRIFICE_POWERS = [
    { id: 'arrogancia_diabolica', name: 'Arrogância Diabólica (Orgulho)', req: 'Sacrifício', desc: 'Quando passa em um teste difícil, recupera 1d4 PE, mas sofre -2 em testes para aceitar ajuda.' },
    { id: 'causar_culpa', name: 'Causar Culpa (Culpa)', req: 'Sacrifício', desc: 'Gaste 2 PE para impor -1d20 em um alvo que tenha falhado recentemente em proteger alguém (Von DT PRE).' },
    { id: 'despertar_obsessao', name: 'Despertar Obsessão (Obsessão)', req: 'Sacrifício', desc: 'Marca um alvo: recebe +2 em todos os testes contra ele, mas sofre -2 contra outros alvos.' },
    { id: 'estimular_hedonismo', name: 'Estimular Hedonismo (Prazer)', req: 'Sacrifício', desc: 'Em interlúdio, dobra recuperação de SAN em lazer/alimentar-se, mas fica vulnerável a tentações.' },
    { id: 'fruto_da_ambicao', name: 'Fruto da Ambição (Desejo)', req: 'Sacrifício', desc: 'Recebe +1 item de Categoria I extra na missão, mas deve pagar 2 PE ao recusar uma oferta valiosa.' },
    { id: 'odio_suprimido', name: 'Ódio Suprimido (Rancor)', req: 'Sacrifício', desc: 'Acumula marcadores ao sofrer dano; gaste para somar +1d6 de dano em ataque corpo a corpo.' }
  ];

  // 7. Novos Poderes Paranormais (Sangue, Conhecimento, Energia, Morte + Intenção & Transmissão)
  D.PARANORMAL_POWERS.push(
    // Sangue (AS#01 & AS#02)
    { id: 'ferro_maculado', name: 'Ferro Maculado (AS#01)', element: 'sangue', req: null, repeatable: false, desc: 'Suas armas corpo a corpo causam +1d4 de Sangue ao custo de 2 PV.', affinity: 'Dano adicional aumenta para +1d8 de Sangue.' },
    { id: 'placas_sanguinolentas', name: 'Placas Sanguinolentas (AS#01)', element: 'sangue', req: 'VIG 2', repeatable: false, desc: 'Ao ficar machucado, placas endurecidas concedem +2 Defesa e RD 2 física.', affinity: 'Bônus aumenta para +4 Defesa e RD 5 física.' },
    { id: 'sangue_corrosivo', name: 'Sangue Corrosivo (AS#01)', element: 'sangue', req: null, repeatable: false, desc: 'Sempre que sofre dano cortante/perfurante, o atacante adjacente sofre 1d6 de dano de Sangue/ácido.', affinity: 'Dano reativo aumenta para 2d6 e pode corroer armas.' },
    { id: 'sangue_prazeroso', name: 'Sangue Prazeroso (AS#01)', element: 'sangue', req: null, repeatable: false, desc: 'Ao causar acerto crítico em corpo a corpo, recupera 1d6 PV.', affinity: 'Recupera 2d6 PV e +1 PE.' },
    { id: 'predador_de_sangue', name: 'Predador de Sangue (AS#02)', element: 'sangue', req: null, repeatable: false, desc: 'Recebe +2 em ataque e dano contra alvos sangrando ou machucados.', affinity: 'Alvos sangrando sofrem o dobro do dano de sangramento.' },
    { id: 'engolir_sangue', name: 'Engolir Sangue (AS#02)', element: 'sangue', req: null, repeatable: false, desc: 'Ação padrão para consumir sangue fresco e recuperar 1d8 PV (1x/cena).', affinity: 'Recupera 2d8 PV e remove fadiga.' },
    // Conhecimento (AS#02, AS#03, AS#05)
    { id: 'zona_dos_sussurros', name: 'Zona dos Sussurros (AS#02)', element: 'conhecimento', req: null, repeatable: false, desc: 'Gaste 2 PE para criar área de 6m onde apenas você e aliados escolhidos ouvem sussurros telepáticos.', affinity: 'Alcance aumenta para 18m e concede +2 em Percepção.' },
    { id: 'conhecimento_direcao_precognitiva', name: 'Conhecimento de Direção Precognitiva (AS#03)', element: 'conhecimento', req: null, repeatable: false, desc: 'Nunca se perde e recebe +2 em Reflexos contra perigos ambientais.', affinity: 'Recebe +5 em Iniciativa e evita surpresa.' },
    { id: 'dead_man_switch', name: 'Dead Man Switch (AS#05)', element: 'conhecimento', req: 'Conhecimento 1', repeatable: false, desc: 'Programa 1 ritual ou mensagem mental para disparar automaticamente se você cair inconsciente.', affinity: 'Pode programar até 2 gatilhos simultâneos.' },
    { id: 'paralinguistica_ampliada', name: 'Paralinguística Ampliada (AS#05)', element: 'conhecimento', req: null, repeatable: false, desc: 'Compreende e se faz entender por gestos, códigos e sinais com +2 em Diplomacia/Intuição.', affinity: 'Funciona mesmo com seres que não falam seu idioma.' },
    // Energia (AS#02, AS#03, AS#04, AS#05)
    { id: 'pressao_atmosferica', name: 'Pressão Atmosférica (AS#02)', element: 'energia', req: null, repeatable: false, desc: 'Gaste 2 PE para alterar pressão em alcance curto, impondo -1d20 em testes físicos de voo ou arremesso.', affinity: 'Alvos na área ficam lentos (Fortitude anula).' },
    { id: 'instrumento_eletrico_combate', name: 'Instrumento Elétrico de Combate (AS#03)', element: 'energia', req: null, repeatable: false, desc: 'Eletriza uma arma ou instrumento musical: causa +1d6 de Energia por 1 cena (2 PE).', affinity: 'Dano adicional aumenta para +2d6 de Energia.' },
    { id: 'foco_gravitacional', name: 'Foco Gravitacional (AS#04)', element: 'energia', req: null, repeatable: false, desc: 'Gaste 2 PE para dobrar ou reduzir à metade o peso de um objeto Médio por 1 cena.', affinity: 'Afeta objetos Grandes ou projéteis (+2 Defesa contra tiros).' },
    { id: 'sobrepor_imprevisivel', name: 'Sobrepor Imprevisível (AS#04)', element: 'energia', req: null, repeatable: false, desc: '1x/cena, substitui o resultado de um d20 por outra rolagem aleatória (+1d4 bônus ou penalidade).', affinity: 'Pode usar 2x/cena.' },
    { id: 'traco_de_inconsistencia', name: 'Traço de Inconsistência (AS#04)', element: 'energia', req: null, repeatable: false, desc: '1x/cena, teletransporta 3m como reação ao sofrer um ataque para ganhar +5 Defesa.', affinity: 'Alcance do salto sobe para 6m.' },
    { id: 'acido_corrosivo', name: 'Ácido Corrosivo (AS#05)', element: 'energia', req: null, repeatable: false, desc: 'Suas mãos ou armas expelem ácido elétrico (+1d6 dano ácido/Energia, 2 PE).', affinity: 'Ignora 5 pontos de RD de objetos e proteções.' },
    // Morte (AS#02)
    { id: 'disparo_da_morte', name: 'Disparo da Morte (AS#02)', element: 'morte', req: null, repeatable: false, desc: 'Ao atirar, gaste 2 PE para somar +1d6 de Morte e reduzir o deslocamento do alvo em 3m.', affinity: 'Dano sobe para +2d6 de Morte.' },
    // Intenção (AS#02, p. 94-95)
    { id: 'desejo_diabolico', name: 'Desejo Diabólico (Intenção)', element: 'intencao', req: 'Gatilho: Ambição', repeatable: false, desc: 'Gatilho: aceitar pacto ou oferta tentadora. Efeito: recebe +5 em um teste decisivo ou +2 dados de dano.', affinity: 'Custo em SAN por ativar o gatilho é reduzido à metade.' },
    { id: 'filho_da_dor', name: 'Filho da Dor (Intenção)', element: 'intencao', req: 'Gatilho: Sofrer Crítico', repeatable: false, desc: 'Gatilho: sofrer dano massivo/crítico. Efeito: converte metade da dor em +4 ataque e dano até o fim da cena.', affinity: 'Concede também 10 PV temporários.' },
    { id: 'sabor_do_silencio', name: 'Sabor do Silêncio (Intenção)', element: 'intencao', req: 'Gatilho: Furtividade', repeatable: false, desc: 'Gatilho: eliminar alvo sem alertar ninguém. Efeito: recupera 2 PE e permanece oculto.', affinity: 'Aumenta para 4 PE recuperados.' },
    { id: 'novo_caminho', name: 'Novo Caminho (Intenção)', element: 'intencao', req: 'Gatilho: Abandonar Aliado/Plano', repeatable: false, desc: 'Gatilho: mudar drasticamente de estratégia. Efeito: ganha 1 ação de movimento extra e +5 em Acrobacia/Atletismo.', affinity: 'Concede 1 ação padrão extra 1x/cena.' },
    { id: 'sede_de_vinganca', name: 'Sede de Vingança (Intenção)', element: 'intencao', req: 'Gatilho: Aliado Caído', repeatable: false, desc: 'Gatilho: ver aliado cair a 0 PV. Efeito: +1d20 em ataques contra o causador até o fim da cena.', affinity: 'Acertos críticos contra o causador ampliam margem em +2.' },
    // Transmissão (AS#05, p. 62-63)
    { id: 'conexao_comunicativa', name: 'Conexão Comunicativa (Transmissão)', element: 'transmissao', req: 'Sino de Transmissão', repeatable: false, desc: 'Comunica-se telepaticamente a qualquer distância com outros seres conectados ao mesmo Sino.', affinity: 'Permite compartilhar sentidos visuais por 1 rodada (2 PE).' },
    { id: 'sincronia_conectiva', name: 'Sincronia Conectiva (Transmissão)', element: 'transmissao', req: 'Conexão Comunicativa', repeatable: false, desc: 'Quando você e um aliado conectado agem em sequência, ambos recebem +2 em ataque e testes.', affinity: 'Bônus sobe para +5.' },
    { id: 'transmissao_de_pericia', name: 'Transmissão de Perícia (Transmissão)', element: 'transmissao', req: 'Sino de Transmissão', repeatable: false, desc: 'Gaste 2 PE para emprestar seu grau de treinamento em 1 perícia para um aliado conectado por 1 cena.', affinity: 'Custo cai para 1 PE.' },
    { id: 'transmissao_de_poder', name: 'Transmissão de Poder (Transmissão)', element: 'transmissao', req: 'Transmissão 1', repeatable: false, desc: 'Gaste 4 PE para permitir que um aliado conectado use 1 poder geral ou de classe seu por 1 rodada.', affinity: 'Dura 1 cena inteira.' },
    { id: 'transmissao_de_ritual', name: 'Transmissão de Ritual (Transmissão)', element: 'transmissao', req: 'Transmissão 2', repeatable: false, desc: 'Conjura um ritual conhecido usando a posição de um aliado conectado como ponto de origem.', affinity: 'Aumenta a DT do ritual transmitido em +2.' }
  );

  // 8. Novos Rituais (7)
  D.RITUAIS.push(
    { id: 'passagem_de_conhecimento', name: 'Passagem de Conhecimento (AS#01)', circle: 2, element: 'sangue', exec: 'Completa', range: 'Toque', target: '1 ser ou cadáver', duration: 'Instantânea', res: 'Vontade anula', desc: 'Sangue + Conhecimento: transfere memórias recentes ou 1 perícia treinada do alvo para você até o fim da cena.', discente: '+3 PE: dura até o fim da missão.', verdadeiro: null },
    { id: 'passagem_de_conhecimento_expandido', name: 'Passagem de Conhecimento Expandido (AS#01)', circle: 4, element: 'sangue', exec: 'Completa', range: 'Toque', target: '1 ser', duration: 'Cena', res: 'Vontade anula', desc: 'Sangue + Conhecimento: absorve temporariamente 1 poder de classe/geral e até 3 perícias do alvo.', discente: null, verdadeiro: '+10 PE: afeta até 2 alvos e concede +2 nos atributos mentais.' },
    { id: 'mapa_sanguineo', name: 'Mapa Sanguíneo (AS#02)', circle: 2, element: 'sangue', exec: 'Padrão', range: 'Pessoal', target: 'Você', duration: 'Cena', res: 'Nenhuma', desc: 'Sente a pulsação e localização exata de qualquer criatura viva em alcance longo através de paredes.', discente: '+3 PE: distingue ferimentos e PV aproximados.', verdadeiro: '+7 PE: alcance extremo e ignora barreiras paranormais.' },
    { id: 'capturar_momento', name: 'Capturar Momento (AS#02)', circle: 2, element: 'morte', exec: 'Padrão', range: 'Curto', target: '1 cena/local', duration: 'Instantânea', res: 'Nenhuma', desc: 'Conjela em lodo uma imagem perfeita do passado recente (até 24h) da área observada.', discente: '+3 PE: retrocede até 1 semana.', verdadeiro: '+7 PE: reproduz áudio e movimento completo da cena.' },
    { id: 'labirinto_mental', name: 'Labirinto Mental (AS#02)', circle: 2, element: 'conhecimento', exec: 'Padrão', range: 'Médio', target: '1 ser', duration: 'Sustentada', res: 'Vontade anula', desc: 'Prende a mente do alvo em um labirinto ilusório; ele fica pasmo/confuso e sofre 3d6 de dano mental/rodada.', discente: '+3 PE: 4d6 dano mental.', verdadeiro: '+7 PE: afeta até 5 seres.' },
    { id: 'rajada_caotica', name: 'Rajada Caótica (AS#02)', circle: 2, element: 'energia', exec: 'Padrão', range: 'Médio', target: 'Linha 12m', duration: 'Instantânea', res: 'Reflexos reduz à metade', desc: 'Dispara feixes imprevisíveis causando 5d8 de dano de Energia e aplicando efeito aleatório (empurrão, ofuscado ou choque).', discente: '+3 PE: 7d8 de dano.', verdadeiro: '+7 PE: 10d8 e afeta cone de 12m.' },
    { id: 'backup', name: 'Backup (AS#04)', circle: 2, element: 'energia', exec: 'Completa', range: 'Toque', target: '1 dispositivo ou mente', duration: 'Cena', res: 'Nenhuma', desc: 'Salva dados digitais ou uma cópia de memória recente; se apagados ou corrompidos, restaura automaticamente.', discente: '+3 PE: dura 1 semana.', verdadeiro: '+7 PE: protege contra falhas críticas em Tecnologia/Investigação.' }
  );

  // 9. Novos Itens (AS#01 - AS#05)
  D.ITEMS_CATALOG.push(
    // AS#01
    { id: 'agrupador_ritualistico', name: 'Agrupador Ritualístico (AS#01)', type: 'paranormal', cat: 2, spaces: 1, desc: 'Permite armazenar e combinar 2 componentes ou catalisadores em 1 único espaço.' },
    { id: 'amuleto_sinalizador', name: 'Amuleto Sinalizador de Elemento (AS#01)', type: 'paranormal', cat: 2, spaces: 1, desc: 'Vibra e brilha quando criaturas ou rituais do elemento escolhido estão em alcance médio.' },
    { id: 'rubra', name: 'Rubra (AS#01)', type: 'paranormal', cat: 2, spaces: 1, desc: 'Substância de Sangue: ação padrão concede +2 FOR/AGI por 1 cena, mas causa -2 em Vontade.' },
    { id: 'arpao_do_pescador', name: 'Arpão do Pescador (AS#01)', type: 'arma', subtype: 'arma_disparo', prof: 'simples', cat: 3, spaces: 1, dmg: '1d8+1d12 Sangue', crit: '20/x3', range: 'Curto', dmgType: 'Perfuração/Sangue', desc: 'Arma amaldiçoada (Sangue). Puxa alvos atingidos em até 4,5m (Força anula).' },
    { id: 'combustivel_de_sangue', name: 'Combustível de Sangue (AS#01)', type: 'municao', subtype: 'municao', cat: 3, spaces: 1, desc: 'Munição amaldiçoada (Sangue) para lança-chamas: converte dano para Sangue e causa sangramento.' },
    { id: 'marreta_transtornada', name: 'Marreta Transtornada (AS#01)', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 4, spaces: 2, dmg: '2d10+2d12 Sangue', crit: '20/x4', range: 'Corpo a corpo', dmgType: 'Impacto/Sangue', desc: 'Arma amaldiçoada (Sangue). Em acertos críticos, derruba e atordoa o alvo por 1 rodada.' },
    // AS#02 Recursos & Amaldiçoados
    { id: 'bandagem', name: 'Bandagem (AS#02)', type: 'operacional', cat: 1, spaces: 0.5, desc: 'Estanca sangramento automaticamente e recupera 1d4+1 PV.' },
    { id: 'bussola', name: 'Bússola (AS#02)', type: 'acessorio', cat: 1, spaces: 1, desc: 'Utensílio: +2 em Sobrevivência para se orientar.' },
    { id: 'caixa_de_ferramentas', name: 'Caixa de Ferramentas (AS#02)', type: 'acessorio', cat: 1, spaces: 2, desc: 'Utensílio: +2 em Profissão e Tecnologia para reparos mecânicos.' },
    { id: 'dose_de_alcool', name: 'Dose de Álcool (AS#02)', type: 'operacional', cat: 1, spaces: 0.5, desc: 'Desinfeta ferimentos (+2 Medicina) ou acalma nervos (+1 contra medo, -1 AGI).' },
    { id: 'incenso', name: 'Incenso (AS#02)', type: 'operacional', cat: 1, spaces: 0.5, desc: 'Em interlúdio, concede +2 na recuperação de SAN ao relaxar.' },
    { id: 'kit_de_escalada', name: 'Kit de Escalada (AS#02)', type: 'acessorio', cat: 1, spaces: 2, desc: 'Utensílio: +5 em Atletismo para escalar superfícies.' },
    { id: 'pedra_de_amolar', name: 'Pedra de Amolar (AS#02)', type: 'operacional', cat: 1, spaces: 0.5, desc: 'Gaste 1 ação de interlúdio para conceder +2 dano na próxima cena a uma arma cortante.' },
    { id: 'machado_do_mutilador', name: 'Machado do Mutilador (AS#02)', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 4, spaces: 1, dmg: '1d8+1d8 Sangue', crit: '20/x3', range: 'Corpo a corpo', dmgType: 'Corte/Sangue', desc: 'Sangue. Acertos críticos decepam ou deixam o alvo sangrando gravemente.' },
    { id: 'elmo_do_colosso', name: 'Elmo do Colosso (AS#02)', type: 'protecao', subtype: 'protecao', cat: 3, spaces: 2, desc: 'Vestimenta/Proteção de Energia. Concede RD 5 física e imunidade a atordoamento por impacto.' },
    { id: 'manoplas_do_colosso', name: 'Manoplas do Colosso (AS#02)', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 4, spaces: 2, dmg: '1d6+1d10 Energia', crit: '20/x2', range: 'Corpo a corpo', dmgType: 'Impacto/Energia', desc: 'Energia. Ataques desarmados e manobras ganham +2 e empurram 3m.' },
    { id: 'punhal_x', name: 'Punhal X (AS#02)', type: 'arma', subtype: 'arma_cac', prof: 'simples', cat: 4, spaces: 1, dmg: '1d4+1d6 Conhecimento', crit: '19/x2', range: 'Corpo a corpo', dmgType: 'Perfuração/Conhecimento', agile: true, desc: 'Conhecimento. Ignora RD física e revela alvos invisíveis atingidos.' },
    { id: 'sniper_fantasma', name: 'Sniper Fantasma (AS#02)', type: 'arma', subtype: 'arma_fogo', prof: 'tatica', cat: 4, spaces: 2, dmg: '2d10+2d4 Morte', crit: '19/x3', range: 'Longo', dmgType: 'Balístico/Morte', desc: 'Morte. Disparos silenciosos sem revelar posição em Furtividade.' },
    { id: 'a_antena', name: 'A Antena (AS#02)', type: 'arma', subtype: 'arma_cac', prof: 'simples', cat: 4, spaces: 2, dmg: '1d6', crit: '20/x2', range: 'Corpo a corpo', dmgType: 'Impacto', desc: 'Medo. Aumenta a DT de todos os seus rituais em +3.' },
    { id: 'catalisador_sofisticado', name: 'Catalisador Sofisticado e Horrorizado (AS#02)', type: 'paranormal', cat: 3, spaces: 1, desc: 'Aplica simultaneamente dois efeitos de catalisador ao conjurar um ritual.' },
    // AS#03
    { id: 'garra_do_harpia', name: 'Garra do Harpia (AS#03)', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 2, spaces: 2, dmg: '2d8', crit: '19/x2', range: 'Curto', dmgType: 'Corte', agile: true, desc: 'Arma tática ágil e encadeada; permite ataques com alcance de 3m.' },
    { id: 'bloody_mary_batizada', name: 'Bloody Mary Batizada (AS#03)', type: 'operacional', cat: 2, spaces: 1, desc: 'Consumível: recupera 1d6 PE, mas impõe -1d20 em Percepção por 1 cena.' },
    { id: 'pacoca', name: 'Paçoca (AS#03)', type: 'operacional', cat: 0, spaces: 0.5, desc: 'Consumível: recupera 1d4 PV e concede +1 de moral na próxima cena.' },
    { id: 'cranio_dominador', name: 'Crânio Dominador (AS#03)', type: 'paranormal', cat: 3, spaces: 1, desc: 'Item amaldiçoado: 3 PE impõe comando mental breve a um alvo (Von DT PRE).' },
    { id: 'gaiola_do_corvo', name: 'Gaiola do Corvo (AS#03)', type: 'paranormal', cat: 3, spaces: 2, desc: 'Item amaldiçoado: aprisiona ecos ou espíritos menores em alcance curto.' },
    { id: 'camiseta_psikolera', name: 'Camiseta Psikolera (AS#03)', type: 'acessorio', cat: 2, spaces: 1, desc: 'Vestimenta de Sangue: +2 em Artes e Intimidação em performances.' },
    { id: 'dupla_obsessiva', name: 'Dupla Obsessiva (AS#03)', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 3, spaces: 2, dmg: '2d4+1d6 Sangue', crit: '20/x3', range: 'Corpo a corpo', dmgType: 'Perfuração/Sangue', agile: true, desc: 'Par de lâminas de Sangue (1d6+2d4 Sangue, 18/x2 no modo frenesi).' },
    { id: 'armadura_couracas', name: 'Armaduras dos Couraças (AS#03)', type: 'protecao', subtype: 'protecao', cat: 3, spaces: 0, desc: 'Proteção Pesada de Sangue (+10 Defesa, ou +20 com 2+ itens de Sangue; RD 5/10 Sangue).' },
    // AS#04
    { id: 'granada_ctrl_cv', name: 'Granada Ctrl+C Ctrl+V (AS#04)', type: 'explosivo', cat: 2, spaces: 1, desc: 'Explosivo amaldiçoado (Energia): duplica-se após detonar na primeira vez (3d6 Energia).' },
    { id: 'granada_gas_lacrimogeneo', name: 'Granada de Gás Lacrimogêneo (AS#04)', type: 'explosivo', cat: 1, spaces: 1, desc: 'Raio 6m: alvos ficam ofuscados e enjoados (Fortitude DT Agi reduz).' },
    { id: 'granada_de_tinta', name: 'Granada de Tinta (AS#04)', type: 'explosivo', cat: 0, spaces: 1, desc: 'Raio 3m: revela seres invisíveis e marca alvos para +2 em Pontaria.' },
    { id: 'lancador_de_granadas', name: 'Lançador de Granadas (AS#04)', type: 'arma', subtype: 'arma_fogo', prof: 'pesada', cat: 2, spaces: 2, dmg: 'Conforme granada', crit: '20/x2', range: 'Longo', dmgType: 'Explosão', desc: 'Comporta 6 granadas 40mm; dispara em alcance longo com +2 na DT.' },
    // AS#05
    { id: 'camera_filmadora', name: 'Câmera Filmadora (AS#05)', type: 'acessorio', cat: 0, spaces: 1, desc: 'Utensílio: +2 em Investigação e Percepção ao revisar gravações.' },
    { id: 'faixas_da_videncia', name: 'Faixas da Vidência (AS#05)', type: 'acessorio', cat: 3, spaces: 1, desc: 'Vestimenta de Morte: cobre os olhos e concede percepção às cegas em 9m.' },
    { id: 'joias_da_mente', name: 'Joias da Mente (AS#05)', type: 'acessorio', cat: 3, spaces: 1, desc: 'Vestimenta de Conhecimento: +2 em Diplomacia e RD Mental 10.' },
    { id: 'larva_da_furia', name: 'Larva da Fúria (AS#05)', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Sangue. Concede +2 em ataque e dano CaC, mas exige Vontade para não atacar alvos próximos.' },
    { id: 'skate_caotico', name: 'Skate Caótico (AS#05)', type: 'especial_amaldicoado', cat: 2, spaces: 2, desc: 'Energia. Dobra deslocamento em linha reta e ignora terreno difícil (+2 Acrobacia).' },
    { id: 'tenis_lepidos', name: 'Tênis Lépidos (AS#05)', type: 'acessorio', cat: 3, spaces: 1, desc: 'Vestimenta de Energia: +12 em Atletismo (ou +5 em saltos) e +3m de deslocamento.' }
  );

  // 10. Modificações Novas (AS#02 & AS#04)
  D.MODIFICACOES.arma_cac.push({
    id: 'acoplavel',
    name: 'Acoplável (AS#02)',
    effect: 'Pode ser acoplada sob o cano de uma arma longa ou escudo.'
  });
  D.MODIFICACOES.explosivo = [
    { id: 'adesiva', name: 'Adesiva (AS#04)', effect: 'Gruda em superfícies ou alvos atingidos antes da detonação.' },
    { id: 'dupla', name: 'Dupla (AS#04)', effect: 'Aumenta o dano ou duração do efeito explosivo em +50%.' },
    { id: 'programada', name: 'Programada (AS#04)', effect: 'Detona por temporizador ou controle remoto até alcance longo.' }
  ];
})();

// ============================================================================
// BESTIÁRIO COMPLETO (OPRPG + SAH + ARQUIVOS SECRETOS)
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D) return;

  D.CREATURE_SOURCES = [
    { id: 'basico', name: 'Livro Básico (OPRPG)' },
    { id: 'sah', name: 'Sobrevivendo ao Horror' },
    { id: 'as1', name: 'Arquivos Secretos #01' },
    { id: 'as2', name: 'Arquivos Secretos #02' },
    { id: 'as3', name: 'Arquivos Secretos #03' },
    { id: 'as4', name: 'Arquivos Secretos #04' },
    { id: 'as5', name: 'Arquivos Secretos #05' },
    { id: 'custom', name: 'Ameaças Customizadas' }
  ];

  D.CREATURE_ELEMENTS = {
    sangue: { id: 'sangue', name: 'Sangue', color: '#ef4444', bg: 'rgba(239, 68, 68, 0.12)', border: 'rgba(239, 68, 68, 0.45)' },
    morte: { id: 'morte', name: 'Morte', color: '#94a3b8', bg: 'rgba(148, 163, 184, 0.10)', border: 'rgba(148, 163, 184, 0.38)' },
    conhecimento: { id: 'conhecimento', name: 'Conhecimento', color: '#eab308', bg: 'rgba(234, 179, 8, 0.12)', border: 'rgba(234, 179, 8, 0.45)' },
    energia: { id: 'energia', name: 'Energia', color: '#a855f7', bg: 'rgba(168, 85, 247, 0.12)', border: 'rgba(168, 85, 247, 0.45)' },
    medo: { id: 'medo', name: 'Medo', color: '#3b82f6', bg: 'rgba(30, 64, 175, 0.24)', border: 'rgba(30, 64, 175, 0.70)' },
    realidade: { id: 'realidade', name: 'Realidade', color: '#f8fafc', bg: 'rgba(248, 250, 252, 0.10)', border: 'rgba(248, 250, 252, 0.55)' }
  };

  D.CREATURES = [
    // --- LIVRO BÁSICO: SANGUE ---
    { id: 'zumbi_sangue', name: 'Zumbi de Sangue', vd: 20, element: 'sangue', source: 'basico', size: 'Médio', pv: 45, def: 17, attacks: 'Garras +7 (1d6+5 corte)', abilities: 'Faro, Instinto Bestial (+2 ataque se machucado).', desc: 'Cadáver reanimado pela fúria do Sangue, movido por dor e sede.' },
    { id: 'aberracao_carne', name: 'Aberração de Carne', vd: 40, element: 'sangue', source: 'basico', size: 'Grande', pv: 70, def: 19, attacks: 'Pancada +10 (1d10+8 impacto)', abilities: 'Agarrar Aprimorado, Absorver Carne (recupera 10 PV).', desc: 'Massa deformada de músculos e membros fundidos.' },
    { id: 'zumbi_bestial', name: 'Zumbi de Sangue Bestial', vd: 100, element: 'sangue', source: 'basico', size: 'Grande', pv: 180, def: 24, attacks: 'Mordida +17 (2d10+12 perf.) e 2x Garras +17 (2d6+10)', abilities: 'Frenesi, RD 5, Salta 9m.', desc: 'Versão hiperdesenvolvida com mandíbula colossal e agilidade predatória.' },
    { id: 'mulher_afogada', name: 'Mulher Afogada', vd: 140, element: 'sangue', source: 'basico', size: 'Médio', pv: 210, def: 28, attacks: 'Cabelos +21 (2d8+10 impacto)', abilities: 'Afogamento em Sangue (sufoca em alcance curto), Presença Perturbadora DT 23.', desc: 'Entidade afogada em fluido rubro que arrasta vítimas para o fundo.' },
    { id: 'enpap_x', name: 'Enpap-X', vd: 180, element: 'sangue', source: 'basico', size: 'Grande', pv: 360, def: 31, attacks: '2x Pancadas +24 (3d8+16 impacto)', abilities: 'Correntes Ardentes, Fúria Crescente (+2 ataque/dano por golpe sofrido).', desc: 'Colosso acorrentado que transforma sofrimento em força bruta.' },
    { id: 'minotauro', name: 'Minotauro', vd: 280, element: 'sangue', source: 'basico', size: 'Grande', pv: 580, def: 38, attacks: 'Machado +32 (4d12+22 corte) e Chifrada +30 (3d10+18)', abilities: 'Investida Imparável, RD 15, Labirinto de Ódio.', desc: 'Fera bovina blindada que caça intrusos sem trégua.' },
    { id: 'carente', name: 'O Carente', vd: 300, element: 'sangue', source: 'basico', size: 'Grande', pv: 650, def: 40, attacks: 'Tentáculos +34 (4d10+20 perf.)', abilities: 'Abraço Materno (drena PV e SAN), Mimetizar Voz Infantil.', desc: 'Criatura grotesca que anseia por afeto mortal.' },
    { id: 'tita_sangue', name: 'Titã de Sangue', vd: 320, element: 'sangue', source: 'basico', size: 'Enorme', pv: 750, def: 41, attacks: 'Esmagar +36 (5d12+25 impacto)', abilities: 'Regeneração 20, Onda de Choque Rubra.', desc: 'Gigante de carne viva capaz de devastar quarteirões.' },
    { id: 'kerberos', name: 'Kerberos', vd: 340, element: 'sangue', source: 'basico', size: 'Enorme', pv: 820, def: 42, attacks: '3x Mordidas +38 (4d10+20 perf.)', abilities: 'Três Cabeças (3 reações), Baforada Ácida de Sangue.', desc: 'Cão tricéfalo infernal guardião das profundezas.' },
    { id: 'o_diabo', name: 'O Diabo (Relíquia de Sangue)', vd: 400, element: 'sangue', source: 'basico', size: 'Médio', pv: 1300, def: 52, attacks: 'Tridente/Garras +45 (6d12+30)', abilities: 'Pacto de Sangue, Portador da Relíquia, Imunidade a Sangue, Enigma de Medo.', desc: 'Entidade suprema do Sangue, senhor dos pactos e da dor.' },

    // --- LIVRO BÁSICO: MORTE ---
    { id: 'esqueleto_lodo', name: 'Esqueleto de Lodo', vd: 20, element: 'morte', source: 'basico', size: 'Médio', pv: 40, def: 16, attacks: 'Ossos +6 (1d6+4 imp. + 1d4 Morte)', abilities: 'Remontar-se (se não destruído com Fogo/Energia).', desc: 'Ossada envolta em lodo preto que se reergue do tempo.' },
    { id: 'enraizado', name: 'Enraizado', vd: 40, element: 'morte', source: 'basico', size: 'Médio', pv: 75, def: 18, attacks: 'Gavinhas +9 (1d8+5 + 1d6 Morte)', abilities: 'Enredar em Lodo (imobiliza), Drenar Tempo.', desc: 'Corpo tomado por raízes negras de lodo espesso.' },
    { id: 'succ', name: 'Succ', vd: 40, element: 'morte', source: 'basico', size: 'Pequeno', pv: 60, def: 20, attacks: 'Sufocar +10 (2d6+4 Morte)', abilities: 'Furtivo, Suga Ar dos Pulmões.', desc: 'Parasita de lodo que asfixia vítimas desprevenidas.' },
    { id: 'aracnasita', name: 'Aracnasita', vd: 80, element: 'morte', source: 'basico', size: 'Grande', pv: 140, def: 23, attacks: 'Presas +14 (2d8+8 + veneno de lodo)', abilities: 'Teia Temporal (deixa lento), Escalada.', desc: 'Aracnídeo de ossos e lodo que tece fios que envelhecem.' },
    { id: 'escutado', name: 'Escutado', vd: 80, element: 'morte', source: 'basico', size: 'Médio', pv: 130, def: 22, attacks: 'Grito Temporal +13 (3d6 Morte)', abilities: 'Melodia Hipnótica, Percepção Auditiva Extrema.', desc: 'Ser sem olhos guiado por uma música fúnebre constante.' },
    { id: 'mumia_xipofaga', name: 'Múmia Xipófaga', vd: 180, element: 'morte', source: 'basico', size: 'Médio', pv: 320, def: 30, attacks: '2x Faixas +23 (2d10+12 Morte)', abilities: 'Maldição da Decomposição, 2 Ações por Turno.', desc: 'Dois corpos mumificados ligados por lodo eterno.' },
    { id: 'carnical_preto', name: 'Carniçal Preto da Morte', vd: 200, element: 'morte', source: 'basico', size: 'Médio', pv: 390, def: 34, attacks: '2x Garras +26 (3d8+14 Morte)', abilities: 'Hipnose do Lodo, Controle de Cadáveres, RD 10.', desc: 'Predador elegante e letal que reanima mortos com um olhar.' },
    { id: 'marionete', name: 'Marionete', vd: 280, element: 'morte', source: 'basico', size: 'Grande', pv: 540, def: 37, attacks: 'Fios +31 (4d8+18 corte/Morte)', abilities: 'Controlar Corpo, Fios Invisíveis de Lodo.', desc: 'Boneco colossal que manipula vítimas como títeres.' },
    { id: 'nidere', name: 'Nidere', vd: 320, element: 'morte', source: 'basico', size: 'Grande', pv: 720, def: 41, attacks: 'Garras Invertidas +35 (5d10+20 Morte)', abilities: 'Caçador Implacável, Distorção Temporal.', desc: 'Fera esquelética invertida que persegue sua presa até o fim.' },
    { id: 'sempiterno', name: 'Sempiterno', vd: 360, element: 'morte', source: 'basico', size: 'Enorme', pv: 900, def: 44, attacks: 'Toque do Fim +40 (6d10+25 Morte)', abilities: 'Aura de Envelhecimento, Imunidade a Tempo.', desc: 'Manifestação pura do tempo parado e da espiral eterna.' },
    { id: 'deus_da_morte', name: 'O Deus da Morte (Relíquia de Morte)', vd: 400, element: 'morte', source: 'basico', size: 'Grande', pv: 1400, def: 54, attacks: 'Lodo Primordial +46 (8d10+30 Morte)', abilities: 'Distorcer Tempo, Portador da Relíquia, Enigma de Medo.', desc: 'A própria entropia encarnada; todas as coisas precisam de um fim.' },

    // --- LIVRO BÁSICO: CONHECIMENTO ---
    { id: 'existido', name: 'Existido', vd: 20, element: 'conhecimento', source: 'basico', size: 'Médio', pv: 36, def: 16, attacks: 'Toque Mental +7 (1d8+4 Conhecimento)', abilities: 'Sussurros (dano mental em área), Memória Apagada.', desc: 'Pessoa que teve sua existência reescrita pelos Sigilos.' },
    { id: 'vulto', name: 'Vulto', vd: 40, element: 'conhecimento', source: 'basico', size: 'Médio', pv: 65, def: 20, attacks: 'Garras Sombrias +10 (2d6+4 Conhecimento)', abilities: 'Invisibilidade em Sombras, Furtivo +15.', desc: 'Sombra silenciosa que observa e ataca pelos cantos dos olhos.' },
    { id: 'lembrado', name: 'Lembrado', vd: 140, element: 'conhecimento', source: 'basico', size: 'Médio', pv: 200, def: 27, attacks: 'Sigilos +20 (3d8+10 Conhecimento)', abilities: 'Reescrever Lembrança, Conjura Rituais de 2º Círculo.', desc: 'Erudito consumido pela verdade absoluta do Outro Lado.' },
    { id: 'rastejador_sombrio', name: 'Rastejador Sombrio', vd: 140, element: 'conhecimento', source: 'basico', size: 'Grande', pv: 220, def: 28, attacks: 'Mordida +21 (3d8+12)', abilities: 'Engolir para Escuridão, Camuflagem Total.', desc: 'Ser sinuoso feito de tinta e escuridão sólida.' },
    { id: 'ocioso', name: 'Ocioso', vd: 260, element: 'conhecimento', source: 'basico', size: 'Grande', pv: 480, def: 36, attacks: 'Olhar Inquisidor +29 (5d8+15 mental)', abilities: 'Persegue apenas quem o percebe, Incorpóreo.', desc: 'Entidade alta que permanece imóvel até ser notada.' },
    { id: 'bicho_papao', name: 'Bicho-Papão', vd: 300, element: 'conhecimento', source: 'basico', size: 'Médio', pv: 620, def: 40, attacks: 'Garras do Medo +33 (4d10+20)', abilities: 'Alimenta-se de Pavor, Teleporte por Armários/Sombras.', desc: 'Pesadelo infantil que se materializa através da crença.' },
    { id: 'silhueta', name: 'Silhueta', vd: 300, element: 'conhecimento', source: 'basico', size: 'Médio', pv: 600, def: 41, attacks: 'Lâmina de Ouro +34 (5d8+18)', abilities: 'Apagar Existência (Inexistir), Aura Silenciosa.', desc: 'Figura elegante rodeada por sigilos dourados flutuantes.' },
    { id: 'anjo', name: 'Anjo', vd: 360, element: 'conhecimento', source: 'basico', size: 'Enorme', pv: 920, def: 45, attacks: 'Asas de Sigilos +40 (6d12+25)', abilities: 'Julgamento Divino, Múltiplos Olhos (Imune a flanqueo).', desc: 'Ser incompreensível de asas e olhos dourados.' },
    { id: 'estrangeiro', name: 'Estrangeiro', vd: 380, element: 'conhecimento', source: 'basico', size: 'Grande', pv: 1050, def: 47, attacks: 'Raio Psíquico +42 (8d8+20)', abilities: 'Apagar Memória em Massa, Telepatia Extrema.', desc: 'Visitante de além da compreensão humana.' },
    { id: 'magistrada', name: 'A Magistrada (Relíquia de Conhecimento)', vd: 400, element: 'conhecimento', source: 'basico', size: 'Médio', pv: 1250, def: 53, attacks: 'Sigilo Supremo +46 (8d10+30)', abilities: 'Reescrever Realidade, Máscara do Equilíbrio, Enigma de Medo.', desc: 'Portadora da Relíquia de Conhecimento; saber tudo é perder tudo.' },

    // --- LIVRO BÁSICO: ENERGIA ---
    { id: 'anarquico', name: 'Anárquico', vd: 20, element: 'energia', source: 'basico', size: 'Médio', pv: 38, def: 17, attacks: 'Descarga +8 (1d8+4 Energia)', abilities: 'Comportamento Aleatório, Explode ao morrer (2d6 Energia).', desc: 'Corpo tomado por choques elétricos e risadas maníacas.' },
    { id: 'perturbado_energia', name: 'Perturbado de Energia', vd: 40, element: 'energia', source: 'basico', size: 'Médio', pv: 68, def: 19, attacks: 'Choque +10 (2d6+6 Energia)', abilities: 'Teleporte Curto 6m, Interferência Eletrônica.', desc: 'Espectro vibrante de plasma roxo e estática.' },
    { id: 'anarquico_descontrolado', name: 'Anárquico Descontrolado', vd: 120, element: 'energia', source: 'basico', size: 'Médio', pv: 185, def: 26, attacks: 'Arco Voltaico +18 (3d8+10 Energia)', abilities: 'Sobrecarga em Cadeia, Velocidade Caótica.', desc: 'Anárquico que atingiu ponto crítico de instabilidade.' },
    { id: 'telopsia', name: 'Telopsia', vd: 140, element: 'energia', source: 'basico', size: 'Médio', pv: 215, def: 28, attacks: 'Estática +20 (3d10+8 Energia)', abilities: 'Viaja por Telas e Cabos, Cegar por Brilho.', desc: 'Entidade nascida de transmissões de TV e sinal distorcido.' },
    { id: 'ciborgue', name: 'Ciborgue', vd: 180, element: 'energia', source: 'basico', size: 'Grande', pv: 340, def: 32, attacks: 'Canhão Plasma +24 (4d8+14) / Serra +24 (3d10+14)', abilities: 'Implantes Caóticos, RD 10, Mira Automática.', desc: 'Fusão grotesca de carne e sucata energizada pelo Paranormal.' },
    { id: 'infecticidio', name: 'Infecticídio', vd: 280, element: 'energia', source: 'basico', size: 'Grande', pv: 560, def: 38, attacks: 'Toque Viral +31 (4d10+18 Energia)', abilities: 'Contágio Digital/Biológico, Mutações Aleatórias.', desc: 'Praga viva de energia pura que corrompe corpos e máquinas.' },
    { id: 'tempestuoso', name: 'Tempestuoso', vd: 300, element: 'energia', source: 'basico', size: 'Enorme', pv: 640, def: 40, attacks: 'Relâmpago +34 (5d10+20 Energia)', abilities: 'Voo, Aura de Tempestade Elétrica.', desc: 'Vórtice vivo de raios, vento e caos puro.' },
    { id: 'anfitriao', name: 'O Anfitrião (Relíquia de Energia)', vd: 400, element: 'energia', source: 'basico', size: 'Médio', pv: 1200, def: 52, attacks: 'Jogos Caóticos +45 (8d10+25)', abilities: 'Alterar Probabilidades, Múltiplas Personalidades, Enigma de Medo.', desc: 'Mestre do espetáculo e do caos inevitável.' },

    // --- LIVRO BÁSICO: MEDO & REALIDADE ---
    { id: 'espreitador', name: 'Espreitador', vd: 160, element: 'medo', source: 'basico', size: 'Médio', pv: 260, def: 30, attacks: 'Olhar Penetrante +22 (3d8+10 Medo)', abilities: 'Onipresença em Reflexos, Drena Sanidade passivamente.', desc: 'Entidade impossível que observa através de frestas e espelhos.' },
    { id: 'degolificada', name: 'Degolificada', vd: 320, element: 'medo', source: 'basico', size: 'Médio', pv: 700, def: 42, attacks: 'Grito Impossível +36 (6d10 Medo/Sangue)', abilities: 'Enigma de Medo (somente derrotada resolvendo sua história).', desc: 'Espírito vingativo de Medo puro; imune até ter seu enigma resolvido.' },
    { id: 'ceifador_espiral', name: 'Ceifador Espiral', vd: 380, element: 'medo', source: 'basico', size: 'Grande', pv: 1000, def: 46, attacks: 'Foice Espiral +42 (7d12+25)', abilities: 'Enigma de Medo, Fenda Temporal/Mortal.', desc: 'Arauto do Medo e da Morte com lâmina inevitável.' },
    { id: 'capanga_basico', name: 'Bandido / Capanga', vd: 10, element: 'realidade', source: 'basico', size: 'Médio', pv: 18, def: 13, attacks: 'Revólver +4 (2d6 bal.) ou Faca +4 (1d4+2)', abilities: 'Ameaça humana comum.', desc: 'Criminoso armado ou segurança hostil.' },
    { id: 'cultista_iniciado', name: 'Cultista Iniciado', vd: 20, element: 'realidade', source: 'basico', size: 'Médio', pv: 28, def: 15, attacks: 'Adaga +6 (1d4+2) / Ritual 1º Círculo', abilities: 'Conjura 2 rituais de 1º círculo.', desc: 'Fanático recém-iniciado nos segredos do Outro Lado.' },
    { id: 'mercenario_basico', name: 'Mercenário / Agente Hostil', vd: 60, element: 'realidade', source: 'basico', size: 'Médio', pv: 85, def: 21, attacks: 'Fuzil de Assalto +12 (2d10 bal.)', abilities: 'Táticas de Cobertura, Granada.', desc: 'Combatente treinado e equipado com armamento tático.' },
    { id: 'cultista_veterano', name: 'Cultista Veterano', vd: 80, element: 'realidade', source: 'basico', size: 'Médio', pv: 95, def: 22, attacks: 'Rituais 2º Círculo (DT 22)', abilities: 'Sacrifício Fanático, Rituais Aprimorados.', desc: 'Líder de célula ocultista com domínio ritualístico.' },
    { id: 'ocultista_traidor', name: 'Ocultista Traidor', vd: 160, element: 'realidade', source: 'basico', size: 'Médio', pv: 190, def: 28, attacks: 'Rituais 3º Círculo (DT 27)', abilities: 'Catalisadores, Itens Amaldiçoados.', desc: 'Ex-agente ou mestre ocultista de alto nível.' },

    // --- SOBREVIVENDO AO HORROR ---
    { id: 'sanguessuga_sah', name: 'Sanguessuga Paranormal', vd: 40, element: 'sangue', source: 'sah', size: 'Minúsculo', pv: 55, def: 19, attacks: 'Sucção +9 (1d8+4 + sangramento)', abilities: 'Gruda na pele e drena 1d6 PV/turno.', desc: 'Parasita de Sangue que infesta ambientes úmidos e escuros.' },
    { id: 'ogro_sah', name: 'Ogro de Sangue', vd: 140, element: 'sangue', source: 'sah', size: 'Grande', pv: 240, def: 26, attacks: 'Clava Óssea +20 (3d10+14)', abilities: 'Quebrar Cobertura, Faro Implacável.', desc: 'Brutamontes deformado que esmaga sobreviventes em fuga.' },
    { id: 'lodo_vivo_sah', name: 'Lodo Vivo', vd: 60, element: 'morte', source: 'sah', size: 'Médio', pv: 95, def: 18, attacks: 'Pseudópode +11 (2d6+6 Morte)', abilities: 'Escorrega por frestas, Imune a acertos críticos.', desc: 'Poça consciente de lodo negro que devora matéria orgânica.' },
    { id: 'devorador_memorias_sah', name: 'Devorador de Memórias', vd: 240, element: 'morte', source: 'sah', size: 'Grande', pv: 440, def: 35, attacks: 'Toque Vazio +28 (4d8+14 Morte)', abilities: 'Apaga perícias temporariamente ao acertar.', desc: 'Entidade silenciosa que consome lembranças recentes.' },
    { id: 'sussurro_vivo_sah', name: 'Sussurro Vivo', vd: 80, element: 'conhecimento', source: 'sah', size: 'Médio', pv: 110, def: 23, attacks: 'Eco Mental +14 (2d8+6 mental)', abilities: 'Incorpóreo, Imita vozes de aliados desaparecidos.', desc: 'Voz incorpórea que atrai sobreviventes para emboscadas.' },
    { id: 'glitch_vivo_sah', name: 'Glitch Vivo', vd: 140, element: 'energia', source: 'sah', size: 'Médio', pv: 195, def: 29, attacks: 'Pulso Caótico +21 (3d8+10 Energia)', abilities: 'Pisca no espaço (50% chance de erro), Queima lanternas.', desc: 'Anomalia cromática que distorce som e imagem ao redor.' },
    { id: 'eco_medo_sah', name: 'Eco do Medo', vd: 120, element: 'medo', source: 'sah', size: 'Médio', pv: 180, def: 26, attacks: 'Toque Gélido +17 (3d6+8 Medo)', abilities: 'Imune a dano comum até que a fonte do trauma seja confrontada.', desc: 'Manifestação residual de pânico coletivo.' },
    { id: 'pesadelo_encarnado_sah', name: 'Pesadelo Encarnado', vd: 280, element: 'medo', source: 'sah', size: 'Grande', pv: 560, def: 38, attacks: 'Garras Oníricas +32 (5d8+18 Medo)', abilities: 'Enigma de Medo, Aura de Terror (PD/SAN -2d6).', desc: 'Criatura de horror puro que se alimenta de desespero.' },
    { id: 'sobrevivente_hostil_sah', name: 'Sobrevivente Hostil', vd: 10, element: 'realidade', source: 'sah', size: 'Médio', pv: 16, def: 13, attacks: 'Pé de Cabra +4 (1d6+2) ou Estilingue +4 (1d4)', abilities: 'Desesperado (foge se machucado).', desc: 'Civil em pânico disposto a tudo por recursos.' },
    {
      id: 'amigo_imaginario_sah',
      name: 'Amigo Imaginário',
      vd: 120,
      element: 'medo',
      elements: ['medo', 'sangue'],
      source: 'sah',
      size: 'Médio',
      move: '12m',
      pv: 180,
      def: 26,
      attrs: { agi: 3, for: 3, int: 2, pre: 4, vig: 2 },
      presenca: 'DT 22 (4d6 mental)',
      resistances: 'RD 10 · Imune a Medo enquanto invisível aos demais',
      attacks: 'Garras Ilusórias +18 (2d8+10 Sangue) · Sussurro Infantil +18 (3d6 mental)',
      abilities: 'Visível Apenas ao Alvo, Brincadeira Mortal, Enigma de Medo.',
      abilityDetails: [
        { name: 'Visível Apenas ao Alvo', desc: 'Manifesta-se apenas para sua vítima escolhida; outros personagens não conseguem vê-lo claramente (camuflagem total) até que ele ataque ou o Enigma seja confrontado.' },
        { name: 'Brincadeira Mortal', desc: 'Atrai o alvo para longe do grupo; se o alvo estiver sozinho, sofre -1d20 em testes de Vontade contra o Amigo Imaginário.' },
        { name: 'Enigma de Medo', desc: 'Descobrir e confrontar o trauma ou o vínculo de solidão que o criou anula sua invisibilidade seletiva e reduz sua RD.' }
      ],
      desc: 'Entidade nascida da solidão infantil que protege e devora sua vítima escolhida.'
    },

    // --- ARQUIVOS SECRETOS #01 ---
    { id: 'transtornado_as1', name: 'Transtornado', vd: 60, element: 'sangue', source: 'as1', size: 'Médio', pv: 105, def: 21, attacks: 'Marreta +12 (2d10+6 + 1d6 Sangue)', abilities: 'Fúria Masoquista (+2 dano se ferido).', desc: 'Cultista marcado por rituais de Sangue e dor extrema.' },
    { id: 'devorador_maldicoes_as1', name: 'Devorador de Maldições', vd: 160, element: 'conhecimento', source: 'as1', size: 'Grande', pv: 270, def: 30, attacks: 'Mandíbula Rúnica +22 (3d10+12)', abilities: 'Drena cargas de itens amaldiçoados em alcance curto.', desc: 'Aberração atraída pela aura de objetos amaldiçoados.' },
    { id: 'amalgama_maculada_as1', name: 'Amálgama Maculada', vd: 200, element: 'sangue', source: 'as1', size: 'Grande', pv: 380, def: 33, attacks: '2x Arpões +25 (3d8+14 Sangue)', abilities: 'Puxa alvos atingidos, Sangue Corrosivo.', desc: 'Fusão grotesca de vítimas feridas por rituais.' },
    { id: 'cultista_maledictologo_as1', name: 'Cultista Maledictólogo', vd: 80, element: 'realidade', source: 'as1', size: 'Médio', pv: 92, def: 22, attacks: 'Adaga Amaldiçoada +12 (1d4+1d8)', abilities: 'Reproduz maldições em combate.', desc: 'Especialista oculto em corromper equipamentos.' },

    // --- ARQUIVOS SECRETOS #02 ---
    { id: 'fantasma_lodo_as2', name: 'Fantasma de Lodo', vd: 140, element: 'morte', source: 'as2', size: 'Médio', pv: 210, def: 28, attacks: 'Disparo de Lodo +20 (3d8+10 Morte)', abilities: 'Silencioso, Atravessa paredes finas.', desc: 'Atirador espectral envolto em névoa temporal.' },
    { id: 'mutilador_noturno_as2', name: 'Mutilador Noturno', vd: 180, element: 'sangue', source: 'as2', size: 'Médio', pv: 330, def: 31, attacks: 'Machado do Mutilador +24 (3d8+16 Sangue)', abilities: 'Crítico 18/x3, Causa sangramento grave.', desc: 'Assassino incansável empunhando lâmina rubra.' },
    { id: 'colosso_energia_as2', name: 'Colosso de Energia', vd: 260, element: 'energia', source: 'as2', size: 'Grande', pv: 510, def: 36, attacks: 'Manoplas Voltaicas +30 (4d10+18 Energia)', abilities: 'RD 15, Empurra 6m no impacto.', desc: 'Titã blindado alimentado por descargas caóticas.' },
    { id: 'executor_intencao_as2', name: 'Executor da Intenção', vd: 220, element: 'medo', source: 'as2', size: 'Médio', pv: 410, def: 34, attacks: 'Lâmina da Vingança +27 (4d8+15)', abilities: 'Reage a gatilhos emocionais (Medo/Ódio).', desc: 'Figura mascarada que pune pactos quebrados.' },
    { id: 'agente_renegado_as2', name: 'Agente Renegado', vd: 100, element: 'realidade', source: 'as2', size: 'Médio', pv: 135, def: 25, attacks: 'Fuzil +16 (2d10+4)', abilities: 'Sintonização Mental, Movimentação Tática.', desc: 'Ex-operador experiente atuando fora da Ordem.' },

    // --- ARQUIVOS SECRETOS #03 (HEXATOMBE) ---
    { id: 'psikolera_dissonante_as3', name: 'Psikolera Dissonante', vd: 140, element: 'energia', source: 'as3', size: 'Médio', pv: 205, def: 28, attacks: 'Guitarra Elétrica +20 (3d8+10 Energia)', abilities: 'Onda Sonora Atordoante, Mosh Pit.', desc: 'Músico possuído pelo caos elétrico dos palcos.' },
    { id: 'harpia_correntes_as3', name: 'Harpia das Correntes', vd: 160, element: 'sangue', source: 'as3', size: 'Médio', pv: 255, def: 30, attacks: 'Garra Encadeada +23 (3d8+12 corte)', abilities: 'Alcance 4,5m, Voo curto, Puxa vítimas.', desc: 'Predadora alada armada com garras e correntes.' },
    { id: 'corvo_sacrificio_as3', name: 'Corvo do Sacrifício', vd: 180, element: 'morte', source: 'as3', size: 'Médio', pv: 310, def: 31, attacks: 'Bico e Fumaça +24 (3d10+12 Morte)', abilities: 'Aprisiona ecos em gaiolas, Aura de Culpa.', desc: 'Ave fúnebre ligada aos ritos do Hexatombe.' },
    { id: 'couraca_rubro_as3', name: 'Couraça Rubro', vd: 200, element: 'sangue', source: 'as3', size: 'Grande', pv: 400, def: 35, attacks: 'Dupla Obsessiva +26 (3d8+16 Sangue)', abilities: 'Armadura Viva (RD 10), Modo Frenesi.', desc: 'Guerreiro fundido a placas vivas de Sangue.' },
    { id: 'arauto_hexatombe_as3', name: 'Arauto do Hexatombe', vd: 300, element: 'medo', source: 'as3', size: 'Grande', pv: 630, def: 40, attacks: 'Selo do Sacrifício +34 (5d10+18 Medo)', abilities: 'Enigma de Medo, Impõe Pecados (Orgulho/Obsessão).', desc: 'Entidade cerimonial que exige sacrifícios humanos.' },
    { id: 'fanatico_sacrificio_as3', name: 'Fanático do Sacrifício', vd: 60, element: 'realidade', source: 'as3', size: 'Médio', pv: 78, def: 20, attacks: 'Adaga Ritual +11 (2d4+4)', abilities: 'Poder de Sacrifício menor.', desc: 'Seguidor devoto dos cultos do Hexatombe.' },

    // --- ARQUIVOS SECRETOS #04 ---
    { id: 'eco_digital_as4', name: 'Eco Digital', vd: 100, element: 'energia', source: 'as4', size: 'Médio', pv: 145, def: 25, attacks: 'Sobrecarga +16 (3d6+8 Energia)', abilities: 'Duplica-se 1x na cena (Ctrl+C Ctrl+V).', desc: 'Cópia anômala gerada por transmissões paranormais.' },
    { id: 'nevoa_viva_as4', name: 'Névoa Viva', vd: 160, element: 'medo', source: 'as4', size: 'Grande', pv: 265, def: 29, attacks: 'Terror Oculto +22 (3d8+10 Medo)', abilities: 'Camuflagem Total, Reduz visibilidade a 1,5m.', desc: 'Banco de neblina densa que desperta terrores noturnos.' },
    { id: 'cacador_recompensas_as4', name: 'Caçador de Recompensas Hostil', vd: 80, element: 'realidade', source: 'as4', size: 'Médio', pv: 105, def: 23, attacks: 'Escopeta +14 (4d6 bal.) + Granada', abilities: 'Granadas de Tinta e Gás Lacrimogêneo.', desc: 'Rastreador implacável contratado por sindicatos ocultos.' },

    // --- ARQUIVOS SECRETOS #05 ---
    { id: 'parasita_furia_as5', name: 'Parasita da Fúria', vd: 120, element: 'sangue', source: 'as5', size: 'Pequeno', pv: 175, def: 26, attacks: 'Mordida +18 (3d6+10 Sangue)', abilities: 'Hospedeiro entra em frenesi incontrolável.', desc: 'Larva rubra que se aloja na nuca de suas vítimas.' },
    { id: 'vidente_cego_as5', name: 'Vidente Cego', vd: 180, element: 'morte', source: 'as5', size: 'Médio', pv: 315, def: 32, attacks: 'Toque Profético +24 (3d10+12 Morte)', abilities: 'Percepção às Cegas 18m, Prevê ataques (+4 Def).', desc: 'Oráculo vendado que enxerga apenas o fim de cada linha temporal.' },
    { id: 'receptor_sino_as5', name: 'Receptor do Sino', vd: 200, element: 'conhecimento', source: 'as5', size: 'Médio', pv: 340, def: 33, attacks: 'Onda Telepática +25 (4d8+12 mental)', abilities: 'Conecta mentes à força, Conjura rituais à distância.', desc: 'Erudito transformado em antena viva de Transmissão.' },
    { id: 'sinal_distorcido_as5', name: 'Sinal Distorcido', vd: 220, element: 'energia', source: 'as5', size: 'Grande', pv: 410, def: 34, attacks: 'Pulso de Rádio +27 (4d10+14 Energia)', abilities: 'Embaralha comunicações em alcance extremo.', desc: 'Entidade eletromagnética nascida de torres isoladas.' },
    { id: 'viajante_estrada_as5', name: 'Viajante de Beira de Estrada', vd: 40, element: 'realidade', source: 'as5', size: 'Médio', pv: 52, def: 18, attacks: 'Pistola +9 (1d12 bal.)', abilities: 'Conhece atalhos e zonas isoladas.', desc: 'Figura misteriosa encontrada em rodovias desertas.' }
  ];
})();

// ============================================================================
// ENRIQUECIMENTO DE FICHAS DE CRIATURAS (MULTI-ELEMENTOS & HABILIDADES DETALHADAS)
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D || !Array.isArray(D.CREATURES)) return;

  const MULTI_ELEMENTS = {
    mulher_afogada: ['sangue', 'morte'],
    ciborgue: ['energia', 'sangue'],
    lembrado: ['conhecimento', 'morte'],
    bicho_papao: ['conhecimento', 'medo'],
    anjo: ['conhecimento', 'medo'],
    estrangeiro: ['conhecimento', 'energia'],
    tempestuoso: ['energia', 'morte'],
    degolificada: ['medo', 'sangue'],
    ceifador_espiral: ['medo', 'morte'],
    espreitador: ['medo', 'conhecimento'],
    pesadelo_encarnado_sah: ['medo', 'conhecimento'],
    eco_medo_sah: ['medo', 'morte'],
    amalgama_maculada_as1: ['sangue', 'conhecimento'],
    executor_intencao_as2: ['medo', 'sangue'],
    corvo_sacrificio_as3: ['morte', 'medo'],
    arauto_hexatombe_as3: ['medo', 'sangue'],
    nevoa_viva_as4: ['medo', 'energia'],
    vidente_cego_as5: ['morte', 'conhecimento'],
    receptor_sino_as5: ['conhecimento', 'energia']
  };

  const EXTRA_PROPS = {
    zumbi_sangue: {
      move: '9m', attrs: { agi: 2, for: 2, int: 0, pre: 1, vig: 2 },
      presenca: 'DT 14 (2d6 mental)',
      resistances: 'RD 5 Balístico/Corte/Perfuração · Vulnerável a Morte',
      abilityDetails: [
        { name: 'Faro', desc: 'Percebe seres vivos pelo cheiro em alcance curto, ignorando camuflagem e escuridão.' },
        { name: 'Instinto Bestial', desc: 'Enquanto estiver machucado (PV <= metade), recebe +2 em testes de ataque e rolagens de dano.' }
      ]
    },
    zumbi_bestial: {
      move: '12m', attrs: { agi: 3, for: 4, int: 0, pre: 2, vig: 3 },
      presenca: 'DT 20 (4d6 mental)',
      resistances: 'RD 5 · Vulnerável a Morte',
      abilityDetails: [
        { name: 'Frenesi', desc: 'Quando acerta um ataque de mordida, pode gastar ação livre para desferir um ataque adicional com garras.' },
        { name: 'Salto Predatório', desc: 'Salta até 9m em direção a uma presa como parte de uma investida.' }
      ]
    },
    enpap_x: {
      move: '9m', attrs: { agi: 2, for: 5, int: 1, pre: 2, vig: 4 },
      presenca: 'DT 25 (5d6 mental)',
      resistances: 'RD 10 · Imune a Sangue · Vulnerável a Morte',
      abilityDetails: [
        { name: 'Correntes Ardentes', desc: 'Ataca em alcance curto (4,5m) com correntes em brasa; alvos atingidos ficam agarrados (Atletismo DT 24).' },
        { name: 'Fúria Crescente', desc: 'Cada vez que sofre dano de um ataque, acumula +2 em testes de ataque e dano até o fim da cena (máx. +10).' }
      ]
    },
    o_diabo: {
      move: '15m (Voo)', attrs: { agi: 5, for: 5, int: 5, pre: 6, vig: 5 },
      presenca: 'DT 40 (8d8 mental)',
      resistances: 'Imune a Sangue e condições mentais · RD 20',
      abilityDetails: [
        { name: 'Pacto de Sangue', desc: 'Pode oferecer desejos impossíveis a alvos em alcance médio em troca de subserviência eterna.' },
        { name: 'Enigma de Medo', desc: 'Como Portador da Relíquia de Sangue, sua imortalidade só é quebrada ao confrontar seu Enigma de Medo ou usar a Relíquia opressora (Conhecimento).' }
      ]
    },
    esqueleto_lodo: {
      move: '9m', attrs: { agi: 2, for: 2, int: 0, pre: 1, vig: 2 },
      presenca: 'DT 14 (2d6 mental)',
      resistances: 'RD 5 Corte/Perfuração · Vulnerável a Energia/Fogo',
      abilityDetails: [
        { name: 'Remontar-se', desc: 'Ao ser reduzido a 0 PV, transforma-se em poça de lodo e se remonta com metade dos PV em 1d4 rodadas, a menos que sofra dano de Fogo ou Energia.' }
      ]
    },
    carnical_preto: {
      move: '12m', attrs: { agi: 4, for: 3, int: 3, pre: 4, vig: 3 },
      presenca: 'DT 27 (5d6 mental)',
      resistances: 'RD 10 · Imune a Morte · Vulnerável a Energia',
      abilityDetails: [
        { name: 'Hipnose do Lodo', desc: 'Ação padrão: força 1 ser em alcance médio a testar Vontade (DT 27) ou ficar paralisado admirando a espiral.' },
        { name: 'Controle de Cadáveres', desc: 'Reanima corpos próximos em alcance médio como Esqueletos de Lodo sob seu comando.' }
      ]
    },
    deus_da_morte: {
      move: '15m', attrs: { agi: 6, for: 5, int: 5, pre: 6, vig: 6 },
      presenca: 'DT 42 (10d6 mental)',
      resistances: 'Imune a Morte e efeitos temporais · RD 25',
      abilityDetails: [
        { name: 'Distorcer Tempo', desc: 'Age duas vezes por rodada e pode acelerar ou congelar o fluxo temporal de alvos em alcance longo.' },
        { name: 'Enigma de Medo', desc: 'Portador da Relíquia de Morte; exige resolução do Enigma de Medo ou uso de Energia extrema.' }
      ]
    },
    degolificada: {
      move: '12m (Voo)', attrs: { agi: 4, for: 4, int: 2, pre: 5, vig: 4 },
      presenca: 'DT 35 (8d6 mental)',
      resistances: 'Imune a todo dano enquanto Enigma de Medo estiver ativo',
      abilityDetails: [
        { name: 'Enigma de Medo', desc: 'Invulnerável a ataques convencionais até que os agentes descubram e confrontem a verdade sobre sua morte.' },
        { name: 'Grito Impossível', desc: 'Cone de 12m: causa 6d10 de dano de Medo e deixa alvos atordoados (Vontade DT 32 reduz à metade).' }
      ]
    },
    ceifador_espiral: {
      move: '15m', attrs: { agi: 5, for: 5, int: 4, pre: 5, vig: 5 },
      presenca: 'DT 38 (8d8 mental)',
      resistances: 'Imune a Morte e Medo · RD 20',
      abilityDetails: [
        { name: 'Fenda Espiral', desc: 'A foice rasga o tempo ao atingir: o alvo envelhece e perde 1d4 PE/PD além do dano normal.' },
        { name: 'Enigma de Medo', desc: 'Sua forma física só pode ser destruída após desvendar a origem da espiral no local.' }
      ]
    },
    anfitriao: {
      move: '15m (Teleporte)', attrs: { agi: 5, for: 3, int: 5, pre: 6, vig: 4 },
      presenca: 'DT 40 (8d8 mental)',
      resistances: 'Imune a Energia · RD 20',
      abilityDetails: [
        { name: 'Jogos Caóticos', desc: 'Altera regras da cena aleatoriamente (gravidade, trocas de posição, explosões de cor).' },
        { name: 'Enigma de Medo', desc: 'Portador da Relíquia de Energia; exige confronto direto com seu Enigma ou uso da Magistrada.' }
      ]
    },
    magistrada: {
      move: '12m (Flutuar)', attrs: { agi: 4, for: 2, int: 6, pre: 6, vig: 4 },
      presenca: 'DT 40 (8d8 mental)',
      resistances: 'Imune a Conhecimento · RD 20',
      abilityDetails: [
        { name: 'Reescrever Realidade', desc: 'Pronuncia Sigilos que apagam ações, objetos ou memórias inteiras em alcance extremo.' },
        { name: 'Enigma de Medo', desc: 'Portadora da Relíquia de Conhecimento; protegida pelo equilíbrio da Seita das Máscaras.' }
      ]
    }
  };

  for (const c of D.CREATURES) {
    if (!c.elements) {
      c.elements = MULTI_ELEMENTS[c.id] ? [...MULTI_ELEMENTS[c.id]] : [c.element];
    }
    const extra = EXTRA_PROPS[c.id];
    if (extra) {
      Object.assign(c, extra);
    } else {
      if (!c.move) c.move = c.vd >= 200 ? '12m' : '9m';
      if (!c.attrs) {
        const base = Math.max(1, Math.min(5, Math.floor(c.vd / 70) + 1));
        c.attrs = { agi: base, for: base, int: c.element === 'conhecimento' ? base + 1 : Math.max(0, base - 1), pre: base, vig: base };
      }
      if (!c.presenca) {
        c.presenca = c.element === 'realidade' ? 'Nenhuma (ameaça mundana)' : `DT ${12 + Math.floor(c.vd / 15)} (${Math.max(1, Math.floor(c.vd / 40) + 1)}d6 mental)`;
      }
      if (!c.resistances) {
        c.resistances = c.vd >= 100 ? `RD ${Math.floor(c.vd / 20)} · Imune a ${D.CREATURE_ELEMENTS[c.element]?.name || c.element}` : 'Padrão do elemento';
      }
      if (!c.abilityDetails) {
        const parts = String(c.abilities || '').split(',').map((s) => s.trim()).filter(Boolean);
        c.abilityDetails = parts.length > 0
          ? parts.map((p) => ({ name: p.split('(')[0].trim(), desc: `Efeito ativo de ${c.name}: ${p}.` }))
          : [{ name: 'Comportamento Padrão', desc: c.desc || 'Ataca e reage conforme seu instinto.' }];
      }
    }
  }
})();

// ============================================================================
// ARQUIVOS SECRETOS #06 & #07 + CONDIÇÕES DO LIVRO BASE
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D) return;

  // 1. Condições do Livro Base (OPRPG, p. 310-311)
  D.CONDICOES = [
    { id: 'abalado', name: 'Abalado', cat: 'Medo', desc: 'Sofre –1d20 em testes. Se ficar abalado novamente, em vez disso fica apavorado.' },
    { id: 'agarrado', name: 'Agarrado', cat: 'Movimento', desc: 'Fica desprevenido e imóvel, sofre –1d20 em ataques e só ataca com armas leves.' },
    { id: 'alquebrado', name: 'Alquebrado', cat: 'Mental', desc: 'O custo em PE de suas habilidades e rituais aumenta em +1.' },
    { id: 'apavorado', name: 'Apavorado', cat: 'Medo', desc: 'Sofre –2d20 em testes de perícia e deve fugir da fonte do medo da maneira mais rápida.' },
    { id: 'asfixiado', name: 'Asfixiado', cat: 'Físico', desc: 'Não consegue respirar. Prende o fôlego por VIG rodadas; depois perde 1d6 PV/rodada.' },
    { id: 'atordoado', name: 'Atordoado', cat: 'Paralisia', desc: 'Fica desprevenido e não pode fazer ações.' },
    { id: 'caido', name: 'Caído', cat: 'Movimento', desc: 'Deslocamento reduzido a 1,5m; –2d20 em ataques CaC; +5 Defesa à distância, –5 Defesa CaC.' },
    { id: 'cego', name: 'Cego', cat: 'Sentidos', desc: 'Desprevenido e lento; não faz testes de Percepção de visão; –2d20 em AGI/FOR; camuflagem total para todos.' },
    { id: 'confuso', name: 'Confuso', cat: 'Mental', desc: 'Comporta-se aleatoriamente no turno (1d6: 1-2 move aleatório, 3-4 não age, 5-6 ataca ser mais próximo).' },
    { id: 'debilitado', name: 'Debilitado', cat: 'Físico', desc: 'Sofre –2d20 em testes de AGI, FOR e VIG. Se ficar debilitado novamente, fica inconsciente.' },
    { id: 'desprevenido', name: 'Desprevenido', cat: 'Sentidos', desc: 'Sofre –5 na Defesa e –1d20 em Reflexos.' },
    { id: 'doente', name: 'Doente', cat: 'Físico', desc: 'Sob efeito de uma doença.' },
    { id: 'em_chamas', name: 'Em Chamas', cat: 'Dano', desc: 'Sofre 1d6 pontos de dano de fogo no início de seus turnos (ação padrão apaga).' },
    { id: 'enjoado', name: 'Enjoado', cat: 'Físico', desc: 'Só pode realizar uma ação padrão ou de movimento por rodada (não ambas).' },
    { id: 'enredado', name: 'Enredado', cat: 'Movimento', desc: 'Fica lento, vulnerável e sofre –1d20 em ataques.' },
    { id: 'envenenado', name: 'Envenenado', cat: 'Físico', desc: 'Sofre efeito do veneno específico (dano contínuo ou penalidades).' },
    { id: 'esmorecido', name: 'Esmorecido', cat: 'Mental', desc: 'Sofre –2d20 em testes de INT e PRE.' },
    { id: 'exausto', name: 'Exausto', cat: 'Fadiga', desc: 'Fica debilitado, lento e vulnerável. Se ficar exausto novamente, fica inconsciente.' },
    { id: 'fascinado', name: 'Fascinado', cat: 'Mental', desc: 'Com atenção presa em algo; sofre –2d20 em Percepção e não pode agir (exceto observar).' },
    { id: 'fatigado', name: 'Fatigado', cat: 'Fadiga', desc: 'Fica fraco e vulnerável. Se ficar fatigado novamente, em vez disso fica exausto.' },
    { id: 'fraco', name: 'Fraco', cat: 'Físico', desc: 'Sofre –1d20 em testes de AGI, FOR e VIG. Se ficar fraco novamente, fica debilitado.' },
    { id: 'frustrado', name: 'Frustrado', cat: 'Mental', desc: 'Sofre –1d20 em testes de INT e PRE. Se ficar frustrado novamente, fica esmorecido.' },
    { id: 'imovel', name: 'Imóvel', cat: 'Paralisia', desc: 'Todas as formas de deslocamento são reduzidas a 0m.' },
    { id: 'inconsciente', name: 'Inconsciente', cat: 'Paralisia', desc: 'Fica indefeso e não pode fazer ações (nem reações).' },
    { id: 'indefeso', name: 'Indefeso', cat: 'Defesa', desc: 'Considerado desprevenido, sofre –10 na Defesa, falha em Reflexos e sofre golpes de misericórdia.' },
    { id: 'lento', name: 'Lento', cat: 'Movimento', desc: 'Todas as formas de deslocamento são reduzidas à metade e não pode correr ou investir.' },
    { id: 'ofuscado', name: 'Ofuscado', cat: 'Sentidos', desc: 'Sofre –1d20 em testes de ataque e de Percepção.' },
    { id: 'paralisado', name: 'Paralisado', cat: 'Paralisia', desc: 'Fica imóvel e indefeso e só pode realizar ações puramente mentais.' },
    { id: 'pasmo', name: 'Pasmo', cat: 'Mental', desc: 'Não pode fazer ações.' },
    { id: 'petrificado', name: 'Petrificado', cat: 'Paralisia', desc: 'Fica inconsciente e recebe RD 10.' },
    { id: 'sangrando', name: 'Sangrando', cat: 'Dano', desc: 'No início do turno, testa Vigor/Fortitude DT 20 ou perde 1d6 PV (passar estanca).' },
    { id: 'surdo', name: 'Surdo', cat: 'Sentidos', desc: 'Não faz testes de Percepção para ouvir e sofre –2d20 em Iniciativa; rituais exigem concentração.' },
    { id: 'surpreendido', name: 'Surpreendido', cat: 'Sentidos', desc: 'Fica desprevenido e não pode agir na primeira rodada do combate.' },
    { id: 'tremulo', name: 'Trêmulo', cat: 'Medo', desc: 'Sofre –1d20 em testes de Pontaria e perícias que exijam firmeza (AS#03).' },
    { id: 'vulneravel', name: 'Vulnerável', cat: 'Defesa', desc: 'Sofre –2 na Defesa.' }
  ];

  // 2. Origens AS#06 & AS#07
  D.ORIGENS.push(
    {
      id: 'cientista_ex_panacea',
      name: 'Cientista Ex-Panacea (AS#06)',
      skills: ['atualidades', 'ciencias'],
      power: 'Existe uma Explicação',
      desc: 'Quando faz um teste de Ocultismo, pode gastar 2 PE para usar Ciências no lugar dessa perícia.'
    },
    {
      id: 'seguranca_ex_panacea',
      name: 'Segurança Ex-Panacea (AS#06)',
      skills: ['luta', 'pontaria'],
      power: 'Técnicas de Contenção',
      desc: 'Quando faz uma manobra de combate, pode gastar 2 PE para receber +5 no teste de manobra.'
    },
    {
      id: 'cobaia_sobrevivente',
      name: 'Cobaia Sobrevivente (AS#06)',
      skills: ['fortitude', 'vontade'],
      power: 'Forças para Enfrentar',
      desc: 'Em cena ligada ao seu trauma fica abalado, mas pode gastar 2 PE para ganhar imunidade a efeitos de medo até o fim da cena.'
    },
    {
      id: 'exorcizado',
      name: 'Exorcizado (AS#07)',
      skills: ['fortitude', 'ocultismo'],
      power: 'O Que Restou',
      desc: 'Escolha um elemento (exceto Medo): recebe RD 10 contra ele, mas perde 3 SAN na 1ª vez que entrar em contato com o elemento na cena.'
    },
    {
      id: 'sensitivo_rebelde',
      name: 'Sensitivo Rebelde (AS#07)',
      skills: ['intuicao', 'vontade'],
      power: 'Sussurros e Vultos',
      desc: 'Ao fazer teste de Diplomacia, Enganação, Intimidação ou Intuição, pode perder 2 SAN para receber +5 nesse teste.'
    }
  );

  // 3. Trilhas AS#07: Monstruoso (Especialista) e Monstruoso (Ocultista)
  D.CLASSES.especialista.tracks.push({
    id: 'monstruoso_es',
    name: 'Monstruoso (AS#07)',
    abilities: {
      '10': { name: 'Ser Experimentado', desc: 'Treinado/+2 em Ocultismo; –2 em Dip/Eng/Int. Escolha Sangue (Grande, soma FOR em testes de FOR e usa FOR p/ PE), Morte (2d6 PV temp, +1 ação/cena, soma VIG e usa VIG p/ PE), Conhecimento (2 perícias treinadas, soma INT e usa INT p/ PE) ou Energia (saque livre, +6m desl, soma AGI e usa AGI p/ PE).' },
      '40': { name: 'Ser Testado', desc: '–5 Dip/Eng/Int; recupera 2d8+2 PV no experimento diário e pode sacrificar atributos secundários para bônus massivos do elemento escolhido.' },
      '65': { name: 'Ser Expurgado', desc: '–1 PRE permanente; substitui um braço por membro paranormal do elemento (+1 no atributo do elemento e poderes de braço).' },
      '99': { name: 'Ser Apavorante', desc: '–1 PRE permanente (–10 Dip/Eng/Int); +1 no atributo do elemento, aprende ritual de 4º círculo e forma monstruosa plena.' }
    }
  });

  D.CLASSES.ocultista.tracks.push({
    id: 'monstruoso_oc',
    name: 'Monstruoso (AS#07)',
    abilities: {
      '10': { name: 'Ser Escarificado', desc: '+2 em Ocultismo; –2 Dip/Eng/Int. Escarificação diária recupera 1d4 PE; usa FOR (Sangue), VIG (Morte), INT (Conhecimento) ou AGI (Energia) para PE e DT de rituais e recebe +1 nesse atributo.' },
      '40': { name: 'Ser Perfurado', desc: '–5 Dip/Eng/Int; escarificação recupera 1d6 PE. Recebe Tatuagem Ritualística aplicada a todos rituais do elemento marcados na pele e +5 em concentração.' },
      '65': { name: 'Ser Rasgado', desc: '–1 PRE permanente; escarificação recupera 1d8 PE, DT +2 nos rituais marcados e efeitos avançados do elemento.' },
      '99': { name: 'Ser Mutilado', desc: '–1 PRE permanente (–10 Dip/Eng/Int); +1 no atributo do elemento, conjura rituais marcados sem fala, gestos ou componentes.' }
    }
  });

  // 4. Poderes de Classe AS#06
  D.CLASSES.combatente.powers.push(
    { id: 'analise_combativa', name: 'Análise Combativa (AS#06)', req: 'Treinado em Luta ou Pontaria', desc: 'Gaste 2 PE para usar Luta ou Pontaria ao investigar ações violentas.' },
    { id: 'especialista_protecao_leve', name: 'Especialista em Proteção Leve (AS#06)', req: null, desc: 'Se estiver usando proteção leve, recebe +2 na Defesa e em Reflexos.' }
  );

  D.CLASSES.especialista.powers.push(
    { id: 'doutor_emergencias', name: 'Doutor em Emergências (AS#06)', req: 'Especialista em Emergências', desc: 'Cicatrizantes/medicamentos aplicados curam/dão +1d8 PV; +5 em Medicina para tratamento (+10 Fortitude).' },
    { id: 'farmaceutico_campo', name: 'Farmacêutico de Campo (AS#06)', req: 'Medicina e Profissão', desc: 'Em interlúdio, gasta kit e 2 PE (+2/cat) para fabricar cicatrizantes ou medicamentos.' },
    { id: 'medico_salvacao', name: 'Médico da Salvação (AS#06)', req: 'Paramédico', desc: 'Dados de Paramédico sobem para d12; gaste 3 PE 1x/rodada para usar como movimento.' },
    { id: 'resgatar_da_morte', name: 'Resgatar da Morte (AS#06)', req: 'Paramédico, Equipe de Trauma, Resgate', desc: 'Gaste 2 PE para obter sucesso automático em primeiros socorros (1x/cena por ser).' },
    { id: 'veterano_equipe_trauma', name: 'Veterano da Equipe de Trauma (AS#06)', req: 'Paramédico, Equipe de Trauma', desc: 'Remove até 3 condições negativas (exceto morrendo) ao usar Equipe de Trauma.' }
  );

  D.CLASSES.ocultista.powers.push(
    { id: 'dominador_elemento', name: 'Dominador de Elemento (AS#06)', req: 'Especialista em Elemento, NEX 30%', desc: 'Muda o tipo de dano de rituais do elemento oprimido para o seu elemento escolhido.' },
    { id: 'grao_mestre_elemento', name: 'Grão-Mestre em Elemento (AS#06)', req: 'Mestre em Elemento, NEX 60%', desc: 'Gaste 1 PE ao conjurar ritual do elemento para conceder bônus a 1 aliado ou impor condição (ignora imunidade) a 1 inimigo.' }
  );

  // 5. Poderes Gerais & Paranormais AS#06
  D.GENERAL_POWERS.push(
    { id: 'adaptacao_climatica', name: 'Adaptação Climática (AS#06)', req: 'Vig 2', desc: 'Recebe +2 em Fortitude e não sofre dano por clima muito quente/frio ou extremo.' },
    { id: 'especialista_armas_improvisadas', name: 'Especialista em Armas Improvisadas (AS#06)', req: 'For 2 ou Agi 2, Luta', desc: 'Sem penalidade com armas improvisadas e causa +1 dado de dano do mesmo tipo.' },
    { id: 'muito_sorrateiro', name: 'Muito Sorrateiro (AS#06)', req: 'Sorrateiro', desc: 'Reduz visibilidade inicial em 1d4 em cenas de furtividade e recebe +3 em Furtividade.' }
  );

  D.PARANORMAL_POWERS.push(
    { id: 'escudo_espiral_temporal', name: 'Escudo Espiral Temporal (AS#06)', element: 'morte', req: 'Morte 1', repeatable: false, desc: '1x/rodada, reação + 2 PE: RD 20 contra munição (vira cinzas) ou RD 10 contra arma CaC (envelhece arma).', affinity: 'Pode usar mais de uma vez por rodada.' },
    { id: 'grilhoes_de_lodo', name: 'Grilhões de Lodo (AS#06)', element: 'morte', req: null, repeatable: false, desc: '2 PE: cria área de 9m de raio até fim da cena; seres na área sofrem 3d6 Morte e ficam lentos (Fort evita condição).', affinity: 'Dano sobe para 6d6 e condição muda para enredado.' },
    { id: 'salto_de_dados', name: 'Salto de Dados (AS#06)', element: 'energia', req: 'Energia 2', repeatable: false, desc: '2 PE marca símbolo (1 dia); reação + 3 PE restaura PV/PE/condições para o estado da marca, mas perde memória (frustrado).', affinity: 'Duração da marca muda para 1 ano.' }
  );

  // 6. Rituais AS#06 & AS#07
  D.RITUAIS.push(
    { id: 'hesitacao_forcada', name: 'Hesitação Forçada (AS#06)', circle: 1, element: 'conhecimento', exec: 'Padrão', range: 'Curto', target: '1 pessoa', duration: 'Sustentada', res: 'Vontade parcial', desc: 'Sangue/Conhecimento: alvo testa Vontade no início do turno ou rerrola o maior dado de qualquer teste (2 sucessos seguidos encerra).', discente: '+2 PE: alvo 1 ser; sem ações hostis contra o conjurador. Requer 2º círculo.', verdadeiro: '+5 PE: alvo rerrola menor dado e protege aliados adjacentes como reação. Requer 3º círculo e afinidade.' },
    { id: 'vampirismo', name: 'Vampirismo (AS#07)', circle: 2, element: 'sangue', exec: 'Completa', range: 'Toque', target: '1 pessoa', duration: '1 dia', res: 'Nenhuma', desc: 'Transforma corpo vivo/morto em banquete paranormal: consumir vasos dá +2 ataque (Visão), ritual 1º círc. (Audição), cura 3d8+3 PV (Paladar), +5 rastrear (Olfato) ou treina perícia (Tato).', discente: '+7 PE: bônus dobram (+5 atk, 6d8+6 PV, veterano). Requer 3º círculo.', verdadeiro: '+12 PE: +10 atk, 9d8+9 PV, expert. Requer 4º círculo e afinidade.' }
  );

  // 7. Itens, Mods e Maldições AS#06 & AS#07
  D.ITEMS_CATALOG.push(
    { id: 'anel_invertido', name: 'Anel Invertido (AS#06)', type: 'especial_amaldicoado', cat: 2, spaces: 0.5, desc: 'Morte. Reação + 2 PE concede RD 4d10 contra dano causado por um nidere.' },
    { id: 'aplicador_adrenalina', name: 'Aplicador de Adrenalina (AS#06)', type: 'operacional', cat: 1, spaces: 1, desc: 'Medicamento: ação padrão dá 2d8+2 PV temp., +3m desl. e +2 em FOR/AGI/VIG na cena (depois fatigado).' },
    { id: 'lanca_nitrogenio', name: 'Lança-nitrogênio (AS#06)', type: 'arma', subtype: 'arma_fogo', prof: 'pesada', cat: 3, spaces: 2, dmg: '6d6', crit: '20/x2', range: 'Curto', dmgType: 'Frio', desc: 'Linha 1,5m x curto: 6d6 frio e deixa enredado no gelo. Usa combustível.' },
    { id: 'carranca_cacadora', name: 'Carranca Caçadora (AS#07)', type: 'paranormal', cat: 1, spaces: 2, desc: 'Guia pelo caminho mais perigoso até a criatura ligada ao material colocado em sua boca (10 min).' },
    { id: 'cajado_cruz_sangue', name: 'Cajado da Cruz de Sangue (AS#07)', type: 'arma', subtype: 'arma_cac', prof: 'simples', cat: 3, spaces: 2, dmg: '1d12', crit: '20/x2', range: 'Corpo a corpo', dmgType: 'Corte', agile: true, desc: 'Sangue. Ágil (funciona com Combater com 2 Armas). Ocultista de Sangue: -1 PE, +1 DT e +1 dado em rituais/poderes de Sangue.' },
    { id: 'pe_de_coelho', name: 'Pé de Coelho (AS#07)', type: 'acessorio', cat: 1, spaces: 1, desc: 'Paranormal (vestimenta): movimento concede +1d4 em todos os testes na cena (ímpar no d4 perde 1d4 PV).' },
    { id: 'sal_dourado', name: 'Sal Dourado (AS#07)', type: 'paranormal', cat: 1, spaces: 1, desc: 'Linha/círculo repele criaturas de Energia VD <= 80 (Von DT 20 ou fica enjoada e não atravessa).' },
    { id: 'terco_maculado', name: 'Terço Maculado (AS#07)', type: 'especial_amaldicoado', cat: 2, spaces: 1, desc: 'Sangue (vestimenta): +2d10 em testes ligados à súplica herdada; não pode ser removido normalmente (-2d10 PV).' }
  );

  D.MODIFICACOES.operacional = [
    { id: 'emulsificante_quimico', name: 'Emulsificante Químico (AS#06)', effect: 'Medicamento: combina o efeito de outro medicamento de categoria <=.' },
    { id: 'potencializador_quimico', name: 'Potencializador Químico (AS#06)', effect: 'Medicamento: +5 bônus, +2d8 PV/PV temp. ou funciona 2x/cena.' }
  ];
  D.MALDICOES.operacional = [
    { id: 'aceleracao_espiral', name: 'Aceleração Espiral', element: 'morte', effect: 'Medicamento: 3 PE concede 1 ação padrão extra (Fort DT 20 ou perde 2d8 PV).' },
    { id: 'esforco_espiral', name: 'Esforço Espiral', element: 'morte', effect: 'Medicamento: recupera 1d8+1 PE (Fort DT 20 ou envelhece 1 ano e fica frustrado).' }
  ];

  // 8. Fontes e Ameaças AS#06 & AS#07
  D.CREATURE_SOURCES.splice(7, 0,
    { id: 'as6', name: 'Arquivos Secretos #06' },
    { id: 'as7', name: 'Arquivos Secretos #07' }
  );

  D.CREATURES.push(
    // AS#06
    { id: 'alice_cruzes_as6', name: 'Alice Cruzes', vd: 40, element: 'realidade', elements: ['realidade'], source: 'as6', size: 'Médio', move: '9m', pv: 30, def: 18, attrs: { agi: 2, for: 1, int: 4, pre: 2, vig: 1 }, presenca: 'Nenhuma', resistances: 'Acompanhada por 2 seguranças', attacks: 'Pistola +5 (1d12+5 bal.)', abilityDetails: [
      { name: 'Coordenar Equipe', desc: 'Ação de movimento: aliado em alcance curto recebe +5 no próximo teste.' },
      { name: 'Recursos Humanos', desc: 'Ação padrão: detona implante em um segurança aliado (6d6 perfuração em 6m, Ref DT 15 reduz).' },
      { name: 'Reencontro', desc: 'Reação ao chegar a 0 PV: detona explosivo pessoal (8d6 perfuração em 6m).' }
    ], desc: 'CEO de Operações da Panacea Industries na América Latina e Europa.' },
    { id: 'ketan_arjuna_as6', name: 'Ketan Arjuna', vd: 100, element: 'realidade', elements: ['realidade'], source: 'as6', size: 'Médio', move: '9m', pv: 90, def: 20, attrs: { agi: 4, for: 3, int: 2, pre: 2, vig: 1 }, presenca: 'Nenhuma', resistances: 'Prótese Robótica (Def 25, RD 5, 45 PV)', attacks: 'Revólver +10 (3d6+10), Punho de Aço +10 (2d10+10 + 2d4 eletric.)', abilityDetails: [
      { name: 'Armado e Preparado', desc: 'Tem 1 ação padrão adicional por rodada e causa +1 dado de dano extra com armas.' },
      { name: 'Atirar e Fatiar', desc: 'Reação: se acertar CaC após disparo na rodada, causa +1 dado extra.' },
      { name: 'Defesa Improvisada', desc: '1x/rodada usa a prótese para absorver todo o dano de um ataque.' }
    ], desc: 'Chefe de segurança da sede Durgā da Panacea.' },
    { id: 'laila_verdante_as6', name: 'Laila Verdante', vd: 80, element: 'realidade', elements: ['realidade', 'conhecimento'], source: 'as6', size: 'Médio', move: '9m', pv: 70, def: 19, attrs: { agi: 2, for: 1, int: 3, pre: 4, vig: 1 }, presenca: 'Rituais DT 22', resistances: 'Padrão', attacks: 'Arremesso de Agulha +10 (1d4+5 perf.)', abilityDetails: [
      { name: 'Arruinar Mentes', desc: 'Alvos sob condições mentais têm vulnerabilidade ao dano de Conhecimento dos rituais dela.' },
      { name: 'Sedar', desc: 'Agulhas deixam o alvo esmorecido (Fort DT 22 muda para frustrado).' },
      { name: 'Rituais', desc: 'Conjura Aurora da Verdade, Enfeitiçar, Invadir Mente e Hesitação Forçada.' }
    ], desc: 'Parapsicóloga Sênior do Instituto de Parapsicologia da Panacea.' },
    { id: 'dr_neruda_as6', name: 'Dr. Neruda', vd: 20, element: 'realidade', elements: ['realidade'], source: 'as6', size: 'Médio', move: '9m', pv: 15, def: 14, attrs: { agi: 2, for: 0, int: 3, pre: 2, vig: 1 }, presenca: 'Nenhuma', resistances: 'Padrão', attacks: 'Seringa +5 (1d4+5 perf. + veneno)', abilityDetails: [
      { name: 'Veneno Sádico', desc: 'Em seres machucados, venenos causam +1d4 dano mental que ignora RD.' },
      { name: 'Dose Experimental', desc: 'Frasco em 6m deixa alvos enjoados e fracos (Fort DT 15 evita).' }
    ], desc: 'Pesquisador paranormal volátil da Estação Maximón.' },
    { id: 'cientista_panacea_as6', name: 'Cientista da Panacea', vd: 40, element: 'realidade', elements: ['realidade'], source: 'as6', size: 'Médio', move: '9m', pv: 20, def: 16, attrs: { agi: 2, for: 1, int: 4, pre: 1, vig: 1 }, presenca: 'Nenhuma', resistances: 'Traje Hazmat: RD Químico/Perfuração 10', attacks: 'Injetar Veneno +5', abilityDetails: [
      { name: 'Seringas com Venenos', desc: 'Injeta venenos letais ao acertar ataque.' },
      { name: 'Submissão', desc: 'Recebe +5 em testes na presença de um Manda-Chuva da Panacea.' }
    ], desc: 'Pesquisador antiético equipado com traje hazmat.' },
    { id: 'manda_chuva_panacea_as6', name: 'Manda-Chuva da Panacea', vd: 120, element: 'realidade', elements: ['realidade'], source: 'as6', size: 'Médio', move: '9m', pv: 120, def: 23, attrs: { agi: 2, for: 1, int: 3, pre: 3, vig: 3 }, presenca: 'Nenhuma', resistances: 'Item amaldiçoado à escolha do mestre', attacks: 'Pistola +10 (2d12+10 bal.)', abilityDetails: [
      { name: 'Sou Mais Importante', desc: '1x/rodada redireciona efeito negativo para um subalterno em alcance médio.' },
      { name: 'Chamar Reforços', desc: '1x/cena traz 1d4+1 Seguranças da Panacea.' }
    ], desc: 'Executivo da Panacea disposto a sacrificar subordinados.' },
    { id: 'seguranca_panacea_as6', name: 'Segurança da Panacea', vd: 48, element: 'realidade', elements: ['realidade'], source: 'as6', size: 'Médio', move: '9m', pv: 80, def: 21, attrs: { agi: 3, for: 3, int: 1, pre: 2, vig: 2 }, presenca: 'Nenhuma', resistances: 'RD 5 · +5 vs paranormal · Máscara de gás (+10 Fort)', attacks: 'Submetralhadora +10 (3d6+10 bal.)', abilityDetails: [
      { name: 'Granadas Táticas', desc: 'Porta granadas flashbang, fragmentação, gás lacrimogêneo e incendiária.' },
      { name: 'Rajadas', desc: '2 ataques com submetralhadora (4d6+10 dano).' }
    ], desc: 'Paramilitar de contenção da Panacea.' },
    { id: 'hikikomori_as6', name: 'Hikikomori', vd: 20, element: 'energia', elements: ['energia'], source: 'as6', size: 'Médio', move: '9m', pv: 35, def: 16, attrs: { agi: 2, for: 1, int: 1, pre: 1, vig: 1 }, presenca: 'DT 14 (2d6 mental)', resistances: 'Energia 5 · Vulnerável a Conhecimento', attacks: 'Disparo/Esbarrão Infectado +5 (2d12 eletric.)', abilityDetails: [
      { name: 'Casulo Voltáico', desc: 'Enquanto não machucado, tem cura acelerada 5 e causa 2d4 Energia a atacantes CaC.' },
      { name: 'Infecção', desc: 'Transmite o vírus infecticídio (Fort DT 14 evita).' }
    ], desc: 'Humanoide isolado consumido pelo vírus infecticídio e cabos elétricos.' },
    { id: 'marca_passo_as6', name: 'Marca-Passo', vd: 80, element: 'energia', elements: ['energia'], source: 'as6', size: 'Médio', move: '9m', pv: 140, def: 23, attrs: { agi: 3, for: 3, int: 1, pre: 2, vig: 2 }, presenca: 'DT 20 (3d8 mental)', resistances: 'RD Balístico/Corte/Perfuração 10, Energia 20 · Vuln. Conhecimento', attacks: 'Golpe Infectado +10 x2 (2d12+5 impacto)', abilityDetails: [
      { name: 'Trilha Digital', desc: 'Detecta eletrônicos e itens de Energia em alcance extremo (alvos ficam vulneráveis).' },
      { name: 'Frenesi Eletrônico', desc: 'Reação: avança e explode (4d6+5 Energia em 6m) quando alguém usa Energia perto.' }
    ], desc: 'Hospedeiro de implantes deformado pelo infecticídio.' },
    { id: 'estimulo_as6', name: 'Estímulo', vd: 320, element: 'energia', elements: ['energia'], source: 'as6', size: 'Grande', move: '12m', pv: 800, def: 50, attrs: { agi: 5, for: 0, int: 5, pre: 5, vig: 4 }, presenca: 'DT 35 (9d6 mental)', resistances: 'Imune a dano (exceto Conhecimento) e condições', attacks: 'Imergir (10d12 Energia + avança infecticídio)', abilityDetails: [
      { name: 'Sequestrar Sinal', desc: 'Teleporta-se adjacente a qualquer aparelho eletrônico em alcance médio.' },
      { name: 'Rodar Simulação', desc: 'Troca o maior atributo do alvo com o menor até o fim da cena.' },
      { name: 'Sequestro de Atenção', desc: 'Hipnotiza infectados em 30m a caminharem até ele.' }
    ], desc: 'Manifestação espectral autoconsciente do vírus infecticídio.' },
    { id: 'ssabaka_as6', name: 'Experimento Ssabáka', vd: 180, element: 'morte', elements: ['morte', 'sangue'], source: 'as6', size: 'Médio', move: '12m', pv: 360, def: 36, attrs: { agi: 3, for: 3, int: 0, pre: 2, vig: 4 }, presenca: 'DT 28 (6d6 mental)', resistances: 'RD 10, Sangue 20 · Imune a efeitos temporais · Vuln. Energia', attacks: 'Mordida +20 (4d12+20) e 2x Garras +20 (4d12+10)', abilityDetails: [
      { name: 'Mastigar', desc: 'Agarra com a mordida e carrega a vítima consigo.' },
      { name: 'Sofrimento Duradouro', desc: 'Despeja Lodo no alvo agarrado: cura 3d8+3 PV atuais mas reduz 1d8+1 PV máximos permanentemente!' }
    ], desc: 'Experimento russo de ossadas amaldiçoadas e carne cruel.' },
    // AS#07
    { id: 'raziel_as7', name: 'Raziel', vd: 120, element: 'sangue', elements: ['sangue', 'realidade'], source: 'as7', size: 'Médio', move: '9m', pv: 240, def: 28, attrs: { agi: 4, for: 3, int: 3, pre: 2, vig: 3 }, presenca: 'Nenhuma', resistances: 'RD Balístico/Impacto/Perfuração 10, Sangue 20 · Vuln. Morte', attacks: 'Garras +15 x2 (2d10+10 corte)', abilityDetails: [
      { name: 'Fúria Sanguinária', desc: 'Ao ficar machucado ou enfurecido, assume a forma de O Verdadeiro Raziel (VD 200).' },
      { name: 'Abraço Sanguinolento', desc: 'Agarra e morde causando 6d6 Sangue e curando metade.' },
      { name: 'Fazer Sangrar', desc: '6d6 Sangue em alcance longo e sangramento de 2d6 PV/turno (Fort DT 23).' }
    ], desc: 'Vampiro aristocrata marcado por monstruosidade ritualística.' },
    { id: 'verdadeiro_raziel_as7', name: 'O Verdadeiro Raziel', vd: 200, element: 'sangue', elements: ['sangue', 'realidade'], source: 'as7', size: 'Médio', move: '12m', pv: 400, def: 38, attrs: { agi: 4, for: 3, int: 3, pre: 2, vig: 3 }, presenca: 'Nenhuma', resistances: 'RD 10, Sangue 20 · Vuln. Morte', attacks: 'Garras +25 x2 (4d10+20 corte)', abilityDetails: [
      { name: 'Bote Retalhador', desc: 'Salta sobre alvo em 3m causando 8d10+20 corte + caído e sangrando (Atacar ou Reflexos DT 29 reduz).' },
      { name: 'Abraço Sanguinolento', desc: 'Mordida em alvo agarrado causa 10d6 Sangue (Fort DT 29).' }
    ], desc: 'Forma bestial liberada de Raziel em fúria sanguinária.' },
    { id: 'alvira_as7', name: 'Alvira', vd: 120, element: 'sangue', elements: ['sangue', 'realidade'], source: 'as7', size: 'Médio', move: '9m', pv: 210, def: 26, attrs: { agi: 3, for: 1, int: 2, pre: 4, vig: 2 }, presenca: 'Sussurro Horripilante DT 23 (4d6 mental)', resistances: 'RD 10, Sangue 20 · Vuln. Morte', attacks: 'Cruz de Sangue +15 x2 (2d12+10 corte)', abilityDetails: [
      { name: 'Madre Superior', desc: 'Aliados adjacentes podem sugar seu sangue (ela sofre 3d8+3 e o aliado cura o mesmo).' },
      { name: 'Titereira de Sangue', desc: 'Controla ações de quem bebeu ou foi curado pelo sangue dela (Fort DT 23).' },
      { name: 'Ritual Vampirismo', desc: 'Conjura Vampirismo sem gastar PE.' }
    ], desc: 'Freira vampírica devota do Sangue Divino.' },
    { id: 'sabara_as7', name: 'Sabara', vd: 100, element: 'sangue', elements: ['sangue', 'realidade'], source: 'as7', size: 'Médio', move: '9m', pv: 200, def: 25, attrs: { agi: 3, for: 3, int: 2, pre: 2, vig: 2 }, presenca: 'Nenhuma', resistances: 'RD 10, Sangue 20 · Vuln. Morte', attacks: 'Espada e Adaga +15 x2 (2d6+10 + 2d4 Sangue)', abilityDetails: [
      { name: 'Ripostar e Revidar', desc: 'Reação: apara ataque CaC com teste oposto e contra-ataca.' },
      { name: 'Golpe Derrubante', desc: 'Derruba e mantém a lâmina no peito, reagindo se a vítima tentar levantar.' }
    ], desc: 'Duelista vampírica ágil armada com espada e adaga.' },
    { id: 'velisar_as7', name: 'Velisar', vd: 100, element: 'sangue', elements: ['sangue', 'realidade'], source: 'as7', size: 'Médio', move: '9m', pv: 180, def: 25, attrs: { agi: 2, for: 1, int: 4, pre: 3, vig: 2 }, presenca: 'Nenhuma', resistances: 'RD 10, Sangue 20 · Vuln. Morte', attacks: 'Garras +15 x2 (2d10+10 corte)', abilityDetails: [
      { name: 'Armadilha Sanguinária', desc: 'Cria Caixão de Sangue (teleporta vítima), Explosão de Carne (6d6) ou Gás Paralisante.' },
      { name: 'Velisar Sabe', desc: 'Percebe auras paranormais e invisíveis em alcance médio e armadilhas em 18m.' }
    ], desc: 'Cientista e torturador vampírico criador de Zéfero.' },
    { id: 'zefero_as7', name: 'Zéfero', vd: 80, element: 'sangue', elements: ['sangue', 'realidade'], source: 'as7', size: 'Médio', move: '12m', pv: 140, def: 23, attrs: { agi: 2, for: 3, int: 0, pre: 2, vig: 3 }, presenca: 'Nenhuma', resistances: 'RD 5, Sangue 10 · Vuln. Morte', attacks: 'Garras +10 x2 (1d10+10), Mordida +10 (3d12+20 Sangue)', abilityDetails: [
      { name: 'Demônio de Coleira', desc: 'Obedece a Velisar; se Velisar morrer, pode ser domesticado (Adestramento DT 20).' },
      { name: 'Dilacerar', desc: 'Acertar duas garras no mesmo alvo causa +1d10 corte.' }
    ], desc: 'Experimento ágil e voraz mantido na coleira por Velisar.' },
    { id: 'incinerado_as7', name: 'Incinerado', vd: 60, element: 'energia', elements: ['energia', 'sangue'], source: 'as7', size: 'Médio', move: '9m', pv: 100, def: 21, attrs: { agi: 3, for: 3, int: 0, pre: 0, vig: 2 }, presenca: 'DT 19 (3d6 mental)', resistances: 'Imune a Fogo · RD 5, Sangue 10, Energia 20 · Vuln. Conhecimento', attacks: 'Disparo de Labaredas +10 x2 (2d8+5 fogo + chamas)', abilityDetails: [
      { name: 'Combustão Caótica', desc: 'Perde 10 PV/turno; quando machucado, ganha 2 ações padrões por turno.' },
      { name: 'Instabilidade Ígnea', desc: 'Ao chegar a 0 PV, explode em raio de 6m causando 5d10 (Energia/mental) e chamas (Ref DT 19).' }
    ], desc: 'Cadáver em combustão perpétua pelo caos da Energia e dor do Sangue.' },
    { id: 'strzyga_as7', name: 'Strzyga', vd: 120, element: 'sangue', elements: ['sangue', 'morte'], source: 'as7', size: 'Médio', move: '9m (Voo 12m)', pv: 240, def: 28, attrs: { agi: 3, for: 2, int: 3, pre: 4, vig: 2 }, presenca: 'DT 23 (4d6 mental)', resistances: 'RD 10, Químico e Sangue 20 · Vuln. Fogo e Morte', attacks: 'Mordida e Garras +15 x2 (4d10+10 corte)', abilityDetails: [
      { name: 'Dois Corações', desc: 'Se matar alguém e não for queimada em 1d4+3 dias, outra Strzyga nasce na sepultura mais próxima.' },
      { name: 'Quebra-Ossos', desc: 'Agarra em voo e solta o alvo de grande altura (+4d6 dano extra de queda).' },
      { name: 'Imitar Voz', desc: 'Imita voz de vítimas devoradas causando 4d6 mental (Von DT 23).' }
    ], desc: 'Ave monstruosa nascida de pessoas de dois corações.' },
    { id: 'apostata_as7', name: 'Apóstata', vd: 80, element: 'conhecimento', elements: ['conhecimento', 'morte', 'medo'], source: 'as7', size: 'Médio', move: '0m (9m exposta)', pv: 111, def: 22, attrs: { agi: 2, for: 2, int: 3, pre: 4, vig: 2 }, presenca: 'DT 20–40 (3d8–9d6 mental)', resistances: 'Imune a dano e condições atrás da parede · Vuln. Sangue', attacks: 'Flagellum +10 (6d10 mental)', abilityDetails: [
      { name: 'Mentem Corrumpere', desc: 'Infecta mentes com uma fé esquecida em 4 estágios (Vontade diária DT 20+dias).' },
      { name: 'Murus Idolorum', desc: 'Atravessar sua parede de ídolos causa 20d12 Conhecimento (0 PV = inexistido).' },
      { name: 'Ritos & Enigma de Medo', desc: 'Escala de VD 80 até VD 320 (PV 777, Def 55) conforme seus 3 Ritos são concluídos; interromper um rito a expõe por 3 rodadas.' }
    ], desc: 'Entidade oculta atrás de uma parede de ídolos esquecidos (VD 80–320).' }
  );

  // =========================================================================
  // ARQUIVOS SECRETOS #09 — A HISTÓRIA DOS HELL HUNTERS E SEUS DESAFIOS
  // =========================================================================

  // 1. Origens AS#09
  D.ORIGENS.push(
    {
      id: 'treinado_hell_hunters',
      name: 'Treinado pela Hell Hunters (AS#09)',
      skills: [],
      power: 'Resistência do Treinamento',
      desc: 'Escolha entre Luta e Fortitude (+2 PV no NEX 5% e +1 PV a cada 10% de NEX) ou Pontaria e Reflexos (+1 PE no NEX 5% e +1 PE a cada 10% de NEX).'
    },
    {
      id: 'veterano_conflito_armado',
      name: 'Veterano de Conflito Armado (AS#09)',
      skills: ['luta', 'pontaria'],
      power: 'Full Metal Jacket',
      desc: 'Quando faz um teste de Luta ou Pontaria com alguma penalidade, pode gastar 2 PE para ignorar a penalidade nesse teste.'
    }
  );

  // 2. Trilhas AS#09
  D.CLASSES.combatente.tracks.push({
    id: 'incursor',
    name: 'Incursor (AS#09)',
    abilities: {
      '10': { name: 'CQB', desc: 'Recebe treinamento em Pontaria (ou Luta, se já treinado; ou +2 em ambas). Pode gastar 1 PE para anular -5 em Pontaria contra alvo em combate corpo a corpo.' },
      '40': { name: 'Entrada Explosiva', desc: '+5 em testes para implantar/utilizar explosivos. Pode gastar 1 PE para implantar mina ou carga de arrombamento como ação de movimento.' },
      '65': { name: 'Proteger Reféns', desc: 'A até 3m de um refém protegido, gaste 2 PE (reação) para se tornar o alvo de efeito negativo; se for dano, +2 PE reduz à metade (até 3 reféns/rodada).' },
      '99': { name: 'Alvo-prioritário', desc: 'Sabe o VD de inimigos na linha de visão. Gaste 5 PE para marcar alvo-prioritário: VD 200 ou menos cai a 0 PV com qualquer dano; VD 201+ concede +5 na margem de ameaça.' }
    }
  });

  D.CLASSES.especialista.tracks.push({
    id: 'piloto_de_drone',
    name: 'Piloto de Drone (AS#09)',
    abilities: {
      '10': { name: 'Companheiro Drone', desc: 'Recebe um drone de combate tático como aliado. Se quebrar, 1 ação de interlúdio conserta (com peças) ou 2 ações adquire um novo.' },
      '40': { name: 'Protetor dos Drones', desc: 'Aplica 1 modificação no drone sem contar limite de categoria. Gaste 3 PE para evitar efeito negativo no drone.' },
      '65': { name: 'Ás dos Drones', desc: 'Aplica +2 modificações no drone (total 3) sem contar categoria. Gaste 3 PE para tentar novamente uma falha em teste do drone (1x/teste).' },
      '99': { name: 'Mestre dos Drones', desc: 'Aplica +3 modificações no drone (total 6) ou recebe um 2º drone com 3 modificações. Custo para evitar efeito negativo cai para 1 PE.' }
    }
  });

  // 3. Poderes de Combatente AS#09
  D.CLASSES.combatente.powers.push(
    { id: 'municiador_ambulante', name: 'Municiador Ambulante (AS#09)', req: 'Int 2', desc: 'Nova ação de interlúdio (municiar): prepara 1d6 pacotes de munição por ponto de INT que não ocupam espaço.' },
    { id: 'ripostar_ousado', name: 'Ripostar Ousado (AS#09)', req: 'Agi 2, treinado em Luta', desc: 'Ao ser alvo CaC, antes de saber se acertou, gaste reação especial de defesa e 2 PE para contra-atacar: +5 Defesa contra o ataque e +5 no ataque se o inimigo errar.' },
    { id: 'tatica_de_abordagem', name: 'Tática de Abordagem (AS#09)', req: 'Int 1, veterano em Tática', desc: 'Ação de interlúdio (1x/cena): teste de Tática DT 10 gera 1 dado de tática (d6) +1 por 5 pontos acima para dar +1d6 em testes, dano ou cura contra a ameaça planejada.' },
    { id: 'tiro_intuitivo', name: 'Tiro Intuitivo (AS#09)', req: 'Veterano em Pontaria', desc: 'Ao atacar à distância sem mirar, gaste 2 PE para receber +2 na margem de ameaça.' }
  );

  // 4. Itens AS#09
  D.ITEMS_CATALOG.push(
    { id: 'ariete_portatil', name: 'Aríete Portátil (AS#09)', type: 'operacional', subtype: 'operacional', cat: 1, spaces: 2, desc: 'Duas mãos. Concede +10 em testes para arrombar portas, fechaduras e barricadas.' },
    { id: 'boroscopio_articulado', name: 'Boroscópio Articulado (AS#09)', type: 'operacional', subtype: 'operacional', cat: 1, spaces: 1, desc: 'Duas mãos. Cabo flexível de 3m com câmera e visão no escuro; permite Investigação e Percepção através de frestas.' },
    { id: 'capacete_tatico', name: 'Capacete Tático (AS#09)', type: 'protecao', subtype: 'pesada', cat: 2, spaces: 1, desc: 'Proteção pesada (vestida). 25% de chance (1 em 1d4) de ignorar dano adicional de acerto crítico ou ataque furtivo.' },
    { id: 'dmr', name: 'Designated Marksman Rifle (DMR) (AS#09)', type: 'arma', subtype: 'arma_fogo_longa', prof: 'tatica', cat: 3, spaces: 3, dmg: '2d10', crit: '19/x3', range: 'Médio', dmgType: 'Balístico', desc: 'Arma de fogo tática, duas mãos, usa balas longas. Permite Ataque Furtivo até alcance médio; veterano em Pontaria que mirar recebe +5 na margem de ameaça.' },
    { id: 'drone_combate_tatico', name: 'Drone de Combate Tático (AS#09)', type: 'operacional', subtype: 'operacional', cat: 3, spaces: 2, desc: 'Duas mãos. Aliado drone (desl. 6m / voo 12m, alcance 5km) com câmera. Escolha: Atirador (+1d20 ataque; 2 PE +2d8 dano), Espião (+1d20 Inv/Perc, visão escuro; 2 PE visão térmica/rádio), Hacker (+1d20 Tec, hack wireless; 2 PE sem penalidade/3 PE evita rastreio), Inteligente (voz sem mãos; 2 PE braços 5 esp.), Médico (Medicina/+1d20; 2 PE cura 2d8+2 PV), Protetor (+5 Defesa; 2 PE +5 resistência) ou Utilitário (+1d20 perícia não-combate; 3 PE rerrola falha). Modificações adicionam +1 Cat e efeito de outro tipo (máx. IV).' },
    { id: 'escudo_balistico_led', name: 'Escudo Balístico LED (AS#09)', type: 'protecao', subtype: 'pesada', def: 2, cat: 2, spaces: 2, desc: 'Proteção pesada (1 mão). +2 Defesa e RD 10 a balístico. Movimento: cobertura leve para si e atrás (anula ao mover). Lanterna 9m (movimento ofusca 1 rodada em alcance curto).' },
    { id: 'espingarda_serrada', name: 'Espingarda Serrada (AS#09)', type: 'arma', subtype: 'arma_fogo_leve', prof: 'tatica', cat: 1, spaces: 1, dmg: '3d6', crit: '20/x3', range: 'Curto', dmgType: 'Balístico', desc: 'Arma de fogo tática, uma mão, usa cartuchos. Causa metade do dano em alcance médio ou maior.' },
    { id: 'lancador_granadas_portatil', name: 'Lançador de Granadas Portátil (AS#09)', type: 'arma', subtype: 'arma_fogo_pesada', prof: 'pesada', cat: 2, spaces: 1, dmg: '—', crit: '—', range: 'Longo', dmgType: 'Variável', desc: 'Granadeira compacta; funciona como lançador de granadas (AS#04), mas comporta apenas 1 granada por vez.' },
    { id: 'machado_tatico', name: 'Machado Tático (AS#09)', type: 'arma', subtype: 'arma_cac', prof: 'tatica', cat: 2, spaces: 1, dmg: '1d8', crit: '20/x3', range: 'Corpo a corpo / Curto', dmgType: 'Corte', agile: true, desc: 'Arma ágil de uma mão (arremessável curto). +2 em ataque ao contra-atacar; ao bloquear, gaste 2 PE e sacrifique o machado para +20 RD no bloqueio.' },
    { id: 'pistola_taser', name: 'Pistola Taser (AS#09)', type: 'arma', subtype: 'arma_disparo', prof: 'simples', cat: 2, spaces: 1, dmg: '2d6', crit: '20/x3', range: 'Curto', dmgType: 'Eletricidade', desc: 'Arma de disparo, uma mão, usa Dardos Condutores (cap. 10). Alvo atingido fica atordoado por 1 rodada (Fortitude DT Agi evita, 1x/cena por alvo).' },
    { id: 'dardos_condutores', name: 'Dardos Condutores (AS#09)', type: 'municao', subtype: 'municao', cat: 1, spaces: 1, ammoMax: 20, desc: 'Munição para Pistola Taser (pacote com 20 dardos na regra de contagem de munição).' }
  );

  // 5. Fonte e Ameaças / Membros dos Hell Hunters (AS#09)
  D.CREATURE_SOURCES.push({ id: 'as9', name: 'Arquivos Secretos #09 (Hell Hunters)' });

  D.CREATURES.push(
    {
      id: 'jason_bloom_as9', name: 'Jason Bloom', vd: 140, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 200, def: 30,
      attrs: { agi: 2, for: 3, int: 1, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 10 (Blindado)',
      attacks: 'Escudada 3d20+20 (2d8+15 impacto) · Pistola Modificada 2d20+20, crít 16 (2d10+17 balístico)',
      abilityDetails: [
        { name: 'Blindado & Treinamento Tático', desc: 'RD 10 sem penalidade de deslocamento; +5 em ataque, resistência, dano e Defesa (incluso). Faz 2 ações agredir por ação padrão.' },
        { name: 'Proteger (Reação)', desc: '1x/rodada, redireciona dano ou efeito negativo contra um aliado adjacente para si.' },
        { name: 'Atrás de Mim! & Empurrar e Atirar', desc: 'Padrão: aliados adjacentes ganham RD 10 e cobertura (+5 Defesa). Completa: carga de escudo empurra 9m e causa 4d12+24 balístico (Fort/Ref DT 22 metade).' },
        { name: 'Como Aliado', desc: '+1d20 em Fortitude. Proteção de Jason: gaste 2 PE (reação) para reduzir dano sofrido em 10.' }
      ],
      desc: 'Guardião da linha de frente dos Hell Hunters com escudo balístico e pistola modificada.'
    },
    {
      id: 'karen_brown_as9', name: 'Karen Brown', vd: 160, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 240, def: 33,
      attrs: { agi: 4, for: 2, int: 2, pre: 3, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Modificada 4d20+20, crít 14 (2d12+17 balístico) · Fuzil de Precisão 4d20+20, crít 15/x3 (3d12+17 balístico)',
      abilityDetails: [
        { name: 'Olhos de Águia & Treinamento Tático', desc: '+5 Percepção, +2 margem de ameaça à distância; 2 ações agredir por padrão.' },
        { name: 'Buscar Cobertura (Movimento)', desc: 'Percorre o dobro do deslocamento em direção a uma cobertura na linha de visão.' },
        { name: 'Fogo de Supressão (Completa)', desc: 'Prepara tiros em cone (máx. AGI tiros, 1/alvo) como reação; alvo testa Vontade DT 25 (30 se atingido) ou fica intimidado e perde a ação.' },
        { name: 'Como Aliada', desc: '+1d20 em Pontaria. Disparo de Karen: ao causar dano, gaste 2 PE para +3d6 de dano extra.' }
      ],
      desc: 'Chefe do setor de Confronto e atiradora de elite dos Hell Hunters.'
    },
    {
      id: 'troy_walker_as9', name: 'Troy Walker', vd: 140, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 180, def: 29,
      attrs: { agi: 2, for: 3, int: 1, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 5 / 10 / 15 conforme PV cai',
      attacks: 'Coronhada 3d20+20 (3d6+15 impacto) · Espingarda Modificada 2d20+20, crít 18/x3 (4d6+17 balístico)',
      abilityDetails: [
        { name: 'Adrenalina de Pancadaria', desc: '135–90 PV: RD 5 e +5 dano; 90–45 PV: RD 10 e +10 dano; 45–0 PV: RD 15 e +15 dano. Pé na Porta: +4d8 dano em objetos.' },
        { name: 'Revidar (Reação)', desc: '1x/rodada, apara ataque CaC com teste oposto e causa seu dano CaC se vencer.' },
        { name: 'Pra Cima Deles! (Padrão)', desc: 'Ataque ousado: se acertar, causa dano máximo; se errar, sofre -10 na Defesa por 1 rodada.' },
        { name: 'Como Aliado', desc: '+1d20 em Luta. Investida do Troy: ao atacar, gaste 5 PE (reação) para fazer um ataque adicional.' }
      ],
      desc: 'Especialista em combate de curto alcance, impetuoso e implacável.'
    },
    {
      id: 'roy_stevens_as9', name: 'Roy Stevens', vd: 160, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 250, def: 32,
      attrs: { agi: 2, for: 3, int: 3, pre: 4, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Modificada 2d20+20, crít 14 (2d8+17 balístico) · Submetralhadora 2d20+20, crít 17/x3 (3d6+17 balístico)',
      abilityDetails: [
        { name: 'Técnicas de Resgate & Treinamento Tático', desc: 'Carrega até 2 corpos sem penalidade de deslocamento; 2 ações agredir por padrão.' },
        { name: 'Ao Resgate & Prestar Socorro', desc: 'Movimento: dobro do deslocamento até aliado ferido. Padrão: cura 3d10 PV ou remove 1 condição negativa (exceto morrendo).' },
        { name: 'Como Aliado', desc: 'Treinado em Medicina (ou +1d20 se já treinado). Medicina do Roy: cura 3d10 PV ou remove 1 condição negativa (exceto morrendo) adjacente.' }
      ],
      desc: 'Chefe do setor Médico dos Hell Hunters, cirurgião e combatente frio.'
    },
    {
      id: 'stella_green_as9', name: 'Stella Green', vd: 140, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 190, def: 29,
      attrs: { agi: 3, for: 2, int: 3, pre: 2, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Modificada 3d20+20, crít 16 (2d10+17 balístico) · Fuzil de Assalto 3d20+20, crít 17/x3 (2d12+17 balístico)',
      abilityDetails: [
        { name: 'Por Água, Céu e Terra', desc: 'Sabe pilotar praticamente qualquer veículo humano; 2 ações agredir por padrão.' },
        { name: 'Direção Defensiva / Ofensiva & Conserto', desc: '+1d20+5 em testes para proteger ou atacar com veículo; Padrão conserta objeto danificado até o fim da cena.' },
        { name: 'Como Aliada', desc: '+1d20 em Pilotagem. Direção da Stella: ao falhar em Pilotagem, gaste 2 PE para tentar novamente.' }
      ],
      desc: 'Piloto principal e mecânica especializada dos Hell Hunters.'
    },
    {
      id: 'arnold_strolley_as9', name: 'Arnold Strolley', vd: 140, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 200, def: 30,
      attrs: { agi: 2, for: 2, int: 4, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 5 Eletricidade, Fogo, Frio e Químico',
      attacks: 'Pistola Modificada 2d20+20, crít 16 (2d10+17 balístico) · Metralhadora 2d20+20, crít 17/x3 (3d12+17 balístico)',
      abilityDetails: [
        { name: 'Quimicamente Alterado', desc: 'RD 5 contra eletricidade, fogo, frio e químico; 2 ações agredir por padrão.' },
        { name: 'Arsenal de Granadas (1x/cena cada)', desc: 'Flashbang (atordoado Fort DT 23), Fragmentação (8d6 perfuração Ref DT 23), Gás Lacrimogêneo (4d6 químico + asfixiado/enjoado Fort DT 23) e Incendiária (6d6 fogo + chamas Ref DT 23).' },
        { name: 'Como Aliado', desc: '+1d20 em testes envolvendo explosivos. Explosão do Arnold: 1x/cena gaste 2 PE para receber 1 explosivo à escolha.' }
      ],
      desc: 'Chefe do Almoxarifado, engenheiro químico e especialista em explosivos.'
    },
    {
      id: 'chloe_grey_as9', name: 'Chloe Grey', vd: 140, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 170, def: 29,
      attrs: { agi: 3, for: 2, int: 3, pre: 3, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Combate Desarmado 3d20+20 (2d6+15 impacto) · Pistola Modificada 3d20+20, crít 16 (2d10+17 balístico)',
      abilityDetails: [
        { name: 'Braço Amputado & Superação', desc: '-1d20 quando a falta de um braço atrapalha (sem penalidade em ataques e resistências).' },
        { name: 'Tocada pela Morte & Olhos para Documentos', desc: 'Conjura Nuvem de Cinzas (Morte 1, DT 21) sem gastar PE (limite 6 PE). Reação: 2 tentativas em pistas de documentos.' },
        { name: 'Como Aliada', desc: '+1d20 em Investigação. Morte em Chloe: pode conjurar Nuvem de Cinzas (ou -1 PE se já conhecer).' }
      ],
      desc: 'Gestora logística, ex-detetive e sobrevivente da Mansão Leone tocada pela Morte.'
    },
    {
      id: 'ryder_staten_as9', name: 'Ryder Staten', vd: 200, element: 'realidade', elements: ['realidade'], source: 'as9',
      size: 'Médio', move: '9m', pv: 320, def: 34,
      attrs: { agi: 4, for: 3, int: 2, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Modificada 4d20+25, crít 14 (2d10+22 balístico) · Fuzil de Assalto 4d20+25, crít 17/x3 (3d10+22 balístico)',
      abilityDetails: [
        { name: 'Treinamento Tático Superior', desc: '+5 em ataque, resistência, dano e Defesa (incluso); faz 3 ações agredir por ação padrão.' },
        { name: 'Cuidado! (Reação)', desc: '1x/rodada, quando aliado em alcance médio falha em teste, Ryder faz o mesmo teste e converte em sucesso se passar.' },
        { name: 'Formação! & Vai, Vai, Vai!', desc: 'Movimento (Formação): Cunha (+5 atq/Def), Coluna (+3m desl/+5 Furt.) ou Linha (+5 atq/dano). Padrão: Granada Fragmentação (8d6 Ref DT 23) ou acelera aliados em 9m.' },
        { name: 'Como Aliado', desc: '+1d20 em 2 perícias à escolha na missão. Comando de Ryder: movimento + 2 PE para usar Formação!.' }
      ],
      desc: 'Fundador, líder e chefe de Inteligência dos Hell Hunters.'
    }
  );

})();

// ============================================================================
// AMEAÇAS COMPLETAS — ARQUIVOS SECRETOS #01, #04 E #05 (ALHEIOS/TRANSMISSÃO)
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D || !Array.isArray(D.CREATURES)) return;

  const EXTRA_CREATURES = [
    // --- ARQUIVOS SECRETOS #01 (TRANSTORNADOS & HEXATOMBE) ---
    {
      id: 'assecla_as1', name: 'Assecla (Transtornado)', vd: 40, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 30, def: 18,
      attrs: { agi: 1, for: 2, int: 2, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Corrente Farpada 2d20+5, crít 19 (1d8+10 corte)',
      abilityDetails: [
        { name: 'Corrente Farpada', desc: 'Alcance de 3m; fornece +2 em testes para desarmar e derrubar.' },
        { name: 'Rituais (DT 15, até 3 PE)', desc: 'Conjura Armadura de Sangue (+5 Defesa até o fim da cena) e Esfolar Discente (explosão 6m em alcance médio, 5d4+5 corte + sangrando, Ref DT 15 reduz à metade e evita condição).' }
      ],
      desc: 'Membro iniciante dos Transtornados armado com corrente farpada e rituais de Sangue.'
    },
    {
      id: 'investido_transtornado_as1', name: 'Investido (Transtornado)', vd: 80, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 90, def: 23,
      attrs: { agi: 1, for: 3, int: 2, pre: 2, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Cutelo CaC x2: 4d20+15, crít x3 (1d6+15 corte)',
      abilityDetails: [
        { name: 'Rituais (DT 20, até 6 PE)', desc: 'Armadura de Sangue Discente (+10 Defesa e RD 5 balístico/corte/impacto/perfuração), Descarnar Discente (toque, 10d8 metade corte/metade Sangue + hemorragia 4d8/turno, Fort DT 20), Esfolar Discente (5d4+5 corte + sangrando, Ref DT 20) e Transfusão Vital (perde até 50 PV para curar aliado).' }
      ],
      desc: 'Cultista veterano dos Transtornados focado em retalhamento e rituais de Sangue.'
    },
    {
      id: 'apostolo_sangue_as1', name: 'Apóstolo do Sangue', vd: 200, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 300, def: 30,
      attrs: { agi: 2, for: 4, int: 2, pre: 3, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Marreta Sanguinária CaC x2: 4d20+20, crít x4 (4d10+30 impacto/perfuração/Sangue)',
      abilityDetails: [
        { name: 'Marreta Transtornada', desc: 'Em acerto crítico, quebra um osso do alvo, deixando-o fraco (ou debilitado se já estiver fraco) até cuidados prolongados em interlúdio (Fort DT 29 evita).' },
        { name: 'Rituais Acelerados (Livre, 1x/rodada)', desc: 'Muda a execução de um ritual (ação completa ou menor) para ação livre.' },
        { name: 'Rituais (DT 29, até 10 PE)', desc: 'Armadura de Sangue Discente, Descarnar Discente (10d8 + hemorragia 4d8), Esfolar Verdadeiro (10d4+10 corte + sangrando em alcance longo), Hemofagia Discente (+6d6 Sangue e cura metade do dano total), Transfusão Vital e Vomitar Pestes Discente (enxame 5d12 Sangue + agarrado).' }
      ],
      desc: 'Líder fanático dos Transtornados capaz de acelerar rituais devastadores em combate.'
    },
    {
      id: 'giovanni_opspor_as1', name: 'Giovanni Opspor', vd: 80, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 70, def: 23,
      attrs: { agi: 2, for: 1, int: 4, pre: 3, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Revólver Curto x2: 2d20+5, crít 19 (2d6+10 balístico) · Faca CaC: 2d20+5, crít 19 (1d4+10 perfuração)',
      abilityDetails: [
        { name: 'Rituais (DT 20, até 6 PE)', desc: 'Distorcer Aparência (+10 Enganação disfarce, Von DT 20), Esconder dos Olhos (invisível e +15 Furtividade), Espelho (cópia de carne e sangue, Intuição/Ocultismo/Percepção/Von DT 20 identifica), Fortalecimento Sensorial Discente (+1d20 em Investigação/Luta/Percepção/Pontaria e -1d20 contra ele) e Terceiro Olho.' }
      ],
      desc: 'Estrategista manipulador ligado aos Transtornados no Hexatombe.'
    },
    {
      id: 'mosto_as1', name: 'Mosto', vd: 60, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 100, def: 20,
      attrs: { agi: 1, for: 4, int: 1, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Cutelo CaC: 4d20+10, crít 19/x3 (1d6+10 corte) · Desarmado CaC: 4d20+10 (1d4+10 impacto)',
      abilityDetails: [
        { name: 'Rosto Desfigurado', desc: 'Se o saco que cobre seu rosto for retirado, fica furioso (+1d8 nas rolagens de dano e libera Trocação Justa).' },
        { name: 'Surra Brutal (Completa)', desc: 'Faz dois ataques (cutelo e desarmado), mas abre a guarda e não pode bloquear até seu próximo turno.' },
        { name: 'Trocação Justa (Completa)', desc: 'Se o alvo retrucar, ambos rolam dano CaC alternadamente sem bloqueio até alguém cair ou recuar; se tentar defender, Fort DT 20 (passa: 1d6+10; falha: 1d6+1d4+20).' }
      ],
      desc: 'Brutamontes encapuzado dos Transtornados obcecado por trocação franca.'
    },
    {
      id: 'tarrafa_as1', name: 'Tarrafa', vd: 60, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 80, def: 21,
      attrs: { agi: 3, for: 2, int: 1, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'RD 5 (quando machucado)',
      attacks: 'Arpão do Pescador (Curto): 3d20+10, crít x3 (1d6+10 perfuração + 1d6 Sangue) · Faca CaC x2: 3d20+10, crít 19 (1d4+10 perfuração)',
      abilityDetails: [
        { name: 'Perfuração Permanente', desc: 'Ao acertar o arpão, o alvo fica lento até gastar ação padrão e passar em Atletismo ou Luta (DT 20) para removê-lo.' },
        { name: 'Prazer na Dor', desc: 'Enquanto estiver machucado, recebe resistência a dano 5.' },
        { name: 'Engolir Metal (Padrão)', desc: 'Engole objeto de metal Pequeno ou menor: perde 1d6 PV e recebe +2 em testes de FOR e AGI (acumula até 3 itens).' }
      ],
      desc: 'Transtornado sádico que engole lâminas e caça suas presas com um arpão.'
    },
    {
      id: 'carrara_as1', name: 'Carrara', vd: 60, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 70, def: 18,
      attrs: { agi: 2, for: 1, int: 2, pre: 2, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Soco com Pregos CaC x2: 1d20+10 (1d4+10 impacto) · Pregador Pneumático Curto x2: 2d20+10, crít x4 (3d4+10 perfuração + 1d6 Sangue)',
      abilityDetails: [
        { name: 'Sangue Maldito', desc: 'Qualquer munição banhada em seu sangue causa +1d6 de dano de Sangue uma única vez.' },
        { name: 'Pregos de Sangue (Completa)', desc: 'Remove pregos do próprio corpo e recarrega seu pregador pneumático para aplicar Sangue Maldito.' }
      ],
      desc: 'Transtornado de meia-idade com pregos cravados no crânio, pescoço e braços.'
    },
    {
      id: 'nando_salles_as1', name: 'Nando Salles', vd: 20, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 35, def: 16,
      attrs: { agi: 2, for: 1, int: 2, pre: 2, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Curto: 2d20+5, crít 18 (1d12+5 balístico)',
      abilityDetails: [
        { name: 'Arrogância Diabólica (Completa)', desc: 'Em alcance longo, alvo faz Vontade DT 25: se falhar, executa uma ação imprudente no próximo turno; se recusar, sofre 2d6 de dano mental inevitável.' }
      ],
      desc: 'Sacrifício original dos Transtornados, influenciador cínico marcado pela Coroa de Espinhos.'
    },
    {
      id: 'anulado_as1', name: 'Anulado', vd: 100, element: 'sangue', elements: ['sangue'], source: 'as1',
      size: 'Médio', move: '9m', pv: 190, def: 25,
      attrs: { agi: 2, for: 3, int: 1, pre: 1, vig: 3 },
      presenca: 'DT 20 (4d6 mental) · NEX 45%+ imune', resistances: 'Nenhuma listada',
      attacks: 'Braços Grotescos CaC x2: 3d20+15 (1d8+10 impacto) · Mordida Asquerosa CaC: 3d20+15 (1d10+10 Sangue)',
      abilityDetails: [
        { name: 'Corpo Oscilante', desc: 'Na primeira vez que um ser olhar diretamente para o Anulado, sofre 2d6 de dano mental. Agir sem olhar evita o dano, mas impõe –1d20 nos testes.' },
        { name: 'Golpes Anulados', desc: 'Pode distribuir seus ataques em até três alvos diferentes.' },
        { name: 'Quero o Seu Corpo', desc: 'Quem errar um ataque contra ele faz Reflexos DT 25 ou fica agarrado. No início do turno do Anulado, o ser agarrado sofre 4d10 de Sangue e o Anulado cura metade do dano.' }
      ],
      desc: 'Aberração de Sangue instável que suga órgãos de quem erra seus golpes.'
    },
    {
      id: 'cleo_brisa_as1', name: 'Cleo Brisa', vd: 60, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 80, def: 20,
      attrs: { agi: 2, for: 2, int: 2, pre: 2, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Curto x2: 2d20+10, crít 18 (1d12+10 balístico) · Pé de Cabra CaC x2: 2d20+10 (1d8+10 impacto)',
      abilityDetails: [
        { name: 'Empurrar e Atirar (Completa)', desc: 'Empurra o alvo 3m com o pé de cabra (Fort DT 20 evita) e dispara com a pistola; se empurrar, recebe +1d20 no ataque e +1d12 de dano.' }
      ],
      desc: 'Policial de Inquisidor do Vale capturada e forçada a integrar os Transtornados.'
    },
    {
      id: 'cristino_as1', name: 'Cristino', vd: 180, element: 'realidade', elements: ['realidade'], source: 'as1',
      size: 'Médio', move: '9m', pv: 240, def: 36,
      attrs: { agi: 3, for: 3, int: 2, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Peixeira CaC x2: 3d20+20, crít 19 (3d8+30 corte) · Coronha CaC x2: 3d20+20, crít x3 (3d6+30 perfuração) · Espingarda Curto x2: 3d20+20, crít x3 (4d6+30 balístico)',
      abilityDetails: [
        { name: 'Combinação Cruel', desc: 'Pode fazer dois ataques por rodada combinando tipos diferentes (ex.: tiro de espingarda e coronhada).' },
        { name: 'Luzernas (Padrão)', desc: 'Posiciona lamparina que ilumina em alcance curto (percebe automaticamente quem estiver na luz). Atirar nela explode em 6d6 fogo + em chamas (Ref DT 28 reduz à metade e evita condição).' },
        { name: 'Emboscada do Cangaço (Completa)', desc: 'Escondido (Percepção DT 30), se ninguém notar, faz 2 tiros de espingarda + 1 coronhada com alvos desprevenidos e sem reações.' }
      ],
      desc: 'Cangaceiro enigmático e implacável que caça o Quibungo na Coroa de Espinhos.'
    },

    // --- ARQUIVOS SECRETOS #04 (PRODUÇÃO DO ANFITRIÃO & SIMULACRO) ---
    {
      id: 'assistente_producao_as4', name: 'Assistente de Produção', vd: 40, element: 'realidade', elements: ['realidade'], source: 'as4',
      size: 'Médio', move: '9m', pv: 20, def: 14,
      attrs: { agi: 1, for: 1, int: 3, pre: 2, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pancada CaC: 1d20+5 (1d4+5 impacto) · Pistola Curto: 1d20+5, crít 18 (1d12+5 balístico)',
      abilityDetails: [
        { name: 'Máscara de Gás', desc: '+10 em testes de Fortitude contra efeitos que dependam de respiração.' },
        { name: 'Rituais (DT 15, até 3 PE)', desc: 'Amaldiçoar Tecnologia (adiciona 1 modificação), Coincidência Forçada (+2 em perícias) e Eletrocussão (3d6 eletricidade + vulnerável 1 rodada, dobro em eletrônicos).' }
      ],
      desc: 'Técnico da Produção do Anfitrião especializado em suporte tecnológico e Energia.'
    },
    {
      id: 'produtor_as4', name: 'Produtor', vd: 80, element: 'realidade', elements: ['realidade'], source: 'as4',
      size: 'Médio', move: '9m', pv: 100, def: 20,
      attrs: { agi: 2, for: 2, int: 2, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Tela de Ruído Discente (60 PV temp. ou RD 30 reação, 3x/cena)',
      attacks: 'Martelo Meteoro USB CaC x2: 2d20+10, crít x3 (1d12+10 impacto ou Energia)',
      abilityDetails: [
        { name: 'Martelo Meteoro USB', desc: 'Celular com cabo USB usado como arma com alcance CaC de 6m e +2 em manobras de combate.' },
        { name: 'Máscara de Gás', desc: '+10 em testes de Fortitude contra efeitos respiratórios.' },
        { name: 'Rituais (DT 20, até 6 PE)', desc: 'Chamas do Caos (Chamejar +1d6 fogo), Eletrocussão Discente (6d6 Energia em linha de 30m, Fort metade) e Tela de Ruído Discente.' }
      ],
      desc: 'Operador de campo da Produção do Anfitrião equipado com armamento improvisado de Energia.'
    },
    {
      id: 'diretor_as4', name: 'Diretor', vd: 200, element: 'realidade', elements: ['realidade'], source: 'as4',
      size: 'Médio', move: '9m', pv: 280, def: 28,
      attrs: { agi: 3, for: 3, int: 3, pre: 4, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Tela de Ruído Discente (60 PV temp. ou RD 30 reação, 3x/cena)',
      attacks: 'Murro Eletrificado CaC x3: 3d20+20 (4d8+20 eletricidade) · Carga Eletrificada Curto x3: 3d20+20 (4d8+20 eletricidade)',
      abilityDetails: [
        { name: 'Máscara de Gás', desc: '+10 em testes de Fortitude contra efeitos respiratórios.' },
        { name: 'Rituais (DT 29, até 10 PE)', desc: 'Coincidência Forçada Verdadeiro (+5 perícias para aliados), Dissonância Acústica (surdos e impede rituais em 6m), Eletrocussão Verdadeiro (8d6 Energia em alvos à escolha), Salto Fantasma e Tela de Ruído Discente.' }
      ],
      desc: 'Comandante de espetáculos mortais dentro de um covil da Produção do Anfitrião.'
    },
    {
      id: 'simulacro_as4', name: 'Simulacro (Troyan)', vd: 32, element: 'energia', elements: ['energia', 'conhecimento'], source: 'as4',
      size: 'Minúsculo', move: '0m', pv: 70, def: 10,
      attrs: { agi: 1, for: 0, int: 1, pre: 1, vig: 1 },
      presenca: 'DT 15 (2d6 mental) · NEX 30%+ imune', resistances: 'Imune a dano (exceto Conhecimento) · Vulnerável a Conhecimento',
      attacks: 'Perturbação Digital (Padrão): 2d6 mental (Von DT 3d10 metade)',
      abilityDetails: [
        { name: 'Forma Evolutiva', desc: 'Evolui conforme a história: Krypto (VD 64, 100 PV, Def 20, Pequeno, 3d6 mental DT 4d10), Vvorm (VD 128, 200 PV, Def 30, Médio, 4d6 mental DT 5d10) e Botnetz (VD 256, 500 PV, Def 40, Grande, 6d8 mental DT 6d10).' },
        { name: 'Intangibilidade Digital', desc: 'Incorpóreo e intangível; só é afetado por efeitos de Conhecimento. Detectar em aparelhos exige Ocultismo (DT 4d10).' },
        { name: 'Saltar (Movimento)', desc: 'Teleporta-se para outro aparelho eletrônico em alcance curto (médio/longo/extremo ao evoluir).' },
        { name: 'Exorcismo Digital', desc: 'Exige 2 personagens treinados em Ocultismo ou Religião e nenhum outro aparelho ligado; teste estendido de Ocultismo (DT 4d10, 3 sucessos).' }
      ],
      desc: 'Vírus paranormal que habita dispositivos eletrônicos e drena a sanidade através das telas.'
    },

    // --- ARQUIVOS SECRETOS #05 (ALHEIOS / TRANSMISSÃO) ---
    {
      id: 'hospedeiro_parasitado_as5', name: 'Hospedeiro Parasitado', vd: 20, element: 'realidade', elements: ['realidade'], source: 'as5',
      size: 'Médio', move: '9m', pv: 10, def: 15,
      attrs: { agi: 1, for: 1, int: 1, pre: 1, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pancada CaC: 1d20+5 (1d4+5 impacto)',
      abilityDetails: [
        { name: 'Parasitado', desc: 'Infectado por um interflorado (sangue verde ácido, daltonismo, pisca um olho de cada vez). Expelir sem matar exige choque térmico forte sem deixá-lo consciente/ameaçado, ou o parasita aflora.' }
      ],
      desc: 'Pessoa viva hospedando um interflorado em seu cérebro e coluna vertebral.'
    },
    {
      id: 'hospedeiro_aflorado_as5', name: 'Hospedeiro Aflorado', vd: 60, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 100, def: 25,
      attrs: { agi: 2, for: 2, int: 1, pre: 2, vig: 3 },
      presenca: 'DT 19 (3d6 mental) · NEX 35%+ imune', resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração · RD 10 Conhecimento/Energia/Químico · Vulnerável a Fogo/Frio/Sangue',
      attacks: 'Pancada CaC x2: 2d20+10 (1d6+5 impacto + 2d6 químico)',
      abilityDetails: [
        { name: 'Aflorado', desc: 'Cadáver controlado pelo interflorado em estado agressivo; matar o corpo mata o parasita.' },
        { name: 'Disparada Errante (Movimento)', desc: 'Corre o dobro do deslocamento, mas precisa passar em Acrobacia DT 20 ou fica caído.' },
        { name: 'Guincho Gutural (Padrão)', desc: '5d10 (metade Conhecimento, metade Energia) em 9m de raio. Reação tapar ouvidos reduz à metade e deixa surdo 1 rodada (senão dano inteiro + surdo 1d4+1 rodadas).' }
      ],
      desc: 'Cadáver reanimado violentamente pela eclosão parcial de um interflorado.'
    },
    {
      id: 'interflorado_as5', name: 'Interflorado', vd: 40, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Pequeno', move: '9m', pv: 70, def: 19,
      attrs: { agi: 2, for: 2, int: 1, pre: 1, vig: 1 },
      presenca: 'DT 15 (2d8 mental) · NEX 30%+ imune', resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração · RD 10 Conhecimento/Energia/Químico · Vulnerável a Fogo/Frio/Sangue',
      attacks: 'Investida Sufocante (Completa): manobra agarrar 2d20+10 (deixa agarrado, cego, surdo e asfixiado)',
      abilityDetails: [
        { name: 'Contorcer Perturbador (Movimento)', desc: '2d8 mental + apavorado e trêmulo até fim da cena (Von DT 15 reduz à metade e muda para abalado).' },
        { name: 'Guincho Gutural (Padrão)', desc: '5d10 (metade Conhecimento/Energia) em 9m; tapar ouvidos como reação reduz à metade.' },
        { name: 'Incubar (Completa, 1x/dia)', desc: 'Incuba 1 ovo no hospedeiro (limite 2d4 ovos; cada ovo reduz SAN máx. em 1d6 permanente; ao atingir limite ou SAN 0, ovos eclodem matando-o).' }
      ],
      desc: 'Alheio parasita verde-musgo que invade cérebros e incuba ovas letais.'
    },
    {
      id: 'fummu_as5', name: 'Fummu', vd: 100, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 200, def: 25,
      attrs: { agi: 3, for: 2, int: 2, pre: 2, vig: 2 },
      presenca: 'DT 21 (4d6 mental) · NEX 45%+ imune', resistances: 'Imune a Fogo · RD 10 Balístico/Corte/Impacto/Perfuração · RD 20 Conhecimento/Energia/Químico · Vulnerável a Sangue',
      attacks: 'Toque Ácido CaC x2: 3d20+15 (2d10+10 químico)',
      abilityDetails: [
        { name: 'Camuflagem Alheia', desc: 'Invisível (camuflagem total, +15 Furtividade, +2d20 contra não-cegos). Gás ou fumaça no ambiente remove a invisibilidade (vira camuflagem leve).' },
        { name: 'Chamas Ferventes', desc: 'Qualquer ser agarrando Fummu sofre 2d10 de dano de fogo por rodada.' },
        { name: 'Cintilação Estelar (Movimento)', desc: '1x/rodada, se não agarrado, teleporta-se para espaço desocupado em 9m.' },
        { name: 'Acionar Explosão & Chama Viridente (Padrão)', desc: 'Detona objetos inflamáveis em alcance médio (2d6+ fogo, Ref DT 4d10) ou projeta chama verde de 4d10+20 fogo + em chamas (Ref DT 21).' }
      ],
      desc: 'Alheio camuflado pirocinético cercado por fumaça esverdeada e odor de enxofre.'
    },
    {
      id: 'doppelganger_civil_as5', name: 'Doppelganger Civil', vd: 20, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 14, def: 14,
      attrs: { agi: 1, for: 1, int: 3, pre: 2, vig: 1 },
      presenca: 'DT 15 (1d6 mental) · NEX 20%+ imune', resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração · RD 10 Conhecimento/Energia · Vulnerável a Sangue',
      attacks: 'Pancada CaC: 1d20+5 (1d4+2 impacto) · Pistola de Plasma Curto: 1d20+5, crít 18 (2d6+2 Energia)',
      abilityDetails: [
        { name: 'Disfarce Alheio & Somos Todos Um', desc: 'Rola 2x em Enganação ficando com o melhor resultado; sabe a posição de outros Doppelgangers.' },
        { name: 'Assumir Forma Monstruosa (Movimento)', desc: 'Recebe +10 PV máx./atuais, +2 Defesa, +5 em testes e rolagens de dano, e +2 em DTs.' }
      ],
      desc: 'Alheio infiltrador que imita com falhas robóticas a fisionomia de um civil morto.'
    },
    {
      id: 'doppelganger_combatente_as5', name: 'Doppelganger Combatente', vd: 60, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 70, def: 19,
      attrs: { agi: 2, for: 2, int: 3, pre: 2, vig: 1 },
      presenca: 'DT 20 (3d6 mental) · NEX 35%+ imune', resistances: 'RD 10 Balístico/Corte/Impacto/Perfuração · RD 20 Conhecimento/Energia · Vulnerável a Sangue',
      attacks: 'Pancada CaC x2: 2d20+10 (1d10+5 impacto) · Pistola de Plasma Curto x2: 2d20+10, crít 18 (2d6+5 Energia)',
      abilityDetails: [
        { name: 'Close Quarter Combat', desc: '+1d20 em ataques CaC (inclusive com armas à distância) e manobras; mira, recarrega e saca como ação livre.' },
        { name: 'Especialista em Manobras & Proteger', desc: 'Livre (1x/rodada): ao acertar desarmado, tenta agarrar/derrubar/desarmar (2d20+12). Reação: absorve dano/efeito direcionado a aliado adjacente.' },
        { name: 'Assumir Forma Monstruosa (Movimento)', desc: 'Recebe +10 PV, +2 Defesa, +5 testes/dano e +2 DT.' }
      ],
      desc: 'Alheio tático treinado para combate em espaços fechados e proteção de aliados.'
    },
    {
      id: 'doppelganger_cultista_as5', name: 'Doppelganger Cultista', vd: 160, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 240, def: 28,
      attrs: { agi: 3, for: 2, int: 3, pre: 4, vig: 2 },
      presenca: 'DT 25 (4d8 mental) · NEX 55%+ imune', resistances: 'RD 10 Balístico/Corte/Impacto/Perfuração · RD 20 Conhecimento/Energia · Vulnerável a Sangue · Tela de Ruído Discente',
      attacks: 'Pancada CaC x2: 2d20+10 (1d4+5 impacto) · Pistola de Plasma Curto x2: 3d20+10, crít 18 (2d6+10 Energia)',
      abilityDetails: [
        { name: 'Rituais (DT 23, até 6 PE)', desc: 'Enfeitiçar (Discente), Invadir Mente Discente (10d6 Conhecimento + atordoado), Perturbação Discente e Tela de Ruído Discente (60 PV temp. ou RD 30 reação, 3x/cena).' },
        { name: 'Assumir Forma Monstruosa (Movimento)', desc: 'Recebe +10 PV, +2 Defesa, +5 testes/dano e +2 DT.' }
      ],
      desc: 'Alheio que mimetiza um ocultista experiente para conjurar rituais de Conhecimento e Energia.'
    },
    {
      id: 'bilu_as5', name: 'Bilu', vd: 42, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 42, def: 12,
      attrs: { agi: 3, for: 2, int: 3, pre: 4, vig: 2 },
      presenca: 'DT 15 (1d4 mental) · NEX 30%+ imune', resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração · RD 10 Conhecimento/Energia/Químico · Vulnerável a Sangue',
      attacks: 'Fala Enigmática (Padrão): 3d6 mental + frustrado (Von DT 15) · Embaralhamento Mental (Reação): 4d10 mental + esmorecido (Von DT 20)',
      abilityDetails: [
        { name: 'Até Breve (Reação)', desc: 'Se ficar machucado, teleporta-se para um espaço extradimensional.' },
        { name: 'Comer Cimento & Salto para a Frente (Movimento)', desc: 'Come cimento adjacente para recuperar 10 PV, ou salta até 12m (revelar-se pela 1ª vez causa 4d4 mental + abalado, Von DT 15).' },
        { name: 'Luz Própria (Padrão)', desc: 'Liga/desliga todos os eletrônicos em 9m de raio ou emite luz verde.' }
      ],
      desc: 'Alheio carismático e não hostil que busca diálogo, mas revida com ondas neurais se ameaçado.'
    },
    {
      id: 'rastropoda_as5', name: 'Rastropoda', vd: 140, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '12m', pv: 200, def: 31,
      attrs: { agi: 2, for: 2, int: 1, pre: 3, vig: 4 },
      presenca: 'DT 24 (4d8 mental) · NEX 50%+ imune', resistances: 'Imune a gases · RD 10 Balístico/Corte/Impacto/Perfuração · RD 20 Conhecimento/Energia/Fogo/Químico · Vulnerável a Sangue',
      attacks: 'Toque Ácido CaC x2: 2d20+15 (5d8+15 químico) · Gosma Plasmática Curto x2: 2d20+15 (4d10+15 Energia)',
      abilityDetails: [
        { name: 'Camuflagem Alheia & Ácidos Ferventes', desc: 'Invisível (+15 Furtividade, +2d20 contra não-cegos), mas visível em câmeras digitais. Agarrar ou tocá-lo causa 2d10 químico/rodada.' },
        { name: 'Agarrão Corrosivo & Rastro Pestilento (Livre)', desc: 'Ao acertar toque ácido, agarra (2d20+17; 2d10 químico/rodada). Ao mover-se, deixa rastro ácido (2d10 químico, Ref DT 24).' },
        { name: 'Fumocinese & Telecinese de Plasma (Padrão)', desc: 'Absorve gases em 9m e libera gás alucinógeno (4d8 SAN + confuso, Fort DT 24) ou move alvos/objetos a 6m/rodada (Von DT 24).' }
      ],
      desc: 'Alheio camuflado corrosivo responsável por abduções e manipulação de gases tóxicos.'
    },
    {
      id: 'memofligico_as5', name: 'Memoflígico', vd: 200, element: 'energia', elements: ['conhecimento', 'energia'], source: 'as5',
      size: 'Médio', move: '9m', pv: 400, def: 38,
      attrs: { agi: 3, for: 0, int: 3, pre: 4, vig: 2 },
      presenca: 'DT 29 (6d6 mental) · NEX 65%+ imune', resistances: 'Incorpóreo · RD 10 Balístico/Corte/Impacto/Perfuração · RD 20 Conhecimento/Energia · Vulnerável a Sangue',
      attacks: 'Toque Psicônico CaC x2: 3d20+25 (6d6 mental) · Raio Psicônico Curto x2: 3d20+25 (6d6 mental)',
      abilityDetails: [
        { name: 'Incorporeidade & Camuflagem Alheia', desc: 'Invisível e incorpóreo (só afetado por itens amaldiçoados, rituais ou seres incorpóreos; usa AGI nos ataques).' },
        { name: 'Círculo de Transmissão', desc: 'Aprisionado em um círculo de eletrônicos funcionando (10m de raio), perde a invisibilidade e a incorporeidade.' },
        { name: 'Teletransporte & Manipulação Psicônica', desc: 'Movimento: teleporta-se 18m se incorpóreo/invisível. Padrão: 8 efeitos mentais (6d6 mental + alquebrado/cego e surdo/apavorado/confuso/esmorecido/pasmo/–5 Vontade, Von DT 29).' }
      ],
      desc: 'Alheio psicônico incorpóreo que explora memórias e traumas através de sinais eletrônicos.'
    }
  ];

  const existingIds = new Set(D.CREATURES.map(c => c.id));
  for (const c of EXTRA_CREATURES) {
    if (!existingIds.has(c.id)) {
      D.CREATURES.push(c);
      existingIds.add(c.id);
    }
  }
})();

// ============================================================================
// AMEAÇAS COMPLETAS — SOBREVIVENDO AO HORROR & LIVRO BÁSICO (RESTANTES)
// ============================================================================
(function () {
  const D = window.OP_DATA;
  if (!D || !Array.isArray(D.CREATURES)) return;

  // Atualizar Amigo Imaginário para a ficha oficial completa de Sobrevivendo ao Horror (p. 156-157)
  const amigo = D.CREATURES.find(c => c.id === 'amigo_imaginario_sah');
  if (amigo) {
    Object.assign(amigo, {
      vd: 360,
      element: 'morte',
      elements: ['morte', 'sangue', 'medo'],
      size: 'Grande',
      move: '12m',
      pv: 1000,
      def: 56,
      attrs: { agi: 5, for: 5, int: 3, pre: 5, vig: 4 },
      presenca: 'DT 40 (8d8 mental)',
      resistances: 'Imune a Morte e Sangue · RD 20 Balístico/Corte/Impacto/Perfuração · Vulnerável a Energia',
      attacks: 'Garras CaC x2: 5d20+40 (4d10+10 corte) · Tentáculos Médio: 5d20+40 (4d10+20 impacto)',
      abilities: 'Quadros, O Sino, Frenesi de Sangue, Agarrão, Derreter, Dissolver.',
      abilityDetails: [
        { name: 'Quadros', desc: 'Observar uma das 7 pinturas exige Vontade DT 40 ou o alvo "Entra no Quadro" (8d8 mental, DT 40 evita), deteriorando a Membrana.' },
        { name: 'O Sino', desc: 'No início do turno em alcance extremo, quem ouvir fica pasmo por 1 rodada (Von DT 40 evita e imuniza). Quem falhou e Entrou em um Quadro não pode se afastar.' },
        { name: 'Frenesi de Sangue', desc: 'Quando machucado (500 PV): VIG muda para 5, Fortitude 5d20+30, Escalada 15m, ganha 2 ações padrão e 2 de movimento, e O Sino obriga a morder o ser mais próximo.' },
        { name: 'Agarrão (Reação)', desc: 'Ao acertar tentáculos, agarra (5d20+42). O tentáculo tem Def 30, 50 PV, imune a Morte/Sangue, vulnerável a Energia; destruí-lo tira 50 PV do Amigo Imaginário.' },
        { name: 'Derreter & Dissolver (Completa)', desc: 'Derreter: alvo agarrado sofre 4d10+10 Morte + 4d10+10 Sangue (Fort DT 40 metade). Dissolver: 4d10+20 químico (Fort DT 40 metade) e cura PV igual ao dano.' }
      ],
      desc: 'Entidade nascida da obsessão artística e dos sete quadros de Tipora, ligada ao Sino de Tenebris.'
    });
  }

  const NEW_CREATURES = [
    // --- SOBREVIVENDO AO HORROR: CRIATURAS PARANORMAIS ---
    {
      id: 'sepultado_sah', name: 'Sepultado', vd: 20, element: 'morte', elements: ['morte'], source: 'sah',
      size: 'Médio', move: '9m · Escalada 9m', pv: 50, def: 16,
      attrs: { agi: 1, for: 3, int: 0, pre: 1, vig: 3 },
      presenca: 'DT 15 (2d4 mental) · NEX 25%+ imune',
      resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração · RD 10 Morte · Vulnerável a Energia',
      attacks: 'Dedos Ósseos CaC x3: 3d20+5 (1d6+5 corte)',
      abilityDetails: [
        { name: 'Membros Longos', desc: 'Braços e pernas se esticam, garantindo alcance natural de 3m.' },
        { name: 'Parte do Cenário', desc: 'Em forma de caixão em cemitérios/mausoléus, recebe +10 em Furtividade (Ocultismo DT 20 como reação nota a ameaça).' },
        { name: 'Agarrão (Livre)', desc: 'Ao acertar dedos ósseos, pode tentar agarrar (3d20+5).' },
        { name: 'Bater Desesperado (Padrão)', desc: 'Ouvido a 90m; seres a até 9m ficam atordoados 1 rodada (Von DT 14 reduz para abalado 1 rodada e imuniza na cena).' },
        { name: 'Tragar (Completa)', desc: 'Traga um ser Médio ou menor agarrado para dentro do caixão: fica agarrado/imóvel e sofre 2d4 mental/turno (Von DT 14 metade). Só é liberto destruindo o Sepultado.' }
      ],
      desc: 'Sarcófago amaldiçoado de onde brotam membros ósseos de condenados enterrados vivos.'
    },
    {
      id: 'mescla_sah', name: 'Mescla', vd: 60, element: 'sangue', elements: ['sangue'], source: 'sah',
      size: 'Grande', move: '12m · Escalada 12m · Voo 9m', pv: 100, def: 21,
      attrs: { agi: 3, for: 3, int: 1, pre: 1, vig: 2 },
      presenca: 'DT 20 (3d6 mental) · NEX 35%+ imune',
      resistances: 'Imune a Químico · RD 10 Balístico/Corte/Perfuração · RD 20 Sangue · Vulnerável a Morte/Fogo/Frio',
      attacks: 'Garras CaC x2: 3d20+10 (2d6+5 corte) · Cuspe Ácido Curto: 3d20+10 (3d12 Sangue)',
      abilityDetails: [
        { name: 'Fluidos Repugnantes & Percepção Multifacetada', desc: 'Causar dano CaC/curto nela ou sofrer Sangue dela deixa enjoado 1 rodada (Fort DT 20 evita). Não pode ser flanqueada nem surpreendida.' },
        { name: 'Vomitar Ácido (Livre) & Agarrão (Reação)', desc: 'Se acertar as 2 garras, vomita ácido (1d12 Sangue) e pode tentar agarrar (3d20+12).' },
        { name: 'Camuflagem Sobrenatural (Completa)', desc: 'Sem ser vista, mistura-se ao ambiente ficando sob camuflagem total e +10 Furtividade.' },
        { name: 'Incubar Ovos (Completa)', desc: 'Em alvo agarrado, ferrão (3d20+10) incuba 1d4 ovos (Fort DT 5 + 5/ovo evita); Estágio IV de Sangue Quente gera nova Mescla matando a vítima.' },
        { name: 'Investida Insectoide (Completa)', desc: 'De local elevado em alcance médio, salta em investida realizando os dois ataques de garra.' }
      ],
      desc: 'Fusão repugnante entre humano e insetos parasitários movida pelo impulso de proliferar.'
    },
    {
      id: 'espectro_inesquecido_sah', name: 'Espectro Inesquecido', vd: 220, element: 'energia', elements: ['energia', 'conhecimento', 'morte'], source: 'sah',
      size: 'Médio', move: '9m', pv: 340, def: 27,
      attrs: { agi: 2, for: 1, int: 3, pre: 3, vig: 2 },
      presenca: 'DT 35 (6d8 mental) · NEX 75%+ imune',
      resistances: 'RD 15 Balístico/Corte/Impacto/Perfuração/Conhecimento/Morte · RD 25 Energia · Vulnerável a Conhecimento',
      attacks: 'Lâmina Espectral CaC: 2d20+10, crít 19 (1d4+31 Energia) · Pistola Sinalizadora Espectral Curto: 3d20+15 (2d6+32 Energia)',
      abilityDetails: [
        { name: 'Eco de um Marcado (66 PE)', desc: 'Baseado na ficha de um Marcado (VD = 4 x NEX). Mantém poderes do Marcado (Conhecimento Aplicado, Eclético, Perito, Paramédico, Equipe de Trauma).' },
        { name: 'Aterrorizar (Completa)', desc: 'Pessoas e animais em alcance curto sofrem dano mental conforme Tabela 3.1 (Von DT 35 no exemplo / DT da tabela metade).' },
        { name: 'Enigma de Medo', desc: 'Dissipá-lo envolve desvendar e confrontar as condições únicas da morte anacrônica daquele Marcado.' }
      ],
      desc: 'Representação espectral anacrônica de um Marcado que morreu em um passado incerto.'
    },
    {
      id: 'derretido_sah', name: 'Derretido', vd: 80, element: 'sangue', elements: ['sangue', 'energia'], source: 'sah',
      size: 'Enorme', move: '9m · Escalada 9m', pv: 140, def: 23,
      attrs: { agi: 1, for: 4, int: 0, pre: 1, vig: 4 },
      presenca: 'DT 20 (4d6 mental) · NEX 40%+ imune',
      resistances: 'Imune a Balístico/Corte/Impacto/Perfuração · RD 20 Sangue · Vulnerável a Morte/Fogo/Químico',
      attacks: 'Matéria Nociva (área): 6d6 Sangue + lento/enjoado (Fort DT 20) · Arrastar Repulsivo: 4d6 Sangue + caído',
      abilityDetails: [
        { name: 'Amorfo & Liberdade de Espaço', desc: 'Passa por qualquer fresta onde água passaria (fica lento ao espremer-se) e invade espaços ocupados por outras criaturas (terreno difícil).' },
        { name: 'Matéria Nociva', desc: 'Entrar ou iniciar turno em sua área causa 6d6 Sangue + lento e enjoado 1 rodada (Fort DT 20 reduz metade e evita lento).' },
        { name: 'Arrastar Repulsivo & Rastro Corrosivo (Padrão)', desc: 'Arrasta seres em sua área (Atletismo DT 20 evita; 4d6 Sangue + caído) ou deixa rastro ácido (1d6 ácido, terreno difícil).' },
        { name: 'Simular Corpo (Padrão)', desc: 'Em penumbra/escuridão, molda silhueta humana/animal/objeto (+10 Furtividade e Enganação).' },
        { name: 'Consumir & Deslizar Nojento (Completa)', desc: 'Consome ser inconsciente com 0 PV em sua área (recupera 20 PV e dissolve a vítima) ou desliza o triplo do deslocamento.' }
      ],
      desc: 'Massa gelatinosa de carne derretida e ácido púrpura que se esgueira por tubulações.'
    },
    {
      id: 'o_uivar_sah', name: 'O Uivar', vd: 100, element: 'energia', elements: ['energia'], source: 'sah',
      size: 'Médio', move: 'Voo 12m', pv: 100, def: 20,
      attrs: { agi: 3, for: 0, int: 3, pre: 3, vig: 1 },
      presenca: 'DT 20 (4d6 mental) · NEX 45%+ imune',
      resistances: 'Imune a Dano (incorpóreo)',
      attacks: 'Beijo Gélido CaC: 6d6 Energia + lento (Fort DT 20 metade) · Congelar 90m: 2d8 frio (Fort DT 20 metade)',
      abilityDetails: [
        { name: 'Alterações Climáticas & Vibrações Térmicas', desc: 'Altera o clima em 90m (frio extremo, neblina, neve, vento forte). É invisível e incorpóreo.' },
        { name: 'Granizo Perfurante (Movimento) & Congelar (Padrão)', desc: 'Se usar ambos na mesma rodada, seres sem cobertura sofrem 2d8 perfuração (Ref DT 20 metade) além de 2d8 frio e gelo no cenário.' },
        { name: 'Beijo Gélido (Padrão)', desc: '6d6 Energia + lento (Fort DT 20 metade). Reduzir a 0 PV petrifica em estátua de gelo (20 PV, RD 20/fogo) e cura 20 PV do Uivar; destruir a estátua tira 10 PV dele.' }
      ],
      desc: 'Anomalia climática invisível e gélida que transforma vítimas em esculturas de gelo.'
    },
    {
      id: 'melancolia_sah', name: 'Melancolia', vd: 140, element: 'conhecimento', elements: ['conhecimento', 'sangue', 'morte'], source: 'sah',
      size: 'Minúsculo', move: '9m', pv: 200, def: 29,
      attrs: { agi: 4, for: 0, int: 4, pre: 3, vig: 1 },
      presenca: 'DT 25 (4d8 mental) · NEX 50%+ imune',
      resistances: 'Imune a Dano (invisível e incorpórea até resolver Enigma)',
      attacks: 'Parasitose Melancólica (Contato, Vontade DT 25 → 30 → 35 → 40)',
      abilityDetails: [
        { name: 'Parasita Invisível', desc: 'Invisível e incorpórea; escala uma vítima sem ser notada (Von DT 25 evita infecção).' },
        { name: 'Parasitose Melancólica (4 Estágios)', desc: 'Estágio I (Medo, DT 25): abalado. Estágio II (Sangue, DT 30): alquebrado e frustrado. Estágio III (Morte, DT 35): esmorecido. Estágio IV (Conhecimento, DT 40): todas as ações visam tirar a própria vida.' },
        { name: 'Enigma de Medo', desc: 'Vítima precisa perceber o parasita (falhar por <=5 ou aliados passarem em Intuição/Medicina/Ocultismo/Psicólogo). Apoio com pequenos rituais (Ocultismo na DT atual) reduz DT em 5 por sucesso; ao chegar a 0, perde imunidade/invisibilidade/incorporeidade e fica vulnerável a tudo.' }
      ],
      desc: 'Parasita invisível que corrói a mente do hospedeiro com tristeza extrema e tatuagens dorsais.'
    },
    {
      id: 'quibungo_sah', name: 'Quibungo', vd: 160, element: 'sangue', elements: ['sangue'], source: 'sah',
      size: 'Grande', move: '15m · Escalada 15m · Natação 15m', pv: 320, def: 34,
      attrs: { agi: 4, for: 4, int: 1, pre: 3, vig: 4 },
      presenca: 'DT 25 (4d8 mental) · NEX 55%+ imune',
      resistances: 'RD 20 Balístico/Impacto/Perfuração/Sangue · Vulnerável a Morte',
      attacks: 'Garras CaC x4: 4d20+20 (2d6+10 corte) · Mordida CaC: 4d20+20 (3d12+10 perfuração)',
      abilityDetails: [
        { name: 'Besta da Mata & Regeneração Acelerada', desc: 'Em mata fechada recebe +10 Furtividade e camuflagem total além de 9m. Possui Cura Acelerada 10/Morte.' },
        { name: 'Agarrão (Reação) & Dilacerar (Livre)', desc: 'Ao acertar garra, agarra (4d20+22). Se acertar 2 garras no mesmo alvo, causa +1d12+10 perfuração.' },
        { name: 'Instintos Bestiais (Reação, 1x/rodada)', desc: 'Esquiva completamente de um ataque à distância ou efeito em área.' },
        { name: 'Bocarra Torturadora (Completa)', desc: 'Coloca alvo agarrado na boca dorsal (1d12+10 Sangue/turno; escapar: agarrar/Acrobacia ou 25 de dano). A 0 PV fica consciente gritando (4d8 mental/turno em quem vê, Von DT 25 metade) até ser engolido (+25 PV).' },
        { name: 'Investida Brutal (Completa)', desc: 'Corre o dobro do deslocamento (não precisa ser em linha reta) e faz dois ataques de garra.' }
      ],
      desc: 'Predador selvagem de Sangue com quatro braços e uma bocarra torturadora nas costas.'
    },
    {
      id: 'profundo_sah', name: 'Profundo', vd: 200, element: 'energia', elements: ['energia', 'sangue'], source: 'sah',
      size: 'Enorme', move: '6m · Natação 15m', pv: 380, def: 34,
      attrs: { agi: 4, for: 4, int: 2, pre: 2, vig: 2 },
      presenca: 'DT 30 (6d6 mental) · NEX 65%+ imune',
      resistances: 'RD 20 Balístico/Corte/Impacto/Perfuração/Energia/Sangue · Vulnerável a Conhecimento',
      attacks: 'Mordida CaC: 4d20+25 (4d10+20 perfuração) · Tentáculos CaC x6: 4d20+25 (2d10+10 impacto, máx 2/alvo)',
      abilityDetails: [
        { name: 'Camuflagem Submersa & Regeneração Acelerada', desc: 'Submerso tem camuflagem a 1,5m, camuflagem total além disso e +10 Furtividade. Cura Acelerada 20/Morte e fogo.' },
        { name: 'Agarrão (Reação) & Mastigar (Livre)', desc: 'Ao acertar tentáculo, agarra (4d20+30) sem perder ataques. Se acertar 2 tentáculos no mesmo ser, faz mordida adicional.' },
        { name: 'Engolir (Completa)', desc: 'Agarra (4d20+30) e engole (cego, cobertura total, 2d10 Sangue + 2d10 perfuração/turno; escapar: agarrar/Acrobacia ou 30 de dano).' },
        { name: 'Onda Energética (Completa)', desc: 'Enlouquece eletrônicos em 90m (portadores evitam com Von DT 25).' }
      ],
      desc: 'Lula humanoide translúcida das profundezas abissais com tentáculos de até 8 metros.'
    },
    {
      id: 'memento_mori_sah', name: 'Memento Mori', vd: 260, element: 'morte', elements: ['morte', 'conhecimento', 'medo'], source: 'sah',
      size: 'Médio', move: '9m', pv: 650, def: 44,
      attrs: { agi: 1, for: 1, int: 3, pre: 3, vig: 3 },
      presenca: 'DT 35 (8d6 mental) · NEX 80%+ imune',
      resistances: 'RD 20 Balístico/Corte/Impacto/Perfuração/Morte · Vulnerável a Energia',
      attacks: 'Garras CaC x2: 5d20+30 (4d10+30 corte) · Encarar o Abismo (Padrão): 4d10+30 Morte (Von DT 35 metade)',
      abilityDetails: [
        { name: 'A Ampulheta da Morte', desc: 'Sempre persegue um alvo marcado. Portar sua ampulheta (1 espaço, indestrutível) permite gastar padrão + 2 PE + 2 SAN para ver o nome e tempo de vida estimado.' },
        { name: 'Ininterrupto & Inevitável Fim', desc: 'Nunca corre (só 1 ação de deslocamento/rodada), mas é imune a qualquer redução/impedimento de movimento. Ao chegar a 0 PV, apenas desaparece até retornar depois.' },
        { name: 'Visagem (Movimento, 3x/cena)', desc: 'Teleporta-se em alcance extremo ou fica invisível até agir.' },
        { name: 'Revelar & Atrair a Ampulheta', desc: 'Padrão: todos em 36m que vejam a ampulheta sofrem 8d6 mental (Von DT 35 metade). Completa: teleporta a ampulheta de volta se estiver em alcance curto.' },
        { name: 'Enigma de Medo', desc: 'Roubar a ampulheta faz ele priorizar recuperá-la em vez de perseguir o alvo; mitos falam de um ritual capaz de destruí-la.' }
      ],
      desc: 'Ave da Morte encapuzada que marcha sem cessar em direção ao alvo marcado em sua ampulheta.'
    },
    {
      id: 'rascunho_sah', name: 'Rascunho', vd: 300, element: 'conhecimento', elements: ['conhecimento', 'energia'], source: 'sah',
      size: 'Médio', move: '15m', pv: 750, def: 48,
      attrs: { agi: 2, for: 2, int: 5, pre: 5, vig: 2 },
      presenca: 'DT 35 (7d8 mental) · NEX 90%+ imune',
      resistances: 'RD 20 Balístico/Corte/Impacto/Perfuração/Conhecimento/Energia · Vulnerável a Sangue',
      attacks: 'Possuir Objeto (Movimento): 4d6 impacto (dobro se muito pesado, Ref DT 35 metade) · Aterrorizar (Padrão): 7d8 mental em 9m (Von DT 35 metade)',
      abilityDetails: [
        { name: 'Ele Não Existe', desc: 'É invisível, inaudível e incorpóreo enquanto qualquer ser estiver olhando diretamente para ele (mesmo por espelhos); perde essas características se ninguém o observar diretamente.' },
        { name: 'Vulnerabilidade à Luz', desc: 'Sob luz que o ilumine por completo, sofre –10 na Defesa, perde todas as RD e tenta fugir.' },
        { name: 'Piscar (Completa, 3x/cena)', desc: 'Teleporta-se em alcance extremo sem linha de visão; se surgir adjacente a um ser, usa Aterrorizar como ação livre.' }
      ],
      desc: 'Paradoxo rabiscado do esquecimento que só existe na visão periférica e foge da luz.'
    },
    {
      id: 'medusa_sah', name: 'Medusa', vd: 320, element: 'conhecimento', elements: ['conhecimento', 'morte'], source: 'sah',
      size: 'Grande', move: '12m · Escalada 12m · Natação 12m', pv: 380, def: 50,
      attrs: { agi: 5, for: 5, int: 4, pre: 5, vig: 3 },
      presenca: 'DT 40 (9d6 mental) · NEX 95%+ imune',
      resistances: 'Imune a Conhecimento · RD 20 Corte/Impacto/Perfuração/Morte · Vulnerável a Sangue',
      attacks: 'Garras CaC x2: 5d20+35 (8d8+20 corte) · Cauda Curto: 5d20+35 (8d8+40 impacto) · Jato Venenoso Longo: 5d20+35 (8d12 Morte)',
      abilityDetails: [
        { name: 'Olhar Petrificante & Sugestões Irresistíveis', desc: 'Olhar nos olhos exige Reflexos DT 40 ou fica petrificado no tempo até matá-la (lutar sem olhar impõe penalidades de cego). Padrão: Von DT 40 força a olhar.' },
        { name: 'Recuperação Acelerada & Conhecimento de Eras', desc: 'Cura Acelerada 20 (não cura acertos críticos ou cortes no pescoço, Defesa 60). Expert em todas as perícias (4d20+20).' },
        { name: 'Veneno Mortal & Dilacerar', desc: 'Garras/Jato aplicam veneno (Fort DT 40 no início do turno ou 4d10 Morte). Acertar 2 garras causa +8d8 corte.' },
        { name: 'Sussurrar Maléfico & Rastejar Imparável', desc: 'Padrão: 6d10 mental (Von DT 40 metade). Completa: percorre o dobro do deslocamento ignorando terreno difícil e ataca como ação livre.' }
      ],
      desc: 'Górgona sombria e centenária que congela vítimas no tempo com seu olhar único.'
    },
    {
      id: 'o_terminal_sah', name: 'O Terminal', vd: 260, element: 'morte', elements: ['morte', 'medo'], source: 'sah',
      size: 'Colossal', move: '0m (imóvel)', pv: 700, def: 28,
      attrs: { agi: 0, for: 5, int: 2, pre: 4, vig: 5 },
      presenca: 'DT 30 (8d6 mental) · NEX 85%+ imune',
      resistances: 'RD 10 Balístico/Impacto/Perfuração · RD 20 Morte · Vulnerável a Energia',
      attacks: 'Tentáculos CaC (9m) x2: 5d20+30 (3d6 impacto + 3d6 Morte)',
      abilityDetails: [
        { name: 'Corpo Tentacular', desc: 'Não se move, falha em Reflexos, mas realiza 3 ações padrão por rodada.' },
        { name: 'Lamúrio Melancólico & Surto de Negação', desc: 'Terminar turno a <=9m: Von DT 30 ou 1d6 mental + frustrado. Reação (1x/rodada): nega 1 efeito negativo de habilidade/ritual.' },
        { name: 'Troca Equivalente & Úlcera Raivosa', desc: 'Inicia com 8 casulos (20 PV cada); transfere 10 de cada dano sofrido para um casulo. Sofrer 50+ dano na rodada gera bolha (Def 20, 100 PV) que explode em 2 rodadas gerando 2d4 esqueletos de Lodo.' },
        { name: 'Enigma de Medo', desc: 'Protegido por neblina intransponível; exige realizar o ritual das quatro ações ligadas aos estágios do luto da Linha Magenta.' }
      ],
      desc: 'Massa colossal de tentáculos de Lodo e rostos angustiados que aprisionou a Linha Magenta.'
    },

    // --- SOBREVIVENDO AO HORROR: AMEAÇAS DA REALIDADE & ANIMAIS ---
    {
      id: 'bebado_local_sah', name: 'Bêbado Local', vd: 10, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '6m', pv: 6, def: 12,
      attrs: { agi: 1, for: 1, int: 0, pre: 0, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Químico 1',
      attacks: 'Soco CaC: 1d20 (1d3+1 impacto)',
      abilityDetails: [
        { name: 'Causos e Histórias & Espião Involuntário', desc: '+5 em Investigação para interrogá-lo (DT <= 20). Interagir exige Intuição ou Vontade DT 15 ou revela pistas que dão +5 na DT do mestre.' },
        { name: 'Invisibilidade Social', desc: 'Percepção DT 15 para notar sua presença se não chamar atenção.' }
      ],
      desc: 'Figura folclórica de bares e ruas que sabe de tudo, mas pode vazar informações sem querer.'
    },
    {
      id: 'burocrata_sah', name: 'Burocrata', vd: 10, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 6, def: 11,
      attrs: { agi: 1, for: 1, int: 2, pre: 2, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Soco CaC: 1d20 (1d3+1 impacto)',
      abilityDetails: [
        { name: 'Atendimento Protocolar & Burocracia Frustrante', desc: 'Atitude inicial indiferente impõe –5 em INT/PRE contra ele; falhar nesses testes causa 1 de dano mental.' },
        { name: 'Morosidade & Preencha o Formulário', desc: 'Diplomacia DT 15 ao encontrá-lo ou perde 1 rodada. Interrogar exige a perícia específica da área dele.' }
      ],
      desc: 'Guardião implacável de protocolos, carimbos e formulários que atrasa investigações urgentes.'
    },
    {
      id: 'fazendeiro_isolado_sah', name: 'Fazendeiro Isolado', vd: 20, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 16, def: 16,
      attrs: { agi: 1, for: 2, int: 1, pre: 2, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Peixeira CaC: 2d20+5, crít 19 (1d8+5 corte) · Espingarda Curto: 1d20+5, crít x3 (4d6 balístico)',
      abilityDetails: [
        { name: 'De Sol a Sol & Resiliência do Campo', desc: 'Não fica inconsciente ao chegar a 0 PV; usa Profissão (fazendeiro) no lugar de perícias de FOR ou PRE.' },
        { name: 'Atiçar os Cães (Movimento)', desc: 'Próximo ataque acertado causa +1d8 perfuração e deixa caído (Luta DT 15 evita).' }
      ],
      desc: 'Morador rural desconfiado e resistente, habituado a proteger sua terra à força.'
    },
    {
      id: 'investigador_sah', name: 'Investigador', vd: 40, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 68, def: 18,
      attrs: { agi: 2, for: 1, int: 2, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Revólver Curto: 2d20+10, crít 19/x3 (2d6+6 balístico) · Soco CaC: 1d20+10 (1d3+1 impacto)',
      abilityDetails: [
        { name: 'Fonte de Informações', desc: 'Se amigável, concede +5 em uma ação de revisar caso por interlúdio.' },
        { name: 'Olhar do Investigador (Movimento)', desc: 'Investigação DT 15 contra alvo em alcance médio concede +1d6 de dano nos ataques até o fim da cena.' }
      ],
      desc: 'Detetive ou agente da lei especializado em trabalho investigativo de campo.'
    },
    {
      id: 'medico_sah', name: 'Médico', vd: 20, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 14, def: 13,
      attrs: { agi: 1, for: 1, int: 2, pre: 2, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Bisturi CaC: 2d20+5, crít 18 (1d4+1 corte)',
      abilityDetails: [
        { name: 'Conhecimento Anatômico', desc: 'Atingido pelo bisturi fica atordoado 1 rodada e sangrando (Fort DT 15 evita; atordoado 1x/cena).' },
        { name: 'Tratar Ferimentos (Padrão, 1x/dia por ser)', desc: 'Cura 2d10+2 PV de si mesmo ou de um ser adjacente.' }
      ],
      desc: 'Profissional de saúde capaz de salvar vidas ou infligir precisão cirúrgica letal.'
    },
    {
      id: 'religioso_sah', name: 'Religioso', vd: 40, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 32, def: 15,
      attrs: { agi: 1, for: 1, int: 2, pre: 3, vig: 1 },
      presenca: 'Nenhuma', resistances: '+10 Vontade contra efeitos paranormais',
      attacks: 'Pancada CaC: 1d20+5 (1d3+1 impacto)',
      abilityDetails: [
        { name: 'Fé Inabalável, Potência da Voz & Seguidores', desc: '+10 Von contra paranormal; microfone aumenta alcance e DT (+5); acompanhado de 1d4+1 iniciados.' },
        { name: 'Voz Guia, Voz Acusadora & Sacrifício Sagrado', desc: 'Padrão: concede +1d20 a aliado ou causa 3d6 mental + alquebrado (Von DT 15 metade). Reação: troca de lugar com seguidor ao sofrer dano.' }
      ],
      desc: 'Líder carismático seguido por devotos fervorosos e protegido por sua fé.'
    },
    {
      id: 'predador_sofisticado_sah', name: 'Predador Sofisticado', vd: 60, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 60, def: 21,
      attrs: { agi: 3, for: 3, int: 2, pre: 3, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Navalha CaC x2: 3d20+10, crít 19/x3 (1d8+13 corte) · Machado CaC x2: 3d20+10, crít x3 (2d8+13 corte) · Pistola Silenciada Curto x2: 3d20+10, crít x3 (1d12+13 balístico)',
      abilityDetails: [
        { name: 'Escondido em Plena Vista & Sorriso Sedutor', desc: 'Em locais movimentados usa Enganação no lugar de Furtividade. Quem não sabe que é assassino fica desprevenido e sofre –1d20 contra ele.' },
        { name: 'Ataque Furtivo (Livre) & Guarda-Costas (Padrão, 1x/cena)', desc: '+3d6 de dano contra alvos desprevenidos ou flanqueados. Chama 1d4+1 capangas.' }
      ],
      desc: 'Assassino em série de alta classe que usa carisma, luxo e influência para caçar.'
    },
    {
      id: 'cacador_de_gente_sah', name: 'Caçador de Gente', vd: 80, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 80, def: 23,
      attrs: { agi: 2, for: 3, int: 1, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 10/paranormal enquanto machucado',
      attacks: 'Pancada CaC x2: 3d20+15 (1d4+15 impacto) · Machado CaC x2: 3d20+15, crít x3 (2d8+15 corte) · Motosserra CaC x2: 3d20+15, crít x4 (3d6+15 corte)',
      abilityDetails: [
        { name: 'Abrutalhado, Área de Caça & Faro para Humanos', desc: 'Usa itens de 2 mãos com 1 mão e armas Grandes sem penalidade; +1d20 em perícias na sua área de caça e +2d20 em Sobrevivência para humanos.' },
        { name: 'Ataque Furtivo (+4d6), Imparável, Assustar & Fatalidade', desc: 'Anula redução de deslocamento; Assustar causa 4d6 mental (Von DT 20 metade); Fatalidade causa ferimento debilitante.' }
      ],
      desc: 'Serial killer brutal e isolado que caça humanos com machado e motosserra.'
    },
    {
      id: 'artista_da_morte_sah', name: 'Artista da Morte', vd: 140, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 150, def: 27,
      attrs: { agi: 3, for: 1, int: 3, pre: 3, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Bisturi CaC x2: 3d20+15, crít 19/x4 (1d4+17 corte)',
      abilityDetails: [
        { name: 'Matar é uma Arte & Cenas Imprevisíveis', desc: 'Usa Artes no lugar de qualquer perícia sobre mentes/corpos. Cenas deixadas como marca causam 4d8 mental + enjoado (Von DT 25 metade e evita).' },
        { name: 'Ataque Furtivo (+7d6) & Discurso Artístico (Padrão)', desc: 'Causa +7d6 furtivo; Discurso Artístico causa 4d8 mental + alquebrado e frustrado (Von DT 25 metade e evita frustrado).' }
      ],
      desc: 'Assassino meticuloso que transforma cada homicídio em uma encenação artística perturbadora.'
    },
    {
      id: 'ariranha_sah', name: 'Ariranha', vd: 20, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '12m · Natação 9m', pv: 32, def: 16,
      attrs: { agi: 2, for: 1, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Evasão',
      attacks: 'Mordida CaC: 2d20+5 (2d4+2 corte)',
      abilityDetails: [
        { name: 'Evasão & Táticas Familiares', desc: 'Não sofre dano ao passar em Reflexos que reduz à metade. +2 ataque e dano por cada outra ariranha atacando o mesmo alvo.' }
      ],
      desc: 'Predador aquático coordenado que ataca em bandos familiares.'
    },
    {
      id: 'cavalo_sah', name: 'Cavalo', vd: 10, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Grande', move: '15m', pv: 12, def: 13,
      attrs: { agi: 1, for: 3, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Cascos CaC: 3d20+5 (2d4+3 impacto)',
      abilityDetails: [
        { name: 'Montaria', desc: 'Com Adestramento, atua como aliado aumentando deslocamento para 15m e concedendo 1 ação extra de deslocamento/rodada.' }
      ],
      desc: 'Animal de montaria veloz capaz de desferir coices pesados.'
    },
    {
      id: 'enxame_tocandiras_sah', name: 'Enxame de Tocandiras', vd: 20, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '6m · Escalar 6m', pv: 22, def: 16,
      attrs: { agi: 1, for: 0, int: 0, pre: 1, vig: 0 },
      presenca: 'Nenhuma', resistances: 'Metade de dano de armas · Imune a manobras · +50% dano de área',
      attacks: 'Enxame (automático no espaço): 4d4 perfuração',
      abilityDetails: [
        { name: 'Dor Debilitante & Por Dentro das Roupas', desc: 'Quem sofre dano sofre –1d20 em todos os testes (Fort DT 20 evita; remove dormindo ou antídoto) e segue sofrendo 2d4/turno ao sair até gastar ação de movimento.' }
      ],
      desc: 'Aglomeração amazônica de formigas-bala cuja ferroada causa dor paralisante.'
    },
    {
      id: 'gorila_sah', name: 'Gorila', vd: 40, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Grande', move: '9m · Escalar 9m', pv: 70, def: 19,
      attrs: { agi: 2, for: 3, int: 0, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pancada CaC x2: 2d20+10 (1d6+3 impacto)',
      abilityDetails: [
        { name: 'Morder (Livre)', desc: 'Se acertar as duas pancadas no mesmo alvo, faz ataque adicional de mordida (2d20+10, 1d6+4 corte).' }
      ],
      desc: 'Primata imponente e territorialista de força brutal.'
    },
    {
      id: 'leao_sah', name: 'Leão', vd: 60, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Grande', move: '15m', pv: 80, def: 18,
      attrs: { agi: 3, for: 3, int: 0, pre: 2, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Garras CaC x2: 3d20+10, crít 19 (1d6+4 corte) · Mordida CaC: 3d20+10 (1d8+4 corte)',
      abilityDetails: [
        { name: 'Agarrão (Livre) & Bote (Completa)', desc: 'Ao acertar mordida em Médio ou menor, agarra (3d20+12). Bote faz investida atacando com garras e mordida contra o mesmo alvo.' }
      ],
      desc: 'Grande felino predador capaz de derrubar e imobilizar presas em um único bote.'
    },
    {
      id: 'lobo_sah', name: 'Lobo', vd: 20, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '12m', pv: 18, def: 15,
      attrs: { agi: 3, for: 3, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Mordida CaC: 3d20+5 (1d6+4 corte)',
      abilityDetails: [
        { name: 'Táticas de Alcateia & Derrubar (Livre)', desc: 'Ao flanquear, recebe +1d20 adicional (total +2d20) e +1d6 de dano. Ao acertar mordida, pode derrubar (3d20+5).' }
      ],
      desc: 'Caçador de alcateia veloz e coordenado.'
    },
    {
      id: 'touro_sah', name: 'Touro', vd: 20, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Grande', move: '12m', pv: 38, def: 15,
      attrs: { agi: 1, for: 3, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Chifres CaC: 3d20+5 (2d6+6 perfuração)',
      abilityDetails: [
        { name: 'Atropelamento (Completa, Recarga: movimento)', desc: 'Percorre até 24m em linha reta passando por seres menores: 2d6+6 impacto e caído (Ref DT 15 metade e evita).' }
      ],
      desc: 'Bovino musculoso de temperamento imprevisível e investida arrasadora.'
    },
    {
      id: 'urso_pardo_sah', name: 'Urso Pardo', vd: 60, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Grande', move: '12m', pv: 90, def: 19,
      attrs: { agi: 1, for: 3, int: 0, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 2 Balístico/Corte/Impacto/Perfuração',
      attacks: 'Garras CaC x2: 3d20+10, crít 19 (1d6+4 corte) · Mordida CaC: 3d20+10 (1d8+4 corte)',
      abilityDetails: [
        { name: 'Agarrão (Livre)', desc: 'Se acertar mordida em ser Médio ou menor, pode tentar agarrar (3d20+12).' }
      ],
      desc: 'Predador florestal massivo de garras cortantes e couro espesso.'
    },
    {
      id: 'antonella_blanchard_sah', name: 'Antonella Blanchard (Amanda)', vd: 30, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 30, def: 16,
      attrs: { agi: 3, for: 1, int: 3, pre: 3, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Pistola Curto: 3d20+5, crít 18 (1d12 balístico) · Tapa CaC: 1d20 (1d3+1 impacto)',
      abilityDetails: [
        { name: 'Executiva da AIA (Nível 3 · NEX 10%)', desc: 'Carrega o Caderno de Antonella (permite conjurar Ódio Incontrolável via conjuração complexa).' }
      ],
      desc: 'Executiva ambiciosa da Ancestral Investment Authority infiltrada no Park Shopping Arcádia.'
    },
    {
      id: 'vigia_ensandecido_sah', name: 'Vigia Ensandecido', vd: 10, element: 'realidade', elements: ['realidade'], source: 'sah',
      size: 'Médio', move: '9m', pv: 11, def: 14,
      attrs: { agi: 1, for: 2, int: 1, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Bastão CaC: 2d20+5 (1d6+2 impacto)',
      abilityDetails: [
        { name: 'Surto Psicótico (Nível 1 · NEX 2%)', desc: 'Marcado pelo símbolo de Ódio Incontrolável após presenciar o massacre no shopping.' }
      ],
      desc: 'Segurança de shopping levado à loucura pelos experimentos da AIA.'
    },

    // --- LIVRO BÁSICO: CRIATURAS PARANORMAIS FALTANTES ---
    {
      id: 'aniquilacao', name: 'Aniquilação', vd: 380, element: 'sangue', elements: ['sangue', 'medo'], source: 'basico',
      size: 'Colossal', move: '15m', pv: 1200, def: 58,
      attrs: { agi: 4, for: 5, int: 3, pre: 4, vig: 5 },
      presenca: 'DT 45 (9d8 mental)',
      resistances: 'RD 50 · Vulnerável a Morte',
      attacks: 'Garras CaC x2: 5d20+40 (4d10+30 Sangue) · Tentáculos Espinhentos CaC x2: 5d20+40 (2d12+30 Sangue) · Disparo de Espinhos Médio x3: 4d20+40 (2d10+20 Sangue)',
      abilityDetails: [
        { name: 'Agarrão (Reação) & Instinto Aniquilador (Reação)', desc: 'Ao acertar tentáculos, agarra até 4 alvos (5d20+50). Quem se mover >3m em alcance curto sofre ataque de tentáculo.' },
        { name: 'Apertar e Destruir (Livre) & Bater as Asas (Movimento)', desc: 'Agarrados sofrem 40 de Sangue/turno. Bater as asas causa 8d6 mental + empurra 6m + atordoado 1 rodada em alcance longo (Fort DT 40).' },
        { name: 'Estrangulamento Final (Movimento) & Tempestade de Espinhos (Completa, 1x/cena)', desc: 'Desloca 15m agarrando e asfixiando adjacentes (Ref DT 30 evita). Tempestade causa 20d6+20 Sangue em alcance médio (Ref DT 40 metade).' },
        { name: 'Enigma de Medo', desc: 'Desconhecido; quando resolvido, perde sua resistência a dano e Tempestade de Espinhos.' }
      ],
      desc: 'A maior criatura registrada na Realidade, descrita como um apocalipse paranormal vivo.'
    },
    {
      id: 'dama_de_sangue', name: 'Dama de Sangue', vd: 60, element: 'sangue', elements: ['sangue', 'morte', 'medo'], source: 'basico',
      size: 'Enorme', move: '12m', pv: 105, def: 20,
      attrs: { agi: 2, for: 3, int: 1, pre: 2, vig: 2 },
      presenca: 'DT 20 (3d6 mental) · NEX 35%+ imune',
      resistances: 'RD 10 Balístico/Impacto/Perfuração · RD 20 Sangue · Vulnerável a Morte',
      attacks: 'Tentáculo CaC x2: 3d20+10 (2d6+5 impacto)',
      abilityDetails: [
        { name: 'Consumir & Enigma das Sete Flores', desc: 'Consome 7 cadáveres para desabrochar suas 7 flores na ordem (Rosa, Vermelha, Amarela, Roxa, Azul, Verde, Laranja), cada uma com uma fraqueza específica.' },
        { name: 'Flores Rosa, Vermelha & Amarela (Movimento)', desc: 'Arremessar (2d6 impacto + caído, Ref DT 15; murcha com fertilizante → –1d20 Luta); Chuva de Ácido (4d4 químico, Fort DT 15; agrotóxico → –5 RD); Espinhos (2d8 perfuração em 3 alvos, Ref DT 15; 10 fogo → –1d20 Ref).' },
        { name: 'Flores Roxa, Azul, Verde & Laranja', desc: 'Grito Devastador (confuso, Von DT 15; bulbo roxo → –1d20 Von); Miasma Fétido (enjoado, Fort DT 15; Energia → –6m desl.); Prisão de Tentáculos (20 PV; água corrente → –5 Def); Visão Macabra (1d6 mental, Von DT 15; 10 corte → –20 PV).' }
      ],
      desc: 'Aberração floral de Sangue que desabrocha poderes ao devorar sete vítimas.'
    },
    {
      id: 'parasita_de_culpa', name: 'Parasita de Culpa', vd: 60, element: 'conhecimento', elements: ['conhecimento', 'sangue', 'morte', 'medo'], source: 'basico',
      size: 'Médio', move: '6m', pv: 90, def: 15,
      attrs: { agi: 2, for: 0, int: 4, pre: 4, vig: 1 },
      presenca: 'DT 20 (2d6 mental) · NEX 35%+ imune',
      resistances: 'Imune a Dano (exceto causado pelo hospedeiro)',
      attacks: 'Pancada CaC: 1d20 (1d4 impacto)',
      abilityDetails: [
        { name: 'Devorar Culpa & Fixar (Completa)', desc: 'Fixa-se em alvo dormindo (Percepção –2d20 vs Furtividade 2d20+15), prendendo todos em alcance médio num sonho compartilhado.' },
        { name: 'Atormentar & Cópias do Hospedeiro (Completa)', desc: 'No início de cada cena do sonho causa 2d6 mental (Von DT 20 metade). Cria até 4 cópias do hospedeiro (20 PV, dano de Conhecimento/mental).' },
        { name: 'Enigma de Medo', desc: 'Os agentes devem descobrir que estão em um sonho e identificar o hospedeiro, que precisa enfrentar e derrotar as manifestações sozinho dentro do sonho.' }
      ],
      desc: 'Entidade onírica que aprisiona vítimas adormecidas em pesadelos alimentados por remorso.'
    },
    {
      id: 'anomalia', name: 'Anomalia', vd: 380, element: 'energia', elements: ['energia', 'medo'], source: 'basico',
      size: 'Médio', move: '0m', pv: 1000, def: 99,
      attrs: { agi: 0, for: 0, int: 5, pre: 5, vig: 0 },
      presenca: 'DT 45 (9d8 mental)',
      resistances: 'Imune a Dano e todas as condições · Vulnerável a Conhecimento',
      attacks: 'Romper Consciência (Livre): 10d6 mental (Von DT 41 metade) · Manipular Ondas (Livre): 2d12 Energia/objeto (Ref DT 30)',
      abilityDetails: [
        { name: 'Imaterial & Existência Impossível', desc: 'Sem Defesa/AGI/FOR/VIG; existe apenas dentro de um objeto com porta aberta. Persegue quem a manifestou através de qualquer porta.' },
        { name: 'Manifestar o Impossível (Completa)', desc: 'Invoca criaturas de Energia cujo VD total some até 240 em alcance curto.' },
        { name: 'Enigma de Medo', desc: 'É preciso mergulhar na anomalia para entendê-la no Outro Lado; ao resolver, transforma-se em ser/objeto aleatório por 2d4 rodadas, perdendo imunidades.' }
      ],
      desc: 'Colapso probabilístico indescritível que espreita por trás de portas e compartimentos.'
    },
    {
      id: 'anomiatico', name: 'Anomiático', vd: 240, element: 'energia', elements: ['energia'], source: 'basico',
      size: 'Médio', move: '18m', pv: 600, def: 41,
      attrs: { agi: 5, for: 3, int: 1, pre: 4, vig: 3 },
      presenca: 'DT 30 (6d8 mental) · NEX 75%+ imune',
      resistances: 'RD 10 Balístico/Corte/Perfuração · RD 20 Energia · Vulnerável a Conhecimento',
      attacks: 'Garra Desintegradora CaC x2: 5d20+30 (4d12+20 Energia)',
      abilityDetails: [
        { name: 'Comportamento Errático (Livre, 3x/turno)', desc: 'Rola 1d6 três vezes: 1-2 salta 18m e agride; 3 teleporta a alvo aleatório; 4 explode (4d12+20 médio / 6d12+20 curto / 8d12+20 adj., Ref DT 30, perde 50 PV); 5 desprevenido e sem esquiva; 6 toque de 10d12+20 Energia (Fort DT 30 metade).' }
      ],
      desc: 'Espectro caótico de Energia pura gerado por exposição extrema.'
    },
    {
      id: 'sukkalgir', name: 'Sukkalgir', vd: 160, element: 'energia', elements: ['energia', 'conhecimento'], source: 'basico',
      size: 'Médio', move: 'Voo 18m', pv: 220, def: 34,
      attrs: { agi: 3, for: 2, int: 3, pre: 3, vig: 2 },
      presenca: 'DT 25 (4d8 mental) · NEX 55%+ imune',
      resistances: 'Imune a Balístico/Corte/Perfuração · RD 10 Impacto/Energia · Vulnerável a Conhecimento',
      attacks: 'Mordida do Outro Lado CaC x2: 3d20+15 (2d12 mental)',
      abilityDetails: [
        { name: 'Aura Desesperada & Espírito Plasmático', desc: 'Começar turno em alcance curto causa 2d12 mental (Von DT 25 metade). Parcialmente intangível, atravessa paredes.' },
        { name: 'Agarrão (Livre) & Grito de Desespero (Completa)', desc: 'Ao acertar mordida, agarra (3d20+15). Grito causa 3d12 mental em alcance médio (Von DT 20 metade; cobertura dá +5).' }
      ],
      desc: 'Alma suméria torturada por fogo paranormal que emite um grito enlouquecedor contínuo.'
    },
    {
      id: 'viajante', name: 'Viajante', vd: 200, element: 'energia', elements: ['energia', 'conhecimento', 'medo'], source: 'basico',
      size: 'Médio', move: '9m · Escalada 9m', pv: 360, def: 34,
      attrs: { agi: 4, for: 2, int: 3, pre: 4, vig: 2 },
      presenca: 'DT 20 (6d6 mental) · NEX 60%+ imune',
      resistances: 'RD 10 Balístico/Corte/Perfuração · RD 20 Energia · Vulnerável a Conhecimento',
      attacks: 'Pancada CaC x2: 4d20+15 (2d12+10 impacto)',
      abilityDetails: [
        { name: 'Invisibilidade Permanente & Agarrão (Livre)', desc: 'Totalmente invisível (+15 Furtividade, alvos desprevenidos). Ao acertar pancada, agarra (2d20+15).' },
        { name: 'Devorar Memória (Completa)', desc: 'Em alvo agarrado, causa 4d12 mental e apaga a memória de uma pessoa (Von DT 29 metade/evita); +1d12 de dano por ser perturbado.' },
        { name: 'Enigma de Medo', desc: 'Só pode ser visto ao ser fotografado por dispositivos de captura de imagem, perdendo Invisibilidade Permanente até o próximo turno de quem fotografou.' }
      ],
      desc: 'O Viajante das Polaroids: predador invisível que se move por fotografias e devora memórias.'
    },

    // --- LIVRO BÁSICO: AMEAÇAS DA REALIDADE & ANIMAIS FALTANTES ---
    {
      id: 'bandido_basico', name: 'Bandido', vd: 10, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 8, def: 14,
      attrs: { agi: 2, for: 2, int: 1, pre: 1, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Faca CaC: 2d20+5 (1d4+2 perfuração)',
      abilityDetails: [
        { name: 'Ataque Furtivo (Livre, 1x/rodada)', desc: '+1d6 de dano contra alvos desprevenidos ou flanqueados.' }
      ],
      desc: 'Criminoso comum armado com faca e táticas oportunistas.'
    },
    {
      id: 'soldado_aluguel_basico', name: 'Soldado de Aluguel', vd: 40, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 25, def: 18,
      attrs: { agi: 2, for: 2, int: 1, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Machete CaC: 2d20+10, crít 19 (1d6+9 corte) · Fuzil de Assalto Médio: 2d20+10, crít 19/x3 (2d8+9 balístico)',
      abilityDetails: [
        { name: 'Ataque em Movimento (Completa)', desc: 'Percorre seu deslocamento e ataca em qualquer ponto durante o movimento.' }
      ],
      desc: 'Combatente profissional equipado com fuzil de assalto.'
    },
    {
      id: 'assassino_basico', name: 'Assassino', vd: 80, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 90, def: 26,
      attrs: { agi: 4, for: 2, int: 3, pre: 3, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Evasão',
      attacks: 'Faca CaC x2: 4d20+17, crít 19 (1d4+11 corte) · Pistola Curto x2: 4d20+15, crít 16/x4 (1d12+14 balístico)',
      abilityDetails: [
        { name: 'Ataque Furtivo (+4d6) & Mão na Boca (Livre)', desc: 'Ao acertar furtivo CaC em desprevenido, agarra (2d20+15) impedindo a vítima de falar.' },
        { name: 'Assassinar (Movimento)', desc: 'Dobra os dados extras do próximo Ataque Furtivo contra o alvo analisado.' }
      ],
      desc: 'Matador discreto e letal especializado em emboscadas silenciosas.'
    },
    {
      id: 'comandante_mercenario_basico', name: 'Comandante Mercenário', vd: 120, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '6m', pv: 145, def: 29,
      attrs: { agi: 3, for: 3, int: 2, pre: 2, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração',
      attacks: 'Machete CaC x2: 3d20+17, crít 19 (1d6+15 corte) · Metralhadora Médio x2: 2d20+17, crít 19/x3 (3d12+15 balístico)',
      abilityDetails: [
        { name: 'Sadismo & Ataque em Movimento (Completa)', desc: 'Ao causar dano, próximo ataque ganha +1d20 e +1 dado de dano. Ataca durante o movimento.' },
        { name: 'Ordens (Movimento)', desc: 'Aliados em alcance médio recebem +1d20 em perícias e +1 dado de dano até o fim da cena.' }
      ],
      desc: 'Oficial veterano de forças mercenárias que potencializa seus subordinados.'
    },
    {
      id: 'investido_basico', name: 'Investido', vd: 40, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 35, def: 17,
      attrs: { agi: 2, for: 1, int: 2, pre: 2, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Faca CaC: 2d20+5, crít 19 (1d4+1 corte) · Revólver Curto: 2d20, crít 19/x3 (2d6 balístico)',
      abilityDetails: [
        { name: 'Conjurador (DT 17, até 5 PE)', desc: 'Conjura 2 rituais de 1º círculo e 2 de 2º círculo de até dois elementos sem gastar PE.' }
      ],
      desc: 'Cultista intermediário comprometido com os ritos de sua entidade.'
    },
    {
      id: 'lider_de_culto_basico', name: 'Líder de Culto', vd: 140, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 150, def: 27,
      attrs: { agi: 2, for: 1, int: 3, pre: 3, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Faca CaC: 2d20+10, crít 19 (1d4+1 corte) · Revólver Curto: 2d20+5, crít 19/x3 (2d6 balístico)',
      abilityDetails: [
        { name: 'Conjurador (DT 25, até 10 PE)', desc: 'Conjura 2 rituais de 1º, 2 de 2º e 2 de 3º círculo de até dois elementos sem gastar PE.' }
      ],
      desc: 'Mestre ocultista experiente que comanda células cultistas sob disfarce social.'
    },
    {
      id: 'policial_basico', name: 'Policial', vd: 20, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 15, def: 19,
      attrs: { agi: 2, for: 2, int: 1, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Bastão CaC: 2d20+5 (1d8+7 impacto) · Pistola Curto: 2d20+5, crít 18 (1d12+5 balístico)',
      abilityDetails: [
        { name: 'Patrulha Padrão', desc: 'Representa policiais, vigias e seguranças armados.' }
      ],
      desc: 'Agente da lei padrão equipado com pistola e bastão.'
    },
    {
      id: 'policial_elite_basico', name: 'Policial de Elite', vd: 60, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '6m', pv: 40, def: 27,
      attrs: { agi: 3, for: 3, int: 1, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'RD 5 Balístico/Corte/Impacto/Perfuração · Fortificação 50%',
      attacks: 'Bastão CaC x2: 3d20+10 (1d8+13 impacto) · Fuzil de Assalto Médio: 3d20+10, crít 17/x3 (2d8+13 balístico)',
      abilityDetails: [
        { name: 'Fortificação & Lança-Granadas (Padrão, 1x/cena)', desc: '50% de chance de ignorar dano extra de crítico/furtivo. Dispara granada em 6m (8d6 impacto, Ref DT 19 metade).' },
        { name: 'Empurrar e Atirar (Completa)', desc: 'Empurra 3m (Fort DT 19) e dispara fuzil (+1d20 e +2d8 dano se empurrar).' }
      ],
      desc: 'Operador tático fortemente blindado para ocorrências de alto risco.'
    },
    {
      id: 'chefe_policia_basico', name: 'Chefe de Polícia', vd: 100, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m', pv: 105, def: 25,
      attrs: { agi: 2, for: 3, int: 2, pre: 3, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Bastão CaC x2: 3d20+15 (1d8+8 impacto) · Espingarda Curto x2: 2d20+17, crít x3 (4d6+12 balístico)',
      abilityDetails: [
        { name: 'Teimoso (Reação, 1x/cena)', desc: 'Ignora um efeito que exija teste de resistência ou reduz um dano recém-sofrido à metade.' }
      ],
      desc: 'Delegado ou coronel experiente difícil de intimidar.'
    },
    {
      id: 'cao_de_guarda_basico', name: 'Cão de Guarda', vd: 10, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '12m', pv: 12, def: 14,
      attrs: { agi: 2, for: 2, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Mordida CaC: 2d20+5 (1d6+2 corte)',
      abilityDetails: [
        { name: 'Derrubar (Livre)', desc: 'Ao acertar mordida, pode tentar derrubar o alvo (2d20+5).' }
      ],
      desc: 'Cão treinado para guarda, patrulha policial ou caça.'
    },
    {
      id: 'enxame_abelhas_basico', name: 'Enxame de Abelhas', vd: 10, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '3m · Voo 9m', pv: 10, def: 15,
      attrs: { agi: 1, for: 0, int: 0, pre: 1, vig: 0 },
      presenca: 'Nenhuma', resistances: 'Metade dano de armas · Imune a manobras · +50% dano área',
      attacks: 'Enxame (automático no espaço): 2d6 perfuração',
      abilityDetails: [
        { name: 'Zumbido Nauseante', desc: 'Quem sofre dano do enxame fica enjoado por 1 rodada (Fort DT 15 evita).' }
      ],
      desc: 'Nuvem agressiva de abelhas protegendo sua colmeia.'
    },
    {
      id: 'enxame_ratos_basico', name: 'Enxame de Ratos', vd: 10, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '9m · Escalar/Nadar 6m', pv: 15, def: 13,
      attrs: { agi: 1, for: 0, int: 0, pre: 1, vig: 1 },
      presenca: 'Nenhuma', resistances: 'Metade dano de armas · Imune a manobras · +50% dano área',
      attacks: 'Enxame (automático no espaço): 2d6 perfuração',
      abilityDetails: [
        { name: 'Doença', desc: 'Quem sofre dano contrai febre hemorrágica (Fort DT 15 evita).' }
      ],
      desc: 'Horda faminta de roedores movida por pânico ou energia paranormal.'
    },
    {
      id: 'jacare_basico', name: 'Jacaré', vd: 40, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Grande', move: '6m · Nadar 9m', pv: 40, def: 16,
      attrs: { agi: 1, for: 3, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Mordida CaC: 3d20+5 (1d8+8 corte) · Cauda CaC: 3d20+5 (1d12 impacto)',
      abilityDetails: [
        { name: 'Agarrão (Livre) & Giro da Morte', desc: 'Ao acertar mordida, agarra (3d20+7). Se causar dano de agarrar dentro da água, causa +2d8 de dano.' }
      ],
      desc: 'Réptil predador de grande porte perigoso dentro da água.'
    },
    {
      id: 'javaporco_basico', name: 'Javaporco', vd: 20, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Médio', move: '12m', pv: 35, def: 14,
      attrs: { agi: 1, for: 2, int: 0, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Mordida CaC: 2d20+5 (1d8+4 corte)',
      abilityDetails: [
        { name: 'Ferocidade & Mordida Final (Reação)', desc: 'Ao sofrer dano, ganha +1d20 em ataques e +1 dado de dano até o fim da cena. A 0 PV faz 1 mordida antes de morrer.' }
      ],
      desc: 'Híbrido voraz e agressivo encontrado em zonas rurais.'
    },
    {
      id: 'onca_pintada_basico', name: 'Onça-Pintada', vd: 40, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Grande', move: '12m · Escalar/Nadar 6m', pv: 55, def: 16,
      attrs: { agi: 3, for: 3, int: 0, pre: 1, vig: 2 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Mordida CaC: 3d20+10 (1d8+5 corte) · Garras CaC x2: 3d20+10, crít 19 (1d6+5 corte)',
      abilityDetails: [
        { name: 'Agarrão (Livre) & Bote (Completa)', desc: 'Agarra ao acertar mordida (3d20+7). Bote faz investida atacando com mordida e garras no mesmo alvo.' }
      ],
      desc: 'Maior felino das Américas, predador furtivo das selvas brasileiras.'
    },
    {
      id: 'sucuri_basico', name: 'Sucuri', vd: 40, element: 'realidade', elements: ['realidade'], source: 'basico',
      size: 'Grande', move: '6m · Escalar/Nadar 9m', pv: 68, def: 16,
      attrs: { agi: 2, for: 3, int: 0, pre: 1, vig: 3 },
      presenca: 'Nenhuma', resistances: 'Nenhuma',
      attacks: 'Mordida CaC: 3d20+10 (1d6+8 corte)',
      abilityDetails: [
        { name: 'Agarrão (Livre) & Constrição (Livre)', desc: 'Ao acertar mordida, agarra (3d20+12). No início de seus turnos, causa 2d6+8 impacto a quem estiver agarrando.' }
      ],
      desc: 'Grande serpente constritora capaz de esmagar presas com facilidade.'
    }
  ];

  const existingIds = new Set(D.CREATURES.map(c => c.id));
  for (const c of NEW_CREATURES) {
    if (!existingIds.has(c.id)) {
      D.CREATURES.push(c);
      existingIds.add(c.id);
    }
  }
})();
