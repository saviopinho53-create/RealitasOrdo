/* ==========================================================================
   BANCO DE DADOS — ORDEM PARANORMAL (LIVRO BASE + SOBREVIVENDO AO HORROR)
   ========================================================================== */

window.ORDEM_DATA = {
  pericias: [
    { nome: "Acrobacia", atributo: "AGI", treino: false, carga: true },
    { nome: "Adestramento", atributo: "PRE", treino: true, carga: false },
    { nome: "Artes", atributo: "PRE", treino: true, carga: false },
    { nome: "Atletismo", atributo: "FOR", treino: false, carga: false },
    { nome: "Atualidades", atributo: "INT", treino: false, carga: false },
    { nome: "Ciências", atributo: "INT", treino: true, carga: false },
    { nome: "Crime", atributo: "AGI", treino: true, carga: true },
    { nome: "Diplomacia", atributo: "PRE", treino: false, carga: false },
    { nome: "Enganação", atributo: "PRE", treino: false, carga: false },
    { nome: "Fortitude", atributo: "VIG", treino: false, carga: false },
    { nome: "Furtividade", atributo: "AGI", treino: false, carga: true },
    { nome: "Iniciativa", atributo: "AGI", treino: false, carga: false },
    { nome: "Intimidação", atributo: "PRE", treino: false, carga: false },
    { nome: "Intuição", atributo: "INT", treino: false, carga: false },
    { nome: "Investigação", atributo: "INT", treino: false, carga: false },
    { nome: "Luta", atributo: "FOR", treino: false, carga: false },
    { nome: "Medicina", atributo: "INT", treino: false, carga: false },
    { nome: "Ocultismo", atributo: "INT", treino: true, carga: false },
    { nome: "Percepção", atributo: "PRE", treino: false, carga: false },
    { nome: "Pilotagem", atributo: "AGI", treino: true, carga: false },
    { nome: "Pontaria", atributo: "AGI", treino: false, carga: false },
    { nome: "Profissão", atributo: "INT", treino: true, carga: false },
    { nome: "Reflexos", atributo: "AGI", treino: false, carga: false },
    { nome: "Religião", atributo: "PRE", treino: true, carga: false },
    { nome: "Sobrevivência", atributo: "INT", treino: false, carga: false },
    { nome: "Tática", atributo: "INT", treino: true, carga: false },
    { nome: "Tecnologia", atributo: "INT", treino: true, carga: false },
    { nome: "Vontade", atributo: "PRE", treino: false, carga: false }
  ],

  origens: [
    { nome: "Acadêmico", fonte: "Livro Base", pericias: ["Ciências", "Investigação"], poder: { nome: "Saber é Poder", descricao: "Gasta 2 PE para +5 em testes baseados em Intelecto." } },
    { nome: "Agente de Saúde", fonte: "Livro Base", pericias: ["Intuição", "Medicina"], poder: { nome: "Técnica Medicinal", descricao: "Soma seu Intelecto ao total de PV curados." } },
    { nome: "Amnésico", fonte: "Livro Base", pericias: ["2 à escolha do Mestre"], poder: { nome: "Vislumbres do Passado", descricao: "Uma vez por sessão, teste de INT (DT 10) para reconhecer algo; recebe 1d4 PE temporários e pista." } },
    { nome: "Artista", fonte: "Livro Base", pericias: ["Artes", "Enganação"], poder: { nome: "Magnum Opus", descricao: "Uma vez por missão, pode fazer alguém da cena reconhecê-lo e receber +5 em testes com Presença contra ele." } },
    { nome: "Atleta", fonte: "Livro Base", pericias: ["Acrobacia", "Atletismo"], poder: { nome: "110%", descricao: "Gasta 2 PE para +5 em testes de Força ou Agilidade (exceto Luta e Pontaria)." } },
    { nome: "Chef", fonte: "Livro Base", pericias: ["Fortitude", "Profissão"], poder: { nome: "Ingrediente Secreto", descricao: "Em interlúdio, prato especial concede efeito de dois pratos para você e quem se alimentar." } },
    { nome: "Criminoso", fonte: "Livro Base", pericias: ["Crime", "Furtividade"], poder: { nome: "O Crime Compensa", descricao: "Leva 1 item encontrado na missão para a próxima sem contar no limite por patente." } },
    { nome: "Cultista Arrependido", fonte: "Livro Base", pericias: ["Ocultismo", "Religião"], poder: { nome: "Traços do Outro Lado", descricao: "Recebe 1 poder paranormal à escolha e começa com metade da Sanidade normal." } },
    { nome: "Desgarrado", fonte: "Livro Base", pericias: ["Fortitude", "Sobrevivência"], poder: { nome: "Calejado", descricao: "Recebe +1 PV a cada 5% de NEX." } },
    { nome: "Engenheiro", fonte: "Livro Base", pericias: ["Profissão", "Tecnologia"], poder: { nome: "Ferramentas Favoritas", descricao: "1 item à escolha (exceto armas) reduz categoria em 1 para você." } },
    { nome: "Executivo", fonte: "Livro Base", pericias: ["Diplomacia", "Profissão"], poder: { nome: "Processo Otimizado", descricao: "Gasta 2 PE para +5 em testes estendidos ou revisão de documentos." } },
    { nome: "Investigador", fonte: "Livro Base", pericias: ["Investigação", "Percepção"], poder: { nome: "Faro para Pistas", descricao: "Uma vez por cena, gasta 1 PE para +5 ao procurar pistas." } },
    { nome: "Lutador", fonte: "Livro Base", pericias: ["Luta", "Reflexos"], poder: { nome: "Mão Pesada", descricao: "Recebe +2 de dano em ataques corpo a corpo." } },
    { nome: "Magnata", fonte: "Livro Base", pericias: ["Diplomacia", "Pilotagem"], poder: { nome: "Patrocinador da Ordem", descricao: "Limite de crédito considerado um nível acima." } },
    { nome: "Mercenário", fonte: "Livro Base", pericias: ["Iniciativa", "Intimidação"], poder: { nome: "Posição de Combate", descricao: "No 1º turno de cena de ação, gasta 2 PE para uma ação de movimento extra." } },
    { nome: "Militar", fonte: "Livro Base", pericias: ["Pontaria", "Tática"], poder: { nome: "Para Bellum", descricao: "Recebe +2 de dano com armas de fogo." } },
    { nome: "Operário", fonte: "Livro Base", pericias: ["Fortitude", "Profissão"], poder: { nome: "Ferramenta de Trabalho", descricao: "Proficiência, +1 no ataque, +1 no dano e +1 na margem de ameaça com arma ligada ao ofício." } },
    { nome: "Policial", fonte: "Livro Base", pericias: ["Percepção", "Pontaria"], poder: { nome: "Patrulha", descricao: "Recebe +2 em Defesa." } },
    { nome: "Religioso", fonte: "Livro Base", pericias: ["Religião", "Vontade"], poder: { nome: "Acalentar", descricao: "+5 em Religião para acalmar e restaura 1d6 + PRE de Sanidade." } },
    { nome: "Servidor Público", fonte: "Livro Base", pericias: ["Intuição", "Vontade"], poder: { nome: "Espírito Cívico", descricao: "Ao ajudar, gasta 1 PE para aumentar o bônus concedido em +2." } },
    { nome: "Teórico da Conspiração", fonte: "Livro Base", pericias: ["Investigação", "Ocultismo"], poder: { nome: "Eu Já Sabia", descricao: "Resistência a dano mental igual ao seu Intelecto." } },
    { nome: "T.I.", fonte: "Livro Base", pericias: ["Investigação", "Tecnologia"], poder: { nome: "Motor de Busca", descricao: "Com internet (a critério do Mestre), gasta 2 PE para usar Tecnologia no lugar de outra perícia." } },
    { nome: "Trabalhador Rural", fonte: "Livro Base", pericias: ["Adestramento", "Sobrevivência"], poder: { nome: "Desbravador", descricao: "Gasta 2 PE para +5 em Adestramento ou Sobrevivência; sem penalidade em terreno difícil." } },
    { nome: "Trambiqueiro", fonte: "Livro Base", pericias: ["Crime", "Enganação"], poder: { nome: "Impostor", descricao: "Uma vez por cena, gasta 2 PE para substituir teste de perícia por Enganação." } },
    { nome: "Universitário", fonte: "Livro Base", pericias: ["Atualidades", "Investigação"], poder: { nome: "Dedicação", descricao: "+1 PE inicial, +1 PE a cada NEX ímpar e +1 no limite de PE por turno." } },
    { nome: "Vítima", fonte: "Livro Base", pericias: ["Reflexos", "Vontade"], poder: { nome: "Cicatrizes Psicológicas", descricao: "+1 de Sanidade para cada 5% de NEX." } },
    { nome: "Amigo dos Animais", fonte: "Sobrevivendo ao Horror", pericias: ["Adestramento", "Percepção"], poder: { nome: "Companheiro Animal", descricao: "Animal treinado que concede +2 em perícia à escolha (exceto Luta e Pontaria)." } },
    { nome: "Astronauta", fonte: "Sobrevivendo ao Horror", pericias: ["Ciências", "Fortitude"], poder: { nome: "Acostumado ao Extremo", descricao: "Gasta 1 PE para +5 em Fortitude ou Vontade contra ambientes hostis ou isolamento." } },
    { nome: "Chef do Outro Lado", fonte: "Sobrevivendo ao Horror", pericias: ["Ocultismo", "Profissão"], poder: { nome: "Fome Paranormal", descricao: "Prepara pratos com componentes paranormais em interlúdio com efeitos e custo de SAN." } },
    { nome: "Colegial", fonte: "Sobrevivendo ao Horror", pericias: ["Atualidades", "Tecnologia"], poder: { nome: "Poder da Amizade", descricao: "+2 em testes de perícia em alcance curto de um aliado escolhido." } },
    { nome: "Cosplayer", fonte: "Sobrevivendo ao Horror", pericias: ["Artes", "Vontade"], poder: { nome: "Não é Fantasia, é Cosplay!", descricao: "+2 em Artes e trajes em interlúdio dão +2 em perícia social." } },
    { nome: "Diplomata", fonte: "Sobrevivendo ao Horror", pericias: ["Atualidades", "Diplomacia"], poder: { nome: "Conexões", descricao: "Uma vez por missão, gasta 2 PE para acionar contatos e apoio." } },
    { nome: "Explorador", fonte: "Sobrevivendo ao Horror", pericias: ["Fortitude", "Sobrevivência"], poder: { nome: "Manual do Sobrevivente", descricao: "Gasta 1 PE para +5 contra armadilhas, clima, fome, sede ou perigos naturais." } },
    { nome: "Experimento", fonte: "Sobrevivendo ao Horror", pericias: ["Atletismo", "Fortitude"], poder: { nome: "Mutação", descricao: "+2 em Fortitude e resistência a dano 2 contra tipo de dano à escolha." } },
    { nome: "Fanático por Criaturas", fonte: "Sobrevivendo ao Horror", pericias: ["Investigação", "Ocultismo"], poder: { nome: "Conhecimento Oculto", descricao: "Gasta 2 PE para identificar criatura como ação livre com +5 em Ocultismo." } },
    { nome: "Fotógrafo", fonte: "Sobrevivendo ao Horror", pericias: ["Artes", "Percepção"], poder: { nome: "Através da Lente", descricao: "+5 em Investigação ou Percepção ao analisar registros fotográficos." } },
    { nome: "Inventor Paranormal", fonte: "Sobrevivendo ao Horror", pericias: ["Profissão", "Tecnologia"], poder: { nome: "Invenção", descricao: "Engenhocas que simulam ritual de 1º círculo usando Tecnologia." } },
    { nome: "Jovem Místico", fonte: "Sobrevivendo ao Horror", pericias: ["Ocultismo", "Religião"], poder: { nome: "A Culpa é das Estrelas", descricao: "No início da cena, gasta 1 PE e rola 1d6; em par, +2 em perícias na cena." } },
    { nome: "Legista do Turno da Noite", fonte: "Sobrevivendo ao Horror", pericias: ["Ciências", "Medicina"], poder: { nome: "Luto Habitual", descricao: "Metade do dano mental por cadáveres/gore e +5 em Medicina para necropsias." } },
    { nome: "Mateiro", fonte: "Sobrevivendo ao Horror", pericias: ["Percepção", "Sobrevivência"], poder: { nome: "Mapa Celeste", descricao: "Não se perde na natureza, +2 em Furtividade natural e rastreia sem penalidade." } },
    { nome: "Mergulhador", fonte: "Sobrevivendo ao Horror", pericias: ["Atletismo", "Fortitude"], poder: { nome: "Fôlego de Nadador", descricao: "Deslocamento de natação igual ao terrestre e dobra tempo sem respirar." } },
    { nome: "Motorista", fonte: "Sobrevivendo ao Horror", pericias: ["Pilotagem", "Reflexos"], poder: { nome: "Mãos no Volante", descricao: "Sem penalidades por condições adversas ao dirigir e +5 em manobras." } },
    { nome: "Nerd Entusiasta", fonte: "Sobrevivendo ao Horror", pericias: ["Ciências", "Tecnologia"], poder: { nome: "O Inteligentão", descricao: "+1 dado na ação ler em interlúdio e gasta 2 PE para lembrar referência útil." } },
    { nome: "Profetizado", fonte: "Sobrevivendo ao Horror", pericias: ["Vontade", "1 à escolha"], poder: { nome: "Luta ou Fuga", descricao: "+2 em Vontade e recupera 1d6 PV na 1ª vez que entrar em Morrendo na missão." } },
    { nome: "Psicólogo", fonte: "Sobrevivendo ao Horror", pericias: ["Intuição", "Profissão"], poder: { nome: "Terapia", descricao: "Usa Profissão para acalmar e interlúdio recupera +1d6 de Sanidade extra." } },
    { nome: "Repórter Investigativo", fonte: "Sobrevivendo ao Horror", pericias: ["Atualidades", "Investigação"], poder: { nome: "Encontrar a Verdade", descricao: "Usa Investigação no lugar de Diplomacia ou Intimidação para interrogar." } },
    { nome: "Dublê", fonte: "Sobrevivendo ao Horror", pericias: ["Acrobacia", "Reflexos"], poder: { nome: "Destemido", descricao: "Gasta 1 PE para +5 em manobras perigosas ou evitar dano de queda/impacto." } },
    { nome: "Escritor", fonte: "Sobrevivendo ao Horror", pericias: ["Artes", "Atualidades"], poder: { nome: "Bagagem de Leitura", descricao: "Uma vez por cena, gasta 2 PE para treino temporário em perícia de INT ou PRE." } },
    { nome: "Gaudério Abutre", fonte: "Sobrevivendo ao Horror", pericias: ["Luta", "Pilotagem"], poder: { nome: "Fraternidade", descricao: "+2 em ataques e perícias ao ajudar ou ser ajudado por aliado adjacente." } },
    { nome: "Revoltado", fonte: "Sobrevivendo ao Horror", pericias: ["Furtividade", "Vontade"], poder: { nome: "Antes Só", descricao: "+1 em Defesa, resistências e dano sem aliado em alcance curto." } }
  ],

  classes: {
    Combatente: {
      pvInicial: 20, pvNivel: 4, peInicial: 2, peNivel: 2, sanInicial: 12, sanNivel: 3,
      proficiencias: "Armas simples, armas táticas e proteções leves",
      habilidadeBase: { nome: "Ataque Especial", descricao: "Gasta 2 PE para +5 no ataque ou dano (escala conforme NEX)." },
      trilhas: [
        { nome: "Aniquilador", fonte: "Livro Base", descricao: "Foco em dano e redução de categoria de arma favorita." },
        { nome: "Comandante de Campo", fonte: "Livro Base", descricao: "Coordena aliados, ações extras e bônus táticos." },
        { nome: "Guerreiro", fonte: "Livro Base", descricao: "Combate corpo a corpo e manobras." },
        { nome: "Operações Especiais", fonte: "Livro Base", descricao: "Iniciativa, agilidade e ações adicionais." },
        { nome: "Tropa de Choque", fonte: "Livro Base", descricao: "Resistência e proteção da equipe." },
        { nome: "Agente Secreto", fonte: "Sobrevivendo ao Horror", descricao: "Combate com infiltração e disfarces." },
        { nome: "Caçador", fonte: "Sobrevivendo ao Horror", descricao: "Rastreamento e caça a ameaças." },
        { nome: "Monstruoso", fonte: "Sobrevivendo ao Horror", descricao: "Alterações físicas pela exposição paranormal." }
      ]
    },
    Especialista: {
      pvInicial: 16, pvNivel: 3, peInicial: 3, peNivel: 3, sanInicial: 16, sanNivel: 4,
      proficiencias: "Armas simples e proteções leves",
      habilidadeBase: { nome: "Perito & Eclético", descricao: "+1d6 em perícias treinadas escolhidas ou treino temporário gastando PE." },
      trilhas: [
        { nome: "Atirador de Elite", fonte: "Livro Base", descricao: "Precisão à distância e armas de fogo." },
        { nome: "Infiltrador", fonte: "Livro Base", descricao: "Furtividade, invasão e ataques furtivos." },
        { nome: "Médico de Campo", fonte: "Livro Base", descricao: "Cura, estabilização e suporte." },
        { nome: "Negociador", fonte: "Livro Base", descricao: "Interação social e persuasão." },
        { nome: "Técnico", fonte: "Livro Base", descricao: "Inventário expandido e engenhocas." },
        { nome: "Bibliotecário", fonte: "Sobrevivendo ao Horror", descricao: "Pesquisa e conhecimento oculto." },
        { nome: "Muambeiro", fonte: "Sobrevivendo ao Horror", descricao: "Itens e modificações em campo." },
        { nome: "Perseverante", fonte: "Sobrevivendo ao Horror", descricao: "Resiliência em situações críticas." }
      ]
    },
    Ocultista: {
      pvInicial: 12, pvNivel: 2, peInicial: 4, peNivel: 4, sanInicial: 20, sanNivel: 5,
      proficiencias: "Armas simples",
      habilidadeBase: { nome: "Escolhido pelo Outro Lado", descricao: "Conjura rituais e aprende novos rituais ao avançar de NEX." },
      trilhas: [
        { nome: "Conduíte", fonte: "Livro Base", descricao: "Amplia alcance e acelera rituais." },
        { nome: "Flagelador", fonte: "Livro Base", descricao: "Usa PV para alimentar rituais." },
        { nome: "Graduado", fonte: "Livro Base", descricao: "Repertório amplo e grimório próprio." },
        { nome: "Intuitivo", fonte: "Livro Base", descricao: "Defesa mental e controle paranormal." },
        { nome: "Lâmina Paranormal", fonte: "Livro Base", descricao: "Integra rituais e ataques corpo a corpo." },
        { nome: "Exorcista", fonte: "Sobrevivendo ao Horror", descricao: "Banimento e combate a maldições." },
        { nome: "Parapsicólogo", fonte: "Sobrevivendo ao Horror", descricao: "Análise mental e estabilização." },
        { nome: "Possuído", fonte: "Sobrevivendo ao Horror", descricao: "Canaliza entidade conectada ao agente." }
      ]
    },
    Sobrevivente: {
      pvInicial: 8, pvNivel: 2, peInicial: 2, peNivel: 1, sanInicial: 8, sanNivel: 2,
      proficiencias: "Armas simples",
      habilidadeBase: { nome: "Esforço Extra (Sobrevivendo ao Horror)", descricao: "Gasta 1 PE para +2 em teste de perícia (estágios iniciais)." },
      trilhas: [
        { nome: "Durão", fonte: "Sobrevivendo ao Horror", descricao: "Resistência física e combate improvisado." },
        { nome: "Esperto", fonte: "Sobrevivendo ao Horror", descricao: "Investigação e perícias." },
        { nome: "Esotérico", fonte: "Sobrevivendo ao Horror", descricao: "Sensibilidade inicial ao Outro Lado." }
      ]
    }
  }
   },

  equipamentos: [
    { nome: "Faca", tipo: "Arma Simples", categoria: 0, espacos: 1, dano: "1d4", critico: "19", alcance: "Curto", tipoDano: "Corte" },
    { nome: "Bastão", tipo: "Arma Simples", categoria: 0, espacos: 1, dano: "1d6", critico: "x2", alcance: "Adjacente", tipoDano: "Impacto" },
    { nome: "Machete", tipo: "Arma Simples", categoria: 0, espacos: 1, dano: "1d6", critico: "19", alcance: "Adjacente", tipoDano: "Corte" },
    { nome: "Revólver", tipo: "Arma Simples", categoria: 1, espacos: 1, dano: "1d6", critico: "19/x2", alcance: "Curto", tipoDano: "Balístico" },
    { nome: "Arco", tipo: "Arma Simples", categoria: 0, espacos: 1, dano: "1d6", critico: "x3", alcance: "Médio", tipoDano: "Perfuração" },
    { nome: "Katana", tipo: "Arma Tática", categoria: 1, espacos: 1, dano: "1d10", critico: "19", alcance: "Adjacente", tipoDano: "Corte" },
    { nome: "Machado", tipo: "Arma Tática", categoria: 1, espacos: 1, dano: "1d8", critico: "x3", alcance: "Adjacente", tipoDano: "Corte" },
    { nome: "Acha", tipo: "Arma Tática", categoria: 1, espacos: 2, dano: "1d12", critico: "x3", alcance: "Adjacente", tipoDano: "Corte" },
    { nome: "Pistola", tipo: "Arma Tática", categoria: 1, espacos: 1, dano: "1d12", critico: "18/x2", alcance: "Curto", tipoDano: "Balístico" },
    { nome: "Espingarda", tipo: "Arma Tática", categoria: 1, espacos: 2, dano: "4d6", critico: "x3", alcance: "Curto", tipoDano: "Balístico" },
    { nome: "Submetralhadora", tipo: "Arma Tática", categoria: 1, espacos: 2, dano: "2d6", critico: "19/x2", alcance: "Curto", tipoDano: "Balístico" },
    { nome: "Fuzil de Assalto", tipo: "Arma Tática", categoria: 2, espacos: 2, dano: "2d10", critico: "19/x3", alcance: "Médio", tipoDano: "Balístico" },
    { nome: "Fuzil de Precisão", tipo: "Arma Tática", categoria: 2, espacos: 2, dano: "2d10", critico: "19/x3", alcance: "Longo", tipoDano: "Balístico" },
    { nome: "Proteção Leve", tipo: "Proteção", categoria: 1, espacos: 2, bonusDefesa: 5 },
    { nome: "Proteção Pesada", tipo: "Proteção", categoria: 2, espacos: 5, bonusDefesa: 10 },
    { nome: "Escudo", tipo: "Proteção", categoria: 1, espacos: 2, bonusDefesa: 2 },
    { nome: "Munição Curta", tipo: "Munição", categoria: 0, espacos: 1 },
    { nome: "Munição Longa", tipo: "Munição", categoria: 1, espacos: 1 },
    { nome: "Cartuchos (Espingarda)", tipo: "Munição", categoria: 1, espacos: 1 },
    { nome: "Kit de Perícia", tipo: "Item Geral", categoria: 0, espacos: 1 },
    { nome: "Amuleto Sagrado", tipo: "Item Paranormal", categoria: 1, espacos: 1 },
    { nome: "Componentes Ritualísticos", tipo: "Item Paranormal", categoria: 0, espacos: 1 }
  ],

  rituais: [
    { nome: "Amaldiçoar Arma", circulo: 1, elemento: "Sangue", execucao: "Padrão", alcance: "Toque", descricao: "Arma recebe +1d6 de dano elemental escolhido.", discente: "+2d6 de dano.", verdadeiro: "+4d6 de dano (3º círculo)." },
    { nome: "Armadura de Sangue", circulo: 1, elemento: "Sangue", execucao: "Padrão", alcance: "Pessoal", descricao: "Concede +5 na Defesa por uma carapaça de sangue.", discente: "+10 na Defesa.", verdadeiro: "+15 na Defesa e RD 5 a dano físico." },
    { nome: "Cicatrização", circulo: 1, elemento: "Morte", execucao: "Padrão", alcance: "Toque", descricao: "Cura 3d8+3 PV e envelhece o alvo em 1 ano.", discente: "Cura 5d8+5 PV.", verdadeiro: "Cura 7d8+7 PV." },
    { nome: "Consumir Manancial", circulo: 1, elemento: "Morte", execucao: "Padrão", alcance: "Pessoal", descricao: "Drena energia ao redor, ganhando PV temporários.", discente: "Aumenta dano e PV temporários.", verdadeiro: "Alcance curto." },
    { nome: "Perturbação", circulo: 1, elemento: "Conhecimento", execucao: "Padrão", alcance: "Curto", descricao: "Comando de 1 palavra; falha causa 3d6 de dano mental.", discente: "Dura 1d4 rodadas.", verdadeiro: "Afeta até 5 alvos e causa 6d6 mental." },
    { nome: "Terceiro Olho", circulo: 1, elemento: "Conhecimento", execucao: "Padrão", alcance: "Pessoal", descricao: "Enxerga auras paranormais e recebe +5 em Ocultismo.", discente: "Vê invisíveis e disfarçados.", verdadeiro: "+10 em Ocultismo e Percepção." },
    { nome: "Amaldiçoar Tecnologia", circulo: 1, elemento: "Energia", execucao: "Padrão", alcance: "Toque", descricao: "Concede +2 em testes ligados ao item ou +1d6 de Energia.", discente: "Dispensa munição na cena.", verdadeiro: "+5 no teste e +2d6 de Energia." },
    { nome: "Eletrocussão", circulo: 1, elemento: "Energia", execucao: "Padrão", alcance: "Curto", descricao: "Descarga elétrica que causa 3d6 de dano de Energia.", discente: "Causa 6d6 de Energia.", verdadeiro: "Atinge área em alcance curto." },
    { nome: "Cinerária", circulo: 1, elemento: "Medo", execucao: "Padrão", alcance: "Curto", descricao: "Cinzas tornam terreno difícil e aumentam custo de rituais inimigos em +1 PE.", discente: "+2 PE de custo inimigo.", verdadeiro: "+2 na DT dos seus rituais." },
    { nome: "Descarnar", circulo: 2, elemento: "Sangue", execucao: "Padrão", alcance: "Curto", descricao: "Causa 6d6 de dano de Sangue e deixa o alvo sangrando.", discente: "10d6 de dano.", verdadeiro: "14d6 de dano e vulnerável." },
    { nome: "Velocidade Mortal", circulo: 2, elemento: "Morte", execucao: "Padrão", alcance: "Curto", descricao: "Concede uma ação padrão adicional por turno.", discente: "Até 3 alvos.", verdadeiro: "Todos os aliados em alcance curto." },
    { nome: "Invisibilidade", circulo: 2, elemento: "Conhecimento", execucao: "Padrão", alcance: "Pessoal ou Toque", descricao: "+20 em Furtividade e 50% de chance de falha em ataques contra o alvo.", discente: "Dura a cena (acaba ao atacar).", verdadeiro: "Não termina ao atacar." },
    { nome: "Chamas do Caos", circulo: 2, elemento: "Energia", execucao: "Padrão", alcance: "Curto", descricao: "Chamas instáveis causam 6d6 de dano de Energia.", discente: "8d6 em área de 6m.", verdadeiro: "12d6 de dano de Energia em área." },
    { nome: "Salto Fantasma", circulo: 3, elemento: "Energia", execucao: "Padrão", alcance: "Extremo", descricao: "Teleporta instantaneamente para local visível no alcance.", discente: "Leva 1 aliado adjacente.", verdadeiro: "Leva até 5 aliados em alcance curto." },
    { nome: "Contato Paranormal", circulo: 3, elemento: "Conhecimento", execucao: "Completa", alcance: "Pessoal", descricao: "Conexão direta com o Outro Lado para respostas sobre um tema, com dano mental.", discente: "Reduz custo mental e faz mais perguntas.", verdadeiro: "Consulta eventos futuros próximos." },
    { nome: "Medo Tangível", circulo: 4, elemento: "Medo", execucao: "Padrão", alcance: "Pessoal", descricao: "Imunidade a dano elemental e condições durante a cena.", discente: "Ondas de terror próximas.", verdadeiro: "Controle ampliado de 4º círculo." }
  ],

  ameacas: [
    { nome: "Zumbi de Sangue", vd: 20, elemento: "Sangue", tamanho: "Médio", pv: 45, defesa: 14, deslocamento: "9m", ataques: "Garras (2d6+3 Corte) ou Mordida (2d8+3 Perfuração)", descricao: "Criatura movida por fúria irracional e sede de sangue." },
    { nome: "Esqueleto de Lodo", vd: 40, elemento: "Morte", tamanho: "Médio", pv: 70, defesa: 17, deslocamento: "9m", ataques: "Toque de Lodo (2d8+4 Morte)", descricao: "Restos mortais amalgamados por lodo temporal." },
    { nome: "Vulto", vd: 60, elemento: "Conhecimento", tamanho: "Médio", pv: 95, defesa: 20, deslocamento: "9m / Flutuar", ataques: "Toque Sussurrado (3d6+5 Mental)", descricao: "Entidade ligada a segredos e percepção oculta." },
    { nome: "Anomalia de Energia", vd: 80, elemento: "Energia", tamanho: "Grande", pv: 130, defesa: 22, deslocamento: "12m", ataques: "Descarga Caótica (4d8+6 Energia)", descricao: "Manifestação instável de caos e eletricidade." }
  ]
};
