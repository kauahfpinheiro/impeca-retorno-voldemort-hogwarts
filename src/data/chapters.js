import questionBank from './questionBank.json' with { type: 'json' };

const byMission = (missionId) =>
  questionBank.filter((q) => Array.isArray(q.missionIds) && q.missionIds.includes(missionId));

export const CHAPTERS = [
  {
    id: 'ch1',
    kind: 'campaign',
    number: 1,
    title: 'O Despertar da Ameaça',
    subtitle: 'Progressão Geométrica e Padrões',
    location: 'Seção Restrita da Biblioteca',
    durationEstimate: '~15–20 min por partida',
    theme: 'library',
    questionCount: 6,
    initialDifficulty: 'facil',
    minDifficulty: 'facil',
    maxDifficulty: 'dificil',
    categories: ['Progressão Geométrica', 'Potenciação e Radiciação'],
    primaryCategory: 'Progressão Geométrica',
    description:
      'Registros secretos na biblioteca mostram fragmentos da energia de Voldemort crescendo rapidamente. Descubra a razão q, potências e preveja termos em desafios inéditos a cada partida.',
    topics: [
      'Identificação de Progressão Geométrica',
      'Cálculo da razão (q) e próximos termos',
      'Fórmula do termo geral: aₙ = a₁ · q^(n−1)',
      'Potências e contra-feitiços decrescentes',
    ],
    completionBonus: 200,
    xpReward: 180,
    // Mantido para compatibilidade retroativa e revisão padrão
    challenges: byMission('ch1').slice(0, 6),
  },
  {
    id: 'ch2',
    kind: 'campaign',
    number: 2,
    title: 'O Segredo do Crescimento',
    subtitle: 'Funções Exponenciais e Gráficos',
    location: 'Salão Principal e Observatório Mágico',
    durationEstimate: '~15–20 min por partida',
    theme: 'observatory',
    questionCount: 6,
    initialDifficulty: 'medio',
    minDifficulty: 'facil',
    maxDifficulty: 'dificil',
    categories: ['Funções Exponenciais', 'Potenciação e Radiciação'],
    primaryCategory: 'Funções Exponenciais',
    description:
      'No Observatório, descobrimos que Voldemort usa um artefato que amplifica sua força segundo f(x) = a · b^x. Interprete tabelas, leis exponenciais e gráficos interativos!',
    topics: [
      'Estrutura da função exponencial f(x) = a · b^x',
      'Relação entre tabelas e funções',
      'Conexão entre PG e função exponencial',
      'Leitura e interpretação de gráficos de crescimento',
    ],
    completionBonus: 250,
    xpReward: 220,
    challenges: byMission('ch2').slice(0, 6),
  },
  {
    id: 'ch3',
    kind: 'campaign',
    number: 3,
    title: 'A Batalha Final',
    subtitle: 'Duelo Matemático contra Voldemort',
    location: 'Esconderijo das Trevas',
    durationEstimate: '~20 min por duelo',
    theme: 'battle',
    isBattle: true,
    questionCount: 6,
    initialDifficulty: 'medio',
    minDifficulty: 'facil',
    maxDifficulty: 'dificil',
    categories: ['Progressão Geométrica', 'Funções Exponenciais', 'Equações de 1º Grau'],
    bonusCategory: 'Logaritmos',
    primaryCategory: 'Logaritmos',
    description:
      'Voldemort concentrou seu poder no Esconderijo das Trevas! Lance feitiços resolvendo PG, Funções Exponenciais, Equações e o Selo Bônus de Logaritmos para zerar sua energia.',
    topics: [
      'Identificação e cálculo em PG sob pressão',
      'Avaliação e comparação de Funções Exponenciais',
      'Equações arcanas de equilíbrio em duelo',
      'Desafio Bônus: Logaritmos para selar o tempo',
    ],
    completionBonus: 350,
    xpReward: 300,
    bossMaxEnergy: 1000,
    challenges: ['ch3-q1', 'ch3-q2', 'ch3-q3', 'ch3-q4', 'ch3-q5', 'ch3-q6']
      .map((id) => questionBank.find((q) => q.id === id))
      .filter(Boolean),
  },
];

export const HOGWARTS_EXPEDITIONS = [
  {
    id: 'm_pocoes',
    kind: 'expedition',
    number: 4,
    title: 'Aula na Sala de Poções',
    subtitle: 'Frações, Proporções e Porcentagem',
    location: 'Masmorras — Caldeirões de Snape e Slughorn',
    durationEstimate: '~12–15 min (Rejogável)',
    theme: 'library',
    questionCount: 6,
    initialDifficulty: 'facil',
    minDifficulty: 'facil',
    maxDifficulty: 'dificil',
    categories: ['Frações', 'Porcentagem'],
    primaryCategory: 'Frações',
    description:
      'Domine misturas alquímicas, frações de mililitros, pureza percentual de essências e descontos no Beco Diagonal com desafios gerados dinamicamente!',
    topics: [
      'Fração de quantidades e volumes em ml',
      'Adição e simplificação de frações',
      'Concentração percentual de poções',
      'Descontos, acréscimos e porcentagem reversa',
    ],
    completionBonus: 180,
    xpReward: 170,
    challenges: byMission('m_pocoes'),
  },
  {
    id: 'm_dcat',
    kind: 'expedition',
    number: 5,
    title: 'Defesa Contra as Artes das Trevas',
    subtitle: 'Equações de 1º Grau e Expressões',
    location: 'Sala de Treinamento da Armada',
    durationEstimate: '~12–15 min (Rejogável)',
    theme: 'observatory',
    questionCount: 6,
    initialDifficulty: 'facil',
    minDifficulty: 'facil',
    maxDifficulty: 'dificil',
    categories: ['Equações de 1º Grau', 'Expressões Numéricas'],
    primaryCategory: 'Equações de 1º Grau',
    description:
      'Calibre feitiços protetores resolvendo equações de 1º grau (3x + A = B, distributiva e Priori Incantatem) e expressões numéricas rúnicas!',
    topics: [
      'Equações do 1º grau (ax + b = c)',
      'Propriedade distributiva e x nos dois lados',
      'Expressões numéricas com parênteses e potências',
      'Modelagem algébrica de enigmas mágicos',
    ],
    completionBonus: 200,
    xpReward: 190,
    challenges: byMission('m_dcat'),
  },
  {
    id: 'm_camara',
    kind: 'expedition',
    number: 6,
    title: 'Floresta Proibida e Câmara Secreta',
    subtitle: 'Operações, Potências, Raízes e Problemas',
    location: 'Arredores e Subterrâneos de Hogwarts',
    durationEstimate: '~15 min (Rejogável)',
    theme: 'battle',
    questionCount: 6,
    initialDifficulty: 'medio',
    minDifficulty: 'facil',
    maxDifficulty: 'dificil',
    categories: ['Operações Fundamentais', 'Potenciação e Radiciação', 'Problemas Contextualizados'],
    primaryCategory: 'Problemas Contextualizados',
    description:
      'Enfrente enigmas progressivos nos cofres de Gringotes, ladrilhos da Câmara Secreta, Estufa nº 3 e Quadribol usando raciocínio matemático completo!',
    topics: [
      'Adição, subtração, multiplicação e divisão exata',
      'Potenciação, propriedades e raízes exatas',
      'Problemas contextualizados de múltiplas etapas',
      'Câmbio bruxo, velocidade e raciocínio lógico',
    ],
    completionBonus: 230,
    xpReward: 210,
    challenges: byMission('m_camara'),
  },
];

export const ALL_MISSIONS = [...CHAPTERS, ...HOGWARTS_EXPEDITIONS];

export function getChapterById(missionId) {
  return ALL_MISSIONS.find((m) => m.id === missionId) || CHAPTERS[0];
}
