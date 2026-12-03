(function () {
  "use strict";

  const NEX_LEVELS = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, 85, 90, 95, 99];

  const ATTRIBUTES = [
    {
      key: "agi",
      name: "Agilidade",
      abbr: "AGI",
      desc: "Coordenação motora, velocidade de reação e destreza manual. Base de Acrobacia, Furtividade, Iniciativa, Crime, Pilotagem, Pontaria e Reflexos."
    },
    {
      key: "for",
      name: "Força",
      abbr: "FOR",
      desc: "Potência muscular e habilidades atléticas. Base de Atletismo e Luta; somada ao dano corpo a corpo e armas de arremesso."
    },
    {
      key: "int",
      name: "Intelecto",
      abbr: "INT",
      desc: "Raciocínio, memória e educação geral. Base de Atualidades, Ciências, Investigação, Medicina, Ocultismo, Profissão, Sobrevivência, Tática e Tecnologia. Concede perícias treinadas adicionais e afeta rituais."
    },
    {
      key: "pre",
      name: "Presença",
      abbr: "PRE",
      desc: "Sentidos, força de vontade e habilidades sociais. Base de Diplomacia, Enganação, Intimidação, Intuição, Percepção, Religião e Vontade. Concede PE/PD adicionais por NEX/Estágio."
    },
    {
      key: "vig",
      name: "Vigor",
      abbr: "VIG",
      desc: "Saúde e resistência física. Base de Fortitude e concede PV adicionais por NEX/Estágio."
    }
  ];

  const ELEMENTS = [
    {
      id: "Sangue",
      name: "Sangue",
      oppressorOf: "Conhecimento",
      oppressedBy: "Morte",
      accent: "#e11d48",
      motto: "A entidade dos sentimentos extremos: fome, dor, amor, ódio, paixão e obsessão.",
      manifestation: "Líquido vermelho espesso e pegajoso; criaturas cegas com percepção tátil aguda e dor."
    },
    {
      id: "Morte",
      name: "Morte",
      oppressorOf: "Sangue",
      oppressedBy: "Energia",
      accent: "#a1a1aa",
      motto: "A entidade da espiral do tempo, da entropia e da degradação.",
      manifestation: "Lodo preto, gelatinoso e espesso; distorção temporal e anacronismo."
    },
    {
      id: "Conhecimento",
      name: "Conhecimento",
      oppressorOf: "Energia",
      oppressedBy: "Sangue",
      accent: "#eab308",
      motto: "A entidade da consciência, dos segredos, regras e percepção.",
      manifestation: "Sigilos do Outro Lado; criaturas lógicas e racionais ligadas à mente e informação."
    },
    {
      id: "Energia",
      name: "Energia",
      oppressorOf: "Morte",
      oppressedBy: "Conhecimento",
      accent: "#c026d3",
      motto: "A entidade do caos, da anarquia, da transformação e do inesperado.",
      manifestation: "Matéria plasmática translúcida em constante mutação, luz, calor, frio e eletricidade."
    },
    {
      id: "Medo",
      name: "Medo",
      oppressorOf: null,
      oppressedBy: null,
      accent: "#e2e8f0",
      motto: "O elemento mais misterioso e impossível; combustível para manifestações e Enigmas de Medo.",
      manifestation: "Névoa ilógica, distorção irreal e manifestações ligadas aos Marcados."
    }
  ];

  const MEMBRANE_STATES = [
    {
      id: "Intacta",
      name: "Intacta",
      summary: "Nenhuma manifestação paranormal ocorre (sem rituais, criaturas ou poderes paranormais ativos)."
    },
    {
      id: "Estável",
      name: "Estável",
      summary: "Sem manifestação de criaturas; apenas rituais de 1º círculo (sem aprimoramentos Discente/Verdadeiro e sem rituais de Medo)."
    },
    {
      id: "Danificada",
      name: "Danificada",
      summary: "Estado padrão das missões; todas as regras normais se aplicam e criaturas até VD 300 podem se manifestar."
    },
    {
      id: "Arruinada",
      name: "Arruinada",
      summary: "Rituais saem na forma Verdadeira sem custo extra; criaturas ganham +10 ataque, +2 dados de dano e RD 10; 1d6 dano mental no início da cena."
    },
    {
      id: "Rompida",
      name: "Rompida",
      summary: "Estado hipotético de ausência de regras da Realidade."
    }
  ];

  const SKILLS = [
    { name: "Acrobacia", attr: "agi", trainedOnly: false, loadPenalty: true, kit: false, desc: "Proezas acrobáticas, amortecer queda (Veterano, DT 15), equilíbrio, escapar, levantar-se rapidamente (Treinado, DT 20), espaço apertado (Treinado, DT 25) e passar por inimigo." },
    { name: "Adestramento", attr: "pre", trainedOnly: true, loadPenalty: false, kit: false, desc: "Lidar com animais: acalmar animal (DT 25), cavalgar e manejar animal (DT 15)." },
    { name: "Artes", attr: "pre", trainedOnly: true, loadPenalty: false, kit: false, desc: "Expressão artística (música, dança, escrita, pintura, atuação) e impressionar (oposto a Vontade)." },
    { name: "Atletismo", attr: "for", trainedOnly: false, loadPenalty: false, kit: false, desc: "Corrida, escalar, natação (com fôlego de Vig rodadas) e saltar." },
    { name: "Atualidades", attr: "int", trainedOnly: false, loadPenalty: false, kit: false, desc: "Assuntos gerais, política, esporte, entretenimento e notícias (DT 15 comum, 20 específica, 25 obscura)." },
    { name: "Ciências", attr: "int", trainedOnly: true, loadPenalty: false, kit: false, desc: "Matemática, física, química, biologia e campos científicos (DT 20 complexa, 30 experimental)." },
    { name: "Crime", attr: "agi", trainedOnly: true, loadPenalty: true, kit: true, desc: "Atividades ilícitas: arrombar (DT 20/25/30), furto (DT 20), ocultar e sabotar (Veterano, DT 20/30)." },
    { name: "Diplomacia", attr: "pre", trainedOnly: false, loadPenalty: false, kit: false, desc: "Lábia e argumentação: acalmar enlouquecendo (Treinado, DT 20), mudar atitude e persuasão (DT 20)." },
    { name: "Enganação", attr: "pre", trainedOnly: false, loadPenalty: false, kit: true, desc: "Blefes e trapaças: disfarce (Treinado), falsificação (Veterano), fintar (Treinado), insinuação (DT 20), intriga (DT 20/30) e mentir." },
    { name: "Fortitude", attr: "vig", trainedOnly: false, loadPenalty: false, kit: false, desc: "Testes de resistência contra efeitos físicos, doenças, venenos, fôlego e dano massivo." },
    { name: "Furtividade", attr: "agi", trainedOnly: false, loadPenalty: true, kit: false, desc: "Ser discreto e sorrateiro: esconder-se e seguir." },
    { name: "Iniciativa", attr: "agi", trainedOnly: false, loadPenalty: false, kit: false, desc: "Velocidade de reação no início de cenas de ação." },
    { name: "Intimidação", attr: "pre", trainedOnly: false, loadPenalty: false, kit: false, desc: "Assustar (Treinado) e coagir (efeitos de medo)." },
    { name: "Intuição", attr: "pre", trainedOnly: false, loadPenalty: false, kit: false, desc: "Empatia e sexto sentido: perceber mentira e pressentimento (Treinado, DT 20)." },
    { name: "Investigação", attr: "int", trainedOnly: false, loadPenalty: false, kit: false, desc: "Descobrir pistas e informações: interrogar (DT 20/30) e procurar (DT 15/20/30)." },
    { name: "Luta", attr: "for", trainedOnly: false, loadPenalty: false, kit: false, desc: "Ataques corpo a corpo e manobras de combate contra a Defesa do alvo." },
    { name: "Medicina", attr: "int", trainedOnly: false, loadPenalty: false, kit: true, desc: "Primeiros socorros (DT 20), cuidados prolongados (Veterano, DT 20), necropsia (Treinado, DT 20) e tratamento (Treinado)." },
    { name: "Ocultismo", attr: "int", trainedOnly: true, loadPenalty: false, kit: false, desc: "Identificar criatura, identificar item amaldiçoado (DT 20), identificar ritual (DT 10+5/círculo) e informação paranormal." },
    { name: "Percepção", attr: "pre", trainedOnly: false, loadPenalty: false, kit: false, desc: "Observar (DT 15–30) e ouvir (DT 0 casual, DT 15 sussurro)." },
    { name: "Pilotagem", attr: "agi", trainedOnly: true, loadPenalty: false, kit: false, desc: "Operar veículos terrestres e aquáticos (Veterano permite aéreos)." },
    { name: "Pontaria", attr: "agi", trainedOnly: false, loadPenalty: false, kit: false, desc: "Ataques à distância (armas de fogo, disparo e arremesso)." },
    { name: "Profissão", attr: "int", trainedOnly: true, loadPenalty: false, kit: false, desc: "Exercer ofício específico (ex.: cozinheiro, engenheiro, psicólogo, armeiro, químico) e item adicional por missão conforme grau." },
    { name: "Reflexos", attr: "agi", trainedOnly: false, loadPenalty: false, kit: false, desc: "Testes de resistência contra armadilhas, explosões e efeitos de reação rápida." },
    { name: "Religião", attr: "pre", trainedOnly: true, loadPenalty: false, kit: false, desc: "Teologia, acalmar (DT 20), informação religiosa (DT 10/20/30) e rito (Veterano, DT 20)." },
    { name: "Sobrevivência", attr: "int", trainedOnly: false, loadPenalty: false, kit: false, desc: "Guiar-se em ermos: acampamento (Treinado), identificar animal (Treinado, DT 20), orientar-se e rastrear (Treinado)." },
    { name: "Tática", attr: "int", trainedOnly: true, loadPenalty: false, kit: false, desc: "Educação militar: analisar terreno (DT 20) e plano de ação (Veterano, DT 20)." },
    { name: "Tecnologia", attr: "int", trainedOnly: true, loadPenalty: false, kit: true, desc: "Eletrônica e informática: falsificação digital (Veterano), hackear (DT 15/20/25), localizar arquivo e operar dispositivo (DT 15/20/25)." },
    { name: "Vontade", attr: "pre", trainedOnly: false, loadPenalty: false, kit: false, desc: "Testes de resistência contra intimidação, rituais mentais e conjuração em condições adversas." }
  ];

  const ORIGINS = [
    // Livro Base (v1.3)
    { id: "academico", name: "Acadêmico", source: "Livro Base", skills: ["Ciências", "Investigação"], power: { name: "Saber é Poder", desc: "Quando faz um teste usando Intelecto, você pode gastar 2 PE/PD para receber +5 nesse teste." } },
    { id: "agente_saude", name: "Agente de Saúde", source: "Livro Base", skills: ["Intuição", "Medicina"], power: { name: "Técnica Medicinal", desc: "Sempre que cura um personagem, você adiciona seu Intelecto no total de PV curados." } },
    { id: "amnesico", name: "Amnésico", source: "Livro Base", skills: [], customSkillChoice: 2, power: { name: "Vislumbres do Passado", desc: "Uma vez por sessão, pode fazer um teste de Intelecto (DT 10) para reconhecer pessoas ou lugares familiares; se passar, recebe 1d4 PE/PD temporários e informação útil." } },
    { id: "artista", name: "Artista", source: "Livro Base", skills: ["Artes", "Enganação"], power: { name: "Magnum Opus", desc: "Uma vez por missão, pode determinar que uma pessoa em cena de interação o reconheça, recebendo +5 em testes de Presença e perícias baseadas em Presença contra ela." } },
    { id: "atleta", name: "Atleta", source: "Livro Base", skills: ["Acrobacia", "Atletismo"], power: { name: "110%", desc: "Quando faz um teste de perícia usando Força ou Agilidade (exceto Luta e Pontaria), pode gastar 2 PE/PD para receber +5 nesse teste." } },
    { id: "chef", name: "Chef", source: "Livro Base", skills: ["Fortitude", "Profissão"], professionPreset: "Cozinheiro", power: { name: "Ingrediente Secreto", desc: "Em interlúdios, na ação alimentar-se, você e todos os aliados que também se alimentarem recebem o benefício de dois pratos (acumuláveis)." } },
    { id: "criminoso", name: "Criminoso", source: "Livro Base", skills: ["Crime", "Furtividade"], power: { name: "O Crime Compensa", desc: "No final de uma missão, escolha um item encontrado nela para incluir na próxima missão sem contar no limite de itens por patente." } },
    { id: "cultista_arrependido", name: "Cultista Arrependido", source: "Livro Base", skills: ["Ocultismo", "Religião"], power: { name: "Traços do Outro Lado", desc: "Possui um poder paranormal à sua escolha, mas começa com metade da Sanidade normal da classe (ou -2 PD iniciais se jogando sem Sanidade)." } },
    { id: "desgarrado", name: "Desgarrado", source: "Livro Base", skills: ["Fortitude", "Sobrevivência"], power: { name: "Calejado", desc: "Recebe +1 PV para cada 5% de NEX (ou por nível/estágio conforme a regra ativa)." } },
    { id: "engenheiro", name: "Engenheiro", source: "Livro Base", skills: ["Profissão", "Tecnologia"], professionPreset: "Engenheiro", power: { name: "Ferramenta Favorita", desc: "Um item à sua escolha (exceto armas) conta como uma categoria abaixo para você." } },
    { id: "executivo", name: "Executivo", source: "Livro Base", skills: ["Diplomacia", "Profissão"], power: { name: "Processo Otimizado", desc: "Em testes estendidos ou ações para revisar documentos, pode gastar 2 PE/PD para receber +5 no teste." } },
    { id: "investigador", name: "Investigador", source: "Livro Base", skills: ["Investigação", "Percepção"], power: { name: "Faro para Pistas", desc: "Uma vez por cena, ao procurar pistas, pode gastar 1 PE/PD para receber +5 no teste." } },
    { id: "lutador", name: "Lutador", source: "Livro Base", skills: ["Luta", "Reflexos"], power: { name: "Mão Pesada", desc: "Recebe +2 em rolagens de dano com ataques corpo a corpo." } },
    { id: "magnata", name: "Magnata", source: "Livro Base", skills: ["Diplomacia", "Pilotagem"], power: { name: "Patrocinador da Ordem", desc: "Seu limite de crédito é sempre considerado um nível acima do atual." } },
    { id: "mercenario", name: "Mercenário", source: "Livro Base", skills: ["Iniciativa", "Intimidação"], power: { name: "Posição de Combate", desc: "No primeiro turno de cada cena de ação, pode gastar 2 PE/PD para receber uma ação de movimento adicional." } },
    { id: "militar", name: "Militar", source: "Livro Base", skills: ["Pontaria", "Tática"], power: { name: "Para Bellum", desc: "Recebe +2 em rolagens de dano com armas de fogo." } },
    { id: "operario", name: "Operário", source: "Livro Base", skills: ["Fortitude", "Profissão"], power: { name: "Ferramenta de Trabalho", desc: "Escolha uma arma simples ou tática usada como ferramenta de ofício: você é proficiente nela e recebe +1 em ataque, dano e margem de ameaça." } },
    { id: "policial", name: "Policial", source: "Livro Base", skills: ["Percepção", "Pontaria"], power: { name: "Patrulha", desc: "Recebe +2 em Defesa." } },
    { id: "religioso", name: "Religioso", source: "Livro Base", skills: ["Religião", "Vontade"], power: { name: "Acalentar", desc: "Recebe +5 em Religião para acalmar e, ao acalmar alguém, restaura 1d6 + Presença de Sanidade (ou PD sem Sanidade)." } },
    { id: "servidor_publico", name: "Servidor Público", source: "Livro Base", skills: ["Intuição", "Vontade"], power: { name: "Espírito Cívico", desc: "Ao fazer um teste para ajudar, pode gastar 1 PE/PD para aumentar o bônus concedido em +2." } },
    { id: "teorico_conspiracao", name: "Teórico da Conspiração", source: "Livro Base", skills: ["Investigação", "Ocultismo"], power: { name: "Eu Já Sabia", desc: "Recebe resistência a dano mental igual ao seu Intelecto." } },
    { id: "ti", name: "T.I.", source: "Livro Base", skills: ["Investigação", "Tecnologia"], power: { name: "Motor de Busca", desc: "Com acesso à internet, pode gastar 2 PE/PD para substituir um teste de perícia qualquer por Tecnologia." } },
    { id: "trabalhador_rural", name: "Trabalhador Rural", source: "Livro Base", skills: ["Adestramento", "Sobrevivência"], power: { name: "Desbravador", desc: "Ao testar Adestramento ou Sobrevivência, gaste 2 PE/PD para +5; não sofre penalidade de deslocamento em terreno difícil." } },
    { id: "trambiqueiro", name: "Trambiqueiro", source: "Livro Base", skills: ["Crime", "Enganação"], power: { name: "Impostor", desc: "Uma vez por cena, pode gastar 2 PE/PD para substituir um teste de perícia qualquer por Enganação." } },
    { id: "universitario", name: "Universitário", source: "Livro Base", skills: ["Atualidades", "Investigação"], power: { name: "Dedicação", desc: "Recebe +1 PE/PD, mais +1 a cada NEX ímpar (15%, 25%...), e seu limite de PE/PD por turno aumenta em +1." } },
    { id: "vitima", name: "Vítima", source: "Livro Base", skills: ["Reflexos", "Vontade"], power: { name: "Cicatrizes Psicológicas", desc: "Recebe +1 de Sanidade para cada 5% de NEX (ou +1d20 em testes de Vontade contra efeitos de medo na regra Sem Sanidade)." } },

    // Sobrevivendo ao Horror (Novas Origens e Comunidade)
    { id: "amigo_animais", name: "Amigo dos Animais", source: "Sobrevivendo ao Horror", skills: ["Adestramento", "Percepção"], power: { name: "Companheiro Animal", desc: "Possui um companheiro animal aliado (+2 em perícia escolhida; em NEX 35% ganha bônus de tipo de aliado; em NEX 70% ganha habilidade do aliado; perda custa -10 SAN permanente)." } },
    { id: "astronauta", name: "Astronauta", source: "Sobrevivendo ao Horror", skills: ["Ciências", "Fortitude"], power: { name: "Acostumado ao Extremo", desc: "Ao sofrer dano de fogo, frio ou mental, gaste 1 PE/PD para reduzir o dano em 5 (+1 PE/PD a cada uso na mesma cena)." } },
    { id: "chef_outro_lado", name: "Chef do Outro Lado", source: "Sobrevivendo ao Horror", skills: ["Ocultismo", "Profissão"], professionPreset: "Cozinheiro", power: { name: "Fome do Outro Lado", desc: "Prepara pratos com partes de criaturas (Profissão DT 15+8): sucesso dá RD 10 ao elemento, falha dá vulnerabilidade; cada refeição custa -1 SAN permanente." } },
    { id: "colegial", name: "Colegial", source: "Sobrevivendo ao Horror", skills: ["Atualidades", "Tecnologia"], power: { name: "Poder da Amizade", desc: "Escolha um melhor amigo: em alcance médio com contato visual, recebe +2 em testes de perícia (se ele morrer, perde -1 PE/PD por 5% NEX até o fim da missão)." } },
    { id: "cosplayer", name: "Cosplayer", source: "Sobrevivendo ao Horror", skills: ["Artes", "Vontade"], power: { name: "Não é Fantasia, é Cosplay!", desc: "Usa Artes no lugar de Enganação para disfarce e recebe +2 em perícias relacionadas ao cosplay vestido." } },
    { id: "diplomata", name: "Diplomata", source: "Sobrevivendo ao Horror", skills: ["Atualidades", "Diplomacia"], power: { name: "Conexões", desc: "Recebe +2 em Diplomacia e pode gastar 10 min e 2 PE/PD com um contato para usar Diplomacia no lugar de perícia relacionada até o fim da cena." } },
    { id: "explorador", name: "Explorador", source: "Sobrevivendo ao Horror", skills: ["Fortitude", "Sobrevivência"], power: { name: "Manual do Sobrevivente", desc: "Gaste 2 PE/PD para +5 contra armadilhas, clima, doenças, fome, sede, fumaça, sono, sufocamento ou veneno; sono precário conta como normal." } },
    { id: "experimento", name: "Experimento", source: "Sobrevivendo ao Horror", skills: ["Atletismo", "Fortitude"], power: { name: "Mutação", desc: "Recebe RD 2 e +2 em uma perícia de FOR, AGI ou VIG, mas sofre penalidade em Diplomacia por estigma." } },
    { id: "fanatico_criaturas", name: "Fanático por Criaturas", source: "Sobrevivendo ao Horror", skills: ["Investigação", "Ocultismo"], power: { name: "Conhecimento Oculto", desc: "Identifica criaturas por indícios/imagens/rastros e recebe +2 em testes contra a criatura identificada até o fim da missão." } },
    { id: "fotografo", name: "Fotógrafo", source: "Sobrevivendo ao Horror", skills: ["Artes", "Percepção"], power: { name: "Através da Lente", desc: "Gaste 2 PE/PD para +5 em Investigação ou Percepção olhando através de câmera ou analisando fotos." } },
    { id: "inventor_paranormal", name: "Inventor Paranormal", source: "Sobrevivendo ao Horror", skills: ["Profissão", "Vontade"], professionPreset: "Engenheiro", power: { name: "Invenção Paranormal", desc: "Possui invento paranormal (Cat. I, 1 espaço) com ritual de 1º círculo ativado por Profissão (Engenheiro) DT 15+5/uso sem custo de PE." } },
    { id: "jovem_mistico", name: "Jovem Místico", source: "Sobrevivendo ao Horror", skills: ["Ocultismo", "Religião"], power: { name: "A Culpa é das Estrelas", desc: "Escolha número da sorte (1–6); no início da cena gaste 1 PE/PD e role 1d6 para +2 em perícias até o fim da cena (acumula números até acertar)." } },
    { id: "legista_noite", name: "Legista do Turno da Noite", source: "Sobrevivendo ao Horror", skills: ["Ciências", "Medicina"], power: { name: "Luto Habitual", desc: "Sofre metade do dano mental de rotina de legista e gasta 2 PE/PD para +5 em Medicina para primeiros socorros ou necropsia." } },
    { id: "mateiro", name: "Mateiro", source: "Sobrevivendo ao Horror", skills: ["Percepção", "Sobrevivência"], power: { name: "Mapa Celeste", desc: "Sabe direções cardeais sob o céu, gasta 2 PE/PD para rolar novamente Sobrevivência e trata sono precário como normal." } },
    { id: "mergulhador", name: "Mergulhador", source: "Sobrevivendo ao Horror", skills: ["Atletismo", "Fortitude"], power: { name: "Fôlego de Nadador", desc: "Recebe +5 PV, prende respiração por 2x Vigor rodadas e avança deslocamento normal ao passar em natação." } },
    { id: "motorista", name: "Motorista", source: "Sobrevivendo ao Horror", skills: ["Pilotagem", "Reflexos"], power: { name: "Mãos no Volante", desc: "Sem penalidade de ataque em veículo em movimento; gaste 2 PE/PD ao pilotar para +5 em Pilotagem ou resistência." } },
    { id: "nerd_entusiasta", name: "Nerd Entusiasta", source: "Sobrevivendo ao Horror", skills: ["Ciências", "Tecnologia"], power: { name: "O Inteligentão", desc: "Aumenta o bônus da ação de interlúdio ler em +1 dado (de +1d6 para +2d6)." } },
    { id: "psicologo", name: "Psicólogo", source: "Sobrevivendo ao Horror", skills: ["Intuição", "Profissão"], professionPreset: "Psicólogo", power: { name: "Terapia", desc: "Usa Profissão (Psicólogo) como Diplomacia e pode gastar 2 PE/PD (1x/rodada) para substituir resistência mental falha por teste de Profissão (Psicólogo)." } },
    { id: "profetizado", name: "Profetizado", source: "Sobrevivendo ao Horror", skills: ["Vontade"], customSkillChoice: 1, power: { name: "Luta ou Fuga", desc: "Recebe +2 em Vontade; diante de referência à premonição da morte, ganha +2 PE/PD temporários até o fim da cena." } },
    { id: "reporter_investigativo", name: "Repórter Investigativo", source: "Sobrevivendo ao Horror", skills: ["Atualidades", "Investigação"], power: { name: "Encontrar a Verdade", desc: "Usa Investigação no lugar de Diplomacia para persuadir/mudar atitude e pode gastar 2 PE/PD para +5 em Investigação." } }
  ];

  const GENERAL_POWERS = [
    { name: "Acrobático", source: "Sobrevivendo ao Horror", req: "Agi 2", desc: "Treinado em Acrobacia (+2 se já treinado); terreno difícil não reduz deslocamento nem impede investidas." },
    { name: "Ás do Volante", source: "Sobrevivendo ao Horror", req: "Agi 2", desc: "Treinado em Pilotagem (+2 se já treinado); 1x/rodada teste de Pilotagem pode evitar dano em veículo pilotado." },
    { name: "Artista Marcial", source: "Livro Base / Geral", req: "—", desc: "Ataques desarmados causam 1d6, dano letal e tornam-se ágeis (1d8 em NEX 35%, 1d10 em NEX 70%)." },
    { name: "Atlético", source: "Sobrevivendo ao Horror", req: "For 2", desc: "Treinado em Atletismo (+2 se já treinado) e +3m de deslocamento." },
    { name: "Atraente", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "+5 em Artes, Diplomacia, Enganação e Intimidação contra pessoas fisicamente atraídas por você." },
    { name: "Combater com Duas Armas", source: "Livro Base / Geral", req: "Agi 3, treinado em Luta ou Pontaria", desc: "Com duas armas (ao menos uma leve) e ação agredir, faz um ataque com cada arma sofrendo penalidade nos ataques." },
    { name: "Dedos Ágeis", source: "Sobrevivendo ao Horror", req: "Agi 2", desc: "Treinado em Crime (+2 se já treinado); arrombar (ação padrão), furtar (ação livre 1x/rodada) e sabotar (ação completa)." },
    { name: "Detector de Mentiras", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Intuição (+2 se já treinado); alvos sofrem -10 em Enganação para mentir a você." },
    { name: "Especialista em Emergências", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Medicina (+2 se já treinado); aplica cicatrizantes/medicamentos como ação de movimento e saca 1x/rodada como ação livre." },
    { name: "Estigmado", source: "Sobrevivendo ao Horror", req: "—", desc: "Converte dano mental de efeitos de medo em perda de PV de mesmo valor." },
    { name: "Foco em Perícia", source: "Sobrevivendo ao Horror", req: "Treinado na perícia", desc: "Escolha uma perícia (exceto Luta e Pontaria): rola +1d20 adicional nela (repetível para outras perícias)." },
    { name: "Informado", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Atualidades (+2 se já treinado) e pode usar Atualidades em testes de informação aprovados pelo mestre." },
    { name: "Interrogador", source: "Sobrevivendo ao Horror", req: "For 2", desc: "Treinado em Intimidação (+2 se já treinado); coagir como ação padrão 1x/cena por alvo." },
    { name: "Inventário Organizado", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Soma Intelecto à capacidade de carga; itens de 0,5 espaço passam a ocupar 0,25 espaço para você." },
    { name: "Mentiroso Nato", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Enganação (+2 se já treinado); reduz penalidade de mentiras muito implausíveis." },
    { name: "Observador", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Investigação (+2 se já treinado) e soma Intelecto em Intuição." },
    { name: "Pai de Pet", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Adestramento (+2 se já treinado); possui pet aliado que dá +2 em duas perícias (exceto Luta/Pontaria)." },
    { name: "Palavras de Devoção", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Religião (+2 se já treinado); oração (ação completa, 3 PE/PD, 1x/cena) dá RD mental 5 até 2x Presença alvos na cena." },
    { name: "Parceiro", source: "Sobrevivendo ao Horror", req: "Treinado em Diplomacia, NEX 30%", desc: "Possui um parceiro aliado de tipo à sua escolha." },
    { name: "Pensamento Tático", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Tática (+2 se já treinado); passar em analisar terreno dá ação de movimento extra na 1ª rodada a você e aliados em alcance médio." },
    { name: "Personalidade Esotérica", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "+3 PE/PD e treinado em Ocultismo (+2 se já treinado)." },
    { name: "Persuasivo", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Diplomacia (+2 se já treinado) e reduz penalidade de persuasão custosa/perigosa em -5." },
    { name: "Pesquisador Científico", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Ciências (+2 se já treinado); usa Ciências no lugar de Ocultismo e Sobrevivência para identificar criaturas e animais." },
    { name: "Proativo", source: "Sobrevivendo ao Horror", req: "Agi 2", desc: "Treinado em Iniciativa (+2 se já treinado); rolar 19 ou 20 em Iniciativa dá ação padrão extra no 1º turno." },
    { name: "Provisões de Emergência", source: "Sobrevivendo ao Horror", req: "—", desc: "1x/missão em interlúdio, acessa esconderijo com equipamentos equivalentes à sua patente." },
    { name: "Racionalidade Inflexível", source: "Sobrevivendo ao Horror", req: "Int 3", desc: "Usa Intelecto no lugar de Presença para Vontade e para calcular PE/PD." },
    { name: "Rato de Computador", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Tecnologia (+2 se já treinado); hackear/localizar/operar como ação completa e procurar pistas extra com PC 1x/cena." },
    { name: "Resposta Rápida", source: "Sobrevivendo ao Horror", req: "Agi 2", desc: "Treinado em Reflexos (+2 se já treinado); ao falhar em Percepção para evitar desprevenido, gaste 2 PE/PD para rolar Reflexos." },
    { name: "Saque Rápido", source: "Livro Base / Geral", req: "Treinado em Iniciativa", desc: "Saca/guarda itens como ação livre; 1x/rodada recarrega arma de disparo como ação livre (na regra de munição)." },
    { name: "Sentidos Aguçados", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Percepção (+2 se já treinado); não fica desprevenido contra invisíveis e repete d10 de camuflagem." },
    { name: "Sobrevivencialista", source: "Sobrevivendo ao Horror", req: "Int 2", desc: "Treinado em Sobrevivência (+2 se já treinado); +2 contra clima e terreno difícil natural não reduz deslocamento nem impede investida." },
    { name: "Sorrateiro", source: "Sobrevivendo ao Horror", req: "Agi 2", desc: "Treinado em Furtividade (+2 se já treinado); sem penalidade por mover normal furtivo ou seguir em área aberta." },
    { name: "Talentoso", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Artes (+2 se já treinado); impressionar aumenta bônus em +1 a cada 5 pontos acima da DT." },
    { name: "Teimosia Obstinada", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "Treinado em Vontade (+2 se já treinado); gaste 2 PE/PD para +5 em Vontade contra condição mental ou mudança de atitude." },
    { name: "Tenacidade", source: "Sobrevivendo ao Horror", req: "Vig 2", desc: "Treinado em Fortitude (+2 se já treinado); morrendo mas consciente pode testar Fortitude (DT 20+10/uso) como ação livre para encerrar morrendo." },
    { name: "Tiro Certeiro", source: "Livro Base / Geral", req: "Treinado em Pontaria", desc: "Soma Agilidade no dano de armas de disparo e ignora penalidade contra alvos em combate corpo a corpo." },
    { name: "Vitalidade Reforçada", source: "Sobrevivendo ao Horror", req: "Vig 2", desc: "+1 PV por 5% NEX (ou nível/estágio) e +2 em Fortitude." },
    { name: "Vontade Inabalável", source: "Sobrevivendo ao Horror", req: "Pre 2", desc: "+1 PE/PD por 10% NEX (ou 2 níveis/estágios) e +2 em Vontade." }
  ];

  const PARANORMAL_POWERS = [
    // Sangue
    { name: "Arma de Sangue", element: "Sangue", source: "Livro Base", req: "—", desc: "Gaste 2 PE/PD para invocar arma de Sangue (1d6 corte/perfuração, crítico x3), somando-se aos ataques." },
    { name: "Sangue de Ferro", element: "Sangue", source: "Livro Base", req: "—", desc: "+2 PV por 5% NEX e +2 em testes de ataque/dano com armas corpo a corpo (afinidade dobra bônus de ataque/dano)." },
    { name: "Sangue Fervente", element: "Sangue", source: "Livro Base", req: "Sangue 1", desc: "Em fúria de Sangue, recebe +2 em FOR ou AGI e RD física (afinidade amplia efeitos)." },
    { name: "Sangue Vivo", element: "Sangue", source: "Livro Base", req: "Sangue 2", desc: "Cura acelerada quando machucado (afinidade aumenta cura)." },
    { name: "Anatomia Insana", element: "Sangue", source: "Livro Base", req: "Sangue 2", desc: "50% de chance de ignorar dano extra de crítico ou ataque furtivo." },
    { name: "Espreitar da Besta", element: "Sangue", source: "Sobrevivendo ao Horror", req: "—", desc: "+5 em Furtividade (+10 com afinidade); usa Furtividade como caçador em perseguição e sem penalidade de ação discreta." },
    { name: "Instintos Sanguinários", element: "Sangue", source: "Sobrevivendo ao Horror", req: "—", desc: "Visão no escuro e faro (com afinidade: imune a flanqueado/desprevenido e +5 contra armadilhas)." },

    // Morte
    { name: "Encarar a Morte", element: "Morte", source: "Livro Base", req: "—", desc: "Ao fazer teste de resistência, gaste 2 PE/PD para +5 ou rolar novamente." },
    { name: "Escapar da Morte", element: "Morte", source: "Livro Base", req: "Morte 1", desc: "Quando morreria, gasta 3 PE/PD para ficar com 1 PV (1x/missão)." },
    { name: "Potencial Reaproveitado", element: "Morte", source: "Livro Base", req: "Morte 1", desc: "Ao reduzir inimigo a 0 PV, ganha PE/PD temporários." },
    { name: "Surto Temporal", element: "Morte", source: "Livro Base", req: "Morte 2", desc: "1x/cena, gaste 3 PE/PD para ação padrão adicional." },
    { name: "Antecipar Vitalidade", element: "Morte", source: "Sobrevivendo ao Horror", req: "—", desc: "Acumula cargas de antecipação (+20 em teste até Vigor cargas); cada carga consome recuperação de PV no próximo dormir." },
    { name: "Aura de Pavor", element: "Morte", source: "Sobrevivendo ao Horror", req: "—", desc: "Gaste 2 PE/PD e ação de movimento para deixar alvo em alcance médio apavorado (Vontade DT Pre reduz para abalado; 1x/dia por alvo)." },

    // Conhecimento
    { name: "Afortunado", element: "Conhecimento", source: "Livro Base", req: "—", desc: "1x/rolagem, gaste 3 PE/PD para rolar novamente um d20 recém-rolado." },
    { name: "Campo Protetor", element: "Conhecimento", source: "Livro Base", req: "—", desc: "Gaste 2 PE/PD para +5 na Defesa contra um ataque." },
    { name: "Percepção Paranormal", element: "Conhecimento", source: "Livro Base", req: "—", desc: "Gaste 2 PE/PD para +5 em testes para perceber o paranormal." },
    { name: "Precognição", element: "Conhecimento", source: "Livro Base", req: "Conhecimento 1", desc: "+2 em Defesa e não fica desprevenido." },
    { name: "Resistir a [Elemento]", element: "Conhecimento", source: "Livro Base", req: "Conhecimento 1", desc: "RD 10 contra Sangue, Morte, Conhecimento ou Energia." },
    { name: "Visão do Oculto", element: "Conhecimento", source: "Livro Base", req: "Conhecimento 1", desc: "Enxerga na escuridão (inclusive mágica/paranormal) e seres invisíveis." },
    { name: "Absorver Conhecimento", element: "Conhecimento", source: "Sobrevivendo ao Horror", req: "—", desc: "Gaste 1 PE/PD e ação completa em fonte escrita para obter resposta contida nela; melhora dado de ler em +1 passo." },
    { name: "Apatia Herege", element: "Conhecimento", source: "Sobrevivendo ao Horror", req: "Conhecimento 1", desc: "Gaste 2 PE/PD para repetir teste contra condição de medo (aceita 2º resultado; com afinidade escolhe o melhor após ver)." },

    // Energia
    { name: "Causalidade Fortuita", element: "Energia", source: "Livro Base", req: "—", desc: "Encontra pistas ou itens simples com facilidade em cenas de investigação." },
    { name: "Golpe de Sorte", element: "Energia", source: "Livro Base", req: "—", desc: "Margem de ameaça de ataques aumenta em +1 (+2 com afinidade)." },
    { name: "Manipular Entropia", element: "Energia", source: "Livro Base", req: "Energia 1", desc: "Altera resultados de dados de dano de alvos." },
    { name: "Afinidade com Energia / Caos", element: "Energia", source: "Livro Base", req: "Energia 2", desc: "Efeitos caóticos de Energia e redução de dano." },
    { name: "Conexão Empática", element: "Energia", source: "Sobrevivendo ao Horror", req: "Energia 1", desc: "Ação completa e 2 PE/PD para conversar com dispositivo elétrico ligado até o fim da cena (+5 INT/PRE com afinidade)." },
    { name: "Valer-se do Caos", element: "Energia", source: "Sobrevivendo ao Horror", req: "—", desc: "Adiciona +1d20 ao teste; se falhar ou o d20 extra rolar 1–5 (1–2 com afinidade), perde 1d4 SAN/PD." }
  ];

  const CLASSES = {
    combatente: {
      id: "combatente",
      name: "Combatente",
      source: "Livro Base",
      isSurvivor: false,
      pvBase: 20,
      pvPerStep: 4,
      peBase: 2,
      pePerStep: 2,
      sanBase: 12,
      sanPerStep: 3,
      pdBase: 6,
      pdPerStep: 3,
      skillFormulaLabel: "Luta ou Pontaria + Fortitude ou Reflexos + (1 + INT) à escolha",
      proficiencies: ["Armas simples", "Armas táticas", "Proteções leves"],
      baseAbilities: [
        { nex: 5, name: "Ataque Especial", desc: "Gaste 2 PE/PD ao atacar para +5 no teste de ataque ou dano (escala com NEX: 3 PE/+10 em 25%, 4 PE/+15 em 55%, 5 PE/+20 em 85%)." }
      ],
      powers: [
        { name: "Armamento Pesado", req: "For 2", desc: "Proficiência com armas pesadas." },
        { name: "Artista Marcial", req: "—", desc: "Ataques desarmados causam 1d6 letal e ágil (1d8 em NEX 35%, 1d10 em NEX 70%)." },
        { name: "Ataque de Oportunidade", req: "—", desc: "Reação e 1 PE/PD ao ver ser sair voluntariamente de espaço adjacente para atacar corpo a corpo." },
        { name: "Combater com Duas Armas", req: "Agi 3, treinado em Luta ou Pontaria", desc: "Dois ataques (um por arma, ao menos uma leve) com penalidade nos ataques." },
        { name: "Combate Defensivo", req: "Int 2", desc: "Ao agredir, pode sofrer penalidade no ataque para +5 na Defesa até o próximo turno." },
        { name: "Golpe Demolidor", req: "For 2, treinado em Luta", desc: "Gaste 1 PE/PD em quebrar ou atacar objeto para +2 dados de dano do mesmo tipo." },
        { name: "Golpe Pesado", req: "—", desc: "Arma corpo a corpo ganha +1 dado de dano do mesmo tipo." },
        { name: "Incansável", req: "—", desc: "1x/cena, gaste 2 PE/PD para ação de investigação extra usando FOR ou AGI." },
        { name: "Presteza Atlética", req: "—", desc: "Gaste 1 PE/PD em facilitar investigação usando FOR ou AGI; sucesso dá +1d20 ao próximo aliado." },
        { name: "Proteção Pesada", req: "NEX 30%", desc: "Proficiência com Proteções Pesadas." },
        { name: "Reflexos Defensivos", req: "Agi 2", desc: "+2 na Defesa e em testes de resistência." },
        { name: "Saque Rápido", req: "Treinado em Iniciativa", desc: "Saca/guarda como ação livre e recarrega arma de disparo 1x/rodada como ação livre (na regra de munição)." },
        { name: "Segurar o Gatilho", req: "NEX 60%", desc: "Após acertar tiro, faz novo ataque com mesma arma no mesmo alvo pagando 2 PE/PD por ataque já feito no turno." },
        { name: "Sentido Tático", req: "Int 2, treinado em Percepção e Tática", desc: "Ação de movimento e 2 PE/PD para somar INT na Defesa e resistências até o fim da cena." },
        { name: "Tanque de Guerra", req: "Proteção Pesada", desc: "Proteção pesada aumenta Defesa e RD em +2." },
        { name: "Tiro Certeiro", req: "Treinado em Pontaria", desc: "Soma AGI no dano de disparo e ignora penalidade contra alvos em corpo a corpo." },
        { name: "Tiro de Cobertura", req: "Treinado em Pontaria", desc: "Ação padrão e 1 PE/PD: dispara contra alvo (Pontaria vs. Vontade) para impedi-lo de mover e impor -5 em ataques." },
        { name: "Transcender", req: "—", desc: "Recebe um poder paranormal, mas não ganha Sanidade neste aumento de NEX." },
        { name: "Treinamento em Perícia", req: "—", desc: "Torna-se treinado em duas perícias (veterano a partir de NEX 35%; expert a partir de NEX 70%)." },
        // Sobrevivendo ao Horror - Novos Poderes de Combatente
        { name: "Apego Angustiado", req: "—", source: "Sobrevivendo ao Horror", desc: "Morrendo mas consciente (não cai inconsciente), perdendo 2 SAN ao fim de cada rodada nessa condição." },
        { name: "Caminho para Forca", req: "—", source: "Sobrevivendo ao Horror", desc: "Em sacrifício (perseguição), gaste 1 PE/PD para +1d20 extra aos aliados; em chamar atenção (furtividade), reduz visibilidade de aliados em -2." },
        { name: "Ciente das Cicatrizes", req: "Treinado em Luta ou Pontaria", source: "Sobrevivendo ao Horror", desc: "Usa Luta ou Pontaria para pistas de armas/ferimentos (necropsia, identificar arma amaldiçoada)." },
        { name: "Correria Desesperada", req: "—", source: "Sobrevivendo ao Horror", desc: "+3m de deslocamento e +1d20 para fugir em perseguição." },
        { name: "Engolir o Choro", req: "—", source: "Sobrevivendo ao Horror", desc: "Sem penalidades por condições para fugir ou em Furtividade." },
        { name: "Instinto de Fuga", req: "Treinado em Intuição", source: "Sobrevivendo ao Horror", desc: "+2 em testes de perícia durante cenas de perseguição." },
        { name: "Mochileiro", req: "Vig 2", source: "Sobrevivendo ao Horror", desc: "+5 espaços de carga e pode usar uma vestimenta adicional." },
        { name: "Paranoia Defensiva", req: "—", source: "Sobrevivendo ao Horror", desc: "1x/cena, 1 rodada e 3 PE/PD: você e aliados escolhem +5 Defesa contra próximo ataque ou +5 em um teste até o fim da cena." },
        { name: "Sacrificar os Joelhos", req: "Treinado em Atletismo", source: "Sobrevivendo ao Horror", desc: "1x/cena de perseguição, em esforço extra gaste 2 PE/PD para passar automaticamente." },
        { name: "Sem Tempo, Irmão", req: "—", source: "Sobrevivendo ao Horror", desc: "1x/cena de investigação, facilitar investigação passa automaticamente, mas gera rolagem extra na tabela de eventos." },
        { name: "Valentão", req: "—", source: "Sobrevivendo ao Horror", desc: "Usa FOR para Intimidação e pode gastar 1 PE/PD (1x/cena) para assustar como ação livre." }
      ],
      trails: [
        {
          id: "aniquilador",
          name: "Aniquilador",
          source: "Livro Base",
          powers: {
            10: { name: "A Favorita", desc: "Arma favorita tem categoria reduzida em I." },
            40: { name: "Técnica Secreta", desc: "Categoria reduzida em II; gaste 2 PE/PD no ataque para Amplo ou Destruidor (+2 PE/PD por efeito extra)." },
            65: { name: "Técnica Sublime", desc: "Adiciona Letal (+2 margem) e Perfurante (ignora até 5 RD) à Técnica Secreta." },
            99: { name: "Máquina de Matar", desc: "Categoria reduzida em III, +2 margem de ameaça e +1 dado de dano do mesmo tipo." }
          }
        },
        {
          id: "comandante_campo",
          name: "Comandante de Campo",
          source: "Livro Base",
          powers: {
            10: { name: "Inspirar Confiança", desc: "Reação e 2 PE/PD fazem aliado em alcance curto rolar novamente um teste recém-realizado." },
            40: { name: "Estrategista", desc: "Ação padrão e 1 PE/PD por aliado (até INT) em alcance curto dá ação de movimento extra no próximo turno." },
            65: { name: "Brecha na Guarda", desc: "1x/rodada, reação e 2 PE/PD quando aliado causa dano em alcance curto permite ataque extra; alcances viram médio." },
            99: { name: "Oficial Comandante", desc: "Ação padrão e 5 PE/PD dá ação padrão extra no próximo turno a aliados visíveis em alcance médio." }
          }
        },
        {
          id: "guerreiro",
          name: "Guerreiro",
          source: "Livro Base",
          powers: {
            10: { name: "Técnica Letal", desc: "+2 na margem de ameaça com ataques corpo a corpo." },
            40: { name: "Revidar", desc: "Ao bloquear, reação e 2 PE/PD permitem ataque corpo a corpo contra o atacante." },
            65: { name: "Força Opressora", desc: "Ao acertar corpo a corpo, 1 PE/PD faz derrubar ou empurrar como ação livre." },
            99: { name: "Potência Máxima", desc: "Bônus numéricos de Ataque Especial em ataques corpo a corpo são dobrados." }
          }
        },
        {
          id: "operacoes_especiais",
          name: "Operações Especiais",
          source: "Livro Base",
          powers: {
            10: { name: "Iniciativa Aprimorada", desc: "+5 em Iniciativa e ação de movimento extra na 1ª rodada." },
            40: { name: "Ataque Extra", desc: "1x/rodada ao atacar, gaste 2 PE/PD para fazer um ataque adicional." },
            65: { name: "Surto de Adrenalina", desc: "1x/rodada, gaste 5 PE/PD para ação padrão ou de movimento adicional." },
            99: { name: "Sempre Alerta", desc: "Recebe uma ação padrão adicional no início de cada cena de combate." }
          }
        },
        {
          id: "tropa_choque",
          name: "Tropa de Choque",
          source: "Livro Base",
          powers: {
            10: { name: "Casca Grossa", desc: "+1 PV por 5% NEX e soma VIG na RD ao bloquear." },
            40: { name: "Cai Dentro", desc: "Reação e 1 PE/PD forçam oponente em alcance curto a testar Vontade (DT Vig) para atacar você em vez do aliado." },
            65: { name: "Duro de Matar", desc: "Reação e 2 PE/PD reduzem dano não paranormal à metade (dano paranormal em NEX 85%)." },
            99: { name: "Inquebrável", desc: "Machucado recebe +5 Defesa e RD 5; morrendo não fica indefeso e pode agir." }
          }
        },
        {
          id: "agente_secreto",
          name: "Agente Secreto",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Carteirada", desc: "Treinado em Diplomacia ou Enganação (+2 se já treinado); recebe documentos de autoridade/porte sem ocupar espaço." },
            40: { name: "O Sorriso", desc: "+2 em Diplomacia e Enganação; repete teste falho gastando 2 PE/PD; acalma a si mesmo 1x/cena com Diplomacia." },
            65: { name: "Método Investigativo", desc: "Urgência de investigação aumenta em +1 rodada; gaste 2 PE/PD (+2/uso) para anular evento de investigação." },
            99: { name: "Multifacetado", desc: "1x/cena, gaste 5 SAN para receber habilidades até NEX 65% de outra trilha de combatente ou especialista." }
          }
        },
        {
          id: "cacador",
          name: "Caçador",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Rastrear o Paranormal", desc: "Treinado em Sobrevivência (+2 se treinado); usa Sobrevivência para identificar criaturas e rastros/pistas paranormais." },
            40: { name: "Estudar Fraquezas", desc: "Ação de interlúdio com pista do ser revela fraqueza/hábito e dá +1 em testes contra ele por pista até o fim da missão." },
            65: { name: "Atacar das Sombras", desc: "Sem penalidade de movimento furtivo; armas silenciosas reduzem penalidade de ataque furtivo; -1 visibilidade inicial." },
            99: { name: "Estudar a Presa", desc: "Marca tipo de criatura/cultista como presa: +1d20 em testes, +1 margem e multiplicador crítico e RD 5 contra ele." }
          }
        },
        {
          id: "monstruoso",
          name: "Monstruoso",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Ser Amaldiçoado", desc: "Treinado em Ocultismo (+2 se treinado); escolhe elemento e cumpre etapa ritualística diária para bônus e RD 5." },
            40: { name: "Ser Macabro", desc: "RD da etapa aumenta para 10 (penalidade -1d20 em perícias) e libera efeito adicional do elemento." },
            65: { name: "Ser Assustador", desc: "RD aumenta para 15, mas PRE cai permanentemente em -1; libera efeito avançado do elemento." },
            99: { name: "Ser Aterrorizante", desc: "Efeitos da etapa tornam-se permanentes, RD sobe para 20 e você conta como criatura paranormal." }
          }
        }
      ]
    },

    especialista: {
      id: "especialista",
      name: "Especialista",
      source: "Livro Base",
      isSurvivor: false,
      pvBase: 16,
      pvPerStep: 3,
      peBase: 3,
      pePerStep: 3,
      sanBase: 16,
      sanPerStep: 4,
      pdBase: 8,
      pdPerStep: 4,
      skillFormulaLabel: "(7 + INT) perícias treinadas à escolha",
      proficiencies: ["Armas simples", "Proteções leves"],
      baseAbilities: [
        { nex: 5, name: "Eclético", desc: "Gaste 2 PE/PD em teste de perícia para receber benefícios de treinado (evolui com Engenhosidade em NEX 40% e 75%)." },
        { nex: 5, name: "Perito", desc: "Escolha duas perícias treinadas (exceto Luta e Pontaria): gaste 2 PE/PD para somar +1d6 (escala até +1d12 com NEX)." }
      ],
      powers: [
        { name: "Artista Marcial", req: "—", desc: "Ataques desarmados causam 1d6 letal e ágil (1d8 em NEX 35%, 1d10 em NEX 70%)." },
        { name: "Balística Avançada", req: "—", desc: "Proficiência com armas táticas de fogo e +2 em dano com armas de fogo." },
        { name: "Conhecimento Aplicado", req: "Int 2", desc: "Gaste 2 PE/PD para mudar atributo-base de perícia (exceto Luta/Pontaria) para Intelecto." },
        { name: "Hacker", req: "Treinado em Tecnologia", desc: "+5 em Tecnologia para invadir sistemas e reduz tempo de hackear para ação completa." },
        { name: "Mãos Rápidas", req: "Agi 3, treinado em Crime", desc: "Gaste 1 PE/PD para fazer teste de Crime como ação livre." },
        { name: "Mochila de Utilidades", req: "—", desc: "Um item à sua escolha (exceto armas) reduz categoria em I e ocupa 1 espaço a menos." },
        { name: "Movimento Tático", req: "Treinado em Atletismo", desc: "Gaste 1 PE/PD para ignorar terreno difícil e escalar até o fim do turno." },
        { name: "Na Trilha Certa", req: "—", desc: "Ao passar em procurar pistas, gaste 1 PE/PD para +1d20 cumulativo no próximo teste." },
        { name: "Nerd", req: "—", desc: "1x/cena, gaste 2 PE/PD e teste Atualidades (DT 20) para informação útil da cena." },
        { name: "Ninja Urbano", req: "—", desc: "Proficiência com armas táticas corpo a corpo e disparo (exceto fogo) e +2 de dano." },
        { name: "Pensamento Ágil", req: "—", desc: "1x/rodada em investigação, gaste 2 PE/PD para procurar pistas adicional." },
        { name: "Perito em Explosivos", req: "—", desc: "Soma INT na DT de explosivos e exclui até INT alvos da explosão." },
        { name: "Primeira Impressão", req: "—", desc: "+1d20 no primeiro teste de Diplomacia, Enganação, Intimidação ou Intuição da cena." },
        { name: "Transcender", req: "—", desc: "Recebe um poder paranormal, mas não ganha Sanidade neste aumento de NEX." },
        { name: "Treinamento em Perícia", req: "—", desc: "Torna-se treinado em duas perícias (veterano a partir de NEX 35%; expert a partir de NEX 70%)." },
        // Sobrevivendo ao Horror - Novos Poderes de Especialista
        { name: "Acolher o Terror", req: "—", source: "Sobrevivendo ao Horror", desc: "Pode se entregar para o medo uma vez adicional por sessão." },
        { name: "Contatos Oportunos", req: "Treinado em Crime", source: "Sobrevivendo ao Horror", desc: "Ação de interlúdio aciona contato local como aliado até o fim da missão." },
        { name: "Disfarce Sutil", req: "Pre 2, treinado em Enganação", source: "Sobrevivendo ao Horror", desc: "Gaste 1 PE/PD para disfarçar-se como ação completa sem kit (+5 se usar kit)." },
        { name: "Esconderijo Desesperado", req: "—", source: "Sobrevivendo ao Horror", desc: "Sem penalidade por mover normal furtivo; esconder-se reduz visibilidade em -2." },
        { name: "Especialista Diletante", req: "NEX 30%", source: "Sobrevivendo ao Horror", desc: "Aprende um poder de outra classe (exceto trilha ou paranormal) cumprindo pré-requisitos." },
        { name: "Flashback", req: "—", source: "Sobrevivendo ao Horror", desc: "Recebe o poder de outra origem que não a sua." },
        { name: "Leitura Fria", req: "Treinado em Intuição", source: "Sobrevivendo ao Horror", desc: "1x/interlúdio por NPC, faz 3 perguntas pessoais; ganha +2 PE/PD temporários por pergunta não respondida." },
        { name: "Mãos Firmes", req: "Treinado em Furtividade", source: "Sobrevivendo ao Horror", desc: "Gaste 2 PE/PD para +1d20 ao esconder-se ou manipular objeto discretamente em furtividade." },
        { name: "Plano de Fuga", req: "—", source: "Sobrevivendo ao Horror", desc: "Usa INT para criar obstáculos em perseguição; 1x/cena gaste 2 PE/PD para sucesso automático." },
        { name: "Remoer Memórias", req: "Int 1", source: "Sobrevivendo ao Horror", desc: "1x/cena, gaste 2 PE/PD para substituir teste de INT ou PRE por teste de INT DT 15." },
        { name: "Resistir à Pressão", req: "Treinado em Investigação", source: "Sobrevivendo ao Horror", desc: "1x/cena de investigação, gaste 5 PE/PD para +1 rodada de urgência e +2 em perícias nela." }
      ],
      trails: [
        {
          id: "atirador_elite",
          name: "Atirador de Elite",
          source: "Livro Base",
          powers: {
            10: { name: "Mira de Elite", desc: "Proficiência com armas de fogo de balas longas e soma INT no dano delas." },
            40: { name: "Disparo Letal", desc: "Ao mirar, gaste 1 PE/PD para +2 na margem de ameaça do próximo ataque." },
            65: { name: "Disparo Impactante", desc: "Gaste 2 PE/PD ao atacar com arma de fogo para fazer manobra derrubar, desarmar, empurrar ou quebrar." },
            99: { name: "Atirar para Matar", desc: "Acerto crítico com arma de fogo causa dano máximo sem rolar dados." }
          }
        },
        {
          id: "infiltrador",
          name: "Infiltrador",
          source: "Livro Base",
          powers: {
            10: { name: "Ataque Furtivo", desc: "1x/rodada contra alvo desprevenido ou flanqueado, gaste 1 PE/PD para +1d6 dano (escala até +4d6)." },
            40: { name: "Gatuno", desc: "+5 em Atletismo e Crime; move deslocamento normal escondido sem penalidade." },
            65: { name: "Assassinar", desc: "Movimento e 3 PE/PD dobram dados de Ataque Furtivo e impõem inconsciente/morrendo (Fortitude DT Agi evita)." },
            99: { name: "Sombra Fugaz", desc: "Gaste 3 PE/PD para anular penalidade de ação chamativa em Furtividade após atacar." }
          }
        },
        {
          id: "medico_campo",
          name: "Médico de Campo",
          source: "Livro Base",
          powers: {
            10: { name: "Paramédico", desc: "Requer treinado em Medicina e kit: ação padrão e 2 PE/PD curam 2d10 PV (+1d10 e +1 PE/PD em NEX 40/65/99)." },
            40: { name: "Equipe de Trauma", desc: "Ação padrão e 2 PE/PD removem condição negativa (exceto morrendo) de aliado adjacente." },
            65: { name: "Resgate", desc: "Aproximação livre até aliado machucado/morrendo em alcance curto; +5 Defesa ao curar/tratar; carga ao carregar reduzida pela metade." },
            99: { name: "Reanimação", desc: "1x/cena, ação completa e 10 PE/PD trazem de volta à vida personagem morto na mesma cena (exceto dano massivo)." }
          }
        },
        {
          id: "negociador",
          name: "Negociador",
          source: "Livro Base",
          powers: {
            10: { name: "Eloquência", desc: "Ação completa e 1 PE/PD por alvo em alcance curto fascina alvos (Diplomacia/Enganação/Intimidação vs. Vontade)." },
            40: { name: "Discurso Motivador", desc: "Ação padrão e 4 PE/PD dão +1d20 em perícias a você e aliados em alcance curto (+2d20 por 8 PE/PD em NEX 65%)." },
            65: { name: "Eu Conheço um Cara", desc: "1x/missão, ativa rede de contatos para trocar equipamento, obter descanso ou resgate." },
            99: { name: "Truque de Mestre", desc: "Gaste 5 PE/PD para simular habilidade vista de aliado na cena pagando custos e usando seus parâmetros." }
          }
        },
        {
          id: "tecnico",
          name: "Técnico",
          source: "Livro Base",
          powers: {
            10: { name: "Inventário Otimizado", desc: "Soma INT à FOR para calcular capacidade de carga." },
            40: { name: "Remendão", desc: "Ação completa e 1 PE/PD removem condição quebrado de item adjacente; equipamentos gerais reduzem categoria em I." },
            65: { name: "Improvisar", desc: "Ação completa e 2 PE/PD (+2/categoria) criam equipamento geral funcional até o fim da cena." },
            99: { name: "Preparado para Tudo", desc: "Movimento e 3 PE/PD/categoria tiram item não-arma da bolsa conforme regras de inventário." }
          }
        },
        {
          id: "bibliotecario",
          name: "Bibliotecário",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Conhecimento Prático", desc: "Gaste 2 PE/PD (1 PE/PD com Conhecimento Aplicado) para trocar atributo de perícia (exceto Luta/Pontaria) para INT." },
            40: { name: "Leitor Contumaz", desc: "Dado da ação ler vira 1d8 e serve para qualquer perícia (+1d8 por 2 PE/PD)." },
            65: { name: "Rato de Biblioteca", desc: "Em local com livros (1x/cena, 1 rodada em investigação), obtém efeito de ler ou revisar caso." },
            99: { name: "A Força do Saber", desc: "+1 INT, soma INT aos PE/PD máximos e troca atributo-base de uma perícia para INT." }
          }
        },
        {
          id: "perseverante",
          name: "Perseverante",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Soluções Improvisadas", desc: "Gaste 2 PE/PD para rolar novamente 1 dado de teste recém-realizado e ficar com o melhor." },
            40: { name: "Fuga Obstinada", desc: "+1d20 para fugir e até 4 falhas antes de ser pego como presa em perseguição." },
            65: { name: "Determinação Inquestionável", desc: "1x/cena, ação padrão e 5 PE/PD removem condição de medo, mental ou paralisia." },
            99: { name: "Só Mais um Passo...", desc: "1x/rodada, quando cairia a 0 PV (exceto dano massivo), gaste 5 PE/PD para ficar com 1 PV." }
          }
        },
        {
          id: "muambeiro",
          name: "Muambeiro",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Mascate", desc: "Treinado em Profissão (armeiro, engenheiro ou químico), +5 carga e -10 na DT de item improvisado." },
            40: { name: "Fabricação Própria", desc: "Metade do tempo/ações de manutenção para fabricar itens mundanos." },
            65: { name: "Laboratório de Campo", desc: "+5 na Profissão escolhida e permite fabricar/consertar itens paranormais em campo." },
            99: { name: "Achado Conveniente", desc: "Ação completa e 5 PE/PD produzem item até Cat. III (exceto paranormal) funcional até o fim da cena." }
          }
        }
      ]
    },

    ocultista: {
      id: "ocultista",
      name: "Ocultista",
      source: "Livro Base",
      isSurvivor: false,
      pvBase: 12,
      pvPerStep: 2,
      peBase: 4,
      pePerStep: 4,
      sanBase: 20,
      sanPerStep: 5,
      pdBase: 10,
      pdPerStep: 5,
      skillFormulaLabel: "Ocultismo + Vontade + (3 + INT) perícias à escolha",
      proficiencies: ["Armas simples"],
      baseAbilities: [
        { nex: 5, name: "Escolhido pelo Outro Lado", desc: "Conjura rituais de 1º círculo (2º em NEX 25%, 3º em NEX 55%, 4º em NEX 85%). Começa com 3 rituais de 1º círculo e aprende +1 a cada aumento de NEX." }
      ],
      powers: [
        { name: "Camuflar Ocultismo", req: "—", desc: "Esconde símbolos/sigilos como ação livre; gaste +2 PE/PD para conjurar sem componentes/gestos (Ocultismo DT 25 percebe)." },
        { name: "Criar Selo", req: "—", desc: "Fabrica selos paranormais de rituais conhecidos em interlúdio (até PRE selos ativos)." },
        { name: "Envolto em Mistério", req: "—", desc: "+5 em Enganação e Intimidação contra pessoas não treinadas em Ocultismo." },
        { name: "Especialista em Elemento", req: "—", desc: "Escolhe um elemento: DT para resistir aos rituais desse elemento aumenta em +2." },
        { name: "Ferramentas Paranormais", req: "—", desc: "Reduz categoria de um item paranormal em I e ativa itens paranormais sem pagar custo em PE/PD." },
        { name: "Fluxo de Poder", req: "NEX 60%", desc: "Mantém dois efeitos sustentados de rituais ativos com uma única ação livre." },
        { name: "Guiado pelo Paranormal", req: "—", desc: "1x/cena, gaste 2 PE/PD para ação de investigação extra." },
        { name: "Identificação Paranormal", req: "—", desc: "+10 em Ocultismo para identificar criaturas, objetos ou rituais." },
        { name: "Improvisar Componentes", req: "—", desc: "1x/cena, ação completa e Investigação (DT 15) encontram componentes de um elemento." },
        { name: "Intuição Paranormal", req: "—", desc: "Em facilitar investigação, soma INT ou PRE no teste." },
        { name: "Mestre em Elemento", req: "Especialista em Elemento no elemento, NEX 45%", desc: "Reduz custo em PE/PD de rituais do elemento escolhido em -1." },
        { name: "Ritual Potente", req: "Int 2", desc: "Soma INT nas rolagens de dano ou cura de rituais." },
        { name: "Ritual Predileto", req: "—", desc: "Reduz custo em PE/PD de um ritual escolhido em -1." },
        { name: "Tatuagem Ritualística", req: "—", desc: "Reduz custo em PE/PD de rituais de alcance pessoal em você em -1." },
        { name: "Transcender", req: "—", desc: "Recebe um poder paranormal, mas não ganha Sanidade neste aumento de NEX." },
        { name: "Treinamento em Perícia", req: "—", desc: "Torna-se treinado em duas perícias (veterano em NEX 35%; expert a partir de NEX 70%)." },
        // Sobrevivendo ao Horror - Novos Poderes de Ocultista
        { name: "Deixe os Sussurros Guiarem", req: "—", source: "Sobrevivendo ao Horror", desc: "1x/cena, 2 PE/PD e 1 rodada dão +2 em investigação até o fim da cena, mas falhar custa 1 SAN/PD." },
        { name: "Domínio Esotérico", req: "Int 3", source: "Sobrevivendo ao Horror", desc: "Combina efeitos de até dois catalisadores ritualísticos diferentes ao conjurar um ritual." },
        { name: "Estalos Macabros", req: "—", source: "Sobrevivendo ao Horror", desc: "Gaste 1 PE/PD ao distrair/fintar para usar Ocultismo (+5 contra pessoa/animal)." },
        { name: "Minha Dor me Impulsiona", req: "Vig 2", source: "Sobrevivendo ao Horror", desc: "Com pelo menos 5 PV perdidos, gaste 1 PE/PD para +1d6 em Acrobacia, Atletismo ou Furtividade." },
        { name: "Nos Olhos do Monstro", req: "—", source: "Sobrevivendo ao Horror", desc: "1 rodada e 3 PE/PD encarando criatura dão +5 em testes contra ela (exceto ataque) até o fim da cena." },
        { name: "Olhar Sinistro", req: "Pre 1", source: "Sobrevivendo ao Horror", desc: "Usa PRE em vez de INT para Ocultismo e pode usar Ocultismo para coagir." },
        { name: "Sentido Premonitório", req: "—", source: "Sobrevivendo ao Horror", desc: "3 PE/PD (e 1 PE/PD/rodada fora de combate) dão visão antecipada de urgência, eventos e ações em furtividade/perseguição." },
        { name: "Sincronia Paranormal", req: "Pre 2", source: "Sobrevivendo ao Horror", desc: "Ação padrão e 2 PE/PD (1 PE/PD/rodada) distribuem dados de bônus (até PRE) para INT/PRE de aliados em alcance médio." },
        { name: "Traçado Conjuratório", req: "—", source: "Sobrevivendo ao Horror", desc: "Ação completa e 1 PE/PD traçam símbolo (1,5m): +2 Ocultismo/resistências e +2 DT de rituais dentro dele." }
      ],
      trails: [
        {
          id: "conduite",
          name: "Conduíte",
          source: "Livro Base",
          powers: {
            10: { name: "Ampliar Ritual", desc: "Gaste +2 PE/PD para aumentar alcance em um passo ou dobrar área de efeito." },
            40: { name: "Acelerar Ritual", desc: "1x/rodada, gaste +4 PE/PD para conjurar ritual como ação livre." },
            65: { name: "Anular Ritual", desc: "Ao ser alvo de ritual, gaste PE/PD igual ao custo e vença teste oposto de Ocultismo para anulá-lo." },
            99: { name: "Canalizar o Medo", desc: "Aprende o ritual Canalizar o Medo." }
          }
        },
        {
          id: "flagelador",
          name: "Flagelador",
          source: "Livro Base",
          powers: {
            10: { name: "Poder do Flagelo", desc: "Gasta 2 PV por PE/PD de ritual (PV só recuperados com descanso)." },
            40: { name: "Abraçar a Dor", desc: "Reação e 2 PE/PD reduzem dano não paranormal à metade." },
            65: { name: "Absorver Agonia", desc: "Reduzir inimigo a 0 PV com ritual concede PE/PD temporários iguais ao círculo do ritual." },
            99: { name: "Medo Tangível", desc: "Aprende o ritual Medo Tangível." }
          }
        },
        {
          id: "graduado",
          name: "Graduado",
          source: "Livro Base",
          powers: {
            10: { name: "Saber Ampliado", desc: "Aprende +1 ritual de 1º círculo (e +1 de cada novo círculo desbloqueado)." },
            40: { name: "Grimório Ritualístico", desc: "Grimório armazena rituais de 1º/2º círculo iguais a INT (+1 por novo círculo)." },
            65: { name: "Rituais Eficientes", desc: "DT para resistir a todos os seus rituais aumenta em +5." },
            99: { name: "Conhecendo o Medo", desc: "Aprende o ritual Conhecendo o Medo." }
          }
        },
        {
          id: "intuitivo",
          name: "Intuitivo",
          source: "Livro Base",
          powers: {
            10: { name: "Mente Sã", desc: "+5 em testes de resistência contra efeitos paranormais." },
            40: { name: "Presença Poderosa", desc: "Adiciona PRE ao limite de PE/PD por turno apenas para conjurar rituais." },
            65: { name: "Inabalável", desc: "RD mental e paranormal 10; passar em Vontade de efeito paranormal que reduz à metade anula o dano." },
            99: { name: "Presença do Medo", desc: "Aprende o ritual Presença do Medo." }
          }
        },
        {
          id: "lamina_paranormal",
          name: "Lâmina Paranormal",
          source: "Livro Base",
          powers: {
            10: { name: "Lâmina Maldita", desc: "Aprende Amaldiçoar Arma (+1 PE/PD para ação de movimento) e pode usar Ocultismo no ataque com arma amaldiçoada." },
            40: { name: "Gladiador Paranormal", desc: "Acertar ataque corpo a corpo dá 2 PE/PD temporários (até limite de PE/PD por cena)." },
            65: { name: "Conjuração Marcial", desc: "1x/rodada ao lançar ritual padrão, gaste 2 PE/PD para ataque corpo a corpo como ação livre." },
            99: { name: "Lâmina do Medo", desc: "Aprende o ritual Lâmina do Medo." }
          }
        },
        {
          id: "exorcista",
          name: "Exorcista",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Revelação do Mal", desc: "Treinado em Religião (+2 se treinado); usa Religião para perceber/identificar traços paranormais e no lugar de Ocultismo." },
            40: { name: "Poder da Fé", desc: "Veterano em Religião (+20 se veterano); 2 PE/PD repetem resistência falha usando Religião." },
            65: { name: "Parareligiosidade", desc: "Gaste +2 PE/PD ao conjurar ritual para adicionar efeito equivalente a catalisador ritualístico." },
            99: { name: "Chagas da Resistência", desc: "Quando SAN/PD cairia a 0, gaste 10 PV para ficar com 1." }
          }
        },
        {
          id: "possuido",
          name: "Possuído",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Poder Não Desejado", desc: "Recebe Transcender em poderes de ocultista e reserva de Pontos de Possessão (3 + 2/Transcender; recupera 1/dormir)." },
            40: { name: "As Sombras Dentro de Mim", desc: "Recupera 2 PP/dormir; 2 PE/PD dão +1d20 em Acrobacia, Atletismo e Furtividade por 1 rodada." },
            65: { name: "Ele me Ensina", desc: "Escolhe Transcender ou 1º poder de outra trilha de ocultista." },
            99: { name: "Tornamo-nos Um", desc: "Recebe dádiva suprema ligada à afinidade (Sangue, Morte, Conhecimento ou Energia)." }
          }
        },
        {
          id: "parapsicologo",
          name: "Parapsicólogo",
          source: "Sobrevivendo ao Horror",
          powers: {
            10: { name: "Terapia", desc: "Requer treinado em Profissão (Psicólogo): usa Profissão (Psicólogo) como Diplomacia e substitui resistência mental falha por 2 PE/PD." },
            40: { name: "Palavras-Chave", desc: "Ao acalmar, gaste PE/PD (até limite) para curar 1 SAN ou 1 PD extra por ponto gasto." },
            65: { name: "Reprogramação Mental", desc: "Ação de interlúdio e 5 PE/PD concedem poder geral, de classe ou 1º de trilha a voluntário até o próximo interlúdio." },
            99: { name: "A Sanidade Está Lá Fora", desc: "Ação de movimento e 5 PE/PD removem condições de medo ou mentais de adjacente (ou si mesmo)." }
          }
        }
      ]
    },

    sobrevivente: {
      id: "sobrevivente",
      name: "Sobrevivente",
      source: "Sobrevivendo ao Horror",
      isSurvivor: true,
      pvBase: 8,
      pvPerStep: 2,
      peBase: 2,
      pePerStep: 1,
      sanBase: 8,
      sanPerStep: 2,
      pdBase: 4,
      pdPerStep: 2,
      skillFormulaLabel: "(1 + INT) perícias treinadas à escolha (Estágios 1–5; limite de PE/PD por turno = 1)",
      proficiencies: ["Armas simples"],
      baseAbilities: [
        { stage: 1, name: "Empenho", desc: "Gaste 1 PE/PD em teste de perícia para receber +2 no teste." },
        { stage: 5, name: "Cicatrizado", desc: "Escolhe elemento de perigo enfrentado (-1d20 em resistências contra ele), mas 1x/sessão pode sacrificar 1 PV permanente para ignorar dano mental/custo de PE ou 1 PE/PD permanente para reduzir dano físico à metade." }
      ],
      powers: GENERAL_POWERS,
      trails: [
        {
          id: "durao",
          name: "Durão",
          source: "Sobrevivendo ao Horror",
          powers: {
            2: { name: "Durão", desc: "+4 PV (e +2 PV ao subir para o 3º estágio)." },
            4: { name: "Pancada Forte", desc: "Ao atacar, gaste 1 PE/PD para +1d20 no ataque (se virar Combatente, reduz custo de Ataque Especial em -1 PE/PD)." }
          }
        },
        {
          id: "esperto",
          name: "Esperto",
          source: "Sobrevivendo ao Horror",
          powers: {
            2: { name: "Esperto", desc: "Torna-se treinado em uma perícia adicional à escolha." },
            4: { name: "Entendido", desc: "Escolhe duas perícias treinadas (exceto Luta/Pontaria): gaste 1 PE/PD para somar +1d4 no teste." }
          }
        },
        {
          id: "esoterico",
          name: "Esotérico",
          source: "Sobrevivendo ao Horror",
          powers: {
            2: { name: "Esotérico", desc: "Ação padrão e 1 PE/PD sentem energias paranormais em alcance curto." },
            4: { name: "Iniciado", desc: "Aprende e pode conjurar um ritual de 1º círculo à escolha." }
          }
        }
      ]
    }
  };

  const WEAPONS = [
    // Armas Simples
    { name: "Coronhada", category: 0, prof: "Simples", type: "Corpo a corpo", grip: "Leve", damage: "1d4 / 1d6", crit: "x2", range: "—", dmgType: "Impacto", spaces: 0, desc: "Corpo a corpo improvisado com coronha de arma de fogo." },
    { name: "Faca", category: 0, prof: "Simples", type: "Corpo a corpo / Arremesso", grip: "Leve", damage: "1d4", crit: "19", range: "Curto", dmgType: "Corte", spaces: 1, desc: "Arma ágil e arremessável (facas pequenas causam 1d3)." },
    { name: "Martelo", category: 0, prof: "Simples", type: "Corpo a corpo", grip: "Leve", damage: "1d6", crit: "x2", range: "—", dmgType: "Impacto", spaces: 1, desc: "Ferramenta contundente simples." },
    { name: "Punhal", category: 0, prof: "Simples", type: "Corpo a corpo", grip: "Leve", damage: "1d4", crit: "x3", range: "—", dmgType: "Perfuração", spaces: 1, desc: "Arma ágil com multiplicador crítico x3." },
    { name: "Bastão", category: 0, prof: "Simples", type: "Corpo a corpo", grip: "Uma mão", damage: "1d6 / 1d8", crit: "x2", range: "—", dmgType: "Impacto", spaces: 1, desc: "1d6 com uma mão ou 1d8 com duas mãos." },
    { name: "Machete", category: 0, prof: "Simples", type: "Corpo a corpo", grip: "Uma mão", damage: "1d6", crit: "19", range: "—", dmgType: "Corte", spaces: 1, desc: "Lâmina larga para abrir trilhas e combate." },
    { name: "Lança", category: 0, prof: "Simples", type: "Corpo a corpo / Arremesso", grip: "Uma mão", damage: "1d6", crit: "x2", range: "Curto", dmgType: "Perfuração", spaces: 1, desc: "Pode ser arremessada em alcance curto." },
    { name: "Cajado", category: 0, prof: "Simples", type: "Corpo a corpo", grip: "Duas mãos", damage: "1d6 / 1d6", crit: "x2", range: "—", dmgType: "Impacto", spaces: 2, desc: "Arma ágil; compatível com Combater com Duas Armas." },
    { name: "Arco", category: 0, prof: "Simples", type: "Disparo", grip: "Duas mãos", damage: "1d6", crit: "x3", range: "Médio", dmgType: "Perfuração", spaces: 2, desc: "Usa flechas." },
    { name: "Besta", category: 0, prof: "Simples", type: "Disparo", grip: "Duas mãos", damage: "1d8", crit: "19", range: "Médio", dmgType: "Perfuração", spaces: 2, desc: "Exige ação de movimento para recarregar a cada disparo." },
    { name: "Pistola", category: 1, prof: "Simples", type: "Fogo", grip: "Leve", damage: "1d12", crit: "18", range: "Curto", dmgType: "Balístico", spaces: 1, desc: "Usa balas curtas (12 tiros na regra opcional de munição)." },
    { name: "Revólver", category: 1, prof: "Simples", type: "Fogo", grip: "Leve", damage: "2d6", crit: "19/x3", range: "Curto", dmgType: "Balístico", spaces: 1, desc: "Usa balas curtas (6 tiros na regra opcional de munição)." },
    { name: "Fuzil de caça", category: 1, prof: "Simples", type: "Fogo", grip: "Duas mãos", damage: "2d8", crit: "19/x3", range: "Médio", dmgType: "Balístico", spaces: 2, desc: "Usa balas longas (4 tiros na regra opcional de munição)." },
    { name: "Pregador pneumático", category: 0, prof: "Simples", type: "Disparo / Fogo", grip: "Uma mão", damage: "1d4", crit: "x4", range: "Curto", dmgType: "Perfuração", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Conta como arma de fogo para poderes; rolo de 300 pregos dura a missão." },
    { name: "Estilingue", category: 0, prof: "Simples", type: "Disparo", grip: "Duas mãos", damage: "1d4", crit: "x2", range: "Curto", dmgType: "Impacto", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Aplica FOR ao dano; pode arremessar granadas em alcance longo." },
    { name: "Revólver compacto", category: 1, prof: "Simples", type: "Fogo", grip: "Leve", damage: "2d4", crit: "19/x3", range: "Curto", dmgType: "Perfuração", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Sem custo de espaço se treinado em Crime (5 tiros na regra opcional)." },

    // Armas Táticas
    { name: "Machadinha", category: 0, prof: "Tática", type: "Corpo a corpo / Arremesso", grip: "Leve", damage: "1d6", crit: "x3", range: "Curto", dmgType: "Corte", spaces: 1, desc: "Pode ser arremessada." },
    { name: "Nunchaku", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Leve", damage: "1d8", crit: "x2", range: "—", dmgType: "Impacto", spaces: 1, desc: "Arma ágil." },
    { name: "Corrente", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "1d8", crit: "x2", range: "—", dmgType: "Impacto", spaces: 1, desc: "+2 em testes para desarmar e derrubar." },
    { name: "Espada", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "1d8 / 1d10", crit: "19", range: "—", dmgType: "Corte", spaces: 1, desc: "1d8 com uma mão ou 1d10 com duas mãos." },
    { name: "Florete", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "1d6", crit: "18", range: "—", dmgType: "Corte", spaces: 1, desc: "Arma ágil com margem de ameaça 18." },
    { name: "Machado", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "1d8", crit: "x3", range: "—", dmgType: "Corte", spaces: 1, desc: "Multiplicador crítico x3." },
    { name: "Maça", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "2d4", crit: "x2", range: "—", dmgType: "Impacto", spaces: 1, desc: "Arma contundente tática." },
    { name: "Acha", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Duas mãos", damage: "1d12", crit: "x3", range: "—", dmgType: "Corte", spaces: 2, desc: "Machado grande de duas mãos." },
    { name: "Gadanho", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Duas mãos", damage: "2d4", crit: "x4", range: "—", dmgType: "Corte", spaces: 2, desc: "Crítico x4." },
    { name: "Katana", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Duas mãos", damage: "1d10", crit: "19", range: "—", dmgType: "Corte", spaces: 2, desc: "Arma ágil; veterano em Luta pode usar com uma mão." },
    { name: "Marreta", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Duas mãos", damage: "3d4", crit: "x2", range: "—", dmgType: "Impacto", spaces: 2, desc: "Demolição e impacto pesado." },
    { name: "Montante", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Duas mãos", damage: "2d6", crit: "19", range: "—", dmgType: "Corte", spaces: 2, desc: "Espada grande de 1,5m." },
    { name: "Motosserra", category: 1, prof: "Tática", type: "Corpo a corpo", grip: "Duas mãos", damage: "3d6", crit: "x2", range: "—", dmgType: "Corte", spaces: 2, desc: "Rolar 6 em dado de dano rola dado extra; exige movimento para ligar; penalidade de ataque." },
    { name: "Arco composto", category: 1, prof: "Tática", type: "Disparo", grip: "Duas mãos", damage: "1d10", crit: "x3", range: "Médio", dmgType: "Perfuração", spaces: 2, desc: "Aplica FOR às rolagens de dano." },
    { name: "Balestra", category: 1, prof: "Tática", type: "Disparo", grip: "Duas mãos", damage: "1d12", crit: "19", range: "Médio", dmgType: "Perfuração", spaces: 2, desc: "Exige ação de movimento para recarregar." },
    { name: "Submetralhadora", category: 1, prof: "Tática", type: "Fogo", grip: "Uma mão", damage: "2d6", crit: "19/x3", range: "Curto", dmgType: "Balístico", spaces: 1, desc: "Arma automática de uma mão (20 tiros na regra opcional)." },
    { name: "Espingarda", category: 1, prof: "Tática", type: "Fogo", grip: "Duas mãos", damage: "4d6", crit: "x3", range: "Curto", dmgType: "Balístico", spaces: 2, desc: "Metade do dano em alcance médio ou maior (6 tiros na regra opcional)." },
    { name: "Fuzil de assalto", category: 2, prof: "Tática", type: "Fogo", grip: "Duas mãos", damage: "2d10", crit: "19/x3", range: "Médio", dmgType: "Balístico", spaces: 2, desc: "Arma automática (30 tiros na regra opcional)." },
    { name: "Fuzil de precisão", category: 2, prof: "Tática", type: "Fogo", grip: "Duas mãos", damage: "2d10", crit: "19/x3", range: "Longo", dmgType: "Balístico", spaces: 2, desc: "Veterano em Pontaria + mirar concede +5 margem de ameaça (1 tiro na regra opcional)." },
    { name: "Baioneta", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Leve", damage: "1d4", crit: "19", range: "—", dmgType: "Perfuração", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Fixada em arma de duas mãos vira arma ágil de duas mãos (1d6 dano), impondo -1d20 em tiros com a arma." },
    { name: "Faca tática", category: 0, prof: "Tática", type: "Corpo a corpo / Arremesso", grip: "Leve", damage: "1d4", crit: "19", range: "Curto", dmgType: "Corte", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Ágil; +2 em contra-ataque; pode gastar 2 PE/PD e sacrificar a faca para +1d20 RD em bloqueio." },
    { name: "Gancho de carne", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Leve", damage: "1d4", crit: "x4", range: "—", dmgType: "Perfuração", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Crítico x4; com corda/corrente alcança 4,5m e ocupa 2 espaços." },
    { name: "Bastão policial", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "1d6", crit: "x2", range: "Curto", dmgType: "Impacto", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Ágil; +1 na Defesa ao usar esquiva." },
    { name: "Picareta", category: 0, prof: "Tática", type: "Corpo a corpo", grip: "Uma mão", damage: "1d6", crit: "x4", range: "—", dmgType: "Perfuração", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Crítico x4." },
    { name: "Shuriken", category: 0, prof: "Tática", type: "Arremesso", grip: "Leve", damage: "1d4", crit: "x2", range: "Curto", dmgType: "Perfuração", spaces: 0.5, source: "Sobrevivendo ao Horror", desc: "Veterano em Pontaria pode gastar 1 PE/PD (1x/rodada) para ataque extra de shuriken." },
    { name: "Pistola pesada", category: 1, prof: "Tática", type: "Fogo", grip: "Uma mão", damage: "2d8", crit: "18", range: "Curto", dmgType: "Balístico", spaces: 1, source: "Sobrevivendo ao Horror", desc: "Penalidade de -1d20 em ataques (anulada com duas mãos; 10 tiros na regra opcional)." },
    { name: "Espingarda de cano duplo", category: 1, prof: "Tática", type: "Fogo", grip: "Duas mãos", damage: "4d6", crit: "x3", range: "Curto", dmgType: "Balístico", spaces: 2, source: "Sobrevivendo ao Horror", desc: "Pode disparar os dois canos (6d6 dano, -1d20 ataque); exige movimento para recarregar após 2 tiros." },

    // Armas Pesadas
    { name: "Bazuca", category: 3, prof: "Pesada", type: "Fogo", grip: "Duas mãos", damage: "10d8", crit: "x2", range: "Médio", dmgType: "Impacto", spaces: 2, desc: "Raio de 3m; exige ação de movimento para recarregar." },
    { name: "Lança-chamas", category: 3, prof: "Pesada", type: "Fogo", grip: "Duas mãos", damage: "6d6", crit: "x2", range: "Curto", dmgType: "Fogo", spaces: 2, desc: "Linha de 1,5m por alcance curto; deixa alvos em chamas." },
    { name: "Metralhadora", category: 2, prof: "Pesada", type: "Fogo", grip: "Duas mãos", damage: "2d12", crit: "19/x3", range: "Médio", dmgType: "Balístico", spaces: 2, desc: "Automática; exige Força 4 ou apoio em tripé (senão -5 em ataques; 50 tiros na regra opcional)." }
  ];

  const PROTECTIONS = [
    { name: "Proteção Leve", defense: 5, category: 1, spaces: 2, source: "Livro Base", desc: "Jaqueta de couro pesada ou colete de kevlar (+5 Defesa)." },
    { name: "Proteção Pesada", defense: 10, category: 2, spaces: 5, source: "Livro Base", desc: "+10 Defesa e RD 2 (balístico, corte, impacto e perfuração); -5 em perícias afetadas por carga." },
    { name: "Escudo", defense: 2, category: 1, spaces: 2, source: "Livro Base", desc: "Empunhado em uma mão; +2 Defesa (acumula com proteção); exige proficiência de proteção pesada." }
  ];

  const GENERAL_ITEMS = [
    // Munições
    { name: "Balas curtas", category: 0, spaces: 1, group: "Munição", desc: "Dura 2 cenas (ou 20 ataques na regra de contagem de munição)." },
    { name: "Balas longas", category: 1, spaces: 1, group: "Munição", desc: "Dura 1 cena (ou 20 ataques na regra de contagem de munição)." },
    { name: "Cartuchos", category: 1, spaces: 1, group: "Munição", desc: "Dura 1 cena (ou 20 ataques na regra de contagem de munição)." },
    { name: "Combustível", category: 1, spaces: 1, group: "Munição", desc: "Dura 1 cena para lança-chamas (ou 20 ataques na regra de contagem de munição)." },
    { name: "Flechas", category: 0, spaces: 1, group: "Munição", desc: "Dura 1 missão inteira (ou 20 ataques na regra de contagem de munição)." },
    { name: "Foguete", category: 1, spaces: 1, group: "Munição", desc: "Serve para 1 disparo de bazuca." },

    // Acessórios & Operacionais (Livro Base)
    { name: "Kit de perícia", category: 0, spaces: 1, group: "Acessório", desc: "Evita penalidade de -5 em perícias/usos que exigem kit." },
    { name: "Utensílio", category: 1, spaces: 1, group: "Acessório", desc: "+2 em uma perícia (exceto Luta e Pontaria) quando empunhado." },
    { name: "Vestimenta", category: 1, spaces: 1, group: "Acessório", desc: "+2 em uma perícia (exceto Luta e Pontaria) quando vestida (até 2 vestimentas, ou +1 com Mochileiro)." },
    { name: "Granada de atordoamento", category: 0, spaces: 1, group: "Explosivo", desc: "Raio de 6m; atordoado por 1 rodada (Fortitude DT Agi reduz para ofuscado/surdo por 1 rodada)." },
    { name: "Granada de fragmentação", category: 1, spaces: 1, group: "Explosivo", desc: "Raio de 6m; 8d6 perfuração (Reflexos DT Agi reduz à metade)." },
    { name: "Granada de fumaça", category: 0, spaces: 1, group: "Explosivo", desc: "Raio de 6m por 2 rodadas; cegueira e camuflagem total." },
    { name: "Granada incendiária", category: 1, spaces: 1, group: "Explosivo", desc: "Raio de 6m; 6d6 fogo e em chamas (Reflexos DT Agi reduz dano à metade e evita chamas)." },
    { name: "Mina antipessoal", category: 1, spaces: 1, group: "Explosivo", desc: "Cone de 6m; 12d6 perfuração ao detonar (Reflexos DT Int reduz à metade)." },
    { name: "Algemas", category: 0, spaces: 1, group: "Operacional", desc: "Prende alvo agarrado; DT 30 em Acrobacia para escapar." },
    { name: "Arpéu", category: 0, spaces: 1, group: "Operacional", desc: "Fixa corda em altura (Pontaria DT 15); +5 em Atletismo para escalar." },
    { name: "Bandoleira", category: 1, spaces: 1, group: "Operacional", desc: "1x/rodada, saca ou guarda item como ação livre." },
    { name: "Binóculos", category: 0, spaces: 1, group: "Operacional", desc: "+5 em Percepção para observar à distância." },
    { name: "Bloqueador de sinal", category: 1, spaces: 1, group: "Operacional", desc: "Impede conexão de celulares em alcance médio." },
    { name: "Cicatrizante", category: 1, spaces: 1, group: "Operacional", desc: "Ação padrão cura 2d8+2 PV em você ou adjacente." },
    { name: "Corda", category: 0, spaces: 1, group: "Operacional", desc: "10m de corda; +5 em Atletismo para descer/subir." },
    { name: "Equipamento de sobrevivência", category: 0, spaces: 2, group: "Operacional", desc: "+5 em Sobrevivência para acampar e orientar-se (permite sem treino)." },
    { name: "Lanterna tática", category: 1, spaces: 1, group: "Operacional", desc: "Cone de 9m; ação de movimento ofusca alvo em alcance curto por 1 rodada (1x/cena por alvo)." },
    { name: "Máscara de gás", category: 0, spaces: 1, group: "Operacional", desc: "+10 em Fortitude contra efeitos respiratórios." },
    { name: "Mochila militar", category: 1, spaces: 0, group: "Operacional", desc: "Ocupa 0 espaços e aumenta capacidade de carga em +2 espaços." },
    { name: "Óculos de visão térmica", category: 1, spaces: 1, group: "Operacional", desc: "Elimina penalidade por camuflagem." },
    { name: "Pé de cabra", category: 0, spaces: 1, group: "Operacional", desc: "+5 em Força para arrombar; pode ser usado como bastão." },
    { name: "Pistola de dardos", category: 1, spaces: 1, group: "Operacional", desc: "Dardo sonífero em alcance curto (inconsciente até fim da cena; Fortitude DT Agi reduz)." },
    { name: "Pistola sinalizadora", category: 0, spaces: 1, group: "Operacional", desc: "Disparo curto 2d6 fogo (2 cargas)." },
    { name: "Soqueira", category: 0, spaces: 1, group: "Operacional", desc: "+1 dano desarmado e torna letal; aceita modificações/maldições corpo a corpo." },
    { name: "Spray de pimenta", category: 1, spaces: 1, group: "Operacional", desc: "Adjacente fica cego por 1d4 rodadas (Fortitude DT Agi evita; 2 usos)." },
    { name: "Taser", category: 1, spaces: 1, group: "Operacional", desc: "Adjacente sofre 1d6 eletricidade e fica atordoado por 1 rodada (Fortitude DT Agi evita; 2 usos)." },
    { name: "Traje hazmat", category: 2, spaces: 2, group: "Operacional", desc: "+5 em resistências ambientais e RD químico 10." },

    // Itens Paranormais (Livro Base v1.3)
    { name: "Amarras de (elemento)", category: 2, spaces: 1, group: "Item Paranormal", desc: "Armadilha 3x3m (Reflexos DT Int prende imóvel) ou laçar em alcance curto (Vontade DT Agi paralisa)." },
    { name: "Câmera de aura paranormal", category: 2, spaces: 1, group: "Item Paranormal", desc: "Ação padrão e 1 PE/PD revelam auras paranormais por cor do elemento." },
    { name: "Componentes ritualísticos de (elemento)", category: 0, spaces: 1, group: "Item Paranormal", desc: "Necessários para conjurar rituais de Sangue, Morte, Conhecimento ou Energia." },
    { name: "Emissor de pulsos paranormais", category: 2, spaces: 1, group: "Item Paranormal", desc: "Ação completa e 1 PE/PD emitem pulso elemental que atrai mesmo elemento e afasta oposto." },
    { name: "Escuta de ruídos paranormais", category: 1, spaces: 1, group: "Item Paranormal", desc: "Ação completa e 2 PE/PD gravam até 24h; +5 em Ocultismo para identificar criatura." },
    { name: "Medidor de estabilidade da membrana", category: 1, spaces: 1, group: "Item Paranormal", desc: "Permite a agente treinado em Ocultismo avaliar estabilidade local da Membrana." },
    { name: "Scanner de manifestação paranormal de (elemento)", category: 2, spaces: 1, group: "Item Paranormal", desc: "Consome 1 PE/PD/rodada para indicar direção de manifestações do elemento em alcance longo." },

    // Sobrevivendo ao Horror - Novos Acessórios, Medicamentos, Explosivos, Operacionais e Paranormais
    { name: "Amuleto sagrado", category: 0, spaces: 1, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "Item vestido: +2 em Religião e Vontade." },
    { name: "Celular", category: 0, spaces: 1, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "+2 em testes de obter informação com internet; lanterna fraca (cone 4,5m)." },
    { name: "Chave de fenda universal", category: 0, spaces: 1, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "+2 para criar/reparar objetos ou apoio técnico." },
    { name: "Chaves", category: 0, spaces: 1, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "Distrair com barulho de chaves dá +2 em Furtividade na rodada." },
    { name: "Documentos falsos", category: 1, spaces: 1, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "+2 em Diplomacia, Enganação e Intimidação para identidade falsa." },
    { name: "Manual operacional", category: 1, spaces: 1, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "Ação de interlúdio lendo permite usar a perícia como treinado até o próximo interlúdio." },
    { name: "Notebook", category: 0, spaces: 2, group: "Acessório", source: "Sobrevivendo ao Horror", desc: "+2 em obter informação com internet; +1 SAN ao relaxar em interlúdio; luz em cone de 4,5m." },
    { name: "Antibiótico", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "+5 no próximo Fortitude contra doença até o fim do dia." },
    { name: "Antídoto", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "+5 no próximo Fortitude contra veneno (ou remove veneno específico)." },
    { name: "Antiemético", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "Remove condição enjoado e dá +5 para evitá-la até o fim da cena." },
    { name: "Antihistamínico", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "+5 contra efeitos de alergia até o fim do dia." },
    { name: "Anti-inflamatório", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "Concede 1d8+2 PV temporários." },
    { name: "Antitérmico", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "Permite novo teste contra condição mental (1x/cena)." },
    { name: "Broncodilatador", category: 1, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "+5 para evitar asfixiado ou fatigado até o fim do dia." },
    { name: "Coagulante", category: 0, spaces: 0.5, group: "Medicamento", source: "Sobrevivendo ao Horror", desc: "+5 para estabilizar sangrando até o fim do dia (e +5 em Medicina contra morrendo)." },
    { name: "Óculos de visão noturna", category: 1, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Visão no escuro, mas -1d20 contra ofuscado e efeitos de luz." },
    { name: "Óculos escuros", category: 0, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Impede ficar ofuscado." },
    { name: "Pá", category: 0, spaces: 2, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "+5 em Força para cavar/mover detritos; arma como bastão." },
    { name: "Paraquedas", category: 2, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Anula dano de queda (veterano em perícia adequada ou Reflexos DT 20)." },
    { name: "Traje de mergulho", category: 2, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "1h de oxigênio, +5 resistências ambientais e RD químico 5; veste/despe em ação completa." },
    { name: "Traje espacial", category: 5, spaces: 2, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "8h de ar/água, +10 resistências ambientais e RD químico 20; veste/despe em 2 rodadas." },
    { name: "Dinamite", category: 1, spaces: 1, group: "Explosivo", source: "Sobrevivendo ao Horror", desc: "Raio 6m; 4d6 impacto + 4d6 fogo e em chamas (Reflexos DT Agi reduz dano à metade e evita chamas)." },
    { name: "Explosivo plástico", category: 1, spaces: 1, group: "Explosivo", source: "Sobrevivendo ao Horror", desc: "Raio 3m; 16d6 impacto (Reflexos DT Int reduz à metade; dobro de dano e ignora RD em estruturas com perito)." },
    { name: "Galão vermelho", category: 0, spaces: 2, group: "Explosivo", source: "Sobrevivendo ao Horror", desc: "Explode com fogo/balístico em raio 6m: 12d6 fogo e em chamas (Reflexos DT 25 reduz à metade)." },
    { name: "Granada de gás sonífero", category: 1, spaces: 1, group: "Explosivo", source: "Sobrevivendo ao Horror", desc: "Raio 6m por 2 rodadas; inconsciente/caído ou exausto em combate (Fortitude DT Agi reduz)." },
    { name: "Granada de PEM", category: 1, spaces: 1, group: "Explosivo", source: "Sobrevivendo ao Horror", desc: "Raio 18m desativa eletrônicos até o fim da cena; criaturas de Energia sofrem 6d6 impacto e paralisia (Fortitude DT Agi)." },
    { name: "Alarme de movimento", category: 0, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Cone de 30m sinaliza movimento ao dispositivo de controle." },
    { name: "Alimento energético", category: 2, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Ação padrão recupera 1d4 PE/PD." },
    { name: "Aplicador de medicamentos", category: 1, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Aplica cicatrizante/medicamento como ação de movimento (até 3 doses)." },
    { name: "Braçadeira reforçada", category: 1, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "+2 RD ao usar bloqueio." },
    { name: "Cão adestrado", category: 1, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Aliado (+2 Investigação e Percepção; 1 PE/PD para +2 Defesa por 1 rodada)." },
    { name: "Coldre saque rápido", category: 1, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "1x/rodada saca/guarda arma de fogo leve como ação livre." },
    { name: "Equipamento de escuta", category: 1, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Receptor (90m) e 3 transmissores (raio 9m); instalação via Crime DT 20." },
    { name: "Estrepes (saco)", category: 0, spaces: 1, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Quadrado 1,5m: 1d4 perfuração e lento por 1 dia (Reflexos DT Agi evita)." },
    { name: "Faixa de pregos", category: 1, spaces: 2, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Linha 9m: como estrepes e fura pneus de veículos." },
    { name: "Isqueiro", category: 0, spaces: 0.5, group: "Operacional", source: "Sobrevivendo ao Horror", desc: "Ação de movimento acende chama e ilumina raio de 3m." },
    { name: "Catalisador: Ampliador", category: 1, spaces: 0.5, group: "Item Paranormal", source: "Sobrevivendo ao Horror", desc: "Consumido: aumenta alcance do ritual em 1 passo ou dobra área." },
    { name: "Catalisador: Perturbador", category: 1, spaces: 0.5, group: "Item Paranormal", source: "Sobrevivendo ao Horror", desc: "Consumido: aumenta DT para resistir ao ritual em +2." },
    { name: "Catalisador: Potencializador", category: 1, spaces: 0.5, group: "Item Paranormal", source: "Sobrevivendo ao Horror", desc: "Consumido: aumenta dano do ritual em +1 dado do mesmo tipo." },
    { name: "Catalisador: Prolongador", category: 1, spaces: 0.5, group: "Item Paranormal", source: "Sobrevivendo ao Horror", desc: "Consumido: dobra duração do ritual (exceto instantânea/sustentada)." }
  ];

  const RITUALS = [
    // Rituais presentes / citados no Livro Base e v1.3
    { name: "Amaldiçoar Arma (Sangue)", element: "Sangue", circle: 1, exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo ou munição", duration: "Cena", source: "Livro Base", desc: "Imbui a arma com +1d6 de dano de Sangue; em NEX 10% de Lâmina Paranormal pode usar Ocultismo no ataque (+1 PE/PD para ação de movimento)." },
    { name: "Amaldiçoar Arma (Morte)", element: "Morte", circle: 1, exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo ou munição", duration: "Cena", source: "Livro Base", desc: "Imbui a arma com +1d6 de dano de Morte; em NEX 10% de Lâmina Paranormal pode usar Ocultismo no ataque (+1 PE/PD para ação de movimento)." },
    { name: "Amaldiçoar Arma (Conhecimento)", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo ou munição", duration: "Cena", source: "Livro Base", desc: "Imbui a arma com +1d6 de dano de Conhecimento; em NEX 10% de Lâmina Paranormal pode usar Ocultismo no ataque (+1 PE/PD para ação de movimento)." },
    { name: "Amaldiçoar Arma (Energia)", element: "Energia", circle: 1, exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo ou munição", duration: "Cena", source: "Livro Base", desc: "Imbui a arma com +1d6 de dano de Energia; em NEX 10% de Lâmina Paranormal pode usar Ocultismo no ataque (+1 PE/PD para ação de movimento)." },
    { name: "Amaldiçoar Tecnologia", element: "Energia", circle: 1, exec: "Padrão", range: "Toque", target: "1 dispositivo eletrônico", duration: "Cena", source: "Livro Base", desc: "Concede bônus e efeitos paranormais a equipamento eletrônico." },
    { name: "Aprimorar Físico", element: "Sangue", circle: 2, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Sustentada", source: "Livro Base", desc: "Aumenta FOR, AGI ou VIG em +1 (+2 em versões aprimoradas)." },
    { name: "Aprimorar Mente", element: "Conhecimento", circle: 2, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Sustentada", source: "Livro Base", desc: "Aumenta INT ou PRE em +1 (+2 em versões aprimoradas)." },
    { name: "Arma Atroz", element: "Sangue", circle: 1, exec: "Padrão", range: "Toque", target: "1 arma corpo a corpo", duration: "Cena", source: "Livro Base", desc: "+2 em testes de ataque e +1d8 de dano com a arma." },
    { name: "Armadura de Sangue", element: "Sangue", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base", desc: "Película de Sangue concede +5 na Defesa." },
    { name: "Cicatrização", element: "Morte", circle: 2, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", source: "Livro Base", desc: "Acelera o tempo do ferimento, curando PV às custas de envelhecimento ou custo de PE/PD." },
    { name: "Cinerária", element: "Morte", circle: 2, exec: "Padrão", range: "Curto", target: "Área", duration: "Sustentada", source: "Livro Base", desc: "Névoa de cinzas impõe penalidades e afeta conjuração/movimento." },
    { name: "Coincidência Forçada", element: "Energia", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Concede +2 em testes de perícia até o fim da cena." },
    { name: "Compreensão Paranormal", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Toque", target: "1 ser ou objeto", duration: "Cena", source: "Livro Base", desc: "Permite compreender idiomas, escritas e sigilos." },
    { name: "Consumir Manancial", element: "Morte", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Instantânea", source: "Livro Base", desc: "Suga energia vital de seres ou plantas próximas para ganhar PV temporários." },
    { name: "Contato Paranormal", element: "Conhecimento", circle: 4, exec: "Completa", range: "Ilimitado", target: "1 ser", duration: "Sustentada", source: "Livro Base", desc: "Estabelece contato mental profundo com entidade ou alvo à distância." },
    { name: "Contenção Fantasmagórica", element: "Energia", circle: 2, exec: "Padrão", range: "Médio", target: "Área", duration: "Cena", source: "Livro Base", desc: "Eixos e campos de energia prendem e reduzem mobilidade de alvos." },
    { name: "Controle Mental", element: "Conhecimento", circle: 4, exec: "Padrão", range: "Médio", target: "1 pessoa", duration: "Sustentada", source: "Livro Base", desc: "Domina ações da vítima (passar na resistência só deixa pasmo 1x/cena)." },
    { name: "Convocação Instantânea", element: "Energia", circle: 3, exec: "Padrão", range: "Ilimitado", target: "1 objeto", duration: "Instantânea", source: "Livro Base", desc: "Traz um objeto marcado até você." },
    { name: "Convocar o Algoz", element: "Morte", circle: 4, exec: "Completa", range: "Curto", target: "1 ser", duration: "Sustentada", source: "Livro Base", desc: "Manifesta uma manifestação sombria que persegue e ataca o alvo." },
    { name: "Corpo Adaptado", element: "Sangue", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base", desc: "Adapta o corpo a ambientes hostis (frio, calor, fumaça, subaquático)." },
    { name: "Decadência", element: "Morte", circle: 1, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", source: "Livro Base", desc: "Causa dano de Morte por toque (2d8+2 na forma básica)." },
    { name: "Definhar", element: "Morte", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Deixa alvo fatigado (ou exausto se falhar)." },
    { name: "Deflagração de Energia", element: "Energia", circle: 4, exec: "Padrão", range: "Pessoal", target: "Explosão de 9m", duration: "Instantânea", source: "Livro Base", desc: "Libera descarga devastadora de Energia (3d10 por rodada ou explosão massiva)." },
    { name: "Desacelerar Impacto", element: "Energia", circle: 1, exec: "Reação", range: "Curto", target: "Queda/projétil", duration: "Instantânea", source: "Livro Base", desc: "Reduz dano de queda ou desacelera impacto." },
    { name: "Descarnar", element: "Sangue", circle: 2, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Rasga a carne do alvo causando dano de Sangue e sangramento." },
    { name: "Detecção de Ameaças", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base", desc: "Detecta ameaças e perigos próximos evitando surpresas." },
    { name: "Dissipar Ritual", element: "Conhecimento", circle: 2, exec: "Padrão", range: "Médio", target: "1 ritual ou item", duration: "Instantânea", source: "Livro Base", desc: "Encerra efeitos de rituais ativos ou suprime item amaldiçoado." },
    { name: "Dissonância Acústica", element: "Energia", circle: 2, exec: "Padrão", range: "Médio", target: "Área", duration: "Sustentada", source: "Livro Base", desc: "Ondas sonoras caóticas impedem comunicação verbal e causam dano/desorientação." },
    { name: "Distorção Temporal", element: "Morte", circle: 3, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Instantânea", source: "Livro Base", desc: "Ganha rodadas/ações extras enquanto o tempo ao redor parece estagnar." },
    { name: "Distorcer Aparência", element: "Energia", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base", desc: "Altera sua aparência física (+10 em Enganação para disfarce)." },
    { name: "Eco Espiral", element: "Morte", circle: 2, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Repete dano sofrido pelo alvo no turno anterior." },
    { name: "Eletrocussão", element: "Energia", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Instantânea", source: "Livro Base", desc: "Dispara raio de eletricidade (3d6 dano de eletricidade)." },
    { name: "Embaralhar", element: "Energia", circle: 2, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base", desc: "Cria cópias ilusórias que concedem Defesa e camuflagem." },
    { name: "Enfeitiçar", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Curto", target: "1 pessoa", duration: "Cena", source: "Livro Base", desc: "Melhora atitude do alvo em relação a você." },
    { name: "Esconder dos Olhos", element: "Conhecimento", circle: 2, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Torna alvo invisível (termina se atacar ou fizer ação agressiva)." },
    { name: "Espirais da Perdição", element: "Morte", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Espirais temporais impõem -1d20 em testes de ataque do alvo." },
    { name: "Ferver Sangue", element: "Sangue", circle: 2, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Sustentada", source: "Livro Base", desc: "Ferve o sangue do alvo causando dano de Sangue e deixando-o fraco." },
    { name: "Fim Inevitável", element: "Morte", circle: 4, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Instantânea", source: "Livro Base", desc: "Acelera o fim do alvo causando dano massivo de Morte." },
    { name: "Forma Monstruosa", element: "Sangue", circle: 3, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Sustentada", source: "Livro Base", desc: "Transforma você em criatura bestial de Sangue com bônus físicos e PV temporários." },
    { name: "Hemofagia", element: "Sangue", circle: 2, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", source: "Livro Base", desc: "Drena sangue causando dano de Sangue e recuperando PV." },
    { name: "Inexistir", element: "Conhecimento", circle: 4, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", source: "Livro Base", desc: "Apaga o alvo da Realidade causando dano massivo de Conhecimento." },
    { name: "Invadir Mente", element: "Conhecimento", circle: 2, exec: "Padrão", range: "Longo", target: "1 ser", duration: "Sustentada", source: "Livro Base", desc: "Comunicação telepática ou leitura mental (forma verdadeira requer 4º círculo)." },
    { name: "Invólucro de Carne", element: "Sangue", circle: 3, exec: "Padrão", range: "Curto", target: "Espaço vazio", duration: "Cena", source: "Livro Base", desc: "Cria clone de carne/Sangue que age sob suas ordens." },
    { name: "Luz", element: "Energia", circle: 1, exec: "Padrão", range: "Curto", target: "1 objeto", duration: "Cena", source: "Livro Base", desc: "Faz objeto irradiar luz forte e ofuscar inimigos." },
    { name: "Miasma Entrópico", element: "Morte", circle: 2, exec: "Padrão", range: "Médio", target: "Área", duration: "Instantânea", source: "Livro Base v1.3", desc: "Nuvem de gás pútrido causa dano de Morte e deixa enjoado." },
    { name: "Nuvem de Cinzas", element: "Morte", circle: 1, exec: "Padrão", range: "Curto", target: "Área", duration: "Cena", source: "Livro Base", desc: "Cinzas densas fornecem camuflagem e reduzem dano de fogo." },
    { name: "Ódio Incontrolável", element: "Sangue", circle: 2, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Cena", source: "Livro Base", desc: "Concede ataques extras, dano e RD física, mas impede ações que exijam calma/rituais." },
    { name: "Ouvir os Sussurros", element: "Conhecimento", circle: 2, exec: "Padrão", range: "Ilimitado", target: "1 local/ser", duration: "Sustentada", source: "Livro Base", desc: "Escuta sons à distância através do Conhecimento." },
    { name: "Paradoxo", element: "Morte", circle: 2, exec: "Padrão", range: "Médio", target: "Área", duration: "Instantânea", source: "Livro Base", desc: "Implosão temporal cria espiral de Morte causando dano de Morte na área." },
    { name: "Perturbação", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "1 rodada", source: "Livro Base", desc: "Força comando simples (fuga, largar item, cair ou sofrer dano mental)." },
    { name: "Poeira da Podridão", element: "Morte", circle: 3, exec: "Padrão", range: "Médio", target: "Área", duration: "Sustentada", source: "Livro Base", desc: "Nuvem de entropia corrói matéria e causa dano de Morte por rodada." },
    { name: "Polarização Caótica", element: "Energia", circle: 2, exec: "Padrão", range: "Médio", target: "Objetos/alvos", duration: "Sustentada", source: "Livro Base", desc: "Manipula magnetismo e força cinética para atrair ou repelir." },
    { name: "Possessão", element: "Conhecimento", circle: 3, exec: "Padrão", range: "Médio", target: "1 ser", duration: "Sustentada", source: "Livro Base", desc: "Transfere consciência para o corpo do alvo." },
    { name: "Purgatório", element: "Sangue", circle: 2, exec: "Padrão", range: "Curto", target: "Área", duration: "Cena", source: "Livro Base", desc: "Sangue cobrindo o chão concede bônus de ataque/dano a quem ataca nele." },
    { name: "Rejeitar Névoa", element: "Medo", circle: 2, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base", desc: "Repele efeitos paranormais e concede resistência contra o Outro Lado." },
    { name: "Salto Fantasma", element: "Energia", circle: 3, exec: "Padrão", range: "Longo", target: "Você", duration: "Instantânea", source: "Livro Base", desc: "Teletransporta você instantaneamente para o alcance." },
    { name: "Sopro do Caos", element: "Energia", circle: 3, exec: "Padrão", range: "Médio", target: "Cone de 9m", duration: "Instantânea", source: "Livro Base", desc: "Rajada caótica de vento, fogo, frio ou eletricidade." },
    { name: "Tecer Ilusão", element: "Energia", circle: 1, exec: "Padrão", range: "Curto", target: "Ilusão", duration: "Cena", source: "Livro Base", desc: "Cria ilusão sensorial visual ou sonora." },
    { name: "Tela de Ruído", element: "Energia", circle: 2, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base v1.3", desc: "30 PV temporários contra dano balístico/corte/impacto/perfuração ou reação com RD 15; Verdadeiro (4º círculo) cria esfera." },
    { name: "Teletransporte", element: "Energia", circle: 4, exec: "Padrão", range: "Toque", target: "Até 5 voluntários", duration: "Instantânea", source: "Livro Base v1.3", desc: "Teletransporta até 1.000 km mediante teste de Ocultismo (DT 25/30/35)." },
    { name: "Tentáculos de Lodo", element: "Morte", circle: 3, exec: "Padrão", range: "Médio", target: "Círculo de 6m de raio", duration: "Cena", source: "Livro Base v1.3", desc: "Tentáculos de Lodo agarram (Ocultismo vs. manobra) e esmagam por 4d6 (metade impacto, metade Morte)." },
    { name: "Terceiro Olho", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Livro Base v1.3", desc: "Enxerga auras paranormais em alcance longo e identifica poderes/rituais de ser em alcance médio." },
    { name: "Transfigurar Água", element: "Energia", circle: 3, exec: "Padrão", range: "Longo", target: "Esfera de 30m de raio", duration: "Cena", source: "Livro Base v1.3", desc: "Congelar, derreter, enchente, evaporar (5d8 Energia) ou partir corpos d'água." },
    { name: "Transfigurar Terra", element: "Energia", circle: 3, exec: "Padrão", range: "Longo", target: "9 cubos de 1,5m", duration: "Instantânea", source: "Livro Base v1.3", desc: "Amolecer (10d6 impacto em desabamento), modelar ou solidificar terra/pedra." },
    { name: "Transfusão Vital", element: "Sangue", circle: 2, exec: "Padrão", range: "Toque", target: "1 ser", duration: "Instantânea", source: "Livro Base v1.3", desc: "Perde até 30 PV (sem ir abaixo de 1 PV) para curar a mesma quantidade em outro ser." },
    { name: "Velocidade Mortal", element: "Morte", circle: 2, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Sustentada", source: "Livro Base v1.3", desc: "Concede ação de movimento adicional por turno (não usada para conjurar rituais)." },
    { name: "Vidência", element: "Conhecimento", circle: 3, exec: "Completa", range: "Ilimitado", target: "1 ser", duration: "5 rodadas", source: "Livro Base v1.3", desc: "Observa e ouve alvo por superfície reflexiva (Vontade anula)." },
    { name: "Vínculo de Sangue", element: "Sangue", circle: 4, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Cena", source: "Livro Base v1.3", desc: "Divide dano sofrido entre você e o alvo (ou vice-versa)." },
    { name: "Vomitar Pestes", element: "Sangue", circle: 3, exec: "Padrão", range: "Médio", target: "Enxame Grande (3m)", duration: "Sustentada", source: "Livro Base v1.3", desc: "Enxame causa 5d12 dano de Sangue no fim do turno (Reflexos reduz à metade); move 12m." },
    { name: "Zerar Entropia", element: "Morte", circle: 3, exec: "Padrão", range: "Curto", target: "1 pessoa", duration: "Cena", source: "Livro Base v1.3", desc: "Deixa alvo paralisado (lento se passar em Vontade)." },

    // Sobrevivendo ao Horror - Novos Rituais
    { name: "Esfolar", element: "Sangue", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "3d4+3 dano de corte e sangrando (Reflexos parcial reduz dano à metade e evita sangramento)." },
    { name: "Sede de Adrenalina", element: "Sangue", circle: 2, exec: "Reação", range: "Pessoal", target: "Você", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "Repete Acrobacia/Atletismo falho usando PRE ou reduz dano de impacto em 20 (deixa atordoado por 1 rodada se reduzir dano)." },
    { name: "Odor da Caçada", element: "Sangue", circle: 3, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Sobrevivendo ao Horror", desc: "Recebe faro; em perseguição ganha +5 Atletismo e não perde PV por esforço extra, mas sofre fome/sede na cena seguinte." },
    { name: "Martírio de Sangue", element: "Sangue", circle: 4, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Até fim da cena (transformação)", source: "Sobrevivendo ao Horror", desc: "Faro, visão no escuro, cura acelerada 10, +10 ataque/dano corpo a corpo e Defesa, +30 PV temp; vira criatura de Sangue ao fim da cena." },
    { name: "Apagar as Luzes", element: "Morte", circle: 1, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "Apaga fontes de luz em alcance curto e concede visão no escuro até o fim da cena." },
    { name: "Língua Morta", element: "Morte", circle: 2, exec: "Padrão", range: "Toque", target: "1 cadáver", duration: "Sustentada", source: "Sobrevivendo ao Horror", desc: "Cadáver responde 1 pergunta/rodada até 3 rodadas; na 3ª vira esqueleto de Lodo." },
    { name: "Fedor Pútrido", element: "Morte", circle: 3, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Sustentada", source: "Sobrevivendo ao Horror", desc: "+5 Furtividade, +10 Enganação para fingir-se de morto e -1 visibilidade parado; sofre 1d4 dano de Morte/rodada." },
    { name: "Singularidade Temporal", element: "Morte", circle: 4, exec: "Padrão", range: "Curto", target: "1 objeto não paranormal Médio", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "Avança estado temporal de objeto para decomposição/dano/destruição." },
    { name: "Desfazer Sinapses", element: "Conhecimento", circle: 1, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "2d6+2 dano de Conhecimento e frustrado por 1 rodada (Vontade parcial reduz à metade e evita condição)." },
    { name: "Aurora da Verdade", element: "Conhecimento", circle: 2, exec: "Padrão", range: "Curto", target: "Esfera de 3m de raio", duration: "Sustentada", source: "Sobrevivendo ao Horror", desc: "Obriga a falar apenas a verdade e revela escondidos/invisíveis na área (Vontade parcial)." },
    { name: "Relembrar Fragmento", element: "Conhecimento", circle: 3, exec: "Padrão", range: "Toque", target: "1 objeto escrito", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "Restaura texto danificado/ilegível enquanto toca o objeto." },
    { name: "Pronunciar Sigilo", element: "Conhecimento", circle: 4, exec: "Padrão", range: "Curto", target: "1 ser", duration: "Instantânea / variável", source: "Sobrevivendo ao Horror", desc: "Escolhe entre Esquecer (atordoado 1d4+1 rodadas), Cegar ou Inexistir (1d4+1 rodadas)." },
    { name: "Overclock", element: "Energia", circle: 1, exec: "Reação", range: "Pessoal", target: "Você", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "Em teste de Tecnologia com eletrônico, disputa jogo de estátua para obter informação; aparelho sofre flickering/pane." },
    { name: "Tremeluzir", element: "Energia", circle: 2, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Sustentada", source: "Sobrevivendo ao Horror", desc: "Atravessa objetos sólidos (movimento; 25% de chance de falhar) e corta caminho em perseguição; sofre 1d4 Energia/rodada." },
    { name: "Mutar", element: "Energia", circle: 3, exec: "Padrão", range: "Pessoal", target: "Você", duration: "Cena", source: "Sobrevivendo ao Horror", desc: "Isola sons emitidos e recebidos: +10 Furtividade e -1 visibilidade; jogador não fala na mesa sem permissão." },
    { name: "Milagre Ionizante", element: "Energia", circle: 3, exec: "Completa", range: "Toque", target: "1 ser", duration: "Instantânea", source: "Sobrevivendo ao Horror", desc: "Remove condição, doença ou veneno (exceto Energia/permanentes); alvo testa Fortitude DT 30 ou é incubado pelo vírus do infecticídio." }
  ];

  const CURSES_WEAPON = [
    { name: "Antielemento", element: "Conhecimento", catDelta: 2, desc: "+4d8 de dano contra criaturas de um elemento (rolar 1d4) pagando 2 PE/PD ao acertar." },
    { name: "Ritualística", element: "Conhecimento", catDelta: 2, desc: "Armazena ritual de alvo/área e descarrega como ação livre ao acertar ataque." },
    { name: "Senciente", element: "Conhecimento", catDelta: 2, desc: "Movimento e 2 PE/PD fazem arma flutuar e atacar 1x/rodada em alcance curto (1 PE/PD/rodada para manter)." },
    { name: "Empuxo", element: "Energia", catDelta: 2, desc: "Arma corpo a corpo pode ser arremessada com +1 dado de dano e volta no mesmo turno." },
    { name: "Energética", element: "Energia", catDelta: 2, desc: "Gaste 2 PE/PD por ataque para +5 ataque, ignorar RD e converter dano para Energia." },
    { name: "Vibrante", element: "Energia", catDelta: 2, desc: "Concede Ataque Extra (ou -1 PE/PD se já possuir)." },
    { name: "Consumidora", element: "Morte", catDelta: 2, desc: "Alvos atingidos ficam lentos na cena; 2 PE/PD ao acertar deixam imóvel por 1 rodada." },
    { name: "Erosiva", element: "Morte", catDelta: 2, desc: "+1d8 dano de Morte; 2 PE/PD ao acertar causam +2d4 Morte no início dos próximos 2 turnos." },
    { name: "Repulsora", element: "Morte", catDelta: 2, desc: "+2 Defesa empunhada; 2 PE/PD ao bloquear dão +5 extra na Defesa." },
    { name: "Lancinante", element: "Sangue", catDelta: 2, desc: "+1d8 dano de Sangue (multiplicado em crítico)." },
    { name: "Predadora", element: "Sangue", catDelta: 2, desc: "Ignora camuflagem/cobertura leves, +1 alcance em distância e duplica margem de ameaça." },
    { name: "Sanguinária", element: "Sangue", catDelta: 2, desc: "Aplica sangramento cumulativo; crítico deixa fraco e dá 2d10 PV temporários." }
  ];

  const CURSES_PROTECTION = [
    { name: "Abascanta", element: "Conhecimento", catDelta: 2, desc: "+5 em resistências contra rituais; 1x/cena pode refletir ritual gastando reação e PE/PD igual ao custo." },
    { name: "Profética", element: "Conhecimento", catDelta: 2, desc: "RD Conhecimento 10 e gasta 2 PE/PD para rolar resistência novamente." },
    { name: "Sombria", element: "Conhecimento", catDelta: 2, desc: "+5 Furtividade sem penalidade de carga; movimento e 1 PE/PD dão aparência de roupa comum." },
    { name: "Cinética", element: "Energia", catDelta: 2, desc: "+2 Defesa e RD 2 (leve/escudo) ou RD 5 (pesada)." },
    { name: "Lépida", element: "Energia", catDelta: 2, desc: "+10 Atletismo e +3m deslocamento; 2 PE/PD ignoram terreno difícil, dão escalada e anulam queda até 9m." },
    { name: "Voltaica", element: "Energia", catDelta: 2, desc: "RD Energia 10; movimento e 2 PE/PD causam 2d6 Energia a adjacentes no fim do turno." },
    { name: "Letárgica", element: "Morte", catDelta: 2, desc: "+2 Defesa e 25% (leve/escudo) ou 50% (pesada) de chance de ignorar dano extra de crítico/furtivo." },
    { name: "Repulsiva", element: "Morte", catDelta: 2, desc: "RD Morte 10; movimento e 2 PE/PD cobrem de Lodo (2d8 Morte em quem atacar corpo a corpo)." },
    { name: "Regenerativa", element: "Sangue", catDelta: 2, desc: "RD Sangue 10; movimento e 1 PE/PD recuperam 1d12 PV." },
    { name: "Sádica", element: "Sangue", catDelta: 2, desc: "No início do turno, +1 ataque e dano a cada 10 de dano sofrido desde o fim do turno anterior." }
  ];

  const CURSED_ARTIFACTS = [
    // Livro Base
    { name: "Coração Pulsante", element: "Sangue", category: 2, spaces: 1, source: "Livro Base", desc: "Reação espreme para reduzir dano pela metade (Fortitude DT 15+5/uso ou destrói)." },
    { name: "Coroa de Espinhos", element: "Sangue", category: 2, spaces: 1, source: "Livro Base", desc: "Reação (1x/rodada) converte dano mental em dano de Sangue; bloqueia recuperação de SAN por descanso." },
    { name: "Frasco de Vitalidade", element: "Sangue", category: 2, spaces: 1, source: "Livro Base", desc: "Armazena até 20 PV próprios em 1 min e bebe em ação padrão para recuperar (Fortitude DT 20)." },
    { name: "Pérola de Sangue", element: "Sangue", category: 2, spaces: 1, source: "Livro Base", desc: "Movimento absorve para +1d20 em FOR, AGI e VIG até o fim da cena (Fortitude DT 20 ao fim ou fatigado/morrendo)." },
    { name: "Punhos Enraivecidos", element: "Sangue", category: 2, spaces: 1, source: "Livro Base", desc: "Ataques desarmados causam +1d8 Sangue letal e permitem ataques extras pagando 2 PE/PD por ataque já feito no turno." },
    { name: "Seringa de Transfiguração", element: "Sangue", category: 2, spaces: 1, source: "Livro Base", desc: "Coleta e injeta sangue para Distorcer Aparência por 1 dia (1 em 1d6 ao reverter causa -1 PV permanente)." },
    { name: "Amarras Mortais", element: "Morte", category: 2, spaces: 1, source: "Livro Base", desc: "Ação padrão e 2 PE/PD agarram alvo Grande ou menor em alcance curto (+10 teste); movimento puxa adjacente." },
    { name: "Casaco de Lodo", element: "Morte", category: 2, spaces: 1, source: "Livro Base", desc: "RD 5 contra corte, impacto, Morte e perfuração; vulnerabilidade a balístico e Energia." },
    { name: "Coletora", element: "Morte", category: 2, spaces: 1, source: "Livro Base", desc: "Ação completa em alvo morrendo mata e armazena 1d8 PE (até 20 PE) após 1 semana de porte." },
    { name: "Crânio Espiral", element: "Morte", category: 2, spaces: 1, source: "Livro Base", desc: "Ação livre (1x/rodada) dá ação padrão adicional (Vontade DT 15+5/uso ou envelhece 1d4 anos)." },
    { name: "Frasco de Lodo", element: "Morte", category: 2, spaces: 1, source: "Livro Base", desc: "Ação padrão cura 6d8+20 PV em ferida recente (ou par: 3d8+10 PV; ímpar: 3d8+10 dano de Morte)." },
    { name: "Vislumbre do Fim", element: "Morte", category: 2, spaces: 1, source: "Livro Base", desc: "Ação de movimento revela contador de morte ou pior resistência e vulnerabilidades do alvo." },
    { name: "Anéis do Elo Mental", element: "Conhecimento", category: 2, spaces: 1, source: "Livro Base", desc: "Conecta duas pessoas após 24h usando melhor Vontade entre ambas, compartilhando dano mental e condições." },
    { name: "Lanterna Reveladora", element: "Conhecimento", category: 2, spaces: 1, source: "Livro Base", desc: "Ação padrão e 1 PE/PD emitem luz com efeito de Terceiro Olho e atraem criaturas de Sangue iluminadas." },
    { name: "Máscara das Pessoas nas Sombras", element: "Conhecimento", category: 2, spaces: 1, source: "Livro Base", desc: "RD Conhecimento 10; movimento e 2 PE/PD teletransportam entre sombras em alcance médio." },
    { name: "Munição Jurada", element: "Conhecimento", category: 2, spaces: 1, source: "Livro Base", desc: "Vinculada a um alvo: +10 ataque, dobra margem de ameaça e +6d12 dano de Conhecimento (impõe -2 Defesa/ataque contra outros)." },
    { name: "Pergaminho da Pertinácia", element: "Conhecimento", category: 2, spaces: 1, source: "Livro Base", desc: "Ação padrão concede 5 PE/PD temporários até o fim da cena (Ocultismo DT 15+5/uso ou desfaz)." },
    { name: "Arcabuz dos Moretti", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Arma simples de fogo (1 mão), +2 ataque, dano de Energia (1d6 define dado: 2d4 a 2d20), crítico x3, sem munição." },
    { name: "Bateria Reversa", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Ação padrão e 2 PE/PD drenam ou recarregam eletrônico em alcance curto (Ocultismo DT 15+5/uso ou explode 12d6 Energia)." },
    { name: "Peitoral da Segunda Chance", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Ao ir a 0 PV, gasta 5 PE/PD para voltar com 4d10 PV (1 em 1d10 mata instantaneamente)." },
    { name: "Relógio de Arnaldo", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Item único: 1x/rodada gasta PE (1+uso/dia) para rolar novamente qualquer dado com resultado 1." },
    { name: "Talismã da Sorte", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Reação e 3 PE/PD rolam 1d4 ao sofrer dano: 2–3 anula, 4 anula e queima, 1 dobra dano e queima." },
    { name: "Teclado de Conexão Neural", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "+10 hackear e metade do tempo para localizar arquivos, mas causa 1d6 dano mental/rodada." },
    { name: "Tela do Pesadelo", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Ação padrão e 2 PE/PD armam tela: próximo a tocar testa Vontade (DT+5) ou fica atordoado e sofre 4d6 mental/rodada." },
    { name: "Veículo Energizado", element: "Energia", category: 2, spaces: 1, source: "Livro Base", desc: "Dispensa combustível; reação e Pilotagem DT 25 tornam veículo e ocupantes incorpóreos contra colisão." },
    { name: "Jaqueta de Veríssimo", element: "Medo", category: 4, spaces: 1, source: "Livro Base", desc: "Item único (Cat. IV): RD paranormal 15; reação e 2 PE/PD absorvem dano de aliado adjacente." },
    { name: "Dedo Decepado", element: "Medo", category: 2, spaces: 1, source: "Livro Base", desc: "Concede poder paranormal do antigo dono após 1 semana (1 em 1d4 ao dormir/relaxar anula recuperação; -10 Diplomacia)." },
    { name: "Selos Paranormais", element: "Medo", category: 1, spaces: 1, source: "Livro Base", desc: "Contém ritual (categoria = círculo do ritual); ativa sem componentes ritualísticos." },

    // Sobrevivendo ao Horror - Novos Itens Amaldiçoados
    { name: "Conector de Membros", element: "Sangue", category: 3, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Ação padrão reconecta membro/cabeça decepado em até 3 rodadas (25% de chance de ganho autônomo/efeito colateral)." },
    { name: "Dose d'A Praga", element: "Sangue", category: 3, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Ação padrão aplica efeitos de Arma de Sangue e Sangue de Ferro até o fim da cena (Fortitude DT 20+5/dose ou 2d4 mental + Ódio Incontrolável)." },
    { name: "Mandíbula Agonizante", element: "Sangue", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Arremessada em alcance médio, abafa sons em raio de 30m, passa automaticamente em distrair e atrai criaturas de Sangue." },
    { name: "Retalho Tenebroso", element: "Sangue", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Máscara dá faro e visão no escuro, +1 dano/dia cumulativo, mas dá vulnerabilidade a Morte, -1d20 social e perda de 1d6 PV/dia." },
    { name: "Ampulheta do Tempo Sofrido", element: "Morte", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Gaste 5 PE/PD para efeito imediato de ação de interlúdio (exige interlúdio para devolver tempo depois)." },
    { name: "Injeção de Lodo", element: "Morte", category: 2, spaces: 0.5, source: "Sobrevivendo ao Horror", desc: "Ação padrão dá vulnerabilidade a balístico/Energia na cena, mas próxima queda a 0 PV deixa com 1 PV." },
    { name: "Instantâneo Mortal", element: "Morte", category: 2, spaces: 0.5, source: "Sobrevivendo ao Horror", desc: "Gaste 1 PE/PD ao procurar pistas com perícia ligada à foto para +1d20 no teste." },
    { name: "Projétil de Lodo (curto/longo)", element: "Morte", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Converte dano da arma em Morte, mas arma degrada e se desfaz ao fim da cena." },
    { name: "Rádio Chiador", element: "Morte", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Indica direção e proximidade de criaturas paranormais em alcance extremo (pilhas duram 12h)." },
    { name: "Câmera Obscura", element: "Conhecimento", category: 3, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Como lente de revelação (+10 DT); criaturas invisíveis/incorpóreas/camufladas que falharem sofrem 6d6 frio." },
    { name: "Enxame Fantasmagórico", element: "Conhecimento", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Manto concede invisibilidade enquanto vestido, mas causa 1 dano mental inevitável/rodada." },
    { name: "Repositório do Fracasso", element: "Conhecimento", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Acumula cargas (até 6) a cada 1 rolado por criatura paranormal; gasta carga para 1d4 PE/PD (-1 Vontade cumulativo)." },
    { name: "Tábula do Saber Custoso", element: "Conhecimento", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Concede benefícios de treinado em uma perícia por 1 teste ao custo de perder SAN/PD igual ao atributo da perícia." },
    { name: "Arreio Neural", element: "Energia", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Sofrendo 5+ dano de eletricidade/Energia, recupera 1 PE/PD (até 2x VIG/dia)." },
    { name: "Centrifugador Existencial", element: "Energia", category: 3, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Ação padrão e 3 PE/PD dividem em duas linhas temporais com turno extra na última iniciativa (Ocultismo DT 15+5/uso)." },
    { name: "Espelho Refletor", element: "Energia", category: 2, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Movimento dá +20 Percepção em ângulos; sacrificar evita e reflete dano de Energia." },
    { name: "Fuzil Alheio", element: "Energia", category: 4, spaces: 2, source: "Sobrevivendo ao Horror", desc: "Fuzil de precisão com mira telescópica e laser, causa dano de Energia e não usa munição." },
    { name: "A Primeira Adaga", element: "Medo", category: 3, spaces: 1, source: "Sobrevivendo ao Horror", desc: "Como componente ritualístico, aplica ampliador, perturbador, potencializador e prolongador (1 rodada), custando metade dos PV totais." }
  ];

  const CONDITIONS = [
    "Abalado", "Agarrado", "Alquebrado", "Apavorado", "Asfixiado", "Atordoado",
    "Caído", "Cego", "Confuso", "Debilitado", "Desprevenido", "Doente",
    "Em Chamas", "Enjoado", "Enlouquecendo", "Enredado", "Envenenado",
    "Esmorecido", "Exausto", "Fascinado", "Fatigado", "Fraco", "Frustrado",
    "Imóvel", "Inconsciente", "Indefeso", "Lento", "Machucado", "Morrendo",
    "Ofuscado", "Paralisado", "Pasmo", "Perturbado", "Petrificado",
    "Sangrando", "Surdo", "Surpreendido", "Vulnerável"
  ];

  const WEAPON_MODS = [
    { name: "Alongada", target: "Fogo", catDelta: 1, atkBonus: 2, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "+2 nos testes de ataque (armas de fogo)." },
    { name: "Calibre Grosso", target: "Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "1x", spaceDelta: 0, desc: "Aumenta o dano em mais um dado do mesmo tipo (exige munição de calibre grosso)." },
    { name: "Certeira", target: "Corpo/Disparo", catDelta: 1, atkBonus: 2, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "+2 nos testes de ataque." },
    { name: "Compensador", target: "Automática", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Anula penalidade por disparar rajadas." },
    { name: "Cruel", target: "Corpo/Disparo", catDelta: 1, atkBonus: 0, dmgBonus: 2, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "+2 nas rolagens de dano." },
    { name: "Discreta", target: "Geral", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: -1, desc: "+5 em Crime para ser ocultada e reduz espaço em -1." },
    { name: "Ferrolho Automático", target: "Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Torna a arma automática." },
    { name: "Mira Laser", target: "Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 2, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Aumenta margem de ameaça em +2." },
    { name: "Mira Telescópica", target: "Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Aumenta alcance em 1 passo e permite Ataque Furtivo em qualquer alcance." },
    { name: "Perigosa", target: "Corpo/Disparo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 2, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Aumenta margem de ameaça em +2." },
    { name: "Silenciador", target: "Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Reduz penalidade em Furtividade para esconder-se após atacar no mesmo turno." },
    { name: "Tática", target: "Corpo/Disparo/Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Permite sacar a arma como ação livre." },
    { name: "Visão de Calor", target: "Fogo", catDelta: 1, atkBonus: 0, dmgBonus: 0, critRangeBonus: 0, critMultBonus: 0, extraDice: "", spaceDelta: 0, desc: "Ignora camuflagem do alvo." }
  ];

  const PROTECTION_MODS = [
    { name: "Antibombas", target: "Pesada", catDelta: 1, defBonus: 0, rdBonus: 0, spaceDelta: 0, desc: "+5 em testes de resistência contra efeitos de área." },
    { name: "Blindada", target: "Pesada", catDelta: 1, defBonus: 0, rdBonus: 5, spaceDelta: 1, desc: "Aumenta RD para 5 e o espaço ocupado em +1." },
    { name: "Discreta", target: "Leve", catDelta: 1, defBonus: 0, rdBonus: 0, spaceDelta: -1, desc: "+5 em Crime para ocultar e reduz espaço em -1." },
    { name: "Reforçada", target: "Proteção", catDelta: 1, defBonus: 2, rdBonus: 0, spaceDelta: 1, desc: "Aumenta Defesa fornecida em +2 e espaço em +1." }
  ];

  const ACCESSORY_MODS = [
    { name: "Aprimorado", catDelta: 1, desc: "Aumenta bônus em perícia do acessório para +5." },
    { name: "Discreto", catDelta: 1, spaceDelta: -1, desc: "+5 em Crime para ocultar e reduz espaço em -1." },
    { name: "Função Adicional", catDelta: 1, desc: "Concede +2 em uma perícia adicional." },
    { name: "Instrumental", catDelta: 1, desc: "Funciona como kit de perícia específico." }
  ];

  const PATENT_TIERS = [
    { name: "Recruta", minPp: 0, credit: "Baixo", cat0: 2, cat1: 0, cat2: 0, cat3: 0, cat4: 0 },
    { name: "Operador", minPp: 20, credit: "Médio", cat0: 3, cat1: 1, cat2: 0, cat3: 0, cat4: 0 },
    { name: "Agente Especial", minPp: 50, credit: "Médio", cat0: 3, cat1: 1, cat2: 2, cat3: 0, cat4: 0 },
    { name: "Oficial de Operações", minPp: 100, credit: "Alto", cat0: 3, cat1: 3, cat2: 2, cat3: 1, cat4: 0 },
    { name: "Agente de Elite", minPp: 200, credit: "Ilimitado", cat0: 3, cat1: 3, cat2: 3, cat3: 2, cat4: 0 }
  ];

  window.ORDEM_DATA = {
    NEX_LEVELS,
    ATTRIBUTES,
    ELEMENTS,
    MEMBRANE_STATES,
    SKILLS,
    ORIGINS,
    GENERAL_POWERS,
    PARANORMAL_POWERS,
    CLASSES,
    WEAPONS,
    PROTECTIONS,
    GENERAL_ITEMS,
    RITUALS,
    CURSES_WEAPON,
    CURSES_PROTECTION,
    CURSED_ARTIFACTS,
    WEAPON_MODS,
    PROTECTION_MODS,
    ACCESSORY_MODS,
    CONDITIONS,
    PATENT_TIERS
  };
})();
