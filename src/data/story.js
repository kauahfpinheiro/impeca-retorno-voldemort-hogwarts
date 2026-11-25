export const HOGWARTS_HOUSES = [
  {
    id: 'grifinoria',
    name: 'Grifinória',
    motto: 'Coragem diante do desconhecido',
    accent: '#b91c1c',
    secondary: '#d4af37',
    badge: '🦁',
  },
  {
    id: 'corvinal',
    name: 'Corvinal',
    motto: 'Sagacidade além da medida',
    accent: '#1d4ed8',
    secondary: '#c0a062',
    badge: '🦅',
  },
  {
    id: 'lufalufa',
    name: 'Lufa-Lufa',
    motto: 'Persistência e lealdade',
    accent: '#ca8a04',
    secondary: '#1f2937',
    badge: '🦡',
  },
  {
    id: 'sonserina',
    name: 'Sonserina',
    motto: 'Astúcia e determinação',
    accent: '#15803d',
    secondary: '#cbd5e1',
    badge: '🐍',
  },
];

export function getIntroScenes(playerName, houseName) {
  const name = playerName || 'Jovem Bruxo';
  const house = houseName || 'Hogwarts';

  return [
    {
      id: 'scene-1',
      location: 'Torre das Corujas — Noite de Tempestade',
      speaker: 'Carta Selada de Hogwarts',
      illustration: 'letter',
      text: `Uma coruja atravessa a janela trazendo um pergaminho selado com cera bordô. Ao romper o lacre, letras douradas surgem lentamente: "Caro(a) ${name}, da casa ${house}, sua presença é urgente no castelo."`,
      highlight:
        'Sensores arcanos detectaram oscilações sombrias em antigos artefatos espalhados por Hogwarts.',
    },
    {
      id: 'scene-2',
      location: 'Sala da Diretoria — Conselho dos Professores',
      speaker: 'Professora McGonagall',
      illustration: 'castle',
      text: `"Os registros não mentem, ${name}. Voldemort está reunindo fragmentos perdidos de sua antiga magia. O mais alarmante não é o tamanho atual dessa energia, mas a velocidade assustadora com que ela se multiplica."`,
      highlight:
        'A magia das trevas não cresce somando pouco a pouco — ela cresce multiplicando-se a cada ciclo!',
    },
    {
      id: 'scene-3',
      location: 'Seção Restrita da Biblioteca',
      speaker: 'Hermione Granger',
      illustration: 'library',
      text: `"Descobrimos que o ritual segue leis matemáticas exatas: Progressões Geométricas e Funções Exponenciais. Se decifrarmos a razão e a fórmula desse crescimento, poderemos prever o pico de energia e neutralizá-lo antes que Voldemort retorne."`,
      highlight:
        'Cada desafio resolvido revela uma pista real para localizar o esconderijo das trevas.',
    },
    {
      id: 'scene-4',
      location: 'Salão Principal — Início da Missão',
      speaker: 'Alvo Dumbledore',
      illustration: 'hall',
      text: `"Não tema errar durante a investigação, ${name}. Em Hogwarts, o conhecimento é a varinha mais poderosa. Consulte seu Grimório de Fórmulas sempre que precisar, observe os padrões com calma e impeça o retorno das trevas."`,
      highlight:
        'Sua jornada tem 3 capítulos: Biblioteca (PG), Observatório (Funções Exponenciais) e a Batalha Final.',
    },
  ];
}

export const VICTORY_EPILOGUE = {
  title: 'A Luz Prevaleceu Sobre as Trevas!',
  subtitle: 'O retorno de Voldemort foi impedido graças ao seu domínio da Matemática.',
  paragraphs: [
    'Quando o último selo temporal se fecha com precisão matemática, o vórtice esmeralda no centro do esconderijo entra em colapso. A energia que crescia exponencialmente desvanece em fagulhas douradas até desaparecer por completo.',
    'De volta ao Salão Principal de Hogwarts, as velas flutuantes brilham mais intensamente sob o teto estrelado. Professores e estudantes aplaudem sua conquista: você provou que compreender padrões — Progressões Geométricas, Funções Exponenciais e Logaritmos — é capaz de desmontar até os feitiços mais perigosos.',
  ],
};
