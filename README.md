# Impeça o Retorno de Voldemort — Aventura Matemática Dinâmica em Hogwarts

Jogo educacional web interativo inspirado no universo de Harry Potter, equipado com **Banco de Questões Híbrido**, **Geradores Procedurais Matemáticos**, **Question Engine sem repetições**, **Dificuldade Adaptativa** e **Diário Analítico de Evolução**.

## Estrutura de Missões
### Campanha Principal (3 Capítulos)
1. **Capítulo 1 — O Despertar da Ameaça (Biblioteca):** Progressão Geométrica (`aₙ = a₁ · q^(n−1)`), razão `q`, potências e sequências decrescentes.
2. **Capítulo 2 — O Segredo do Crescimento (Observatório):** Funções Exponenciais (`f(x) = a · b^x`), tabelas e **Gráfico Interativo**.
3. **Capítulo 3 — A Batalha Final (Esconderijo das Trevas):** Duelo por turnos contra Voldemort integrando PG, Exponenciais, Equações e **Desafio Bônus de Logaritmos**.

### Aulas e Expedições Dinâmicas de Hogwarts
4. **Aula na Sala de Poções:** Frações, volumes alquímicos em ml e Porcentagem (direta, descontos, acréscimos e reversa).
5. **Defesa Contra as Artes das Trevas (DCAT):** Equações de 1º Grau (`ax + b = c`, distributiva, incógnita nos dois lados) e Expressões Numéricas.
6. **Floresta Proibida e Câmara Secreta:** Operações Fundamentais, Potenciação e Radiciação, e Problemas Contextualizados de múltiplas etapas.

## Como Executar e Testar
```bash
npm install
npm run dev      # Inicia servidor local (no PowerShell restrito: npm.cmd run dev)
npm test         # Executa a suíte completa de testes matemáticos e do motor dinâmico
npm run build    # Gera o bundle de produção em dist/
```

## Arquitetura Técnica (`src/services/`)
- `src/data/questionBank.json` — Banco estruturado de questões manuais.
- `src/services/questionValidator.js` — Validação estrutural/matemática das questões e parser de respostas (inteiros, decimais com vírgula e frações `a/b`).
- `src/services/questionGenerator.js` — 10 geradores procedurais locais nos níveis `facil`, `medio` e `dificil`.
- `src/services/questionService.js` — Question Engine (equilíbrio manual/gerado, sem repetição na partida, evita histórico recente e modelos consecutivos).
- `src/services/adaptiveDifficultyService.js` — Dificuldade Adaptativa suave (`Fácil`, `Médio`, `Difícil`).
- `src/services/progressionService.js` — Sistema de XP, Níveis Bruxos (1 a 10) e 14 Conquistas.
- `src/services/statisticsService.js` — Histórico detalhado, categorias dominadas e recomendações de reforço.

## Como Adicionar Novas Questões Manuais
Edite `src/data/questionBank.json` e adicione um objeto seguindo o esquema:
```json
{
  "id": "poc-q99",
  "subject": "Matemática",
  "category": "Frações",
  "subcategory": "Simplificação",
  "difficulty": "facil",
  "missionIds": ["m_pocoes"],
  "templateId": "manual_frac_custom_99",
  "source": "manual",
  "type": "number",
  "title": "Título Narrativo",
  "skillTag": "Habilidade",
  "narrative": "Contexto em Hogwarts...",
  "question": "Pergunta matemática clara?",
  "correctAnswer": 15,
  "displayAnswer": "15 ml",
  "unit": "ml",
  "hints": ["Dica 1", "Dica 2", "Dica 3"],
  "wrongFeedback": "Orientação caso erre...",
  "resolution": ["Passo 1", "Passo 2"],
  "explanation": "Explicação didática final.",
  "tags": ["pocoes", "fracoes"]
}
```
Em seguida, rode `npm test` para validar automaticamente a nova questão!

## Como Adicionar Novos Geradores Procedurais
1. Em `src/services/questionGenerator.js`, crie uma função `genNovaCategoria(difficulty, rng)` que retorne um objeto de questão com `source: 'generated'`, `signature` única e `templateId`. Use `buildChoiceOptions(...)` caso seja de múltipla escolha.
2. Registre a função no objeto `GENERATOR_REGISTRY`.
3. Inclua a nova categoria no array `categories` da missão desejada em `src/data/chapters.js` e execute `npm test`.
