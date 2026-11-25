import { validateQuestionObject } from './questionValidator.js';

let generatedSeq = 1;

function randInt(min, max, rng = Math.random) {
  return Math.floor(rng() * (max - min + 1)) + min;
}

function pick(arr, rng = Math.random) {
  return arr[Math.floor(rng() * arr.length)];
}

function shuffle(arr, rng = Math.random) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function gcd(a, b) {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

function formatNumPt(n) {
  if (Number.isInteger(n)) return String(n);
  return String(Number(n.toFixed(2))).replace('.', ',');
}

/**
 * Constrói 4 alternativas plausíveis, únicas e embaralhadas ('a', 'b', 'c', 'd'),
 * garantindo 100% que a resposta correta esteja presente e sem duplicatas.
 */
function buildChoiceOptions(correctLabel, distractorCandidates, rng = Math.random, fallbackFormatter = (k) => String(k)) {
  const seen = new Set([String(correctLabel).trim().toLowerCase()]);
  const uniqueDistractors = [];

  for (const cand of distractorCandidates) {
    if (cand === null || cand === undefined) continue;
    const text = String(cand).trim();
    const norm = text.toLowerCase();
    if (!text || seen.has(norm)) continue;
    seen.add(norm);
    uniqueDistractors.push(text);
    if (uniqueDistractors.length === 3) break;
  }

  let step = 1;
  while (uniqueDistractors.length < 3) {
    const extra = String(fallbackFormatter(step)).trim();
    const norm = extra.toLowerCase();
    if (extra && !seen.has(norm)) {
      seen.add(norm);
      uniqueDistractors.push(extra);
    }
    step += 1;
  }

  const allLabels = shuffle([String(correctLabel).trim(), ...uniqueDistractors], rng);
  const letters = ['a', 'b', 'c', 'd'];
  const options = allLabels.map((label, idx) => ({
    id: letters[idx],
    label,
  }));

  const correctOption = options.find(
    (o) => o.label.toLowerCase() === String(correctLabel).trim().toLowerCase()
  );

  return {
    options,
    correctOptionId: correctOption.id,
  };
}

const BATTLE_SPELLS = [
  'Expelliarmus!',
  'Stupefy!',
  'Finite Incantatem!',
  'Expecto Patronum!',
  'Protego Maxima!',
  'Reducto!',
  'Lumos Solem!',
];

/* ============================================================================
   1. OPERAÇÕES FUNDAMENTAIS (Adição, Subtração, Multiplicação e Divisão Exata)
   ============================================================================ */
function genOperations(difficulty, rng) {
  const useChoice = rng() < 0.45;
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const mode = pick(['add_sub', 'mul_div'], rng);
    if (mode === 'add_sub') {
      const a = randInt(35, 95, rng);
      const b = randInt(20, 65, rng);
      const c = randInt(12, 34, rng);
      const ans = a + b - c;
      const signature = `op_addsub_${a}_${b}_${c}`;
      const base = {
        id: `gen-${generatedSeq++}-${signature}`,
        signature,
        templateId: 'gen_op_add_sub',
        subject: 'Matemática',
        category: 'Operações Fundamentais',
        subcategory: 'Adição e subtração',
        difficulty,
        source: 'generated',
        title: 'Placar das Casas no Salão Principal',
        skillTag: 'Adição e subtração',
        spellName,
        damage: 200,
        narrative: `As ampulhetas de Hogwarts registravam ${a} pontos para sua Casa. Você conquistou mais ${b} pontos na aula de Feitiços, mas perdeu ${c} pontos por chegar atrasado ao toque de recolher.`,
        question: `Com quantos pontos sua Casa ficou ao final do dia (${a} + ${b} − ${c})?`,
        hints: [
          `Some primeiro os pontos ganhos: ${a} + ${b}.`,
          `O subtotal é ${a + b} pontos. Agora subtraia os ${c} pontos perdidos.`,
          `Calcule ${a + b} − ${c}.`,
        ],
        wrongFeedback: `Confira a soma inicial (${a} + ${b} = ${a + b}) e depois subtraia ${c}.`,
        resolution: [
          `Soma inicial: ${a} + ${b} = ${a + b} pontos.`,
          `Descontando a perda: ${a + b} − ${c} = ${ans} pontos.`,
        ],
        explanation: 'Operações de adição e subtração são resolvidas na ordem em que aparecem, da esquerda para a direita.',
        clueUnlocked: 'Registro de Hogwarts: As ampulhetas de rubis e safiras atualizaram o placar!',
        tags: ['operacoes', 'adicao', 'subtracao'],
      };

      if (useChoice) {
        const { options, correctOptionId } = buildChoiceOptions(
          `${ans} pontos`,
          [`${a + b + c} pontos`, `${ans + 10} pontos`, `${Math.max(1, ans - 8)} pontos`, `${a - b + c} pontos`],
          rng,
          (k) => `${ans + k * 5} pontos`
        );
        return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: `${ans} pontos` };
      }
      return { ...base, type: 'number', correctAnswer: ans, displayAnswer: `${ans} pontos`, unit: 'pontos', placeholder: 'Digite o total de pontos' };
    }

    // Divisão exata
    const divisor = randInt(4, 9, rng);
    const quotient = randInt(12, 28, rng);
    const total = divisor * quotient;
    const signature = `op_div_${total}_${divisor}`;
    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_op_div_exact',
      subject: 'Matemática',
      category: 'Operações Fundamentais',
      subcategory: 'Divisão exata',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Partilha nos Cofres de Gringotes',
      skillTag: 'Divisão exata',
      spellName,
      damage: 200,
      narrative: `Em Gringotes, ${total} Sicles de prata precisam ser distribuídos igualmente em ${divisor} bolsas encantadas.`,
      question: `Quantos Sicles ficarão em cada bolsa (${total} ÷ ${divisor})?`,
      correctAnswer: quotient,
      displayAnswer: `${quotient} Sicles`,
      unit: 'Sicles',
      placeholder: 'Digite a quantidade por bolsa',
      hints: [
        `Queremos dividir ${total} igualmente por ${divisor}.`,
        `Pense na operação inversa: qual número multiplicado por ${divisor} resulta em ${total}?`,
        `Decomponha ${total} em múltiplos fáceis de ${divisor} para achar o quociente.`,
      ],
      wrongFeedback: `Verifique a divisão exata ${total} ÷ ${divisor}: multiplique sua resposta por ${divisor} para conferir se dá ${total}.`,
      resolution: [
        `Divisão: ${total} ÷ ${divisor} = ${quotient}.`,
        `Prova real: ${quotient} × ${divisor} = ${total} Sicles.`,
      ],
      explanation: 'Conferir a divisão pela multiplicação (prova real) garante precisão digna dos duendes de Gringotes!',
      clueUnlocked: 'Cofre Destravado: A pesagem das moedas bateu com exatidão!',
      tags: ['operacoes', 'divisao'],
    };
  }

  if (difficulty === 'medio') {
    const boxes = randInt(6, 12, rng);
    const perBox = randInt(15, 28, rng);
    const groups = pick([3, 4, 6], rng);
    const adjustedBoxes = boxes - (boxes % groups) || groups * 2;
    const total = adjustedBoxes * perBox;
    const ans = total / groups;
    const signature = `op_muldiv_${adjustedBoxes}_${perBox}_${groups}`;

    const base = {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_op_mul_div',
      subject: 'Matemática',
      category: 'Operações Fundamentais',
      subcategory: 'Multiplicação e divisão combinadas',
      difficulty,
      source: 'generated',
      title: 'Suprimentos para a Floresta Proibida',
      skillTag: 'Multiplicação e divisão',
      spellName,
      damage: 200,
      narrative: `Hagrid organizou ${adjustedBoxes} caixotes com ${perBox} lanternas mágicas em cada um e dividiu todo o estoque igualmente entre ${groups} patrulhas.`,
      question: `Quantas lanternas cada patrulha recebeu?`,
      hints: [
        `Primeiro descubra o total de lanternas multiplicando ${adjustedBoxes} × ${perBox}.`,
        `O total é ${total} lanternas. Agora reparta entre as ${groups} patrulhas.`,
        `Calcule ${total} ÷ ${groups} (ou simplifique ${adjustedBoxes} ÷ ${groups} = ${adjustedBoxes / groups} e multiplique por ${perBox}).`,
      ],
      wrongFeedback: `Multiplique ${adjustedBoxes} por ${perBox} (= ${total}) e divida por ${groups}.`,
      resolution: [
        `Total de lanternas: ${adjustedBoxes} × ${perBox} = ${total}.`,
        `Por patrulha: ${total} ÷ ${groups} = ${ans} lanternas.`,
      ],
      explanation: 'Simplificar antes de multiplicar reduz o tamanho dos números e acelera o raciocínio!',
      clueUnlocked: 'Trilha Iluminada: Todas as patrulhas partiram equipadas.',
      tags: ['operacoes', 'multiplicacao', 'divisao'],
    };

    if (useChoice) {
      const { options, correctOptionId } = buildChoiceOptions(
        `${ans} lanternas`,
        [`${total} lanternas`, `${ans + perBox} lanternas`, `${Math.max(2, ans - adjustedBoxes)} lanternas`],
        rng,
        (k) => `${ans + k * 6} lanternas`
      );
      return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: `${ans} lanternas` };
    }
    return { ...base, type: 'number', correctAnswer: ans, displayAnswer: `${ans} lanternas`, unit: 'lanternas', placeholder: 'Digite a quantidade' };
  }

  // Difícil
  const galleonRate = 17; // 1 Galeão = 17 Sicles em Hogwarts!
  const galleons = randInt(8, 18, rng);
  const extraSickles = randInt(5, 16, rng);
  const spent = randInt(45, 95, rng);
  const ans = galleons * galleonRate + extraSickles - spent;
  const signature = `op_galleons_${galleons}_${extraSickles}_${spent}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_op_currency_hogwarts',
    subject: 'Matemática',
    category: 'Operações Fundamentais',
    subcategory: 'Conversão e operações combinadas',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'Câmbio Bruxo em Gringotes',
    skillTag: 'Operações combinadas',
    spellName,
    damage: 200,
    narrative: `No mundo bruxo, 1 Galeão de ouro vale exatamente 17 Sicles de prata. Você entrou no Beco Diagonal com ${galleons} Galeões e ${extraSickles} Sicles avulsos, e gastou o equivalente a ${spent} Sicles em pergaminhos.`,
    question: `Convertendo tudo para Sicles, quantos Sicles sobraram na sua bolsa?`,
    correctAnswer: ans,
    displayAnswer: `${ans} Sicles`,
    unit: 'Sicles',
    placeholder: 'Digite o saldo em Sicles',
    hints: [
      `Converta os ${galleons} Galeões em Sicles multiplicando ${galleons} × 17.`,
      `${galleons} × 17 = ${galleons * 17} Sicles. Some os ${extraSickles} Sicles avulsos (= ${galleons * 17 + extraSickles}).`,
      `Agora subtraia os ${spent} Sicles gastos: ${galleons * 17 + extraSickles} − ${spent}.`,
    ],
    wrongFeedback: `Multiplique ${galleons} × 17 (= ${galleons * 17}), some ${extraSickles} e subtraia ${spent}.`,
    resolution: [
      `Conversão: ${galleons} × 17 = ${galleons * 17} Sicles.`,
      `Total inicial: ${galleons * 17} + ${extraSickles} = ${galleons * 17 + extraSickles} Sicles.`,
      `Saldo final: ${galleons * 17 + extraSickles} − ${spent} = ${ans} Sicles.`,
    ],
    explanation: 'Padronizar todas as quantidades na mesma unidade antes de somar e subtrair evita erros de cálculo!',
    clueUnlocked: 'Moedas Contadas: Seu saldo em Gringotes está exato!',
    tags: ['operacoes', 'conversao', 'gringotes'],
  };
}

/* ============================================================================
   2. EXPRESSÕES NUMÉRICAS
   ============================================================================ */
function genExpressions(difficulty, rng) {
  const useChoice = rng() < 0.5;
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const a = randInt(10, 30, rng);
    const b = randInt(3, 8, rng);
    const c = randInt(4, 9, rng);
    const d = randInt(5, 15, rng);
    // a + b * c - d
    const ans = a + b * c - d;
    const wrongLeftToRight = (a + b) * c - d;
    const signature = `expr_f_${a}_${b}_${c}_${d}`;

    const base = {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_expr_priority',
      subject: 'Matemática',
      category: 'Expressões Numéricas',
      subcategory: 'Multiplicação antes da soma',
      difficulty,
      source: 'generated',
      title: 'Runa da Sala de Encantamentos',
      skillTag: 'Ordem das operações',
      spellName,
      damage: 200,
      narrative: `O Professor Flitwick escreveu no quadro o código numérico que estabiliza o feitiço Wingardium Leviosa: ${a} + ${b} × ${c} − ${d}.`,
      question: `Qual é o valor correto da expressão ${a} + ${b} × ${c} − ${d}?`,
      hints: [
        `Em qualquer expressão sem parênteses, a multiplicação vem ANTES da adição e da subtração!`,
        `Calcule primeiro ${b} × ${c} = ${b * c}.`,
        `Agora resolva da esquerda para a direita: ${a} + ${b * c} − ${d}.`,
      ],
      wrongFeedback: `Não faça ${a} + ${b} primeiro! Resolva a multiplicação ${b} × ${c} = ${b * c} antes de somar e subtrair.`,
      resolution: [
        `Multiplicação primeiro: ${b} × ${c} = ${b * c}.`,
        `Substituindo: ${a} + ${b * c} − ${d} = ${a + b * c} − ${d} = ${ans}.`,
      ],
      explanation: 'Multiplicações e divisões sempre têm prioridade sobre adições e subtrações.',
      clueUnlocked: 'Pena Flutuante: O encantamento subiu suavemente sem faíscas!',
      tags: ['expressoes-numericas', 'prioridade'],
    };

    if (useChoice) {
      const { options, correctOptionId } = buildChoiceOptions(
        String(ans),
        [String(wrongLeftToRight), String(ans + d * 2), String(a + b * (c - 1))],
        rng,
        (k) => String(ans + k * 4)
      );
      return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: String(ans) };
    }
    return { ...base, type: 'number', correctAnswer: ans, displayAnswer: String(ans), unit: '', placeholder: 'Digite o resultado' };
  }

  if (difficulty === 'medio') {
    const div = randInt(2, 5, rng);
    const q = randInt(3, 8, rng);
    const diff = div * q;
    const x2 = randInt(4, 12, rng);
    const x1 = x2 + diff;
    const mult = randInt(2, 6, rng);
    const start = randInt(12, 35, rng);
    // start + mult * (x1 - x2) / div
    const ans = start + (mult * (x1 - x2)) / div;
    const signature = `expr_m_${start}_${mult}_${x1}_${x2}_${div}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_expr_parentheses',
      subject: 'Matemática',
      category: 'Expressões Numéricas',
      subcategory: 'Parênteses e divisão',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Fechadura da Defesa Arcana',
      skillTag: 'Parênteses e prioridade',
      spellName,
      damage: 200,
      narrative: `Uma tranca rúnica na Torre de Astronomia exige decifrar a expressão: ${start} + ${mult} × (${x1} − ${x2}) ÷ ${div}.`,
      question: `Qual é o valor exato de ${start} + ${mult} × (${x1} − ${x2}) ÷ ${div}?`,
      correctAnswer: ans,
      displayAnswer: String(ans),
      unit: '',
      placeholder: 'Digite o resultado',
      hints: [
        `Comece sempre pelo interior dos parênteses: (${x1} − ${x2}) = ${diff}.`,
        `A expressão fica: ${start} + ${mult} × ${diff} ÷ ${div}. Resolva multiplicação e divisão antes da soma!`,
        `Calcule ${mult} × ${diff} = ${mult * diff}, divida por ${div} (= ${(mult * diff) / div}) e some com ${start}.`,
      ],
      wrongFeedback: `Resolva (${x1} − ${x2}) = ${diff}, depois ${mult} × ${diff} ÷ ${div} = ${(mult * diff) / div}, e só no fim some ${start}.`,
      resolution: [
        `Parênteses: (${x1} − ${x2}) = ${diff}.`,
        `Multiplicação e divisão: ${mult} × ${diff} ÷ ${div} = ${(mult * diff) / div}.`,
        `Soma final: ${start} + ${(mult * diff) / div} = ${ans}.`,
      ],
      explanation: 'Parênteses vêm em 1º lugar; depois multiplicações e divisões na ordem em que aparecem.',
      clueUnlocked: 'Runa Destravada: O portão de bronze girou silenciosamente!',
      tags: ['expressoes-numericas', 'parenteses'],
    };
  }

  // Difícil: com potência e parênteses
  const basePow = randInt(2, 5, rng);
  const expPow = basePow <= 3 ? 3 : 2;
  const powVal = Math.pow(basePow, expPow);
  const p1 = randInt(8, 16, rng);
  const p2 = randInt(3, 7, rng);
  const mult = randInt(2, 4, rng);
  const sub = randInt(5, 14, rng);
  // basePow^expPow + mult * (p1 - p2) - sub
  const ans = powVal + mult * (p1 - p2) - sub;
  const expSymbol = expPow === 2 ? '²' : '³';
  const signature = `expr_d_${basePow}_${expPow}_${mult}_${p1}_${p2}_${sub}`;

  const { options, correctOptionId } = buildChoiceOptions(
    String(ans),
    [
      String(basePow * expPow + mult * (p1 - p2) - sub), // erro comum: b*e em vez de b^e
      String((powVal + mult) * (p1 - p2) - sub), // erro comum: somar antes de multiplicar
      String(ans + sub * 2),
    ],
    rng,
    (k) => String(ans + k * 5)
  );

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_expr_power_brackets',
    subject: 'Matemática',
    category: 'Expressões Numéricas',
    subcategory: 'Potências e parênteses',
    difficulty,
    source: 'generated',
    type: 'choice',
    title: 'Inscrição da Câmara Antiga',
    skillTag: 'Expressão com potência',
    spellName,
    damage: 200,
    narrative: `Uma inscrição esculpida nas masmorras apresenta o enigma numérico: ${basePow}${expSymbol} + ${mult} × (${p1} − ${p2}) − ${sub}.`,
    question: `Qual alternativa apresenta o resultado correto de ${basePow}${expSymbol} + ${mult} × (${p1} − ${p2}) − ${sub}?`,
    options,
    correctAnswer: correctOptionId,
    displayAnswer: String(ans),
    hints: [
      `Resolva primeiro os parênteses (${p1} − ${p2} = ${p1 - p2}) e a potência (${basePow}${expSymbol} = ${powVal}).`,
      `A expressão se reduz a: ${powVal} + ${mult} × ${p1 - p2} − ${sub}.`,
      `Multiplique ${mult} × ${p1 - p2} = ${mult * (p1 - p2)} e finalize: ${powVal} + ${mult * (p1 - p2)} − ${sub}.`,
    ],
    wrongFeedback: `Lembre-se de que ${basePow}${expSymbol} = ${powVal} (e não ${basePow * expPow}), e multiplique antes de somar!`,
    resolution: [
      `Parênteses e potência: (${p1} − ${p2}) = ${p1 - p2}  e  ${basePow}${expSymbol} = ${powVal}.`,
      `Multiplicação: ${mult} × ${p1 - p2} = ${mult * (p1 - p2)}.`,
      `Resultado: ${powVal} + ${mult * (p1 - p2)} − ${sub} = ${ans}.`,
    ],
    explanation: 'Respeitar a hierarquia (parênteses → potências → multiplicações → somas/subtrações) torna qualquer inscrição legível.',
    clueUnlocked: 'Inscrição Decifrada: A passagem secreta abriu caminho!',
    tags: ['expressoes-numericas', 'potenciacao'],
  };
}

/* ============================================================================
   3. FRAÇÕES (Sala de Poções)
   ============================================================================ */
function genFractions(difficulty, rng) {
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const den = pick([4, 5, 6, 8, 10], rng);
    const num = randInt(1, den - 1, rng);
    const unitPart = randInt(12, 35, rng);
    const total = den * unitPart;
    const ans = num * unitPart;
    const g = gcd(num, den);
    const sNum = num / g;
    const sDen = den / g;
    const signature = `frac_qty_${sNum}_${sDen}_${total}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_frac_of_quantity',
      subject: 'Matemática',
      category: 'Frações',
      subcategory: 'Fração de um volume',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Dosagem Alquímica de Poções',
      skillTag: 'Fração de quantidade',
      spellName,
      damage: 200,
      narrative: `Na Sala de Poções, um frasco cristalino contém ${total} ml de infusão de absinto. A receita pede exatamente ${sNum}/${sDen} desse volume no caldeirão.`,
      question: `Quantos mililitros (ml) correspondem a ${sNum}/${sDen} de ${total} ml?`,
      correctAnswer: ans,
      displayAnswer: `${ans} ml`,
      unit: 'ml',
      placeholder: 'Digite o volume em ml',
      hints: [
        `Divida o volume total (${total} ml) pelo denominador (${sDen}) para achar 1/${sDen}.`,
        `${total} ÷ ${sDen} = ${total / sDen} ml.`,
        `Agora multiplique por ${sNum}: ${sNum} × ${total / sDen} ml.`,
      ],
      wrongFeedback: `Divida ${total} por ${sDen} (= ${total / sDen}) e multiplique pelo numerador ${sNum}.`,
      resolution: [
        `1/${sDen} de ${total} ml = ${total} ÷ ${sDen} = ${total / sDen} ml.`,
        `${sNum}/${sDen} de ${total} ml = ${sNum} × ${total / sDen} = ${ans} ml.`,
      ],
      explanation: 'Calcular a fração de um número equivale a dividir pelo denominador e multiplicar pelo numerador.',
      clueUnlocked: 'Poção Estável: O vapor adquiriu um tom lilás cristalino!',
      tags: ['fracoes', 'pocoes', 'medidas'],
    };
  }

  if (difficulty === 'medio') {
    const pairs = [
      [1, 2, 1, 3],
      [1, 3, 1, 6],
      [2, 3, 1, 4],
      [1, 4, 2, 5],
      [3, 4, 1, 8],
      [2, 5, 3, 10],
    ];
    const [n1, d1, n2, d2] = pick(pairs, rng);
    const rawNum = n1 * d2 + n2 * d1;
    const rawDen = d1 * d2;
    const div = gcd(rawNum, rawDen);
    const fNum = rawNum / div;
    const fDen = rawDen / div;
    const correctLabel = `${fNum}/${fDen}`;
    const signature = `frac_sum_${n1}_${d1}_${n2}_${d2}`;

    const { options, correctOptionId } = buildChoiceOptions(
      correctLabel,
      [
        `${n1 + n2}/${d1 + d2}`, // erro clássico de somar denominadores
        `${fNum + 1}/${fDen}`,
        `${Math.max(1, fNum - 1)}/${fDen + 1}`,
      ],
      rng,
      (k) => `${fNum + k}/${fDen + k}`
    );

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_frac_addition',
      subject: 'Matemática',
      category: 'Frações',
      subcategory: 'Adição de frações',
      difficulty,
      source: 'generated',
      type: 'choice',
      title: 'Mistura de Essências Mágicas',
      skillTag: 'Soma de frações irredutíveis',
      spellName,
      damage: 200,
      narrative: `Para preparar a Poção Wiggenweld, você mistura ${n1}/${d1} de medida de muco de verme-cego com ${n2}/${d2} de medida de essência de ditamno.`,
      question: `Qual fração simplificada representa a soma ${n1}/${d1} + ${n2}/${d2}?`,
      options,
      correctAnswer: correctOptionId,
      displayAnswer: correctLabel,
      hints: [
        `Encontre um denominador comum entre ${d1} e ${d2} (por exemplo, ${rawDen / gcd(d1, d2)}).`,
        `Reescreva as duas frações com o mesmo denominador e some apenas os numeradores.`,
        `Simplifique o resultado dividindo numerador e denominador pelo máximo divisor comum, se necessário.`,
      ],
      wrongFeedback: `Atenção: não some os denominadores diretamente! Reduza ${n1}/${d1} e ${n2}/${d2} a um denominador comum antes de somar.`,
      resolution: [
        `Somando com denominador comum: (${n1}·${d2} + ${n2}·${d1}) / (${d1}·${d2}) = ${rawNum}/${rawDen}.`,
        div > 1 ? `Simplificando por ${div}: ${fNum}/${fDen}.` : `A fração ${fNum}/${fDen} já está na forma irredutível.`,
      ],
      explanation: 'Igualar os denominadores garante que estamos somando frações de mesmo tamanho.',
      clueUnlocked: 'Receita Aprovada: A Poção Wiggenweld brilhou em tom esmeralda suave!',
      tags: ['fracoes', 'soma', 'pocoes'],
    };
  }

  // Difícil: problema de fração complementar ("quanto restou / qual era a capacidade total")
  const den = pick([5, 6, 8, 9], rng);
  const usedNum = randInt(2, den - 2, rng);
  const g = gcd(usedNum, den);
  const sUsed = usedNum / g;
  const sDen = den / g;
  const remNum = sDen - sUsed;
  const partMl = randInt(15, 35, rng);
  const remainingMl = remNum * partMl;
  const totalCapacity = sDen * partMl;
  const signature = `frac_rem_${sUsed}_${sDen}_${remainingMl}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_frac_total_from_remainder',
    subject: 'Matemática',
    category: 'Frações',
    subcategory: 'Reconstrução do todo pela fração restante',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'O Frasco Antigo da Botica',
    skillTag: 'Problema com frações',
    spellName,
    damage: 200,
    narrative: `Após usar ${sUsed}/${sDen} do conteúdo de um frasco de poção restauradora, você nota que ainda restam exatamente ${remainingMl} ml no recipiente.`,
    question: `Qual era a capacidade total (em ml) do frasco cheio?`,
    correctAnswer: totalCapacity,
    displayAnswer: `${totalCapacity} ml`,
    unit: 'ml',
    placeholder: 'Digite a capacidade total em ml',
    hints: [
      `Se ${sUsed}/${sDen} foram usados, a fração que SOBROU no frasco é 1 − ${sUsed}/${sDen} = ${remNum}/${sDen}.`,
      `Logo, ${remNum} partes equivalem a ${remainingMl} ml. Descubra 1 parte fazendo ${remainingMl} ÷ ${remNum} = ${partMl} ml.`,
      `Como o frasco inteiro tem ${sDen} partes, multiplique ${sDen} × ${partMl} ml!`,
    ],
    wrongFeedback: `Os ${remainingMl} ml representam a fração restante (${remNum}/${sDen}). Divida ${remainingMl} por ${remNum} e multiplique por ${sDen}.`,
    resolution: [
      `Fração restante: 1 − ${sUsed}/${sDen} = ${remNum}/${sDen}.`,
      `Valor de 1/${sDen}: ${remainingMl} ÷ ${remNum} = ${partMl} ml.`,
      `Capacidade total (${sDen}/${sDen}): ${sDen} × ${partMl} = ${totalCapacity} ml.`,
    ],
    explanation: 'Relacionar a quantidade conhecida com a fração complementar é uma das técnicas mais poderosas de resolução de problemas!',
    clueUnlocked: 'Mestre das Medidas: Você reconstituiu a fórmula original sem desperdiçar uma gota!',
    tags: ['fracoes', 'pocoes', 'raciocinio'],
  };
}

/* ============================================================================
   4. PORCENTAGEM
   ============================================================================ */
function genPercentage(difficulty, rng) {
  const useChoice = rng() < 0.45;
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const pct = pick([10, 15, 20, 25, 30, 40, 50], rng);
    const baseVal = pick([80, 120, 160, 200, 240, 300, 400], rng);
    const ans = (baseVal * pct) / 100;
    const signature = `pct_f_${pct}_${baseVal}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_pct_direct',
      subject: 'Matemática',
      category: 'Porcentagem',
      subcategory: 'Porcentagem direta',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Concentração de Essência Lunar',
      skillTag: 'Porcentagem direta',
      spellName,
      damage: 200,
      narrative: `Para estabilizar uma poção calmante de ${baseVal} ml, a Madame Pomfrey recomenda que ${pct}% da mistura sejam compostos por óleo de lavanda.`,
      question: `Quantos mililitros (ml) correspondem a ${pct}% de ${baseVal} ml?`,
      correctAnswer: ans,
      displayAnswer: `${ans} ml`,
      unit: 'ml',
      placeholder: 'Digite o valor em ml',
      hints: [
        `${pct}% significa ${pct} dividido por 100 (${pct}/100).`,
        `Multiplique ${baseVal} por ${pct} e divida o resultado por 100.`,
        `10% de ${baseVal} é ${baseVal / 10}. Use essa referência para chegar a ${pct}%!`,
      ],
      wrongFeedback: `Calcule (${pct} × ${baseVal}) ÷ 100.`,
      resolution: [
        `${pct}% de ${baseVal} = (${pct} / 100) × ${baseVal}`,
        `Resultado: ${ans} ml.`,
      ],
      explanation: 'Usar 10% (dividir por 10) como degrau mental torna qualquer cálculo de porcentagem muito rápido!',
      clueUnlocked: 'Ala Hospitalar: Madame Pomfrey aprovou o preparo!',
      tags: ['porcentagem', 'pocoes'],
    };
  }

  if (difficulty === 'medio') {
    const isDiscount = rng() < 0.5;
    const pct = pick([15, 20, 25, 30, 35], rng);
    const price = pick([120, 160, 200, 240, 280], rng);
    const delta = (price * pct) / 100;
    const ans = isDiscount ? price - delta : price + delta;
    const signature = `pct_m_${isDiscount ? 'disc' : 'inc'}_${pct}_${price}`;

    const base = {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: isDiscount ? 'gen_pct_discount' : 'gen_pct_increase',
      subject: 'Matemática',
      category: 'Porcentagem',
      subcategory: isDiscount ? 'Desconto percentual' : 'Acréscimo percentual',
      difficulty,
      source: 'generated',
      title: isDiscount ? 'Promoção na Gemialidades Weasley' : 'Amplificação do Escudo Protego',
      skillTag: isDiscount ? 'Desconto percentual' : 'Aumento percentual',
      spellName,
      damage: 200,
      narrative: isDiscount
        ? `Na loja Gemialidades Weasley, um Kit de Orelhas Extensíveis custava ${price} Sicles e recebeu ${pct}% de desconto especial.`
        : `Seu feitiço Protego tinha ${price} pontos de absorção, mas um amuleto da Corvinal aumentou sua capacidade em ${pct}%.`,
      question: isDiscount
        ? `Qual passou a ser o novo preço após o desconto de ${pct}%?`
        : `Qual passou a ser a nova capacidade do escudo após o aumento de ${pct}%?`,
      hints: [
        `Primeiro descubra quanto vale ${pct}% de ${price}: (${pct}/100) × ${price} = ${delta}.`,
        isDiscount
          ? `Como é um DESCONTO, subtraia ${delta} do valor original ${price}.`
          : `Como é um AUMENTO, some ${delta} ao valor original ${price}.`,
        `Calcule ${price} ${isDiscount ? '−' : '+'} ${delta}.`,
      ],
      wrongFeedback: `Atenção: ${delta} é a variação (${pct}%). Você precisa ${isDiscount ? 'subtrair de' : 'somar a'} ${price}!`,
      resolution: [
        `Cálculo de ${pct}% de ${price}: ${delta}.`,
        `Valor final: ${price} ${isDiscount ? '−' : '+'} ${delta} = ${ans}.`,
      ],
      explanation: isDiscount
        ? `Descontar ${pct}% equivale a multiplicar o valor original por ${formatNumPt(1 - pct / 100)}.`
        : `Aumentar ${pct}% equivale a multiplicar o valor original por ${formatNumPt(1 + pct / 100)}.`,
      clueUnlocked: 'Beco Diagonal: Cálculo comercial concluído sem erro!',
      tags: ['porcentagem', isDiscount ? 'desconto' : 'acrescimo'],
    };

    if (useChoice) {
      const unit = isDiscount ? 'Sicles' : 'pontos';
      const { options, correctOptionId } = buildChoiceOptions(
        `${ans} ${unit}`,
        [`${delta} ${unit}`, `${isDiscount ? price + delta : price - delta} ${unit}`, `${price - pct} ${unit}`],
        rng,
        (k) => `${ans + k * 10} ${unit}`
      );
      return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: `${ans} ${unit}` };
    }
    return {
      ...base,
      type: 'number',
      correctAnswer: ans,
      displayAnswer: String(ans),
      unit: isDiscount ? 'Sicles' : 'pontos',
      placeholder: 'Digite o valor final',
    };
  }

  // Difícil: descobrir o valor original sabendo o valor após desconto/aumento!
  const pct = pick([20, 25, 40], rng);
  const original = pick([150, 200, 240, 300, 360], rng);
  const finalVal = (original * (100 - pct)) / 100;
  const signature = `pct_rev_${pct}_${original}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_pct_reverse',
    subject: 'Matemática',
    category: 'Porcentagem',
    subcategory: 'Porcentagem reversa (valor original)',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'A Vassoura com Desconto no Beco Diagonal',
    skillTag: 'Reconstruir valor inicial',
    spellName,
    damage: 200,
    narrative: `Na loja Artigos de Qualidade para Quadribol, uma vassoura recebeu ${pct}% de desconto e passou a custar ${finalVal} Galeões.`,
    question: `Qual era o preço ORIGINAL (em Galeões) da vassoura antes do desconto de ${pct}%?`,
    correctAnswer: original,
    displayAnswer: `${original} Galeões`,
    unit: 'Galeões',
    placeholder: 'Digite o preço original',
    hints: [
      `Cuidado: não basta somar ${pct}% sobre ${finalVal}, pois o desconto foi calculado sobre o preço original V!`,
      `Se houve ${pct}% de desconto, então ${finalVal} Galeões representam ${100 - pct}% do valor original: ${(100 - pct) / 100} · V = ${finalVal}.`,
      `Divida ${finalVal} por ${formatNumPt((100 - pct) / 100)} (ou multiplique ${finalVal} por 100 e divida por ${100 - pct}).`,
    ],
    wrongFeedback: `Os ${finalVal} Galeões equivalem a ${100 - pct}% do preço original. Faça (${finalVal} × 100) ÷ ${100 - pct}.`,
    resolution: [
      `Seja V o preço original. Após ${pct}% de desconto, resta ${100 - pct}% de V.`,
      `Equação: (${100 - pct} / 100) · V = ${finalVal}.`,
      `V = (${finalVal} × 100) ÷ ${100 - pct} = ${original} Galeões.`,
    ],
    explanation: 'Em problemas de porcentagem reversa, identificar qual percentual o valor final representa resolve qualquer pegadinha!',
    clueUnlocked: 'Olho Clínico: Nem os comerciantes mais astutos enganam sua Matemática!',
    tags: ['porcentagem', 'equacoes', 'beco-diagonal'],
  };
}

/* ============================================================================
   5. EQUAÇÕES DE PRIMEIRO GRAU (Modelo 3x + A = B e evoluções!)
   ============================================================================ */
function genLinearEquations(difficulty, rng) {
  const useChoice = rng() < 0.4;
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    // Modelo clássico do prompt: a*x + b = c
    const a = randInt(2, 7, rng);
    const x = randInt(3, 15, rng);
    const b = randInt(4, 25, rng);
    const c = a * x + b;
    const signature = `eq1_${a}_${b}_${c}`;

    const base = {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_eq_ax_plus_b',
      subject: 'Matemática',
      category: 'Equações de 1º Grau',
      subcategory: 'Modelo ax + b = c',
      difficulty,
      source: 'generated',
      title: 'Sintonia de Varinha em DCAT',
      skillTag: 'Equação de 1º grau',
      spellName,
      damage: 200,
      narrative: `Na aula de Defesa Contra as Artes das Trevas, para calibrar o feitiço de desarme você deve encontrar a intensidade x que satisfaz a equação ${a}x + ${b} = ${c}.`,
      question: `Resolva a equação do 1º grau: qual é o valor de x em ${a}x + ${b} = ${c}?`,
      hints: [
        `Isole o termo com x subtraindo ${b} dos dois lados da igualdade.`,
        `Obtemos ${a}x = ${c} − ${b} = ${c - b}.`,
        `Agora divida ${c - b} por ${a} para descobrir x!`,
      ],
      wrongFeedback: `Passe +${b} para o outro lado subtraindo (${c} − ${b} = ${c - b}) e depois divida por ${a}.`,
      resolution: [
        `${a}x + ${b} = ${c}`,
        `${a}x = ${c} − ${b} = ${c - b}`,
        `x = ${c - b} ÷ ${a} = ${x}.`,
      ],
      explanation: `Conferência imediata: ${a} · ${x} + ${b} = ${a * x} + ${b} = ${c}. Feitiço calibrado!`,
      clueUnlocked: 'Treino DCAT: Sua varinha respondeu com precisão instantânea!',
      tags: ['equacoes', 'primeiro-grau', 'dcat'],
    };

    if (useChoice) {
      const { options, correctOptionId } = buildChoiceOptions(
        `x = ${x}`,
        [`x = ${x + 2}`, `x = ${Math.max(1, x - 2)}`, `x = ${Math.round((c + b) / a) === x ? x + 4 : Math.round((c + b) / a)}`],
        rng,
        (k) => `x = ${x + k * 3}`
      );
      return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: `x = ${x}` };
    }
    return { ...base, type: 'number', correctAnswer: x, displayAnswer: String(x), unit: '', placeholder: 'Digite o valor de x' };
  }

  if (difficulty === 'medio') {
    // Modelo com distributiva: a(x + b) = c
    const a = randInt(2, 6, rng);
    const x = randInt(4, 14, rng);
    const b = randInt(2, 9, rng);
    const c = a * (x + b);
    const signature = `eq_dist_${a}_${b}_${c}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_eq_distributive',
      subject: 'Matemática',
      category: 'Equações de 1º Grau',
      subcategory: 'Equação com parênteses a(x + b) = c',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'O Escudo Duplo da Armada',
      skillTag: 'Propriedade distributiva',
      spellName,
      damage: 200,
      narrative: `Um encantamento protetor amplifica sua base em ${a} vezes segundo a equação ${a}(x + ${b}) = ${c}.`,
      question: `Qual é o valor de x na equação ${a}(x + ${b}) = ${c}?`,
      correctAnswer: x,
      displayAnswer: String(x),
      unit: '',
      placeholder: 'Digite o valor de x',
      hints: [
        `Você pode usar dois caminhos: aplicar a distributiva (${a}x + ${a * b} = ${c}) OU dividir os dois lados diretamente por ${a}!`,
        `Dividindo ambos os lados por ${a}: x + ${b} = ${c} ÷ ${a} = ${c / a}.`,
        `Agora subtraia ${b}: x = ${c / a} − ${b}.`,
      ],
      wrongFeedback: `Divida ${c} por ${a} (= ${c / a}) e depois subtraia ${b} para isolar x!`,
      resolution: [
        `${a}(x + ${b}) = ${c}`,
        `x + ${b} = ${c} ÷ ${a} = ${c / a}`,
        `x = ${c / a} − ${b} = ${x}.`,
      ],
      explanation: `Dividir os dois membros por ${a} logo no início evita contas maiores na distributiva!`,
      clueUnlocked: 'Armada de Dumbledore: Mais um contra-feitiço dominado!',
      tags: ['equacoes', 'distributiva', 'dcat'],
    };
  }

  // Difícil: ax - b = cx + d
  const cCoef = randInt(2, 5, rng);
  const diffCoef = randInt(2, 4, rng);
  const aCoef = cCoef + diffCoef;
  const x = randInt(4, 15, rng);
  const bConst = randInt(5, 22, rng);
  const dConst = diffCoef * x - bConst;
  const dSign = dConst >= 0 ? `+ ${dConst}` : `− ${Math.abs(dConst)}`;
  const signature = `eq_both_${aCoef}_${bConst}_${cCoef}_${dConst}`;

  const { options, correctOptionId } = buildChoiceOptions(
    `x = ${x}`,
    [`x = ${x + 3}`, `x = ${Math.max(1, x - 3)}`, `x = ${x * 2}`],
    rng,
    (k) => `x = ${x + k * 2}`
  );

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_eq_both_sides',
    subject: 'Matemática',
    category: 'Equações de 1º Grau',
    subcategory: 'Incógnita em ambos os membros',
    difficulty,
    source: 'generated',
    type: 'choice',
    title: 'Colisão de Feitiços: Priori Incantatem',
    skillTag: 'Equação nos dois membros',
    spellName,
    damage: 200,
    narrative: `Dois feixes mágicos colidem no ar! O ponto de equilíbrio ocorre quando ${aCoef}x − ${bConst} = ${cCoef}x ${dSign}.`,
    question: `Qual valor de x resolve a equação ${aCoef}x − ${bConst} = ${cCoef}x ${dSign}?`,
    options,
    correctAnswer: correctOptionId,
    displayAnswer: `x = ${x}`,
    hints: [
      `Agrupe os termos com x à esquerda subtraindo ${cCoef}x dos dois lados.`,
      `Ficamos com (${aCoef} − ${cCoef})x − ${bConst} = ${dConst}, isto é, ${diffCoef}x − ${bConst} = ${dConst}.`,
      `Some ${bConst} aos dois lados (${diffCoef}x = ${diffCoef * x}) e divida por ${diffCoef}.`,
    ],
    wrongFeedback: `Agrupe os termos em x (${aCoef}x − ${cCoef}x = ${diffCoef}x) e isole a constante no outro membro com o sinal correto.`,
    resolution: [
      `${aCoef}x − ${cCoef}x = ${dConst} + ${bConst}`,
      `${diffCoef}x = ${diffCoef * x}`,
      `x = ${diffCoef * x} ÷ ${diffCoef} = ${x}.`,
    ],
    explanation: 'Manter a balança da igualdade equilibrada nos dois lados desvenda até um Priori Incantatem!',
    clueUnlocked: 'Duelo Vencido: Seu feixe empurrou a sombra para trás!',
    tags: ['equacoes', 'dcat', 'batalha'],
  };
}

/* ============================================================================
   6. POTENCIAÇÃO E RADICIAÇÃO
   ============================================================================ */
function genPowersRoots(difficulty, rng) {
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const isRoot = rng() < 0.5;
    if (isRoot) {
      const r = randInt(6, 16, rng);
      const sq = r * r;
      const signature = `sqrt_${sq}`;
      return {
        id: `gen-${generatedSeq++}-${signature}`,
        signature,
        templateId: 'gen_sqrt_exact',
        subject: 'Matemática',
        category: 'Potenciação e Radiciação',
        subcategory: 'Raiz quadrada exata',
        difficulty,
        source: 'generated',
        type: 'number',
        title: 'O Mosaico Quadrado de Corvinal',
        skillTag: 'Raiz quadrada',
        spellName,
        damage: 200,
        narrative: `Na entrada da Torre da Corvinal, uma águia de bronze pergunta a raiz quadrada exata dos ${sq} cristais dispostos em um tabuleiro quadrado.`,
        question: `Qual é o valor de √${sq}?`,
        correctAnswer: r,
        displayAnswer: String(r),
        unit: '',
        placeholder: `Digite √${sq}`,
        hints: [
          `√${sq} é o número positivo que, multiplicado por si mesmo, resulta em ${sq}.`,
          `Compare com quadrados conhecidos como 10² = 100 e 15² = 225.`,
          `Teste multiplicar seu candidato por ele mesmo para confirmar que dá ${sq}!`,
        ],
        wrongFeedback: `Não divida ${sq} por 2! Procure o número n tal que n × n = ${sq}.`,
        resolution: [
          `Como ${r} × ${r} = ${sq}, temos √${sq} = ${r}.`,
        ],
        explanation: 'A raiz quadrada desfaz a elevação ao quadrado.',
        clueUnlocked: 'Enigma da Águia: A porta da Torre da Corvinal se abriu!',
        tags: ['radiciacao', 'corvinal'],
      };
    }

    const pairs = [
      [2, 5], [2, 6], [3, 3], [3, 4], [4, 3], [5, 3], [6, 2], [7, 2], [8, 2], [9, 2],
    ];
    const [b, e] = pick(pairs, rng);
    const ans = Math.pow(b, e);
    const signature = `pow_${b}_${e}`;
    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_power_direct',
      subject: 'Matemática',
      category: 'Potenciação e Radiciação',
      subcategory: 'Cálculo de potência',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Pulso de Luz Lumos',
      skillTag: 'Potenciação',
      spellName,
      damage: 200,
      narrative: `Cada amplificação do feitiço Lumos multiplica seu brilho por ${b}. Após ${e} amplificações, a intensidade é ${b}^${e}.`,
      question: `Qual é o valor numérico da potência ${b}^${e}?`,
      correctAnswer: ans,
      displayAnswer: String(ans),
      unit: '',
      placeholder: `Digite ${b}^${e}`,
      hints: [
        `${b}^${e} significa multiplicar o número ${b} por ele mesmo ${e} vezes (NÃO é ${b} × ${e}!).`,
        `Monte passo a passo: ${Array(e).fill(b).join(' × ')}.`,
        `Conclua a multiplicação para obter o resultado exato.`,
      ],
      wrongFeedback: `Cuidado: ${b}^${e} não é ${b * e}! Multiplique ${Array(e).fill(b).join(' × ')}.`,
      resolution: [
        `${b}^${e} = ${Array(e).fill(b).join(' × ')} = ${ans}.`,
      ],
      explanation: 'A base indica o fator que se repete e o expoente indica quantas vezes ele aparece na multiplicação.',
      clueUnlocked: 'Clarão Dourado: As sombras recuaram diante da sua varinha!',
      tags: ['potenciacao', 'lumos'],
    };
  }

  if (difficulty === 'medio') {
    const base = pick([2, 3], rng);
    const e1 = randInt(3, 5, rng);
    const e2 = randInt(2, 4, rng);
    const e3 = e1 + e2 - (base === 2 ? randInt(3, 5, rng) : randInt(2, 4, rng));
    const finalExp = e1 + e2 - e3;
    const ans = Math.pow(base, finalExp);
    const signature = `powprop_${base}_${e1}_${e2}_${e3}`;

    const { options, correctOptionId } = buildChoiceOptions(
      String(ans),
      [String(Math.pow(base, finalExp + 1)), String(base * finalExp), String(Math.max(1, Math.pow(base, Math.max(1, finalExp - 1))))],
      rng,
      (k) => String(ans + k * base)
    );

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_power_properties',
      subject: 'Matemática',
      category: 'Potenciação e Radiciação',
      subcategory: 'Propriedades de potências',
      difficulty,
      source: 'generated',
      type: 'choice',
      title: 'Convergência Rúnica de Mesma Base',
      skillTag: 'Propriedades de potências',
      spellName,
      damage: 200,
      narrative: `Nos arquivos de Aritmancia, três runas de base ${base} interagem segundo (${base}^${e1} · ${base}^${e2}) ÷ ${base}^${e3}.`,
      question: `Simplificando (${base}^${e1} · ${base}^${e2}) ÷ ${base}^${e3}, qual valor obtemos?`,
      options,
      correctAnswer: correctOptionId,
      displayAnswer: String(ans),
      hints: [
        `Potências de mesma base: na multiplicação SOMAMOS os expoentes; na divisão SUBTRAÍMOS.`,
        `O novo expoente será (${e1} + ${e2}) − ${e3} = ${finalExp}.`,
        `Agora calcule ${base}^${finalExp}.`,
      ],
      wrongFeedback: `Some os expoentes do produto (${e1} + ${e2} = ${e1 + e2}), subtraia ${e3} (= ${finalExp}) e calcule ${base}^${finalExp}.`,
      resolution: [
        `Produto: ${base}^${e1} · ${base}^${e2} = ${base}^(${e1}+${e2}) = ${base}^${e1 + e2}.`,
        `Quociente: ${base}^${e1 + e2} ÷ ${base}^${e3} = ${base}^${finalExp}.`,
        `Valor numérico: ${base}^${finalExp} = ${ans}.`,
      ],
      explanation: 'Simplificar os expoentes antes de calcular a potência evita contas gigantescas!',
      clueUnlocked: 'Aritmancia Pura: As runas se alinharam perfeitamente!',
      tags: ['potenciacao', 'propriedades'],
    };
  }

  // Difícil: combinação raiz quadrada + raiz cúbica / potência
  const r1 = randInt(7, 15, rng);
  const r2 = randInt(4, 11, rng);
  const p = randInt(2, 4, rng);
  const sq1 = r1 * r1;
  const sq2 = r2 * r2;
  const ans = r1 + r2 * p;
  const signature = `radcomb_${sq1}_${sq2}_${p}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_roots_combined',
    subject: 'Matemática',
    category: 'Potenciação e Radiciação',
    subcategory: 'Operações com radicais exatos',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'O Selo Duplo da Câmara Secreta',
    skillTag: 'Radiciação e prioridade',
    spellName,
    damage: 200,
    narrative: `Para destrancar o cofre basáltico da Câmara Secreta, resolva a combinação arcana: √${sq1} + ${p} · √${sq2}.`,
    question: `Qual é o resultado exato de √${sq1} + ${p} · √${sq2}?`,
    correctAnswer: ans,
    displayAnswer: String(ans),
    unit: '',
    placeholder: 'Digite o valor numérico',
    hints: [
      `Extraia primeiro cada raiz quadrada separadamente: √${sq1} = ${r1} e √${sq2} = ${r2}.`,
      `Substituindo na expressão: ${r1} + ${p} × ${r2}.`,
      `Multiplique ${p} × ${r2} = ${p * r2} e some com ${r1}!`,
    ],
    wrongFeedback: `Não some dentro das raízes! Calcule √${sq1} = ${r1} e √${sq2} = ${r2}, multiplique ${p} × ${r2} e some ${r1}.`,
    resolution: [
      `Raízes exatas: √${sq1} = ${r1}  e  √${sq2} = ${r2}.`,
      `Expressão: ${r1} + ${p} × ${r2} = ${r1} + ${p * r2} = ${ans}.`,
    ],
    explanation: 'Jamais podemos somar √A + √B como √(A+B) — devemos extrair cada raiz antes de operar!',
    clueUnlocked: 'Câmara Destrancada: A serpente de pedra recuou!',
    tags: ['radiciacao', 'expressoes-numericas'],
  };
}

/* ============================================================================
   7. PROBLEMAS MATEMÁTICOS CONTEXTUALIZADOS
   ============================================================================ */
function genWordProblems(difficulty, rng) {
  const useChoice = rng() < 0.45;
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const carriages = randInt(5, 9, rng);
    const compartments = randInt(4, 6, rng);
    const studentsEach = randInt(4, 6, rng);
    const emptySeats = randInt(5, 14, rng);
    const ans = carriages * compartments * studentsEach - emptySeats;
    const signature = `prob_train_${carriages}_${compartments}_${studentsEach}_${emptySeats}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_word_hogwarts_express',
      subject: 'Matemática',
      category: 'Problemas Contextualizados',
      subcategory: 'Contagem estruturada',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Embarque na Plataforma 9 ¾',
      skillTag: 'Problema contextualizado',
      spellName,
      damage: 200,
      narrative: `No Expresso de Hogwarts, ${carriages} vagões foram reservados para os alunos mais novos. Cada vagão possui ${compartments} cabines com capacidade para ${studentsEach} estudantes cada. Hoje restaram apenas ${emptySeats} lugares vazios nesses vagões.`,
      question: `Quantos estudantes embarcaram ao todo nesses ${carriages} vagões?`,
      correctAnswer: ans,
      displayAnswer: `${ans} estudantes`,
      unit: 'estudantes',
      placeholder: 'Digite o total de estudantes',
      hints: [
        `Calcule primeiro a capacidade máxima multiplicando vagões × cabines × lugares: ${carriages} × ${compartments} × ${studentsEach}.`,
        `A capacidade máxima é ${carriages * compartments * studentsEach} lugares.`,
        `Subtraia os ${emptySeats} lugares que ficaram vazios!`,
      ],
      wrongFeedback: `Multiplique ${carriages} × ${compartments} × ${studentsEach} (= ${carriages * compartments * studentsEach}) e subtraia os ${emptySeats} lugares vazios.`,
      resolution: [
        `Lugares por vagão: ${compartments} × ${studentsEach} = ${compartments * studentsEach}.`,
        `Capacidade nos ${carriages} vagões: ${carriages} × ${compartments * studentsEach} = ${carriages * compartments * studentsEach}.`,
        `Estudantes presentes: ${carriages * compartments * studentsEach} − ${emptySeats} = ${ans}.`,
      ],
      explanation: 'Organizar o raciocínio do total para o específico evita esquecer dados importantes do enunciado.',
      clueUnlocked: 'Apito na Plataforma: O Expresso de Hogwarts partiu rumo à Escócia!',
      tags: ['problemas', 'expresso-hogwarts'],
    };
  }

  if (difficulty === 'medio') {
    const speedOwl = pick([45, 50, 60], rng);
    const hours = randInt(3, 6, rng);
    const returnSpeed = speedOwl === 45 ? 30 : speedOwl === 50 ? 25 : 40;
    // Let's keep exact integer return time by choosing distance cleanly!
    const distPairs = [
      { v1: 60, t1: 3, v2: 45 }, // d = 180, t2 = 4, total = 7
      { v1: 50, t1: 4, v2: 40 }, // d = 200, t2 = 5, total = 9
      { v1: 60, t1: 4, v2: 48 }, // d = 240, t2 = 5, total = 9
      { v1: 45, t1: 4, v2: 36 }, // d = 180, t2 = 5, total = 9
      { v1: 55, t1: 4, v2: 44 }, // d = 220, t2 = 5, total = 9
      { v1: 48, t1: 5, v2: 40 }, // d = 240, t2 = 6, total = 11
    ];
    const chosen = pick(distPairs, rng);
    const dist = chosen.v1 * chosen.t1;
    const tReturn = dist / chosen.v2;
    const totalHours = chosen.t1 + tReturn;
    const signature = `prob_owl_${chosen.v1}_${chosen.t1}_${chosen.v2}`;

    const base = {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_word_owl_flight',
      subject: 'Matemática',
      category: 'Problemas Contextualizados',
      subcategory: 'Velocidade, distância e tempo',
      difficulty,
      source: 'generated',
      title: 'O Voo de Edwiges',
      skillTag: 'Razão e velocidade média',
      spellName,
      damage: 200,
      narrative: `Uma coruja-das-neves levou uma carta urgente voando a ${chosen.v1} km/h durante ${chosen.t1} horas na ida. Na volta, contra o vento forte, ela voou pelo mesmo trajeto a ${chosen.v2} km/h.`,
      question: `Quantas horas ao todo a coruja levou somando a viagem de IDA e a de VOLTA?`,
      hints: [
        `Primeiro descubra a distância até o destino multiplicando velocidade × tempo na ida: ${chosen.v1} × ${chosen.t1} = ${dist} km.`,
        `Na volta, o trajeto tem os mesmos ${dist} km, mas a ${chosen.v2} km/h. Calcule o tempo de volta: ${dist} ÷ ${chosen.v2} = ${tReturn} horas.`,
        `Agora some o tempo de ida (${chosen.t1} h) com o tempo de volta (${tReturn} h)!`,
      ],
      wrongFeedback: `Atenção: queremos o tempo TOTAL (ida + volta). A distância é ${dist} km, a volta leva ${tReturn} h, então some ${chosen.t1} + ${tReturn}.`,
      resolution: [
        `Distância percorrida: ${chosen.v1} km/h × ${chosen.t1} h = ${dist} km.`,
        `Tempo na volta: ${dist} km ÷ ${chosen.v2} km/h = ${tReturn} h.`,
        `Tempo total (ida + volta): ${chosen.t1} + ${tReturn} = ${totalHours} horas.`,
      ],
      explanation: 'Encontrar a grandeza invariante (a distância do percurso) conecta as duas etapas do problema!',
      clueUnlocked: 'Torre das Corujas: A resposta chegou antes do amanhecer!',
      tags: ['problemas', 'velocidade', 'corujas'],
    };

    if (useChoice) {
      const { options, correctOptionId } = buildChoiceOptions(
        `${totalHours} horas`,
        [`${tReturn} horas`, `${totalHours + 2} horas`, `${chosen.t1 * 2} horas`],
        rng,
        (k) => `${totalHours + k} horas`
      );
      return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: `${totalHours} horas` };
    }
    return { ...base, type: 'number', correctAnswer: totalHours, displayAnswer: `${totalHours} horas`, unit: 'horas', placeholder: 'Digite o total de horas' };
  }

  // Difícil: sistema simples / mandrágoras na Estufa de Herbologia
  const smallPots = randInt(5, 10, rng);
  const largePots = randInt(4, 9, rng);
  const smallMandrakes = 2;
  const largeMandrakes = 5;
  const totalPots = smallPots + largePots;
  const totalPlants = smallPots * smallMandrakes + largePots * largeMandrakes;
  const signature = `prob_herb_${smallPots}_${largePots}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_word_herbology_system',
    subject: 'Matemática',
    category: 'Problemas Contextualizados',
    subcategory: 'Raciocínio algébrico e sistemas',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'Estufa nº 3 da Professora Sprout',
    skillTag: 'Raciocínio e equações',
    spellName,
    damage: 200,
    narrative: `Na aula de Herbologia, há ${totalPots} bancadas ao todo, divididas entre bancadas pequenas (com 2 mandrágoras cada) e bancadas grandes (com 5 mandrágoras cada). Contando todas, há exatamente ${totalPlants} mandrágoras na estufa.`,
    question: `Quantas bancadas GRANDES (de 5 mandrágoras) existem na Estufa nº 3?`,
    correctAnswer: largePots,
    displayAnswer: `${largePots} bancadas grandes`,
    unit: 'bancadas',
    placeholder: 'Digite o nº de bancadas grandes',
    hints: [
      `Imagine que todas as ${totalPots} bancadas fossem pequenas (2 mandrágoras): haveria ${totalPots * 2} mandrágoras.`,
      `Mas existem ${totalPlants} mandrágoras — uma diferença extra de ${totalPlants - totalPots * 2} mandrágoras!`,
      `Cada bancada grande adiciona 5 − 2 = 3 mandrágoras extras. Divida ${totalPlants - totalPots * 2} por 3 (ou monte 5g + 2(${totalPots} − g) = ${totalPlants})!`,
    ],
    wrongFeedback: `Chame as bancadas grandes de g: 5g + 2(${totalPots} − g) = ${totalPlants} ⇒ 3g = ${totalPlants - totalPots * 2}.`,
    resolution: [
      `Seja g o número de bancadas grandes e (${totalPots} − g) o de pequenas.`,
      `Equação: 5g + 2(${totalPots} − g) = ${totalPlants} ⇒ 3g + ${2 * totalPots} = ${totalPlants}.`,
      `3g = ${totalPlants - 2 * totalPots} ⇒ g = ${largePots} bancadas grandes.`,
    ],
    explanation: 'Tanto o método algébrico quanto o raciocínio da suposição levam direto à resposta com elegância!',
    clueUnlocked: 'Estufa Segura: Todos colocaram os abafadores de ouvido a tempo!',
    tags: ['problemas', 'herbologia', 'sistemas'],
  };
}

/* ============================================================================
   8. PROGRESSÃO GEOMÉTRICA PROCEDURAL (Capítulo 1 e Batalha)
   ============================================================================ */
function genPG(difficulty, rng) {
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const a1 = randInt(2, 7, rng);
    const q = pick([2, 3, 4], rng);
    const terms = [a1, a1 * q, a1 * q * q, a1 * q * q * q, '?'];
    const ans = a1 * Math.pow(q, 4);
    const signature = `pg_next_${a1}_${q}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_pg_next_term',
      subject: 'Matemática',
      category: 'Progressão Geométrica',
      subcategory: 'Próximo termo e razão',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Rastro Multiplicativo na Biblioteca',
      skillTag: 'Próximo termo da PG',
      spellName,
      damage: 200,
      narrative: `Um pergaminho recém-descoberto mostra pulsos mágicos crescendo em Progressão Geométrica: ${a1}, ${a1 * q}, ${a1 * q * q}, ${a1 * q * q * q}, ...`,
      question: `Descobrindo a razão q dessa PG, qual será o 5º termo (a₅) da sequência?`,
      visual: {
        type: 'sequence',
        terms,
        unknownIndex: 4,
        ratioLabel: `× ${q}`,
      },
      correctAnswer: ans,
      displayAnswer: String(ans),
      unit: 'unidades',
      placeholder: 'Digite o valor de a₅',
      hints: [
        `Divida o 2º termo pelo 1º para encontrar a razão q: ${a1 * q} ÷ ${a1} = ${q}.`,
        `Cada termo é obtido multiplicando o anterior por ${q}.`,
        `Multiplique o 4º termo (${a1 * q * q * q}) por ${q}!`,
      ],
      wrongFeedback: `A razão desta PG é q = ${q}. Multiplique ${a1 * q * q * q} por ${q}.`,
      resolution: [
        `Razão: q = ${a1 * q} ÷ ${a1} = ${q}.`,
        `Quinto termo: a₅ = ${a1 * q * q * q} × ${q} = ${ans}.`,
      ],
      explanation: `Em toda PG de razão ${q}, cada novo ciclo multiplica a energia por ${q}.`,
      clueUnlocked: 'Pista Dinâmica: Mais um registro decifrado nos arquivos de Hogwarts!',
      tags: ['pg', 'sequencias', 'biblioteca'],
    };
  }

  if (difficulty === 'medio') {
    const q = pick([2, 3], rng);
    const a1 = q === 2 ? randInt(2, 9, rng) : randInt(2, 5, rng);
    const n = q === 2 ? randInt(6, 8, rng) : randInt(5, 6, rng);
    const ans = a1 * Math.pow(q, n - 1);
    const signature = `pg_term_${a1}_${q}_${n}`;

    const useChoice = rng() < 0.45;
    const base = {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_pg_nth_term',
      subject: 'Matemática',
      category: 'Progressão Geométrica',
      subcategory: 'Termo geral da PG',
      difficulty,
      source: 'generated',
      title: `O Eco do ${n}º Ciclo Arcano`,
      skillTag: 'Termo geral aₙ = a₁ · q^(n−1)',
      spellName,
      damage: 200,
      narrative: `Um artefato sombrio emite a₁ = ${a1} unidades de energia no 1º ciclo e multiplica sua força por q = ${q} a cada ciclo seguinte.`,
      question: `Aplicando a fórmula do termo geral aₙ = a₁ · q^(n−1), qual será a energia no ${n}º ciclo (a_${n})?`,
      hints: [
        `Identifique os elementos: a₁ = ${a1}, q = ${q} e posição n = ${n}.`,
        `Na fórmula aₙ = a₁ · q^(n−1), o expoente é n − 1 = ${n} − 1 = ${n - 1}.`,
        `Calcule primeiro ${q}^${n - 1} = ${Math.pow(q, n - 1)} e multiplique por ${a1}!`,
      ],
      wrongFeedback: `Use o expoente n − 1 = ${n - 1}: calcule ${q}^${n - 1} = ${Math.pow(q, n - 1)} e multiplique por ${a1}.`,
      resolution: [
        `Dados: a₁ = ${a1}, q = ${q}, n = ${n}.`,
        `a_${n} = ${a1} · ${q}^(${n}−1) = ${a1} · ${q}^${n - 1}.`,
        `Como ${q}^${n - 1} = ${Math.pow(q, n - 1)}, temos a_${n} = ${a1} · ${Math.pow(q, n - 1)} = ${ans}.`,
      ],
      explanation: 'Lembrar que o expoente é (n − 1) e calcular a potência antes da multiplicação garante acerto total!',
      clueUnlocked: 'Pista Dinâmica: Previsão matemática confirmada pelos sensores do castelo!',
      tags: ['pg', 'termo-geral'],
    };

    if (useChoice) {
      const { options, correctOptionId } = buildChoiceOptions(
        `${ans} unidades`,
        [
          `${a1 * Math.pow(q, n)} unidades`, // erro comum: usar n em vez de n-1
          `${a1 * Math.pow(q, n - 2)} unidades`,
          `${Math.pow(a1 * q, 2)} unidades`,
        ],
        rng,
        (k) => `${ans + k * a1 * q} unidades`
      );
      return { ...base, type: 'choice', options, correctAnswer: correctOptionId, displayAnswer: `${ans} unidades` };
    }
    return { ...base, type: 'number', correctAnswer: ans, displayAnswer: `${ans} unidades`, unit: 'unidades', placeholder: `Digite o valor de a_${n}` };
  }

  // Difícil: PG decrescente (feitiço de contenção)
  const finalVal = randInt(5, 25, rng);
  const steps = randInt(3, 5, rng); // n = steps + 1
  const n = steps + 1;
  const a1 = finalVal * Math.pow(2, steps);
  const signature = `pg_decay_${a1}_half_${n}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_pg_decay',
    subject: 'Matemática',
    category: 'Progressão Geométrica',
    subcategory: 'PG decrescente (0 < q < 1)',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'Barreira de Contenção Progressiva',
    skillTag: 'PG de razão fracionária',
    spellName,
    damage: 200,
    narrative: `Uma fenda sombria começa no 1º minuto com a₁ = ${a1} unidades de energia. O contra-feitiço dos professores reduz a energia pela metade (q = 0,5) a cada minuto.`,
    question: `Quantas unidades de energia restarão no ${n}º minuto (a_${n})?`,
    correctAnswer: finalVal,
    displayAnswer: `${finalVal} unidades`,
    unit: 'unidades',
    placeholder: `Digite o valor de a_${n}`,
    hints: [
      `Do 1º minuto até o ${n}º minuto ocorrem n − 1 = ${steps} reduções pela metade.`,
      `Pela fórmula: a_${n} = ${a1} · (0,5)^${steps} = ${a1} ÷ 2^${steps}.`,
      `Como 2^${steps} = ${Math.pow(2, steps)}, basta dividir ${a1} por ${Math.pow(2, steps)}!`,
    ],
    wrongFeedback: `Divida ${a1} por 2 exatamente ${steps} vezes (isto é, ${a1} ÷ ${Math.pow(2, steps)}).`,
    resolution: [
      `Dados: a₁ = ${a1}, q = 1/2, n = ${n}.`,
      `a_${n} = ${a1} · (1/2)^(${n}−1) = ${a1} ÷ 2^${steps} = ${a1} ÷ ${Math.pow(2, steps)} = ${finalVal}.`,
    ],
    explanation: 'Multiplicar por (1/2)^k é exatamente equivalente a dividir por 2^k!',
    clueUnlocked: 'Fenda Contida: A energia sombria foi reduzida com sucesso!',
    tags: ['pg', 'decrescente'],
  };
}

/* ============================================================================
   9. FUNÇÕES EXPONENCIAIS PROCEDURAIS (Capítulo 2 e Batalha)
   ============================================================================ */
function genExponential(difficulty, rng) {
  const spellName = pick(BATTLE_SPELLS, rng);

  if (difficulty === 'facil') {
    const a = randInt(3, 12, rng);
    const b = pick([2, 3], rng);
    const rows = [0, 1, 2, 3].map((x) => String(a * Math.pow(b, x)));
    const correctFormula = `f(x) = ${a} · ${b}^x`;
    const signature = `exp_tab_${a}_${b}`;

    const { options, correctOptionId } = buildChoiceOptions(
      correctFormula,
      [
        `f(x) = ${b} · ${a}^x`,
        `f(x) = ${a} + ${a * (b - 1)}x`,
        `f(x) = ${a * b} · ${b}^x`,
      ],
      rng,
      (k) => `f(x) = ${a + k} · ${b}^x`
    );

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_exp_from_table',
      subject: 'Matemática',
      category: 'Funções Exponenciais',
      subcategory: 'Identificar lei pela tabela',
      difficulty,
      source: 'generated',
      type: 'choice',
      title: 'Registro Horário do Observatório',
      skillTag: 'Tabela → Função exponencial',
      spellName,
      damage: 200,
      narrative: `Os sensores mágicos do Observatório anotaram a evolução da energia f(x) ao longo das horas x na tabela abaixo.`,
      question: `Qual lei de função exponencial representa exatamente os valores desta tabela?`,
      visual: {
        type: 'table',
        headers: ['Tempo x (h)', '0', '1', '2', '3'],
        rows: [['Energia f(x)', ...rows]],
      },
      options,
      correctAnswer: correctOptionId,
      displayAnswer: correctFormula,
      hints: [
        `Olhe para x = 0: o valor inicial f(0) = ${a} nos dá imediatamente o coeficiente a = ${a}.`,
        `Veja por quanto a energia multiplica quando x cresce 1 hora: ${a} → ${a * b} → ${a * b * b} (multiplica por b = ${b}).`,
        `Juntando a = ${a} e b = ${b} em f(x) = a · b^x, temos ${correctFormula}.`,
      ],
      wrongFeedback: `Confira f(0) = ${a} (valor inicial) e a razão entre colunas vizinhas (${a * b} ÷ ${a} = ${b}).`,
      resolution: [
        `Valor inicial em x = 0: f(0) = ${a} ⇒ a = ${a}.`,
        `Fator multiplicativo por hora: ${a * b} ÷ ${a} = ${b} ⇒ b = ${b}.`,
        `Lei da função: ${correctFormula}.`,
      ],
      explanation: 'Toda tabela exponencial revela seu coeficiente inicial em x = 0 e sua base na razão entre linhas consecutivas!',
      clueUnlocked: 'Observatório Mágico: Nova lei exponencial catalogada!',
      tags: ['exponencial', 'tabela'],
    };
  }

  if (difficulty === 'medio') {
    const b = pick([2, 3], rng);
    const a = b === 2 ? randInt(3, 15, rng) : randInt(2, 7, rng);
    const x = b === 2 ? randInt(4, 6, rng) : randInt(3, 4, rng);
    const ans = a * Math.pow(b, x);
    const signature = `exp_eval_${a}_${b}_${x}`;

    return {
      id: `gen-${generatedSeq++}-${signature}`,
      signature,
      templateId: 'gen_exp_evaluate',
      subject: 'Matemática',
      category: 'Funções Exponenciais',
      subcategory: 'Cálculo de f(x)',
      difficulty,
      source: 'generated',
      type: 'number',
      title: 'Projeção da Curva Sombria',
      skillTag: 'Calcular função exponencial',
      spellName,
      damage: 200,
      narrative: `Um artefato encantado amplifica sua energia de acordo com a função f(x) = ${a} · ${b}^x, onde x é o tempo em horas.`,
      question: `Qual será o valor de f(${x}), isto é, a energia após x = ${x} horas?`,
      correctAnswer: ans,
      displayAnswer: `${ans} unidades`,
      unit: 'unidades',
      placeholder: `Digite o valor de f(${x})`,
      hints: [
        `Substitua x por ${x}: f(${x}) = ${a} · ${b}^${x}.`,
        `Resolva primeiro a potência: ${b}^${x} = ${Math.pow(b, x)}.`,
        `Agora multiplique ${a} × ${Math.pow(b, x)}!`,
      ],
      wrongFeedback: `Primeiro calcule ${b}^${x} = ${Math.pow(b, x)} e depois multiplique por ${a}.`,
      resolution: [
        `f(${x}) = ${a} · ${b}^${x}`,
        `${b}^${x} = ${Math.pow(b, x)}`,
        `f(${x}) = ${a} · ${Math.pow(b, x)} = ${ans} unidades.`,
      ],
      explanation: 'Jamais multiplique a · b antes de elevar a x: a potência tem prioridade!',
      clueUnlocked: 'Projeção Calculada: O pico energético foi previsto a tempo!',
      tags: ['exponencial', 'calculo'],
    };
  }

  // Difícil: variação Δf entre dois instantes no gráfico interativo!
  const a = randInt(3, 8, rng);
  const b = 2;
  const x1 = randInt(2, 3, rng);
  const x2 = x1 + 2;
  const v1 = a * Math.pow(b, x1);
  const v2 = a * Math.pow(b, x2);
  const ans = v2 - v1;
  const signature = `exp_delta_${a}_${b}_${x1}_${x2}`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_exp_chart_delta',
    subject: 'Matemática',
    category: 'Funções Exponenciais',
    subcategory: 'Variação em intervalo no gráfico',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'Inspeção no Orbe Exponencial',
    skillTag: 'Variação no gráfico',
    spellName,
    damage: 200,
    narrative: `O Orbe do Observatório exibe a curva E(x) = ${a} · ${b}^x. Inspecione os pontos no gráfico interativo abaixo!`,
    question: `De quanto a energia AUMENTOU entre x = ${x1}h e x = ${x2}h, isto é, qual o valor de E(${x2}) − E(${x1})?`,
    visual: {
      type: 'chart',
      title: `Evolução no Orbe: E(x) = ${a} · ${b}^x`,
      formulaLabel: `E(x) = ${a} · ${b}^x`,
      a,
      b,
      xMax: 6,
      highlightRange: [x1, x2],
      showLinearComparison: true,
    },
    correctAnswer: ans,
    displayAnswer: `${ans} unidades`,
    unit: 'unidades',
    placeholder: `Digite E(${x2}) − E(${x1})`,
    hints: [
      `Clique nos pontos x = ${x1}h e x = ${x2}h no gráfico (ou calcule pela fórmula E(x) = ${a} · ${b}^x).`,
      `Temos E(${x1}) = ${v1} e E(${x2}) = ${v2}.`,
      `Subtraia para achar o aumento no período: ${v2} − ${v1}.`,
    ],
    wrongFeedback: `Queremos a diferença E(${x2}) − E(${x1}) = ${v2} − ${v1}.`,
    resolution: [
      `Em x = ${x1}: E(${x1}) = ${a} · 2^${x1} = ${v1}.`,
      `Em x = ${x2}: E(${x2}) = ${a} · 2^${x2} = ${v2}.`,
      `Aumento ΔE = ${v2} − ${v1} = ${ans} unidades.`,
    ],
    explanation: 'Observar a variação ΔE entre dois instantes mostra na prática a aceleração da curva exponencial!',
    clueUnlocked: 'Orbe Sincronizado: Leitura gráfica executada com maestria!',
    tags: ['exponencial', 'grafico', 'variacao'],
  };
}

/* ============================================================================
   10. LOGARITMOS PROCEDURAIS (Desafio Bônus e Tempo Exponencial)
   ============================================================================ */
function genLogarithms(difficulty, rng) {
  const base = difficulty === 'facil' ? 2 : pick([2, 3], rng);
  const t = base === 2 ? randInt(4, 7, rng) : randInt(3, 5, rng);
  const a = difficulty === 'facil' ? 1 : randInt(2, 6, rng);
  const target = a * Math.pow(base, t);
  const purePower = Math.pow(base, t);
  const signature = `log_${a}_${base}_${t}`;

  const formulaStr = a === 1 ? `P(t) = ${base}^t` : `P(t) = ${a} · ${base}^t`;

  return {
    id: `gen-${generatedSeq++}-${signature}`,
    signature,
    templateId: 'gen_log_time_seal',
    subject: 'Matemática',
    category: 'Logaritmos',
    subcategory: 'Determinação do tempo via logaritmo',
    difficulty,
    source: 'generated',
    type: 'number',
    title: 'Selo Temporal dos Logaritmos',
    spellName: 'Colloportus Temporis!',
    isBonus: true,
    damage: 0,
    bonusPoints: 160,
    skillTag: 'Bônus: Logaritmos',
    narrative: `Um eco sombrio regenera energia conforme ${formulaStr} (com t em minutos). Para selar definitivamente o portal, devemos prever o minuto exato em que P(t) atingiria ${target} unidades.`,
    question: `Usando logaritmos (${base}^t = ${purePower} ⇔ t = log_${base}(${purePower})), em quantos minutos t o nível ${target} seria atingido?`,
    correctAnswer: t,
    displayAnswer: `${t} minutos`,
    unit: 'minutos',
    placeholder: 'Digite o tempo t (em minutos)',
    hints: [
      a === 1
        ? `Temos diretamente ${base}^t = ${purePower}, ou seja, t = log_${base}(${purePower}).`
        : `Primeiro divida os dois lados de ${a} · ${base}^t = ${target} por ${a}, obtendo ${base}^t = ${purePower}.`,
      `Pela definição de logaritmo, t = log_${base}(${purePower}): qual expoente eleva ${base} até ${purePower}?`,
      `Teste multiplicações sucessivas de ${base} até chegar em ${purePower}!`,
    ],
    wrongFeedback: `Isole a potência (${base}^t = ${purePower}) e conte quantas vezes o fator ${base} se multiplica para gerar ${purePower}.`,
    resolution: [
      a === 1 ? `Equação: ${base}^t = ${purePower}.` : `${a} · ${base}^t = ${target} ⇒ ${base}^t = ${target} ÷ ${a} = ${purePower}.`,
      `Aplicando logaritmo: t = log_${base}(${purePower}).`,
      `Como ${base}^${t} = ${purePower}, temos t = ${t} minutos.`,
    ],
    explanation: 'O logaritmo revela o expoente desconhecido — a ferramenta ideal para calcular o tempo em crescimentos exponenciais!',
    clueUnlocked: 'Portal Selado: O domínio dos logaritmos trancou a fenda temporal!',
    tags: ['logaritmos', 'tempo', 'bonus'],
  };
}

export const GENERATOR_REGISTRY = {
  'Operações Fundamentais': genOperations,
  'Expressões Numéricas': genExpressions,
  'Frações': genFractions,
  'Porcentagem': genPercentage,
  'Equações de 1º Grau': genLinearEquations,
  'Potenciação e Radiciação': genPowersRoots,
  'Problemas Contextualizados': genWordProblems,
  'Progressão Geométrica': genPG,
  'Funções Exponenciais': genExponential,
  'Logaritmos': genLogarithms,
};

export const ALL_CATEGORIES = Object.keys(GENERATOR_REGISTRY);

/**
 * Gera uma questão procedural válida para a categoria e dificuldade solicitadas.
 * Realiza tentativas com validação automática para garantir 0 erros matemáticos ou de estrutura.
 */
export function generateProceduralQuestion({
  category,
  difficulty = 'facil',
  excludeSignatures = new Set(),
  excludeTemplateId = null,
  rng = Math.random,
}) {
  const generatorFn = GENERATOR_REGISTRY[category] || genOperations;
  const safeDifficulty = ['facil', 'medio', 'dificil'].includes(difficulty) ? difficulty : 'facil';

  let fallbackCandidate = null;

  for (let attempt = 0; attempt < 18; attempt++) {
    const q = generatorFn(safeDifficulty, rng);
    const check = validateQuestionObject(q);
    if (!check.valid) continue;

    fallbackCandidate = q;

    const sigUsed = q.signature && excludeSignatures.has(q.signature);
    const sameTemplate = excludeTemplateId && q.templateId === excludeTemplateId;

    if (!sigUsed && (!sameTemplate || attempt > 8)) {
      return q;
    }
  }

  if (fallbackCandidate) {
    return fallbackCandidate;
  }

  throw new Error(`Falha ao gerar questão válida para categoria "${category}" (${safeDifficulty}).`);
}
