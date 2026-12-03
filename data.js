const ORDEM_DATA = {
  attributes: [
    { code: "AGI", name: "Agilidade" },
    { code: "FOR", name: "Força" },
    { code: "INT", name: "Intelecto" },
    { code: "PRE", name: "Presença" },
    { code: "VIG", name: "Vigor" }
  ],

  nexTable: [
    { nex: 5, rank: "Recruta", pvBase: 0, pvPerNex: 0, peBase: 0, pePerNex: 0, sanBase: 0, sanPerNex: 0, attrIncreases: 0, peLimit: 1 },
    { nex: 10, rank: "Recruta", pvPerNex: 1, pePerNex: 1, sanPerNex: 1, attrIncreases: 0, peLimit: 2 },
    { nex: 15, rank: "Recruta", pvPerNex: 2, pePerNex: 2, sanPerNex: 2, attrIncreases: 1, peLimit: 3 },
    { nex: 20, rank: "Recruta", pvPerNex: 3, pePerNex: 3, sanPerNex: 3, attrIncreases: 1, peLimit: 4 },
    { nex: 25, rank: "Recruta", pvPerNex: 4, pePerNex: 4, sanPerNex: 4, attrIncreases: 1, peLimit: 5 },
    { nex: 30, rank: "Recruta", pvPerNex: 5, pePerNex: 5, sanPerNex: 5, attrIncreases: 1, peLimit: 6 },
    { nex: 35, rank: "Operador", pvPerNex: 6, pePerNex: 6, sanPerNex: 6, attrIncreases: 1, peLimit: 7 },
    { nex: 40, rank: "Operador", pvPerNex: 7, pePerNex: 7, sanPerNex: 7, attrIncreases: 2, peLimit: 8 },
    { nex: 45, rank: "Operador", pvPerNex: 8, pePerNex: 8, sanPerNex: 8, attrIncreases: 2, peLimit: 9 },
    { nex: 50, rank: "Operador", pvPerNex: 9, pePerNex: 9, sanPerNex: 9, attrIncreases: 2, peLimit: 10 },
    { nex: 55, rank: "Operador", pvPerNex: 10, pePerNex: 10, sanPerNex: 10, attrIncreases: 2, peLimit: 11 },
    { nex: 60, rank: "Operador", pvPerNex: 11, pePerNex: 11, sanPerNex: 11, attrIncreases: 2, peLimit: 12 },
    { nex: 65, rank: "Agente Especial", pvPerNex: 12, pePerNex: 12, sanPerNex: 12, attrIncreases: 2, peLimit: 13 },
    { nex: 70, rank: "Agente Especial", pvPerNex: 13, pePerNex: 13, sanPerNex: 13, attrIncreases: 3, peLimit: 14 },
    { nex: 75, rank: "Agente Especial", pvPerNex: 14, pePerNex: 14, sanPerNex: 14, attrIncreases: 3, peLimit: 15 },
    { nex: 80, rank: "Agente Especial", pvPerNex: 15, pePerNex: 15, sanPerNex: 15, attrIncreases: 3, peLimit: 16 },
    { nex: 85, rank: "Agente Especial", pvPerNex: 16, pePerNex: 16, sanPerNex: 16, attrIncreases: 3, peLimit: 17 },
    { nex: 90, rank: "Agente Especial", pvPerNex: 17, pePerNex: 17, sanPerNex: 17, attrIncreases: 3, peLimit: 18 },
    { nex: 95, rank: "Oficial de Operações", pvPerNex: 18, pePerNex: 18, sanPerNex: 18, attrIncreases: 3, peLimit: 19 },
    { nex: 99, rank: "Oficial de Operações", pvPerNex: 19, pePerNex: 19, sanPerNex: 19, attrIncreases: 4, peLimit: 20 }
  ],

  classes: {
    Combatente: {
      pvInit: 20, pvLevel: 4,
      peInit: 2, peLevel: 2,
      sanInit: 12, sanLevel: 3,
      baseSkillsCount: 2,
      summary: "Treinado para combate direto, resistência física e linha de frente.",
      tracks: [
        { id: "aniquilador", name: "Aniquilador", desc: "Especialista em uma arma favorita com redução de categoria e dano extra." },
        { id: "comandante_campo", name: "Comandante de Campo", desc: "Liderança tática, ordens e apoio à equipe em combate." },
        { id: "guerreiro", name: "Guerreiro", desc: "Manobras ofensivas, revide e controle corpo a corpo." },
        { id: "operacoes_especiais", name: "Operações Especiais", desc: "Iniciativa, ação extra e precisão tática." },
        { id: "agente_secreto", name: "Agente Secreto", desc: "Furtividade, infiltração e ataques furtivos (Sobrevivendo ao Horror)." }
      ]
    },
    Especialista: {
      pvInit: 16, pvLevel: 3,
      peInit: 3, peLevel: 3,
      sanInit: 16, sanLevel: 4,
      baseSkillsCount: 7,
      summary: "Versátil em perícias, investigação, enigmas e soluções técnicas.",
      tracks: [
        { id: "atirador_elite", name: "Atirador de Elite", desc: "Precisão de longo alcance e disparos letais." },
        { id: "infiltrador", name: "Infiltrador", desc: "Furtividade, sabotagem e golpes sorrateiros." },
        { id: "medico_campo", name: "Médico de Campo", desc: "Estabilização rápida, cura e suporte vital." },
        { id: "tecnico", name: "Técnico", desc: "Engenhocas, improviso de itens e redução de categoria." },
        { id: "perseverante", name: "Perseverante", desc: "Resiliência mental e física sob pressão (Sobrevivendo ao Horror)." }
      ]
    },
    Ocultista: {
      pvInit: 12, pvLevel: 2,
      peInit: 4, peLevel: 4,
      sanInit: 20, sanLevel: 5,
      baseSkillsCount: 6,
      summary: "Estudioso do Outro Lado, conjurador de rituais e especialista no paranormal.",
      tracks: [
        { id: "conduite", name: "Conduíte", desc: "Manipulação ágil de rituais e ampliação de alcance/execução." },
        { id: "flagelador", name: "Flagelador", desc: "Canaliza dor e PV próprios para potencializar PE e rituais." },
        { id: "graduado", name: "Graduado", desc: "Repertório amplo de rituais e domínio acadêmico." },
        { id: "intuition", name: "Intuitivo", desc: "Defesa contra o paranormal e resistência mental superior." },
        { id: "possuido", name: "Possuído", desc: "Vínculo simbiótico com entidade paranormal (Sobrevivendo ao Horror)." }
      ]
    }
  },

  origins: [
    {
      id: "academico",
      name: "Acadêmico",
      skill: "Ciências",
      powerName: "Saber é Poder",
      powerDesc: "Quando faz um teste de intelecto, pode gastar 2 PE para somar seu INT no teste."
    },
    {
      id: "agente_saude",
      name: "Agente de Saúde",
      skill: "Medicina",
      powerName: "Domínio Médico",
      powerDesc: "Soma seu INT ao total de PV curados quando usa Medicina para tratar ferimentos."
    },
    {
      id: "amnesico",
      name: "Amnésico",
      skill: "Percepção",
      powerName: "Lembranças Fragmentadas",
      powerDesc: "Recupera flashes de memória que concedem bônus situacionais aprovados pelo mestre."
    },
    {
      id: "artista",
      name: "Artista",
      skill: "Artes",
      powerName: "Magnum Opus",
      powerDesc: "Uma vez por missão, recebe +5 em um teste de perícia relacionado à sua obra."
    },
    {
      id: "atleta",
      name: "Atleta",
      skill: "Atletismo",
      powerName: "110%",
      powerDesc: "Pode gastar 2 PE para receber +5 em testes de Atletismo ou Acrobacia até o fim da cena."
    },
    {
      id: "criminoso",
      name: "Criminoso",
      skill: "Crime",
      powerName: "O Crime Compensa",
      powerDesc: "No final de uma missão, recebe um item extra de categoria até I sem custo."
    },
    {
      id: "cultista_arrependido",
      name: "Cultista Arrependido",
      skill: "Ocultismo",
      powerName: "Traços do Outro Lado",
      powerDesc: "Começa com um poder paranormal e perde 10 de Sanidade inicial."
    },
    {
      id: "desgarrado",
      name: "Desgarrado",
      skill: "Sobrevivência",
      powerName: "Calejado",
      powerDesc: "Recebe +1 PV para cada 5% de NEX."
    },
    {
      id: "engenheiro",
      name: "Engenheiro",
      skill: "Profissão",
      powerName: "Ferramentas Favoritas",
      powerDesc: "Reduz em 1 a categoria de um item escolhido a cada missão."
    },
    {
      id: "executivo",
      name: "Executivo",
      skill: "Diplomacia",
      powerName: "Processo Otimizado",
      powerDesc: "Em testes para obter pistas ou recursos em cenas de interlúdio, pode gastar 2 PE para +5."
    },
    {
      id: "investigador",
      name: "Investigador",
      skill: "Investigação",
      powerName: "Faro para Pistas",
      powerDesc: "Soma INT em testes de Investigação."
    },
    {
      id: "lutador",
      name: "Lutador",
      skill: "Luta",
      powerName: "Mão Pesada",
      powerDesc: "Recebe +2 de dano em ataques corpo a corpo com armas simples ou desarmados."
    },
    {
      id: "militar",
      name: "Militar",
      skill: "Pontaria",
      powerName: "Para Bellum",
      powerDesc: "Recebe +2 de dano com armas de fogo."
    },
    {
      id: "operario",
      name: "Operário",
      skill: "Fortitude",
      powerName: "Ferramenta de Trabalho",
      powerDesc: "Escolhe uma arma simples ou ferramenta como favorita (+1 em ataque e dano)."
    },
    {
      id: "policial",
      name: "Policial",
      skill: "Percepção",
      powerName: "Patrulha",
      powerDesc: "Recebe +2 em Defesa enquanto estiver em cenas de ação ou investigação."
    },
    {
      id: "reporter",
      name: "Repórter",
      skill: "Investigação",
      powerName: "Investigação Jornalística",
      powerDesc: "Recebe +5 em testes para descobrir informações com fontes e testemunhas."
    },
    {
      id: "servidor_publico",
      name: "Servidor Público",
      skill: "Vontade",
      powerName: "Espírito Cívico",
      powerDesc: "Em testes para resistir a efeitos mentais ou medo, pode gastar 2 PE para +5."
    },
    {
      id: "teorico_conspiracao",
      name: "Teórico da Conspiração",
      skill: "Investigação",
      powerName: "Eu Já Sabia",
      powerDesc: "Recebe resistência a dano mental igual ao seu INT."
    },
    {
      id: "ti",
      name: "T.I.",
      skill: "Tecnologia",
      powerName: "Motor de Busca",
      powerDesc: "Pode gastar 2 PE para substituir testes de investigação ou ciências por Tecnologia."
    },
    {
      id: "trabalhador_rural",
      name: "Trabalhador Rural",
      skill: "Adestramento",
      powerName: "Desbravador",
      powerDesc: "Em cenas em áreas naturais ou ermos, não sofre penalidade de deslocamento difícil."
    },
    {
      id: "trambiqueiro",
      name: "Trambiqueiro",
      skill: "Enganação",
      powerName: "Impostor",
      powerDesc: "Pode gastar 2 PE para se passar por outra pessoa com +5 em Enganação."
    },
    {
      id: "universitario",
      name: "Universitário",
      skill: "Atualidades",
      powerName: "Dedicação",
      powerDesc: "Recebe +1 PE adicional e +1 PE por NEX acima de 5%."
    },
    {
      id: "vitima",
      name: "Vítima",
      skill: "Reflexos",
      powerName: "Cicatrizes Psicológicas",
      powerDesc: "Recebe +1 de Sanidade para cada 5% de NEX."
    }
  ],

  skills: [
    { name: "Acrobacia", attr: "AGI" },
    { name: "Adestramento", attr: "PRE" },
    { name: "Artes", attr: "PRE" },
    { name: "Atletismo", attr: "FOR" },
    { name: "Atualidades", attr: "INT" },
    { name: "Ciências", attr: "INT" },
    { name: "Crime", attr: "AGI" },
    { name: "Diplomacia", attr: "PRE" },
    { name: "Enganação", attr: "PRE" },
    { name: "Fortitude", attr: "VIG" },
    { name: "Furtividade", attr: "AGI" },
    { name: "Iniciativa", attr: "AGI" },
    { name: "Intimidação", attr: "PRE" },
    { name: "Intuição", attr: "PRE" },
    { name: "Investigação", attr: "INT" },
    { name: "Luta", attr: "FOR" },
    { name: "Medicina", attr: "INT" },
    { name: "Ocultismo", attr: "INT" },
    { name: "Percepção", attr: "PRE" },
    { name: "Pilotagem", attr: "AGI" },
    { name: "Pontaria", attr: "AGI" },
    { name: "Profissão", attr: "INT" },
    { name: "Reflexos", attr: "AGI" },
    { name: "Religião", attr: "PRE" },
    { name: "Sobrevivência", attr: "INT" },
    { name: "Tática", attr: "INT" },
    { name: "Tecnologia", attr: "INT" },
    { name: "Vontade", attr: "PRE" }
  ],

  powers: [
    { id: "golpe_pesado", name: "Golpe Pesado", type: "Combate", desc: "+1 dado de dano do mesmo tipo com armas corpo a corpo." },
    { id: "ataque_de_oportunidade", name: "Ataque de Oportunidade", type: "Combate", desc: "Desfere ataque corpo a corpo em inimigo que abandona área adjacente." },
    { id: "sangue_de_ferro", name: "Sangue de Ferro", type: "Sangue", desc: "+2 PV por NEX e +2 em testes de resistência contra dor/veneno." },
    { id: "potencial_aprimorado", name: "Potencial Aprimorado", type: "Energia", desc: "+1 PE por NEX." },
    { id: "transcender_sangue", name: "Afinidade / Sangue Vivo", type: "Paranormal", desc: "Intensifica reações viscerais e bônus de Sangue." },
    { id: "transcender_morte", name: "Potencial de Morte", type: "Paranormal", desc: "Manipula o tempo e a entropia em momentos críticos." },
    { id: "transcender_conhecimento", name: "Conhecimento Proibido", type: "Paranormal", desc: "Amplia leitura de sigilos e compreensão paranormal." },
    { id: "transcender_energia", name: "Caos Controlado", type: "Paranormal", desc: "Extrai instabilidade controlada da Energia." }
  ],

  // Amaldiçoar Arma disponível para TODOS os 4 elementos
  rituals: [
    {
      id: "amaldicoar_arma_sangue",
      name: "Amaldiçoar Arma (Sangue)",
      circle: "1º Círculo",
      element: "Sangue",
      desc: "Impregna uma arma corpo a corpo ou de arremesso com Sangue (+1d6 de dano de Sangue; +2d6 no 2º círculo e +4d6 no 3º)."
    },
    {
      id: "amaldicoar_arma_morte",
      name: "Amaldiçoar Arma (Morte)",
      circle: "1º Círculo",
      element: "Morte",
      desc: "Impregna uma arma corpo a corpo ou de arremesso com Morte (+1d6 de dano de Morte; +2d6 no 2º círculo e +4d6 no 3º)."
    },
    {
      id: "amaldicoar_arma_conhecimento",
      name: "Amaldiçoar Arma (Conhecimento)",
      circle: "1º Círculo",
      element: "Conhecimento",
      desc: "Impregna uma arma corpo a corpo ou de arremesso com Conhecimento (+1d6 de dano de Conhecimento; +2d6 no 2º círculo e +4d6 no 3º)."
    },
    {
      id: "amaldicoar_arma_energia",
      name: "Amaldiçoar Arma (Energia)",
      circle: "1º Círculo",
      element: "Energia",
      desc: "Impregna uma arma corpo a corpo ou de arremesso com Energia (+1d6 de dano de Energia; +2d6 no 2º círculo e +4d6 no 3º)."
    },
    {
      id: "cicatrizacao",
      name: "Cicatrização",
      circle: "1º Círculo",
      element: "Morte",
      desc: "Acelera o tempo no corpo do alvo, recuperando PV ao custo de envelhecimento/custo adicional."
    },
    {
      id: "decadencia",
      name: "Decadência",
      circle: "1º Círculo",
      element: "Morte",
      desc: "Causa dano de Morte por toque e enfraquece a vitalidade do alvo."
    },
    {
      id: "eletrecidade_arremesso",
      name: "Eletrocussão",
      circle: "1º Círculo",
      element: "Energia",
      desc: "Dispara descarga de Energia causando dano elétrico."
    },
    {
      id: "odior_instantaneo",
      name: "Ódio Incontrolável",
      circle: "1º Círculo",
      element: "Sangue",
      desc: "Desperta fúria desmedida, concedendo ataque extra e resistência a dano."
    },
    {
      id: "pertubacao",
      name: "Perturbação",
      circle: "1º Círculo",
      element: "Conhecimento",
      desc: "Comanda a mente do alvo com uma palavra carregada de Conhecimento."
    },
    {
      id: "terceiro_olho",
      name: "Terceiro Olho",
      circle: "1º Círculo",
      element: "Conhecimento",
      desc: "Permite enxergar auras paranormais, rituais ativos e elementos."
    }
  ],

  modifications: [
    { id: "calibrada", name: "Calibrada", categoryCost: 1, desc: "+1 na margem de ameaça da arma." },
    { id: "certeira", name: "Certeira", categoryCost: 1, desc: "+2 em testes de ataque com a arma." },
    { id: "perigosa", name: "Perigosa", categoryCost: 1, desc: "+2 no multiplicador de crítico ou +1 dado de crítico conforme regra." },
    { id: "reforcada", name: "Reforçada", categoryCost: 1, desc: "+10 PV ou redução de dano em proteção/escudo." },
    { id: "discreta", name: "Discreta", categoryCost: 1, desc: "+5 em Furtividade/Crime para ocultar o item." }
  ]
};
