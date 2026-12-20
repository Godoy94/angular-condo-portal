import {
  ActiveProfile,
  CommonArea,
  CondoState,
  FinancialTransaction,
  Notice,
  Occurrence,
  CondoPackage,
  Poll,
  Reservation,
  UserRole,
} from '../models/condo.models';

export const PROFILES: Record<UserRole, ActiveProfile> = {
  sindico: {
    role: 'sindico',
    name: 'Roberto Almeida',
    unit: 'Unidade 1201 · Bloco A',
    roleLabel: 'Síndico',
  },
  morador: {
    role: 'morador',
    name: 'Camila Ferreira',
    unit: 'Unidade 402 · Bloco A',
    roleLabel: 'Morador',
  },
};

export const COMMON_AREAS: CommonArea[] = [
  {
    id: 'salao-festas',
    name: 'Salão de Festas',
    description: 'Ambiente climatizado com cozinha de apoio, geladeira, mesas e som ambiente.',
    capacity: 60,
    fee: 250,
    rules: [
      'Horário limite de som até 22h (Lei do Silêncio)',
      'Vistoria de entrega com a zeladoria no dia seguinte',
      'Lista de convidados na portaria com 24h de antecedência',
    ],
    accent: '#0f766e',
  },
  {
    id: 'churrasqueira',
    name: 'Churrasqueira Gourmet',
    description: 'Espaço aberto com churrasqueira a carvão, forno de pizza, bancada e chopeira.',
    capacity: 25,
    fee: 120,
    rules: [
      'Carvão e utensílios pessoais por conta do morador',
      'Retirar o lixo orgânico ao término do período',
      'Proibido caixas de som externas após 21h',
    ],
    accent: '#d97706',
  },
  {
    id: 'quadra',
    name: 'Quadra Poliesportiva',
    description: 'Quadra iluminada para futsal, basquete e vôlei com piso emborrachado.',
    capacity: 16,
    fee: 0,
    rules: [
      'Uso obrigatório de tênis adequado para quadra',
      'Máximo de 4 convidados externos por unidade',
      'Iluminação desliga automaticamente às 22h',
    ],
    accent: '#2563eb',
  },
  {
    id: 'coworking',
    name: 'Espaço Coworking',
    description: 'Estações de trabalho silenciosas, Wi-Fi fibra 600 Mbps e sala de reunião com TV.',
    capacity: 12,
    fee: 0,
    rules: [
      'Manter tom de voz baixo nas estações compartilhadas',
      'Permitido consumo de café e água em recipientes fechados',
      'Desligar o ar-condicionado ao sair',
    ],
    accent: '#7c3aed',
  },
  {
    id: 'pet-place',
    name: 'Pet Place',
    description: 'Área cercada com gramado sintético, bebedouro e circuito agility para cães.',
    capacity: 10,
    fee: 0,
    rules: [
      'Recolher imediatamente os dejetos com os saquinhos disponíveis',
      'Cães de grande porte devem estar com vacinação em dia',
      'Manter o portão duplo sempre travado',
    ],
    accent: '#059669',
  },
];

export const MONTHLY_INADIMPLENCIA: Record<string, number> = {
  '2026-07': 4.8,
  '2026-08': 4.2,
  '2026-09': 3.9,
  '2026-10': 3.5,
  '2026-11': 3.1,
  '2026-12': 2.8,
};

const SEED_NOTICES: Notice[] = [
  {
    id: 'not-1',
    title: 'Manutenção preventiva dos elevadores — Bloco A e B',
    category: 'Manutenção',
    content:
      'Na próxima terça-feira (22/12), das 09h às 12h, a equipe técnica realizará a inspeção semestral dos elevadores sociais. O elevador de serviço permanecerá em operação normal durante todo o período.',
    author: 'Roberto Almeida (Síndico)',
    createdAt: '2026-12-19T14:30:00-03:00',
    pinned: true,
  },
  {
    id: 'not-2',
    title: 'Assembleia Geral Ordinária — Aprovação Orçamentária 2027',
    category: 'Assembleia',
    content:
      'Convocamos todos os condôminos para a AGO que acontecerá no Salão de Festas no dia 10/01/2027 às 19h30 (1ª chamada). Pauta: prestação de contas 2026, previsão orçamentária 2027 e eleição do conselho fiscal.',
    author: 'Administração CondoVivo',
    createdAt: '2026-12-18T10:00:00-03:00',
    pinned: true,
  },
  {
    id: 'not-3',
    title: 'Atualização do cadastro facial na portaria principal',
    category: 'Segurança',
    content:
      'Moradores que ainda não recadastraram a biometria facial de visitantes frequentes e prestadores devem comparecer à administração até 28/12 para evitar atrasos na liberação.',
    author: 'Coordenação de Segurança',
    createdAt: '2026-12-16T17:15:00-03:00',
    pinned: false,
  },
  {
    id: 'not-4',
    title: 'Horário especial de coleta seletiva nas festas de fim de ano',
    category: 'Convivência',
    content:
      'Nos dias 24/12 e 31/12, a coleta de recicláveis ocorrerá excepcionalmente às 14h. Pedimos atenção ao descarte correto de embalagens de papelão dobradas na central de resíduos.',
    author: 'Zeladoria',
    createdAt: '2026-12-14T09:20:00-03:00',
    pinned: false,
  },
  {
    id: 'not-5',
    title: 'Limpeza semestral das caixas d’água programada',
    category: 'Manutenção',
    content:
      'A higienização dos reservatórios superiores será executada em 27/12 com interrupção breve do abastecimento entre 08h e 11h. Recomenda-se reservar água para uso essencial.',
    author: 'Roberto Almeida (Síndico)',
    createdAt: '2026-12-11T11:40:00-03:00',
    pinned: false,
  },
];

const SEED_RESERVATIONS: Reservation[] = [
  {
    id: 'res-1',
    areaId: 'salao-festas',
    date: '2026-12-22',
    period: 'Noite',
    unit: 'Unidade 402 · Bloco A',
    residentName: 'Camila Ferreira',
    guests: 40,
    notes: 'Confraternização de aniversário da família.',
    status: 'Confirmada',
    createdAt: '2026-12-10T10:00:00-03:00',
  },
  {
    id: 'res-2',
    areaId: 'churrasqueira',
    date: '2026-12-21',
    period: 'Tarde',
    unit: 'Unidade 804 · Bloco B',
    residentName: 'Marcos Vinícius Lima',
    guests: 18,
    notes: 'Almoço de domingo com amigos.',
    status: 'Confirmada',
    createdAt: '2026-12-12T16:20:00-03:00',
  },
  {
    id: 'res-3',
    areaId: 'quadra',
    date: '2026-12-23',
    period: 'Noite',
    unit: 'Unidade 305 · Bloco A',
    residentName: 'Lucas Andrade',
    guests: 12,
    notes: 'Futsal dos moradores — Bloco A x Bloco B.',
    status: 'Confirmada',
    createdAt: '2026-12-15T19:00:00-03:00',
  },
  {
    id: 'res-4',
    areaId: 'coworking',
    date: '2026-12-21',
    period: 'Manhã',
    unit: 'Unidade 1102 · Bloco B',
    residentName: 'Juliana Costa',
    guests: 4,
    notes: 'Reunião de planejamento remoto.',
    status: 'Confirmada',
    createdAt: '2026-12-17T08:45:00-03:00',
  },
  {
    id: 'res-5',
    areaId: 'pet-place',
    date: '2026-12-24',
    period: 'Manhã',
    unit: 'Unidade 201 · Bloco A',
    residentName: 'Beatriz Nogueira',
    guests: 3,
    notes: 'Encontro de filhotes Golden Retriever.',
    status: 'Cancelada',
    createdAt: '2026-12-13T12:10:00-03:00',
  },
];

const SEED_PACKAGES: CondoPackage[] = [
  {
    id: 'pkg-1',
    unit: '402 · Bloco A',
    residentName: 'Camila Ferreira',
    carrier: 'Mercado Livre',
    trackingCode: 'MLB-99824170BR',
    pickupCode: '482910',
    notes: 'Caixa média — frágil',
    status: 'Aguardando retirada',
    receivedAt: '2026-12-20T09:15:00-03:00',
  },
  {
    id: 'pkg-2',
    unit: '701 · Bloco B',
    residentName: 'Eduardo Santana',
    carrier: 'Amazon Logística',
    trackingCode: 'AMZ-77451203',
    pickupCode: '619304',
    notes: 'Envelope acolchoado',
    status: 'Aguardando retirada',
    receivedAt: '2026-12-19T16:40:00-03:00',
  },
  {
    id: 'pkg-3',
    unit: '1003 · Bloco A',
    residentName: 'Patrícia Moura',
    carrier: 'Correios SEDEX',
    trackingCode: 'BR845120394SP',
    pickupCode: '735128',
    notes: 'Caixa grande armazenada na estante B',
    status: 'Aguardando retirada',
    receivedAt: '2026-12-19T11:20:00-03:00',
  },
  {
    id: 'pkg-4',
    unit: '402 · Bloco A',
    residentName: 'Camila Ferreira',
    carrier: 'Jadlog',
    trackingCode: 'JDL-44109822',
    pickupCode: '294811',
    notes: 'Pacote de vestuário',
    status: 'Retirada',
    receivedAt: '2026-12-17T14:05:00-03:00',
    pickedUpBy: 'Camila Ferreira',
    pickedUpAt: '2026-12-17T18:52:00-03:00',
  },
  {
    id: 'pkg-5',
    unit: '504 · Bloco B',
    residentName: 'Henrique Teixeira',
    carrier: 'Loggi',
    trackingCode: 'LGG-55210087',
    pickupCode: '908412',
    notes: 'Farmácia — entrega rápida',
    status: 'Retirada',
    receivedAt: '2026-12-16T10:30:00-03:00',
    pickedUpBy: 'Aline Teixeira (cônjuge)',
    pickedUpAt: '2026-12-16T13:15:00-03:00',
  },
];

const SEED_OCCURRENCES: Occurrence[] = [
  {
    id: 'occ-1',
    title: 'Sensor de presença da garagem G2 piscando',
    category: 'Elétrica',
    priority: 'Alta',
    location: 'Garagem Subsolo G2 — Próximo às vagas 42 a 48',
    description:
      'As luminárias do corredor lateral ficam piscando mesmo sem circulação de veículos, prejudicando a visibilidade à noite.',
    reportedBy: 'Camila Ferreira',
    unit: 'Unidade 402 · Bloco A',
    status: 'Em andamento',
    createdAt: '2026-12-18T20:10:00-03:00',
    comments: [
      {
        id: 'cmt-1',
        author: 'Roberto Almeida',
        role: 'sindico',
        text: 'Eletricista acionado. Troca do relé fotoelétrico agendada para segunda-feira às 10h.',
        createdAt: '2026-12-19T08:45:00-03:00',
      },
    ],
  },
  {
    id: 'occ-2',
    title: 'Vazamento leve na torneira do vestiário da piscina',
    category: 'Hidráulica',
    priority: 'Média',
    location: 'Área de Lazer — Vestiário Masculino',
    description: 'A torneira da pia direita não fecha completamente e permanece gotejando.',
    reportedBy: 'Lucas Andrade',
    unit: 'Unidade 305 · Bloco A',
    status: 'Aberta',
    createdAt: '2026-12-19T15:30:00-03:00',
    comments: [],
  },
  {
    id: 'occ-3',
    title: 'Ruído metálico ao fechar porta do elevador social B',
    category: 'Elevador',
    priority: 'Alta',
    location: 'Bloco B — Elevador Social',
    description:
      'Nos andares 6 e 7 a porta externa faz um estalo alto durante o fechamento. Necessita ajuste nos trilhos.',
    reportedBy: 'Juliana Costa',
    unit: 'Unidade 1102 · Bloco B',
    status: 'Aberta',
    createdAt: '2026-12-20T08:05:00-03:00',
    comments: [],
  },
  {
    id: 'occ-4',
    title: 'Reposição de saquinhos higiênicos no Pet Place',
    category: 'Limpeza',
    priority: 'Baixa',
    location: 'Pet Place — Entrada lateral',
    description: 'O dispenser de saquinhos estava vazio no fim da tarde de sábado.',
    reportedBy: 'Beatriz Nogueira',
    unit: 'Unidade 201 · Bloco A',
    status: 'Resolvida',
    createdAt: '2026-12-15T18:00:00-03:00',
    comments: [
      {
        id: 'cmt-2',
        author: 'Roberto Almeida',
        role: 'sindico',
        text: 'Abastecido pela equipe de limpeza e incluído na ronda diária das 17h.',
        createdAt: '2026-12-16T09:10:00-03:00',
      },
    ],
  },
];

const SEED_POLLS: Poll[] = [
  {
    id: 'poll-1',
    title: 'Troca de toda a iluminação das garagens por LED com sensor',
    description:
      'Orçamento aprovado pelo conselho em R$ 14.800 com retorno estimado em 9 meses na conta de energia. Pagamento via fundo de obras sem taxa extra.',
    status: 'Ativa',
    deadline: '2026-12-30',
    quorumTarget: 40,
    totalUnits: 80,
    options: [
      { id: 'opt-1a', label: 'Aprovar troca imediata com fundo de obras', votes: 29 },
      { id: 'opt-1b', label: 'Executar em duas etapas (G1 em jan, G2 em mar)', votes: 8 },
      { id: 'opt-1c', label: 'Adiar para o segundo semestre de 2027', votes: 3 },
    ],
    votedUnits: {
      'Unidade 1201 · Bloco A': 'opt-1a',
      'Unidade 804 · Bloco B': 'opt-1a',
      'Unidade 305 · Bloco A': 'opt-1b',
    },
    createdAt: '2026-12-10T09:00:00-03:00',
  },
  {
    id: 'poll-2',
    title: 'Ampliação do horário de funcionamento da academia',
    description:
      'Atualmente a academia funciona das 06h às 22h. Moradores solicitaram abertura antecipada às 05h com acesso biométrico.',
    status: 'Ativa',
    deadline: '2026-12-28',
    quorumTarget: 35,
    totalUnits: 80,
    options: [
      { id: 'opt-2a', label: 'Ampliar para 05h às 23h todos os dias', votes: 22 },
      { id: 'opt-2b', label: 'Ampliar apenas de segunda a sexta (05h às 22h)', votes: 11 },
      { id: 'opt-2c', label: 'Manter horário atual (06h às 22h)', votes: 5 },
    ],
    votedUnits: {
      'Unidade 1102 · Bloco B': 'opt-2a',
    },
    createdAt: '2026-12-12T14:00:00-03:00',
  },
  {
    id: 'poll-3',
    title: 'Escolha da paleta de cores para pintura da fachada',
    description:
      'Votação encerrada na assembleia extraordinária de novembro para revitalização das torres A e B.',
    status: 'Encerrada',
    deadline: '2026-11-30',
    quorumTarget: 45,
    totalUnits: 80,
    options: [
      { id: 'opt-3a', label: 'Cinza urbano com detalhes em areia fosco', votes: 38 },
      { id: 'opt-3b', label: 'Off-white clássico com grafite nas sacadas', votes: 19 },
      { id: 'opt-3c', label: 'Manter a paleta bege original', votes: 7 },
    ],
    votedUnits: {
      'Unidade 402 · Bloco A': 'opt-3a',
      'Unidade 1201 · Bloco A': 'opt-3a',
    },
    createdAt: '2026-11-05T10:00:00-03:00',
  },
];

const SEED_TRANSACTIONS: FinancialTransaction[] = [
  // 2026-07
  { id: 'tx-07-1', month: '2026-07', date: '2026-07-05', description: 'Arrecadação taxa condominial (76/80 unid.)', category: 'Taxa Condominial', type: 'Receita', amount: 64600 },
  { id: 'tx-07-2', month: '2026-07', date: '2026-07-18', description: 'Taxas de reservas de áreas comuns', category: 'Reservas & Outros', type: 'Receita', amount: 1450 },
  { id: 'tx-07-3', month: '2026-07', date: '2026-07-06', description: 'Folha portaria 24h e encargos', category: 'Folha & Portaria', type: 'Despesa', amount: 28400 },
  { id: 'tx-07-4', month: '2026-07', date: '2026-07-14', description: 'Sabesp e Enel áreas comuns', category: 'Água & Energia', type: 'Despesa', amount: 12900 },
  { id: 'tx-07-5', month: '2026-07', date: '2026-07-20', description: 'Contrato elevadores e bombas', category: 'Manutenção', type: 'Despesa', amount: 8900 },
  { id: 'tx-07-6', month: '2026-07', date: '2026-07-22', description: 'Produtos e jardinagem', category: 'Limpeza', type: 'Despesa', amount: 5200 },
  { id: 'tx-07-7', month: '2026-07', date: '2026-07-25', description: 'Aporte mensal fundo de reserva', category: 'Fundo de Reserva', type: 'Despesa', amount: 6200 },

  // 2026-08
  { id: 'tx-08-1', month: '2026-08', date: '2026-08-05', description: 'Arrecadação taxa condominial (77/80 unid.)', category: 'Taxa Condominial', type: 'Receita', amount: 65450 },
  { id: 'tx-08-2', month: '2026-08', date: '2026-08-19', description: 'Taxas de reservas e acordos', category: 'Reservas & Outros', type: 'Receita', amount: 2100 },
  { id: 'tx-08-3', month: '2026-08', date: '2026-08-06', description: 'Folha portaria 24h e encargos', category: 'Folha & Portaria', type: 'Despesa', amount: 28400 },
  { id: 'tx-08-4', month: '2026-08', date: '2026-08-14', description: 'Sabesp e Enel áreas comuns', category: 'Água & Energia', type: 'Despesa', amount: 12100 },
  { id: 'tx-08-5', month: '2026-08', date: '2026-08-18', description: 'Manutenção portão automático e CFTV', category: 'Manutenção', type: 'Despesa', amount: 9700 },
  { id: 'tx-08-6', month: '2026-08', date: '2026-08-22', description: 'Limpeza e paisagismo', category: 'Limpeza', type: 'Despesa', amount: 5400 },
  { id: 'tx-08-7', month: '2026-08', date: '2026-08-25', description: 'Aporte mensal fundo de reserva', category: 'Fundo de Reserva', type: 'Despesa', amount: 6400 },

  // 2026-09
  { id: 'tx-09-1', month: '2026-09', date: '2026-09-05', description: 'Arrecadação taxa condominial (77/80 unid.)', category: 'Taxa Condominial', type: 'Receita', amount: 65800 },
  { id: 'tx-09-2', month: '2026-09', date: '2026-09-21', description: 'Taxas de reservas de áreas comuns', category: 'Reservas & Outros', type: 'Receita', amount: 1850 },
  { id: 'tx-09-3', month: '2026-09', date: '2026-09-06', description: 'Folha portaria 24h e encargos', category: 'Folha & Portaria', type: 'Despesa', amount: 28600 },
  { id: 'tx-09-4', month: '2026-09', date: '2026-09-14', description: 'Sabesp e Enel áreas comuns', category: 'Água & Energia', type: 'Despesa', amount: 11850 },
  { id: 'tx-09-5', month: '2026-09', date: '2026-09-19', description: 'Revisão sistema de incêndio e para-raios', category: 'Manutenção', type: 'Despesa', amount: 10400 },
  { id: 'tx-09-6', month: '2026-09', date: '2026-09-22', description: 'Produtos de limpeza e piscina', category: 'Limpeza', type: 'Despesa', amount: 5300 },
  { id: 'tx-09-7', month: '2026-09', date: '2026-09-25', description: 'Aporte mensal fundo de reserva', category: 'Fundo de Reserva', type: 'Despesa', amount: 6400 },

  // 2026-10
  { id: 'tx-10-1', month: '2026-10', date: '2026-10-05', description: 'Arrecadação taxa condominial (77/80 unid.)', category: 'Taxa Condominial', type: 'Receita', amount: 66200 },
  { id: 'tx-10-2', month: '2026-10', date: '2026-10-17', description: 'Taxas de salão e churrasqueira', category: 'Reservas & Outros', type: 'Receita', amount: 2300 },
  { id: 'tx-10-3', month: '2026-10', date: '2026-10-06', description: 'Folha portaria 24h e encargos', category: 'Folha & Portaria', type: 'Despesa', amount: 28600 },
  { id: 'tx-10-4', month: '2026-10', date: '2026-10-14', description: 'Sabesp e Enel áreas comuns', category: 'Água & Energia', type: 'Despesa', amount: 12400 },
  { id: 'tx-10-5', month: '2026-10', date: '2026-10-20', description: 'Manutenção preventiva elevadores e gerador', category: 'Manutenção', type: 'Despesa', amount: 8800 },
  { id: 'tx-10-6', month: '2026-10', date: '2026-10-22', description: 'Serviços de limpeza e dedetização', category: 'Limpeza', type: 'Despesa', amount: 6100 },
  { id: 'tx-10-7', month: '2026-10', date: '2026-10-25', description: 'Aporte mensal fundo de reserva', category: 'Fundo de Reserva', type: 'Despesa', amount: 6500 },

  // 2026-11
  { id: 'tx-11-1', month: '2026-11', date: '2026-11-05', description: 'Arrecadação taxa condominial (78/80 unid.)', category: 'Taxa Condominial', type: 'Receita', amount: 67100 },
  { id: 'tx-11-2', month: '2026-11', date: '2026-11-19', description: 'Taxas de reservas e quitação de acordo', category: 'Reservas & Outros', type: 'Receita', amount: 2650 },
  { id: 'tx-11-3', month: '2026-11', date: '2026-11-06', description: 'Folha portaria 24h + 1ª parcela 13º', category: 'Folha & Portaria', type: 'Despesa', amount: 31200 },
  { id: 'tx-11-4', month: '2026-11', date: '2026-11-14', description: 'Sabesp e Enel áreas comuns', category: 'Água & Energia', type: 'Despesa', amount: 12750 },
  { id: 'tx-11-5', month: '2026-11', date: '2026-11-21', description: 'Pintura demarcatória de vagas e bombas', category: 'Manutenção', type: 'Despesa', amount: 9100 },
  { id: 'tx-11-6', month: '2026-11', date: '2026-11-22', description: 'Limpeza, jardinagem e piscina', category: 'Limpeza', type: 'Despesa', amount: 5600 },
  { id: 'tx-11-7', month: '2026-11', date: '2026-11-25', description: 'Aporte mensal fundo de reserva', category: 'Fundo de Reserva', type: 'Despesa', amount: 6500 },

  // 2026-12
  { id: 'tx-12-1', month: '2026-12', date: '2026-12-05', description: 'Arrecadação taxa condominial (78/80 unid.)', category: 'Taxa Condominial', type: 'Receita', amount: 68400 },
  { id: 'tx-12-2', month: '2026-12', date: '2026-12-15', description: 'Reservas de festas de fim de ano', category: 'Reservas & Outros', type: 'Receita', amount: 3250 },
  { id: 'tx-12-3', month: '2026-12', date: '2026-12-06', description: 'Folha portaria 24h + 2ª parcela 13º', category: 'Folha & Portaria', type: 'Despesa', amount: 31800 },
  { id: 'tx-12-4', month: '2026-12', date: '2026-12-12', description: 'Sabesp e Enel áreas comuns', category: 'Água & Energia', type: 'Despesa', amount: 13100 },
  { id: 'tx-12-5', month: '2026-12', date: '2026-12-16', description: 'Inspeção elevadores e sensores garagem', category: 'Manutenção', type: 'Despesa', amount: 8650 },
  { id: 'tx-12-6', month: '2026-12', date: '2026-12-18', description: 'Limpeza, paisagismo e tratamento piscina', category: 'Limpeza', type: 'Despesa', amount: 5850 },
  { id: 'tx-12-7', month: '2026-12', date: '2026-12-19', description: 'Aporte mensal fundo de reserva', category: 'Fundo de Reserva', type: 'Despesa', amount: 6800 },
];

export function createInitialState(): CondoState {
  return {
    profileRole: 'sindico',
    notices: structuredClone(SEED_NOTICES),
    reservations: structuredClone(SEED_RESERVATIONS),
    packages: structuredClone(SEED_PACKAGES),
    occurrences: structuredClone(SEED_OCCURRENCES),
    polls: structuredClone(SEED_POLLS),
    transactions: structuredClone(SEED_TRANSACTIONS),
    reserveFundBalance: 148650,
  };
}
