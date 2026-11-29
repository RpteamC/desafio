// Treino modelo do Desafio (fonte: CRM/DESAFIO DEZ - TREINO MODELO (26-11).md)
window.TREINO = {
  aviso: 'Teu treino INDIVIDUAL está no app MFIT, montado pela tua ficha. Aqui é a base do desafio, pra dia de viagem ou quando não tiver a ficha à mão. Dor, lesão, hérnia, joelho, coluna, coração, pressão alta ou tratamento: fala com teu médico antes. Gestante ou pós-parto recente: só com liberação do obstetra. Dor aguda, tontura, falta de ar fora do normal ou dor no peito: para na hora. Salto incomodou: usa a opção sem impacto.',
  comoUsar: [
    '3x por semana: A, B, C. 4x por semana: A, B, C, D. Ex.: seg A, ter B, qui C, sáb D.',
    'Dia sem academia: dia de perna = CASA 1. Dia de superior = CASA 2.',
    'Carga: termina cada série com 2 repetições sobrando. Semana 1 aprende, semana 2 sobe a carga, semana 3 a última série de cada exercício vai até 1 sobrando.',
    '8 a 10 mil passos todo dia contam como parte do desafio.',
    'Tua ficha individual no MFIT vem sempre primeiro. Esta base é o plano B.'
  ],
  rotinas: [
    { id: 'A', nome: 'Glúteo e posterior', tempo: '~50 min', itens: [
      'Esteira 5 min',
      'Hip thrust 4x10-12 (75s)',
      'Stiff com halteres 3x10-12 (75s)',
      'Búlgaro 3x10 cada (60s)',
      'Mesa flexora 3x12 (60s)',
      'Abdução máquina 3x15 (45s)',
      'Prancha 3x30s (30s)',
      'Bike 30s forte / 30s leve x8'
    ]},
    { id: 'B', nome: 'Superiores e abdômen', tempo: '~45 min', itens: [
      'Esteira 5 min',
      'Puxada alta 3x12 (60s)',
      'Supino reto com halteres 3x12 (60s)',
      'Remada baixa 3x12 (60s)',
      'Desenvolvimento com halteres 3x12 (60s)',
      'Elevação lateral 3x15 (45s)',
      'Tríceps corda 3x15 + Rosca direta 3x12 (bi-set)',
      'Abdominal supra 3x15',
      'Esteira inclinada 10 min'
    ]},
    { id: 'C', nome: 'Quadríceps e abdômen', tempo: '~50 min', itens: [
      'Bike 5 min',
      'Agachamento goblet ou livre 4x10-12 (75s)',
      'Leg press 45 3x12-15 (75s)',
      'Passada com halteres 3x10 cada (60s)',
      'Cadeira extensora 3x15 (45s)',
      'Glúteo na polia 3x12 cada (45s)',
      'Abdominal infra 3x12',
      'Bike 30/30 x8'
    ]},
    { id: 'D', nome: 'Full body + HIIT (4º dia)', tempo: '~45 min', itens: [
      'Esteira 5 min',
      'Agachamento sumô com halter 3x12',
      'Remada unilateral com halter 3x12',
      'Elevação de quadril 3x15',
      'Supino inclinado com halteres 3x12',
      'Circuito 4 voltas (40s faz / 20s descansa): burpee, agachamento com salto, escalador, polichinelo',
      'Sem impacto: burpee sem salto, agachamento rápido, escalador lento no banco, polichinelo sem salto',
      'Esteira inclinada 10 min'
    ]},
    { id: 'CASA 1', nome: 'Pernas em casa', tempo: '~35-40 min', obs: 'Peso do corpo, halter ou mochila.', itens: [
      'Polichinelo 3 min',
      'Agachamento 4x15',
      'Elevação de quadril unilateral 3x12 cada',
      'Afundo alternado 3x10 cada',
      'Stiff com halter ou mochila 3x12',
      'Abdução deitada (elástico se tiver) 3x20',
      'Prancha 3x30s',
      'Circuito 3 voltas 40/20: agachamento com salto (ou rápido), escalador'
    ]},
    { id: 'CASA 2', nome: 'Superiores e core em casa', tempo: '~35 min', itens: [
      'Polichinelo 3 min',
      'Flexão (pode ser com joelho) 3x8-12',
      'Remada curvada com halter ou mochila 3x12',
      'Desenvolvimento com halter ou garrafa 3x12',
      'Tríceps no banco ou cadeira 3x10',
      'Dead bug 3x10',
      'Prancha lateral 3x20s cada',
      'Circuito 3 voltas 40/20: burpee (ou sem salto), polichinelo'
    ]}
  ],
  homens: ['anderson', 'leonardo', 'william', 'vinicius', 'guilherme', 'gilvan', 'marcos', 'rafael', 'mateus'],
  rotinasMasc: [
    { id: 'A', nome: 'Peito, ombro e tríceps', tempo: '~50 min', itens: [
      'Esteira 5 min',
      'Supino reto (barra ou halter) 4x8-10 (90s)',
      'Supino inclinado com halteres 3x10-12 (75s)',
      'Desenvolvimento com halteres 3x10-12 (75s)',
      'Elevação lateral 3x15 (45s)',
      'Tríceps corda 3x12-15 + Tríceps francês com halter 3x12 (bi-set, 45s)',
      'Prancha 3x40s (30s)',
      'Bike 30s forte / 30s leve x8'
    ]},
    { id: 'B', nome: 'Costas e bíceps', tempo: '~50 min', itens: [
      'Esteira 5 min',
      'Puxada alta 4x10 (75s)',
      'Remada baixa ou curvada 4x10 (75s)',
      'Remada unilateral com halter 3x12 cada (60s)',
      'Crucifixo inverso 3x15 (45s)',
      'Rosca direta 3x12 + Rosca martelo 3x12 (bi-set)',
      'Abdominal infra 3x12',
      'Esteira inclinada 10 min'
    ]},
    { id: 'C', nome: 'Pernas e abdômen', tempo: '~55 min', itens: [
      'Bike 5 min',
      'Agachamento livre ou goblet 4x8-10 (90s)',
      'Leg press 45 3x12 (75s)',
      'Stiff com halteres 3x10-12 (75s)',
      'Cadeira extensora 3x15 (45s)',
      'Mesa flexora 3x12 (60s)',
      'Panturrilha em pé 4x15 (45s)',
      'Abdominal supra 3x15'
    ]},
    { id: 'D', nome: 'Full body + HIIT (4º dia)', tempo: '~45 min', itens: [
      'Esteira 5 min',
      'Levantamento terra romeno 3x10',
      'Supino com halteres 3x12',
      'Remada baixa 3x12',
      'Afundo alternado 3x10 cada',
      'Circuito 4 voltas (40s faz / 20s descansa): burpee, agachamento com salto, escalador, polichinelo',
      'Sem impacto: burpee sem salto, agachamento rápido, escalador lento no banco, polichinelo sem salto',
      'Esteira inclinada 10 min'
    ]},
    { id: 'CASA 1', nome: 'Pernas em casa', tempo: '~35-40 min', obs: 'Peso do corpo, halter ou mochila.', itens: [
      'Polichinelo 3 min',
      'Agachamento 4x20',
      'Afundo alternado 3x12 cada',
      'Stiff com halter ou mochila 3x15',
      'Elevação de quadril 3x15',
      'Panturrilha 4x20',
      'Prancha 3x40s',
      'Circuito 3 voltas 40/20: agachamento com salto (ou rápido), escalador'
    ]},
    { id: 'CASA 2', nome: 'Superiores e core em casa', tempo: '~35 min', itens: [
      'Polichinelo 3 min',
      'Flexão 4x máximo menos 2',
      'Remada curvada com mochila ou halter 4x12',
      'Desenvolvimento com halter ou garrafa 3x12',
      'Tríceps no banco ou cadeira 3x12',
      'Rosca com mochila ou halter 3x12',
      'Dead bug 3x10 + Prancha lateral 3x30s cada',
      'Circuito 3 voltas 40/20: burpee (ou sem salto), polichinelo'
    ]}
  ],
  links: {
    mfit: 'https://www.mfitpersonal.com.br',
    webdiet: 'https://pt.webdiet.com.br'
  }
};
