// data.js — Ordem Paranormal RPG (Livro de Regras v1.3)
const ORDEM_DATA = {
  nexLevels: [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99],

  peLimitByNex: {
    0: 1,
    5: 1, 10: 2, 15: 3, 20: 4, 25: 5,
    30: 6, 35: 7, 40: 8, 45: 9, 50: 10,
    55: 11, 60: 12, 65: 13, 70: 14, 75: 15,
    80: 16, 85: 17, 90: 18, 95: 19, 99: 20
  },

  patentes: [
    { nome: "Recruta", pp: 0, credito: "Baixo", limites: { 0: "Ilimitado", 1: 2, 2: 0, 3: 0, 4: 0 } },
    { nome: "Operador", pp: 20, credito: "Médio", limites: { 0: "Ilimitado", 1: 3, 2: 1, 3: 0, 4: 0 } },
    { nome: "Agente Especial", pp: 50, credito: "Médio", limites: { 0: "Ilimitado", 1: 3, 2: 2, 3: 1, 4: 0 } },
    { nome: "Oficial de Operações", pp: 100, credito: "Alto", limites: { 0: "Ilimitado", 1: 3, 2: 3, 3: 2, 4: 1 } },
    { nome: "Agente de Elite", pp: 200, credito: "Ilimitado", limites: { 0: "Ilimitado", 1: 3, 2: 3, 3: 3, 4: 2 } }
  ],

  classes: {
    Combatente: {
      pvInicial: 20,
      pvPorNex: 4,
      peInicial: 2,
      pePorNex: 2,
      sanInicial: 12,
      sanPorNex: 3,
      periciasLivresBase: 1,
      grauTreinamentoQtdBase: 2,
      proficiencias: ["Armas Simples", "Armas Táticas", "Proteções Leves"],
      trilhas: {
        Aniquilador: {
          nex10: { nome: "A Favorita", desc: "Escolha uma arma para ser sua favorita. A categoria da arma escolhida é reduzida em I." },
          nex40: { nome: "Técnica Secreta", desc: "Categoria reduzida em II. Em ataques com ela, gaste 2 PE para Amplo (+1 alvo adjacente no alcance) ou Destruidor (+1 no multiplicador de crítico)." },
          nex65: { nome: "Técnica Sublime", desc: "Adiciona Letal (+2 margem; 2x para +5) e Perfurante (ignora até 5 de RD)." },
          nex99: { nome: "Máquina de Matar", desc: "Categoria reduzida em III, +2 na margem de ameaça e +1 dado de dano do mesmo tipo." }
        },
        "Comandante de Campo": {
          nex10: { nome: "Inspirar Confiança", desc: "Reação e 2 PE para fazer um aliado em alcance curto rolar novamente um teste recém-realizado." },
          nex40: { nome: "Estrategista", desc: "Ação padrão e 1 PE por aliado em alcance curto (limitado por INT): ganham ação de movimento extra no próximo turno." },
          nex65: { nome: "Brecha na Guarda", desc: "1x/rodada, quando aliado em alcance curto causa dano, reação e 2 PE para você ou aliado em alcance curto fazer ataque extra. Alcance sobe para médio." },
          nex99: { nome: "Oficial Comandante", desc: "Ação padrão e 5 PE para cada aliado visível em alcance médio receber ação padrão extra no próximo turno." }
        },
        Guerreiro: {
          nex10: { nome: "Técnica Letal", desc: "+2 na margem de ameaça com todos os ataques corpo a corpo." },
          nex40: { nome: "Revidar", desc: "Ao bloquear um ataque, reação e 2 PE para fazer ataque corpo a corpo contra o atacante." },
          nex65: { nome: "Força Opressora", desc: "Ao acertar corpo a corpo, 1 PE para manobra derrubar ou empurrar como ação livre (+5 empurrar a cada 10 de dano; se derrubar, 1 PE para ataque extra)." },
          nex99: { nome: "Potência Máxima", desc: "Ao usar Ataque Especial corpo a corpo, todos os bônus numéricos são dobrados." }
        },
        "Operações Especiais": {
          nex10: { nome: "Iniciativa Aprimorada", desc: "+5 em Iniciativa e uma ação de movimento adicional na 1ª rodada." },
          nex40: { nome: "Ataque Extra", desc: "1x/rodada, ao fazer um ataque, gaste 2 PE para fazer um ataque adicional." },
          nex65: { nome: "Surto de Adrenalina", desc: "1x/rodada, gaste 5 PE para realizar uma ação padrão ou de movimento adicional." },
          nex99: { nome: "Sempre Alerta", desc: "Recebe uma ação padrão adicional no início de cada cena de combate." }
        },
        "Tropa de Choque": {
          nex10: { nome: "Casca Grossa", desc: "+1 PV por 5% de NEX e soma VIG na RD ao fazer bloqueio." },
          nex40: { nome: "Cai Dentro", desc: "Quando oponente em alcance curto ataca aliado, reação e 1 PE para forçar Vontade (DT VIG); se falhar, ataca você." },
          nex65: { nome: "Duro de Matar", desc: "Ao sofrer dano não paranormal, reação e 2 PE reduzem dano à metade (NEX 85%: também dano paranormal)." },
          nex99: { nome: "Inquebrável", desc: "Machucado: +5 Defesa e RD 5. Morrendo: não fica indefeso e ainda pode realizar ações." }
        }
      },
      poderes: [
        { nome: "Armamento Pesado", req: "FOR 2", desc: "Proficiência com armas pesadas." },
        { nome: "Artista Marcial", req: "—", desc: "Ataques desarmados causam 1d6, podem ser letais e se tornam ágeis (1d8 em NEX 35%, 1d10 em NEX 70%)." },
        { nome: "Ataque de Oportunidade", req: "—", desc: "Quando um ser sai voluntariamente de espaço adjacente, reação e 1 PE para ataque corpo a corpo." },
        { nome: "Combater com Duas Armas", req: "AGI 3, treinado em Luta ou Pontaria", desc: "Com duas armas (ao menos uma leve) e ação agredir, faz dois ataques com -1d20 em ambos até o próximo turno." },
        { nome: "Combate Defensivo", req: "INT 2", desc: "Ao agredir, pode sofrer -1d20 nos ataques até o próximo turno para receber +5 na Defesa." },
        { nome: "Golpe Demolidor", req: "FOR 2, treinado em Luta", desc: "Em manobra quebrar ou ataque a objeto, 1 PE causa +2 dados de dano do mesmo tipo da arma." },
        { nome: "Golpe Pesado", req: "—", desc: "Enquanto empunha arma corpo a corpo, o dano dela aumenta em mais um dado do mesmo tipo." },
        { nome: "Incansável", req: "—", desc: "1x/cena, 2 PE para ação de investigação adicional usando FOR ou AGI." },
        { nome: "Presteza Atlética", req: "—", desc: "Em facilitar investigação, 1 PE para usar FOR ou AGI; se passar, próximo aliado ganha +1d20." },
        { nome: "Proteção Pesada", req: "NEX 30%", desc: "Proficiência com Proteções Pesadas." },
        { nome: "Reflexos Defensivos", req: "AGI 2", desc: "+2 em Defesa e em testes de resistência." },
        { nome: "Saque Rápido", req: "Treinado em Iniciativa", desc: "Sacar/guardar itens como ação livre; recarrega arma de disparo 1x/rodada como ação livre." },
        { nome: "Segurar o Gatilho", req: "NEX 60%", desc: "Ao acertar arma de fogo, faz ataque extra no mesmo alvo pagando 2 PE por ataque já feito no turno." },
        { nome: "Sentido Tático", req: "INT 2, treinado em Percepção e Tática", desc: "Movimento e 2 PE para ganhar +INT em Defesa e testes de resistência até o fim da cena." },
        { nome: "Tanque de Guerra", req: "Proteção Pesada", desc: "Com proteção pesada, Defesa e RD dela aumentam em +2." },
        { nome: "Tiro Certeiro", req: "Treinado em Pontaria", desc: "Com arma de disparo, soma AGI no dano e ignora penalidade contra alvo em combate corpo a corpo." },
        { nome: "Tiro de Cobertura", req: "—", desc: "Padrão e 1 PE: atira para prender alvo no lugar e impor -5 em ataques (Pontaria vs Vontade)." },
        { nome: "Transcender", req: "—", desc: "Escolhe um poder paranormal; não ganha Sanidade neste aumento de NEX." },
        { nome: "Treinamento em Perícia", req: "—", desc: "Torna-se treinado em duas perícias (veterano a partir de NEX 35%; expert a partir de NEX 70%)." }
      ]
    },

    Especialista: {
      pvInicial: 16,
      pvPorNex: 3,
      peInicial: 3,
      pePorNex: 3,
      sanInicial: 16,
      sanPorNex: 4,
      periciasLivresBase: 7,
      grauTreinamentoQtdBase: 5,
      proficiencias: ["Armas Simples", "Proteções Leves"],
      trilhas: {
        "Atirador de Elite": {
          nex10: { nome: "Mira de Elite", desc: "Proficiência com armas de fogo de balas longas e soma INT no dano delas." },
          nex40: { nome: "Disparo Letal", desc: "Ao fazer a ação mirar, 1 PE aumenta margem de ameaça do próximo ataque em +2 até o fim do próximo turno." },
          nex65: { nome: "Disparo Impactante", desc: "Com arma de fogo, 2 PE para substituir dano por manobra derrubar, desarmar, empurrar ou quebrar." },
          nex99: { nome: "Atirar para Matar", desc: "Crítico com arma de fogo causa dano máximo sem precisar rolar dados." }
        },
        Infiltrador: {
          nex10: { nome: "Ataque Furtivo", desc: "1x/rodada contra alvo desprevenido (corpo a corpo/curto) ou flanqueado, 1 PE causa +1d6 (+2d6 NEX 40, +3d6 NEX 65, +4d6 NEX 99)." },
          nex40: { nome: "Gatuno", desc: "+5 em Atletismo e Crime e move-se normalmente ao esconder-se sem penalidade." },
          nex65: { nome: "Assassinar", desc: "Movimento e 3 PE analisam alvo em alcance curto: 1º Ataque Furtivo dobra dados extras e pode deixar inconsciente/morrendo (Fort DT AGI)." },
          nex99: { nome: "Sombra Fugaz", desc: "Ao fazer Furtividade após atacar/agir chamativo, 3 PE anula penalidade de -3d20." }
        },
        "Médico de Campo": {
          nex10: { nome: "Paramédico", desc: "Requer treino em Medicina e kit. Padrão e 2 PE curam 2d10 PV (+1d10 por +1 PE nos NEX 40, 65 e 99)." },
          nex40: { nome: "Equipe de Trauma", desc: "Padrão e 2 PE removem uma condição negativa (exceto morrendo) de aliado adjacente." },
          nex65: { nome: "Resgate", desc: "1x/rodada em alcance curto de aliado machucado/morrendo, aproxima-se como ação livre; curar/remover dá +5 Defesa a ambos." },
          nex99: { nome: "Reanimação", desc: "1x/cena, ação completa e 10 PE trazem de volta à vida personagem morto na mesma cena (exceto dano massivo)." }
        },
        Negociador: {
          nex10: { nome: "Eloquência", desc: "Ação completa e 1 PE/alvo em alcance curto: Diplomacia, Enganação ou Intimidação vs Vontade deixa fascinado enquanto concentra." },
          nex40: { nome: "Discurso Motivador", desc: "Padrão e 4 PE dão +1d20 em perícias até o fim da cena para você e aliados em curto (NEX 65%: 8 PE para +2d20)." },
          nex65: { nome: "Eu Conheço um Cara", desc: "1x/missão aciona rede de contatos para favor/apoio aprovado pelo mestre." },
          nex99: { nome: "Truque de Mestre", desc: "5 PE simulam efeito de habilidade usada por aliado na cena (cumpre custos e usa seus parâmetros)." }
        },
        Técnico: {
          nex10: { nome: "Inventário Otimizado", desc: "Soma INT à FOR para calcular capacidade de carga." },
          nex40: { nome: "Remendão", desc: "Completa e 1 PE removem quebrado de item adjacente; equipamentos gerais reduzem categoria em I." },
          nex65: { nome: "Improvisar", desc: "Completa e 2 PE (+2/categoria) improvisam equipamento geral funcional até o fim da cena." },
          nex99: { nome: "Preparado para Tudo", desc: "Movimento e 3 PE/categoria puxam item (exceto arma) do fundo da bolsa." }
        }
      },
      poderes: [
        { nome: "Artista Marcial", req: "—", desc: "Ataques desarmados causam 1d6, podem ser letais e contam como armas ágeis (1d8 NEX 35, 1d10 NEX 70)." },
        { nome: "Balística Avançada", req: "—", desc: "Proficiência com armas táticas de fogo e +2 de dano com armas de fogo." },
        { nome: "Conhecimento Aplicado", req: "INT 2", desc: "Em teste de perícia (exceto Luta/Pontaria), 2 PE mudam atributo-base para INT." },
        { nome: "Hacker", req: "Treinado em Tecnologia", desc: "+5 em Tecnologia para invadir sistemas e reduz tempo de hackear para ação completa." },
        { nome: "Mãos Rápidas", req: "AGI 3, treinado em Crime", desc: "1 PE faz teste de Crime como ação livre." },
        { nome: "Mochila de Utilidades", req: "—", desc: "1 item (exceto arma) reduz categoria em I e ocupa 1 espaço a menos." },
        { nome: "Movimento Tático", req: "Treinado em Atletismo", desc: "1 PE ignora penalidade em terreno difícil e escalar até o fim do turno." },
        { nome: "Na Trilha Certa", req: "—", desc: "Ao passar em procurar pistas, 1 PE dá +1d20 no próximo teste (cumulativo)." },
        { nome: "Nerd", req: "—", desc: "1x/cena, 2 PE e Atualidades (DT 20) revelam informação útil da cena." },
        { nome: "Ninja Urbano", req: "—", desc: "Proficiência com armas táticas corpo a corpo e disparo (exceto fogo) e +2 de dano." },
        { nome: "Pensamento Ágil", req: "—", desc: "1x/rodada em investigação, 2 PE dão ação de procurar pistas adicional." },
        { nome: "Perito em Explosivos", req: "—", desc: "Soma INT na DT de explosivos e exclui até INT alvos da explosão." },
        { nome: "Primeira Impressão", req: "—", desc: "+1d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição na cena." },
        { nome: "Transcender", req: "—", desc: "Escolhe um poder paranormal; não ganha Sanidade neste aumento de NEX." },
        { nome: "Treinamento em Perícia", req: "—", desc: "Torna-se treinado em duas perícias (veterano NEX 35; expert NEX 70)." }
      ]
    },

    Ocultista: {
      pvInicial: 12,
      pvPorNex: 2,
      peInicial: 4,
      pePorNex: 4,
      sanInicial: 20,
      sanPorNex: 5,
      periciasLivresBase: 3,
      grauTreinamentoQtdBase: 3,
      proficiencias: ["Armas Simples"],
      trilhas: {
        Conduíte: {
          nex10: { nome: "Ampliar Ritual", desc: "+2 PE aumentam alcance em um passo ou dobram área de efeito do ritual." },
          nex40: { nome: "Acelerar Ritual", desc: "1x/rodada, +4 PE conjuram ritual como ação livre." },
          nex65: { nome: "Anular Ritual", desc: "Quando alvo de ritual, PE igual ao custo e Ocultismo oposto anulam o ritual." },
          nex99: { nome: "Canalizar o Medo", desc: "Aprende o ritual Canalizar o Medo." }
        },
        Flagelador: {
          nex10: { nome: "Poder do Flagelo", desc: "Ao conjurar ritual, pode gastar 2 PV por 1 PE do custo (recuperados apenas com descanso)." },
          nex40: { nome: "Abraçar a Dor", desc: "Ao sofrer dano não paranormal, reação e 2 PE reduzem dano à metade." },
          nex65: { nome: "Absorver Agonia", desc: "Ao reduzir inimigos a 0 PV com ritual, recebe PE temporários iguais ao círculo do ritual." },
          nex99: { nome: "Medo Tangível", desc: "Aprende o ritual Medo Tangível." }
        },
        Graduado: {
          nex10: { nome: "Saber Ampliado", desc: "Aprende 1 ritual de 1º círculo extra (e +1 ritual sempre que ganha acesso a novo círculo)." },
          nex40: { nome: "Grimório Ritualístico", desc: "Grimório (1 espaço) guarda INT rituais de 1º/2º círculo (+1 por novo círculo)." },
          nex65: { nome: "Rituais Eficientes", desc: "DT para resistir a todos os seus rituais aumenta em +5." },
          nex99: { nome: "Conhecendo o Medo", desc: "Aprende o ritual Conhecendo o Medo." }
        },
        Intuitivo: {
          nex10: { nome: "Mente Sã", desc: "Resistência paranormal +5 (+5 em testes de resistência contra efeitos paranormais)." },
          nex40: { nome: "Poderosa Presença", desc: "Adiciona PRE ao limite de PE por turno apenas para conjurar rituais." },
          nex65: { nome: "Inabalável", desc: "Resistência a dano mental e paranormal 10; passa em Vontade de metade de dano paranormal e não sofre dano." },
          nex99: { nome: "Presença do Medo", desc: "Aprende o ritual Presença do Medo." }
        },
        "Lâmina Paranormal": {
          nex10: { nome: "Lâmina Maldita", desc: "Aprende Amaldiçoar Arma (+1 PE reduz execução para movimento se já conhece) e usa Ocultismo no ataque com arma amaldiçoada." },
          nex40: { nome: "Gladiador Paranormal", desc: "Ao acertar corpo a corpo, recebe 2 PE temporários (até limite de PE/turno na cena)." },
          nex65: { nome: "Conjuração Marcial", desc: "1x/rodada, ao lançar ritual de ação padrão, 2 PE permitem ataque corpo a corpo como ação livre." },
          nex99: { nome: "Lâmina do Medo", desc: "Aprende o ritual Lâmina do Medo." }
        }
      },
      poderes: [
        { nome: "Camuflar Ocultismo", req: "—", desc: "Ação livre esconde símbolos/sigilos; +2 PE conjura sem componentes/gestos; Ocultismo DT 25 para notar." },
        { nome: "Criar Selo", req: "—", desc: "Ação de interlúdio e PE do custo criam selo paranormal (máximo igual a PRE)." },
        { nome: "Envolto em Mistério", req: "—", desc: "+5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo." },
        { nome: "Especialista em Elemento", req: "—", desc: "Escolhe um elemento: DT para resistir aos rituais desse elemento aumenta em +2." },
        { nome: "Ferramentas Paranormais", req: "—", desc: "Reduz categoria de item paranormal em I e ativa itens paranormais sem pagar custo em PE." },
        { nome: "Fluxo de Poder", req: "NEX 60%", desc: "Mantém dois efeitos sustentados de rituais ativos com uma ação livre." },
        { nome: "Guiado pelo Paranormal", req: "—", desc: "1x/cena, 2 PE dão ação de investigação adicional." },
        { nome: "Identificação Paranormal", req: "—", desc: "+10 em Ocultismo para identificar criaturas, objetos ou rituais." },
        { nome: "Improvisar Componentes", req: "—", desc: "1x/cena, ação completa e Investigação (DT 15) improvisam componentes de um elemento." },
        { nome: "Intuição Paranormal", req: "—", desc: "Em facilitar investigação, soma INT ou PRE no teste." },
        { nome: "Mestre em Elemento", req: "Especialista em Elemento, NEX 45%", desc: "Custo de rituais do elemento escolhido diminui em -1 PE." },
        { nome: "Ritual Potente", req: "INT 2", desc: "Soma INT no dano ou cura de rituais." },
        { nome: "Ritual Predileto", req: "—", desc: "Escolhe 1 ritual conhecido e reduz seu custo em -1 PE." },
        { nome: "Tatuagem Ritualística", req: "—", desc: "Rituais de alcance pessoal em você custam -1 PE." },
        { nome: "Transcender", req: "—", desc: "Escolhe um poder paranormal; não ganha Sanidade neste aumento de NEX." },
        { nome: "Treinamento em Perícia", req: "—", desc: "Torna-se treinado em duas perícias (veterano NEX 35; expert NEX 70)." }
      ]
    },

    Mundano: {
      pvInicial: 8,
      pvPorNex: 0,
      peInicial: 1,
      pePorNex: 0,
      sanInicial: 8,
      sanPorNex: 0,
      periciasLivresBase: 1,
      grauTreinamentoQtdBase: 0,
      proficiencias: ["Armas Simples"],
      trilhas: {},
      poderes: [
        { nome: "Empenho", req: "—", desc: "Ao fazer teste de perícia, gaste 1 PE para receber +2 nesse teste." }
      ]
    }
  },

  origens: {
    "Acadêmico": { pericias: ["Ciências", "Investigação"], poder: "Saber é Poder", desc: "Ao fazer um teste usando Intelecto, pode gastar 2 PE para receber +5 nesse teste." },
    "Agente de Saúde": { pericias: ["Intuição", "Medicina"], poder: "Técnica Medicinal", desc: "Sempre que cura um personagem, adiciona seu Intelecto no total de PV curados." },
    "Amnésico": { pericias: [], poder: "Vislumbres do Passado", desc: "1x/sessão, teste de Intelecto (DT 10) para reconhecer pessoas/lugares: 1d4 PE temporários e informação." },
    "Artista": { pericias: ["Artes", "Enganação"], poder: "Magnum Opus", desc: "1x/missão, uma pessoa em cena de interação o reconhece: +5 em Presença e perícias de Presença contra ela." },
    "Atleta": { pericias: ["Acrobacia", "Atletismo"], poder: "110%", desc: "Em teste com Força ou Agilidade (exceto Luta e Pontaria), 2 PE dão +5." },
    "Chef": { pericias: ["Fortitude", "Profissão"], poder: "Ingrediente Secreto", desc: "Em interlúdio, ação alimentar-se fornece o benefício de dois pratos." },
    "Criminoso": { pericias: ["Crime", "Furtividade"], poder: "O Crime Compensa", desc: "No fim da missão, 1 item encontrado não conta no limite por patente na próxima missão." },
    "Cultista Arrependido": { pericias: ["Ocultismo", "Religião"], poder: "Traços do Outro Lado", desc: "Recebe 1 poder paranormal à escolha, mas começa com metade da Sanidade normal." },
    "Desgarrado": { pericias: ["Fortitude", "Sobrevivência"], poder: "Calejado", desc: "Recebe +1 PV para cada 5% de NEX." },
    "Engenheiro": { pericias: ["Profissão", "Tecnologia"], poder: "Ferramenta Favorita", desc: "1 item à escolha (exceto armas) reduz categoria em I." },
    "Executivo": { pericias: ["Diplomacia", "Profissão"], poder: "Processo Otimizado", desc: "Em teste estendido ou revisar documentos, 2 PE dão +5 no teste." },
    "Investigador": { pericias: ["Investigação", "Percepção"], poder: "Faro para Pistas", desc: "1x/cena ao procurar pistas, 1 PE dá +5 no teste." },
    "Lutador": { pericias: ["Luta", "Reflexos"], poder: "Mão Pesada", desc: "+2 em rolagens de dano corpo a corpo." },
    "Magnata": { pericias: ["Diplomacia", "Pilotagem"], poder: "Patrocinador da Ordem", desc: "Limite de crédito considerado sempre um acima do atual." },
    "Mercenário": { pericias: ["Iniciativa", "Intimidação"], poder: "Posição de Combate", desc: "No 1º turno de cena de ação, 2 PE concedem ação de movimento adicional." },
    "Militar": { pericias: ["Pontaria", "Tática"], poder: "Para Bellum", desc: "+2 em rolagens de dano com armas de fogo." },
    "Operário": { pericias: ["Fortitude", "Profissão"], poder: "Ferramenta de Trabalho", desc: "Arma simples/tática da profissão ganha +1 em ataque, dano e margem de ameaça." },
    "Policial": { pericias: ["Percepção", "Pontaria"], poder: "Patrulha", desc: "+2 na Defesa." },
    "Religioso": { pericias: ["Religião", "Vontade"], poder: "Acalentar", desc: "+5 em Religião para acalmar; cura 1d6 + Presença de Sanidade." },
    "Servidor Público": { pericias: ["Intuição", "Vontade"], poder: "Espírito Cívico", desc: "Ao ajudar, 1 PE aumenta bônus concedido em +2." },
    "Teórico da Conspiração": { pericias: ["Investigação", "Ocultismo"], poder: "Eu Já Sabia", desc: "Resistência a dano mental igual ao Intelecto." },
    "T.I.": { pericias: ["Investigação", "Tecnologia"], poder: "Motor de Busca", desc: "Com acesso à internet, 2 PE substituem teste de perícia por Tecnologia." },
    "Trabalhador Rural": { pericias: ["Adestramento", "Sobrevivência"], poder: "Desbravador", desc: "2 PE em Adestramento/Sobrevivência dão +5; ignora terreno difícil." },
    "Trambiqueiro": { pericias: ["Crime", "Enganação"], poder: "Impostor", desc: "1x/cena, 2 PE substituem teste de perícia por Enganação." },
    "Universitário": { pericias: ["Atualidades", "Investigação"], poder: "Dedicação", desc: "+1 PE (+1 a cada NEX ímpar) e +1 no limite de PE por turno." },
    "Vítima": { pericias: ["Reflexos", "Vontade"], poder: "Cicatrizes Psicológicas", desc: "+1 de Sanidade para cada 5% de NEX." }
  },

  pericias: [
    { nome: "Acrobacia", attr: "agi", carga: true, treinada: false },
    { nome: "Adestramento", attr: "pre", carga: false, treinada: true },
    { nome: "Artes", attr: "pre", carga: false, treinada: true },
    { nome: "Atletismo", attr: "for", carga: false, treinada: false },
    { nome: "Atualidades", attr: "int", carga: false, treinada: false },
    { nome: "Ciências", attr: "int", carga: false, treinada: true },
    { nome: "Crime", attr: "agi", carga: true, treinada: true },
    { nome: "Diplomacia", attr: "pre", carga: false, treinada: false },
    { nome: "Enganação", attr: "pre", carga: false, treinada: false },
    { nome: "Fortitude", attr: "vig", carga: false, treinada: false },
    { nome: "Furtividade", attr: "agi", carga: true, treinada: false },
    { nome: "Iniciativa", attr: "agi", carga: false, treinada: false },
    { nome: "Intimidação", attr: "pre", carga: false, treinada: false },
    { nome: "Intuição", attr: "pre", carga: false, treinada: false },
    { nome: "Investigação", attr: "int", carga: false, treinada: false },
    { nome: "Luta", attr: "for", carga: false, treinada: false },
    { nome: "Medicina", attr: "int", carga: false, treinada: false },
    { nome: "Ocultismo", attr: "int", carga: false, treinada: true },
    { nome: "Percepção", attr: "pre", carga: false, treinada: false },
    { nome: "Pilotagem", attr: "agi", carga: false, treinada: true },
    { nome: "Pontaria", attr: "agi", carga: false, treinada: false },
    { nome: "Profissão", attr: "int", carga: false, treinada: true },
    { nome: "Reflexos", attr: "agi", carga: false, treinada: false },
    { nome: "Religião", attr: "pre", carga: false, treinada: true },
    { nome: "Sobrevivência", attr: "int", carga: false, treinada: false },
    { nome: "Tática", attr: "int", carga: false, treinada: true },
    { nome: "Tecnologia", attr: "int", carga: false, treinada: true },
    { nome: "Vontade", attr: "pre", carga: false, treinada: false }
  ],

  poderesParanormais: [
    { nome: "Afortunado", elem: "Energia", desc: "1x/cena, 3 PE rolam novamente um teste recém-realizado." },
    { nome: "Campo Protetor", elem: "Energia", desc: "Reação e 1 PE criam barreira (+5 Defesa; +5 por 2 PE extra)." },
    { nome: "Golpe de Sorte", elem: "Energia", desc: "+1 na margem de ameaça com ataques (afinidade: +2 e x1 crítico)." },
    { nome: "Encarar a Morte", elem: "Morte", desc: "+1d20 em testes de resistência (afinidade: +2d20 e +5 DT)." },
    { nome: "Potencial Aprimorado", elem: "Morte", desc: "+1 PE por NEX (afinidade: +2 PE por NEX)." },
    { nome: "Surto Temporal", elem: "Morte", desc: "1x/cena, 3 PE fornecem uma ação padrão adicional." },
    { nome: "Chamas do Caos", elem: "Energia", desc: "2 PE causam 2d6 de dano de fogo em alvo adjacente." },
    { nome: "Percepção Paranormal", elem: "Conhecimento", desc: "+1d20 em testes de perícia (afinidade: +2d20)." },
    { nome: "Precognição", elem: "Conhecimento", desc: "+2 na Defesa e não fica desprevenido." },
    { nome: "Visão do Oculto", elem: "Conhecimento", desc: "Visão na penumbra e +5 contra ilusões." },
    { nome: "Arma de Sangue", elem: "Sangue", desc: "2 PE invocam arma de Sangue (1d6 dano, crítico x3)." },
    { nome: "Sangue de Ferro", elem: "Sangue", desc: "+2 PV por NEX e +1d20 em testes de Força." }
  ],

  armas: [
    { nome: "Faca", cat: 0, dano: "1d4", crit: "19", alcance: "Curto", tipo: "Corte", esp: 1, attr: "agi", prof: "Simples" },
    { nome: "Martelo", cat: 0, dano: "1d6", crit: "x2", alcance: "—", tipo: "Impacto", esp: 1, attr: "for", prof: "Simples" },
    { nome: "Punhal", cat: 0, dano: "1d4", crit: "x3", alcance: "—", tipo: "Perfuração", esp: 1, attr: "agi", prof: "Simples" },
    { nome: "Bastão", cat: 0, dano: "1d6/1d8", crit: "x2", alcance: "—", tipo: "Impacto", esp: 1, attr: "for", prof: "Simples" },
    { nome: "Machete", cat: 0, dano: "1d6", crit: "19", alcance: "—", tipo: "Corte", esp: 1, attr: "for", prof: "Simples" },
    { nome: "Lança", cat: 0, dano: "1d6", crit: "x2", alcance: "Curto", tipo: "Perfuração", esp: 1, attr: "for", prof: "Simples" },
    { nome: "Cajado", cat: 0, dano: "1d6/1d6", crit: "x2", alcance: "—", tipo: "Impacto", esp: 2, attr: "agi", prof: "Simples" },
    { nome: "Arco", cat: 0, dano: "1d6", crit: "x3", alcance: "Médio", tipo: "Perfuração", esp: 2, attr: "agi", prof: "Simples" },
    { nome: "Besta", cat: 0, dano: "1d8", crit: "19", alcance: "Médio", tipo: "Perfuração", esp: 2, attr: "agi", prof: "Simples" },
    { nome: "Pistola", cat: 1, dano: "1d12", crit: "18", alcance: "Curto", tipo: "Balístico", esp: 1, attr: "agi", prof: "Simples" },
    { nome: "Revólver", cat: 1, dano: "2d6", crit: "19/x3", alcance: "Curto", tipo: "Balístico", esp: 1, attr: "agi", prof: "Simples" },
    { nome: "Fuzil de Caça", cat: 1, dano: "2d8", crit: "19/x3", alcance: "Médio", tipo: "Balístico", esp: 2, attr: "agi", prof: "Simples" },
    { nome: "Machadinha", cat: 0, dano: "1d6", crit: "x3", alcance: "Curto", tipo: "Corte", esp: 1, attr: "for", prof: "Tática" },
    { nome: "Nunchaku", cat: 0, dano: "1d8", crit: "x2", alcance: "—", tipo: "Impacto", esp: 1, attr: "agi", prof: "Tática" },
    { nome: "Corrente", cat: 0, dano: "1d8", crit: "x2", alcance: "—", tipo: "Impacto", esp: 1, attr: "for", prof: "Tática" },
    { nome: "Espada", cat: 1, dano: "1d8/1d10", crit: "19", alcance: "—", tipo: "Corte", esp: 1, attr: "for", prof: "Tática" },
    { nome: "Florete", cat: 1, dano: "1d6", crit: "18", alcance: "—", tipo: "Corte", esp: 1, attr: "agi", prof: "Tática" },
    { nome: "Machado", cat: 1, dano: "1d8", crit: "x3", alcance: "—", tipo: "Corte", esp: 1, attr: "for", prof: "Tática" },
    { nome: "Maça", cat: 1, dano: "2d4", crit: "x2", alcance: "—", tipo: "Impacto", esp: 1, attr: "for", prof: "Tática" },
    { nome: "Acha", cat: 1, dano: "1d12", crit: "x3", alcance: "—", tipo: "Corte", esp: 2, attr: "for", prof: "Tática" },
    { nome: "Gadanho", cat: 1, dano: "2d4", crit: "x4", alcance: "—", tipo: "Corte", esp: 2, attr: "for", prof: "Tática" },
    { nome: "Katana", cat: 1, dano: "1d10", crit: "19", alcance: "—", tipo: "Corte", esp: 2, attr: "agi", prof: "Tática" },
    { nome: "Marreta", cat: 1, dano: "3d4", crit: "x2", alcance: "—", tipo: "Impacto", esp: 2, attr: "for", prof: "Tática" },
    { nome: "Montante", cat: 1, dano: "2d6", crit: "19", alcance: "—", tipo: "Corte", esp: 2, attr: "for", prof: "Tática" },
    { nome: "Motosserra", cat: 1, dano: "3d6", crit: "x2", alcance: "—", tipo: "Corte", esp: 2, attr: "for", prof: "Tática" },
    { nome: "Arco Composto", cat: 1, dano: "1d10", crit: "x3", alcance: "Médio", tipo: "Perfuração", esp: 2, attr: "agi", prof: "Tática" },
    { nome: "Balestra", cat: 1, dano: "1d12", crit: "19", alcance: "Médio", tipo: "Perfuração", esp: 2, attr: "agi", prof: "Tática" },
    { nome: "Submetralhadora", cat: 1, dano: "2d6", crit: "19/x3", alcance: "Curto", tipo: "Balístico", esp: 1, attr: "agi", prof: "Tática" },
    { nome: "Espingarda", cat: 1, dano: "4d6", crit: "x3", alcance: "Curto", tipo: "Balístico", esp: 2, attr: "agi", prof: "Tática" },
    { nome: "Fuzil de Assalto", cat: 2, dano: "2d10", crit: "19/x3", alcance: "Médio", tipo: "Balístico", esp: 2, attr: "agi", prof: "Tática" },
    { nome: "Fuzil de Precisão", cat: 2, dano: "2d10", crit: "19/x3", alcance: "Longo", tipo: "Balístico", esp: 2, attr: "agi", prof: "Tática" },
    { nome: "Bazuca", cat: 3, dano: "10d8", crit: "x2", alcance: "Médio", tipo: "Impacto", esp: 2, attr: "agi", prof: "Pesada" },
    { nome: "Lança-chamas", cat: 3, dano: "6d6", crit: "x2", alcance: "Curto", tipo: "Fogo", esp: 2, attr: "agi", prof: "Pesada" },
    { nome: "Metralhadora", cat: 2, dano: "2d12", crit: "19/x3", alcance: "Médio", tipo: "Balístico", esp: 2, attr: "agi", prof: "Pesada" }
  ],

  protecoes: [
    { nome: "Proteção Leve", def: 5, cat: 1, esp: 2, desc: "+5 na Defesa; ocupa 2 espaços." },
    { nome: "Proteção Pesada", def: 10, cat: 2, esp: 5, desc: "+10 na Defesa e RD 2 (balístico, corte, impacto, perfuração); -5 em perícias de carga." },
    { nome: "Escudo", def: 2, cat: 1, esp: 2, desc: "+2 na Defesa (acumula com proteção); conta como proteção pesada para proficiência." }
  ],

  equipamentosGerais: [
    { nome: "Kit de Perícia", cat: 0, esp: 1, desc: "Evita -5 em testes de perícia que exigem kit." },
    { nome: "Utensílio", cat: 1, esp: 1, desc: "+2 em uma perícia escolhida (exceto Luta e Pontaria)." },
    { nome: "Vestimenta", cat: 1, esp: 1, desc: "+2 em uma perícia escolhida (máximo de 2 vestimentas ativas)." },
    { nome: "Granada de Atordoamento", cat: 0, esp: 1, desc: "Raio de 6m: atordoado por 1 rodada (Fortitude DT AGI reduz a ofuscado/surdo)." },
    { nome: "Granada de Fragmentação", cat: 1, esp: 1, desc: "Raio de 6m: 8d6 de perfuração (Reflexos DT AGI reduz à metade)." },
    { nome: "Granada de Fumaça", cat: 0, esp: 1, desc: "Raio de 6m: cegos e camuflagem total por 2 rodadas." },
    { nome: "Granada Incendiária", cat: 1, esp: 1, desc: "Raio de 6m: 6d6 de fogo e em chamas (Reflexos DT AGI reduz à metade e evita chamas)." },
    { nome: "Mina Antipessoal", cat: 1, esp: 1, desc: "Cone de 6m: 12d6 de perfuração (Reflexos DT INT reduz à metade)." },
    { nome: "Algemas", cat: 0, esp: 1, desc: "Escapar exige Acrobacia DT 30; prender pulsos impõe -5 em testes manuais e impede rituais." },
    { nome: "Arpéu", cat: 0, esp: 1, desc: "Fixar exige Pontaria DT 15; subir com corda dá +5 em Atletismo." },
    { nome: "Bandoleira", cat: 1, esp: 1, desc: "1x/rodada saca ou guarda item como ação livre." },
    { nome: "Binóculos", cat: 0, esp: 1, desc: "+5 em Percepção para observar coisas distantes." },
    { nome: "Bloqueador de Sinal", cat: 1, esp: 1, desc: "Impede conexão de celulares em alcance médio." },
    { nome: "Cicatrizante", cat: 1, esp: 1, desc: "Ação padrão cura 2d8+2 PV em você ou alvo adjacente." },
    { nome: "Corda", cat: 0, esp: 1, desc: "10m de corda; +5 em Atletismo para descer e amarrar alvos." },
    { nome: "Equipamento de Sobrevivência", cat: 0, esp: 2, desc: "+5 em Sobrevivência para acampar e orientar-se mesmo sem treino." },
    { nome: "Lanterna Tática", cat: 1, esp: 1, desc: "Ilumina cone de 9m; movimento ofusca alvo em alcance curto por 1 rodada." },
    { nome: "Máscara de Gás", cat: 0, esp: 1, desc: "+10 em Fortitude contra efeitos dependentes de respiração." },
    { nome: "Mochila Militar", cat: 1, esp: 0, desc: "Não ocupa espaço e aumenta capacidade de carga em +2 espaços." },
    { nome: "Óculos de Visão Térmica", cat: 1, esp: 1, desc: "Elimina penalidade por camuflagem." },
    { nome: "Pé de Cabra", cat: 0, esp: 1, desc: "+5 em Força para arrombar portas; pode ser usado como bastão." },
    { nome: "Pistola de Dardos", cat: 1, esp: 1, desc: "Dardos soníferos em alcance curto (Fortitude DT AGI reduz a desprevenido/lento)." },
    { nome: "Pistola Sinalizadora", cat: 0, esp: 1, desc: "Disparo curto que causa 2d6 de fogo." },
    { nome: "Soqueira", cat: 0, esp: 1, desc: "+1 no dano desarmado e torna-o letal; aceita modificações e maldições." },
    { nome: "Spray de Pimenta", cat: 1, esp: 1, desc: "Alvo adjacente fica cego por 1d4 rodadas (Fortitude DT AGI evita)." },
    { nome: "Taser", cat: 1, esp: 1, desc: "1d6 de eletricidade e atordoado por 1 rodada (Fortitude DT AGI evita)." },
    { nome: "Traje Hazmat", cat: 1, esp: 2, desc: "+5 contra efeitos ambientais e resistência a químico 10." },
    { nome: "Amarras de (Elemento)", cat: 2, esp: 1, desc: "Armadilha 3x3m (Reflexos DT INT) ou laçar em alcance curto (Vontade DT AGI)." },
    { nome: "Câmera de Aura Paranormal", cat: 2, esp: 1, desc: "Padrão e 1 PE revelam auras paranormais na foto." },
    { nome: "Componentes Ritualísticos", cat: 0, esp: 1, desc: "Necessários para conjurar rituais de Sangue, Morte, Conhecimento ou Energia." },
    { nome: "Emissor de Pulsos Paranormais", cat: 2, esp: 1, desc: "Ação completa e 1 PE atraem criaturas do elemento e afastam o oposto." },
    { nome: "Escuta de Ruídos Paranormais", cat: 1, esp: 1, desc: "+5 em Ocultismo para identificar criatura ao ouvir gravação." },
    { nome: "Medidor de Estabilidade da Membrana", cat: 1, esp: 1, desc: "Avalia estabilidade da Membrana em uma área (requer treino em Ocultismo)." },
    { nome: "Scanner de Manifestação Paranormal", cat: 2, esp: 1, desc: "1 PE/rodada indica direção de manifestações do elemento em alcance longo." }
  ],

  modificacoesArma: [
    "Alongada", "Calibre Grosso", "Certeira", "Compensador", "Cruel",
    "Discreta", "Dum Dum", "Explosiva", "Ferrolho Automático",
    "Mira Laser", "Mira Telescópica", "Perigosa", "Silenciador", "Tática", "Visão de Calor"
  ],

  maldicoesArma: [
    "Antielemento", "Ritualística", "Senciente",
    "Empuxo", "Energética", "Vibrante",
    "Consumidora", "Erosiva", "Repulsora",
    "Lancinante", "Predadora", "Sanguinária"
  ],

  rituais: [
    { nome: "Amaldiçoar Arma (Sangue)", elem: "Sangue", circulo: 1, custo: 1, exec: "Padrão", alcance: "Toque", duracao: "Cena", resumo: "Arma recebe +1d6 de dano de Sangue (+1d6 por círculo extra)." },
    { nome: "Amaldiçoar Arma (Morte)", elem: "Morte", circulo: 1, custo: 1, exec: "Padrão", alcance: "Toque", duracao: "Cena", resumo: "Arma recebe +1d6 de dano de Morte (+1d6 por círculo extra)." },
    { nome: "Amaldiçoar Arma (Conhecimento)", elem: "Conhecimento", circulo: 1, custo: 1, exec: "Padrão", alcance: "Toque", duracao: "Cena", resumo: "Arma recebe +1d6 de dano de Conhecimento (+1d6 por círculo extra)." },
    { nome: "Amaldiçoar Arma (Energia)", elem: "Energia", circulo: 1, custo: 1, exec: "Padrão", alcance: "Toque", duracao: "Cena", resumo: "Arma recebe +1d6 de dano de Energia (+1d6 por círculo extra)." },
    { nome: "Armadura de Sangue", elem: "Sangue", circulo: 1, custo: 1, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "+5 na Defesa." },
    { nome: "Corpo Adaptado", elem: "Sangue", circulo: 1, custo: 1, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "Imune a calor e frio extremos, fumaça e venenos." },
    { nome: "Coincidência Forçada", elem: "Energia", circulo: 1, custo: 1, exec: "Padrão", alcance: "Curto", duracao: "Cena", resumo: "+2 em testes de perícia." },
    { nome: "Eletrocussão", elem: "Energia", circulo: 1, custo: 1, exec: "Padrão", alcance: "Curto", duracao: "Instantânea", resumo: "3d6 de dano de eletricidade (Reflexos reduz à metade)." },
    { nome: "Polarização Caótica", elem: "Energia", circulo: 1, custo: 1, exec: "Padrão", alcance: "Curto", duracao: "Sustentada", resumo: "Controla metais e magnetismo (atrair/repelir/desarmar)." },
    { nome: "Cicatrização", elem: "Morte", circulo: 1, custo: 1, exec: "Padrão", alcance: "Toque", duracao: "Instantânea", resumo: "Cura 3d8+3 PV; alvo envelhece 1 ano." },
    { nome: "Consumir Manancial", elem: "Morte", circulo: 1, custo: 1, exec: "Padrão", alcance: "Toque", duracao: "Instantânea", resumo: "Causa 3d6 de Morte e concede PV temporários iguais ao dano." },
    { nome: "Definhar", elem: "Morte", circulo: 1, custo: 1, exec: "Padrão", alcance: "Curto", duracao: "Cena", resumo: "Alvo fica fatigado (Fortitude anula)." },
    { nome: "Enfeitiçar", elem: "Conhecimento", circulo: 1, custo: 1, exec: "Padrão", alcance: "Curto", duracao: "Cena", resumo: "Melhora atitude de pessoa em um passo (Vontade anula)." },
    { nome: "Ouvir os Sussurros", elem: "Conhecimento", circulo: 1, custo: 1, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "+5 em Investigação e Percepção; recebe dicas do Outro Lado." },
    { nome: "Terceiro Olho", elem: "Conhecimento", circulo: 1, custo: 1, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "Enxerga auras paranormais em alcance longo." },
    { nome: "Aprimorar Físico", elem: "Sangue", circulo: 2, custo: 3, exec: "Padrão", alcance: "Toque", duracao: "Cena", resumo: "+1 em Agilidade ou Força." },
    { nome: "Descarnar", elem: "Sangue", circulo: 2, custo: 3, exec: "Padrão", alcance: "Curto", duracao: "Cena", resumo: "6d6 de dano de Sangue e +1d6/rodada; alvo fica sangrando." },
    { nome: "Hemofagia", elem: "Sangue", circulo: 2, custo: 3, exec: "Padrão", alcance: "Curto", duracao: "Instantânea", resumo: "6d6 de dano de Sangue e recupera PV iguais à metade do dano." },
    { nome: "Transfusão Vital", elem: "Sangue", circulo: 2, custo: 3, exec: "Padrão", alcance: "Toque", duracao: "Instantânea", resumo: "Transfere até 30 PV seus para outro ser." },
    { nome: "Velocidade Mortal", elem: "Morte", circulo: 2, custo: 3, exec: "Padrão", alcance: "Curto", duracao: "Sustentada", resumo: "Alvo ganha uma ação de movimento adicional por turno." },
    { nome: "Aparência", elem: "Conhecimento", circulo: 2, custo: 3, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "Muda aparência física (+10 em Enganação para disfarce)." },
    { nome: "Invadir Mente", elem: "Conhecimento", circulo: 2, custo: 3, exec: "Padrão", alcance: "Longo", duracao: "Sustentada", resumo: "Comunicação telepática e leitura superficial de pensamentos." },
    { nome: "Localização", elem: "Conhecimento", circulo: 2, custo: 3, exec: "Padrão", alcance: "Pessoal", duracao: "Sustentada", resumo: "Sabe direção de pessoa ou objeto conhecido." },
    { nome: "Tela de Ruído", elem: "Energia", circulo: 2, custo: 3, exec: "Padrão / Reação", alcance: "Pessoal", duracao: "Cena / Instantânea", resumo: "30 PV temp contra dano físico ou reação para RD 15 no golpe." },
    { nome: "Chamas do Caos", elem: "Energia", circulo: 2, custo: 3, exec: "Padrão", alcance: "Curto", duracao: "Instantânea", resumo: "Cria chamas e projéteis de Energia." },
    { nome: "Forma Monstruosa", elem: "Sangue", circulo: 3, custo: 6, exec: "Padrão", alcance: "Pessoal", duracao: "Sustentada", resumo: "Transforma em criatura de Sangue (+5 ataque/dano, 30 PV temp)." },
    { nome: "Ódio Incontrolável", elem: "Sangue", circulo: 3, custo: 6, exec: "Padrão", alcance: "Toque", duracao: "Cena", resumo: "+5 ataque/dano corpo a corpo e RD 5 físico; não pode conjurar rituais." },
    { nome: "Vomitar Pestes", elem: "Sangue", circulo: 3, custo: 6, exec: "Padrão", alcance: "Médio", duracao: "Sustentada", resumo: "Enxame de 3m causa 5d12 de Sangue no fim do turno." },
    { nome: "Tentáculos de Lodo", elem: "Morte", circulo: 3, custo: 6, exec: "Padrão", alcance: "Médio", duracao: "Cena", resumo: "Tentáculos agarram e esmagam alvos na área (4d6 impacto/Morte)." },
    { nome: "Zerar Entropia", elem: "Morte", circulo: 3, custo: 6, exec: "Padrão", alcance: "Curto", duracao: "Cena", resumo: "Deixa alvo paralisado (Vontade parcial: lento)." },
    { nome: "Vidência", elem: "Conhecimento", circulo: 3, custo: 6, exec: "Completa", alcance: "Ilimitado", duracao: "5 rodadas", resumo: "Observa alvo à distância por superfície reflexiva." },
    { nome: "Transfigurar Água", elem: "Energia", circulo: 3, custo: 6, exec: "Padrão", alcance: "Longo", duracao: "Cena", resumo: "Congela, derrete, eleva, evapora (5d8 Energia) ou parte água." },
    { nome: "Transfigurar Terra", elem: "Energia", circulo: 3, custo: 6, exec: "Padrão", alcance: "Longo", duracao: "Instantânea", resumo: "Amolece (10d6 impacto), modela ou solidifica terra/pedra." },
    { nome: "Vínculo de Sangue", elem: "Sangue", circulo: 4, custo: 10, exec: "Padrão", alcance: "Curto", duracao: "Cena", resumo: "Divide dano sofrido entre você e o alvo (Fortitude anula)." },
    { nome: "Medo Tangível", elem: "Morte", circulo: 4, custo: 10, exec: "Completa", alcance: "Pessoal", duracao: "Cena", resumo: "Imunidade a dano, condições e efeitos paranormais na cena." },
    { nome: "Conhecendo o Medo", elem: "Conhecimento", circulo: 4, custo: 10, exec: "Padrão", alcance: "Toque", duracao: "Instantânea", resumo: "Revela segredos ou respostas de conhecimento profundo." },
    { nome: "Teletransporte", elem: "Energia", circulo: 4, custo: 10, exec: "Padrão", alcance: "Toque", duracao: "Instantânea", resumo: "Teletransporta até 5 seres voluntários a até 1.000 km." },
    { nome: "Canalizar o Medo", elem: "Medo", circulo: 4, custo: 10, exec: "Padrão", alcance: "Médio", duracao: "Sustentada", resumo: "Canaliza Medo para efeitos paranormais devastadores." },
    { nome: "Lâmina do Medo", elem: "Medo", circulo: 4, custo: 10, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "Cria lâmina de Medo com dano e efeitos sobrenaturais." },
    { nome: "Presença do Medo", elem: "Medo", circulo: 4, custo: 10, exec: "Padrão", alcance: "Pessoal", duracao: "Cena", resumo: "Manifesta presença avassaladora de Medo." }
  ]
};
