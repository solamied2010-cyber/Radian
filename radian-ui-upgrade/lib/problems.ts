export type Topic = 'arithmetic' | 'algebra' | 'geometry' | 'trigonometry' | 'precalculus' | 'calculus'
export type Difficulty = 'easy' | 'medium' | 'hard'

export type Diagram =
  | { type: 'rectangle'; width: string; height: string }
  | { type: 'circle'; radius: string }
  | { type: 'right-triangle'; legA: string; legB: string; hyp: string; showAngle?: boolean }
  | { type: 'prism'; length: string; width: string; height: string }
  | { type: 'triangle'; angles: [string, string, string]; right?: boolean; isosceles?: boolean }
  | { type: 'unit-circle'; degrees: number }
  | {
      type: 'graph'
      fn: (x: number) => number
      label: string
      xMin: number
      xMax: number
      tangentAt?: number
      tangentSlope?: number
      shade?: [number, number]
    }

type Base = {
  topic: Topic
  subtopic: string
  difficulty: Difficulty
  /** Prose with inline math wrapped in \( \). */
  prompt: string
  /** Block LaTeX shown under the prompt; empty string for none. */
  display: string
  hint: string
  steps: string[]
  diagram?: Diagram
}

export type Problem =
  | (Base & { kind: 'choice'; choices: string[]; answerIndex: number })
  | (Base & { kind: 'input'; answer: number; answerTex: string })

type Gen = Omit<Base, 'topic' | 'subtopic' | 'difficulty'> &
  ({ kind: 'choice'; choices: string[]; answerIndex: number } | { kind: 'input'; answer: number; answerTex: string })

export const TOPICS: { id: Topic; label: string; symbol: string; blurb: string }[] = [
  { id: 'arithmetic', label: 'Arithmetic', symbol: '\\pm', blurb: 'Operations & fractions' },
  { id: 'algebra', label: 'Algebra', symbol: 'x', blurb: 'Equations & roots' },
  { id: 'geometry', label: 'Geometry', symbol: '\\triangle', blurb: 'Shapes, area & volume' },
  { id: 'trigonometry', label: 'Trigonometry', symbol: '\\theta', blurb: 'Angles & ratios' },
  { id: 'precalculus', label: 'Pre-Calculus', symbol: 'f(x)', blurb: 'Functions & logs' },
  { id: 'calculus', label: 'Calculus', symbol: '\\int', blurb: 'Derivatives & integrals' },
]

export const DIFFICULTIES: { id: Difficulty; label: string }[] = [
  { id: 'easy', label: 'Easy' },
  { id: 'medium', label: 'Medium' },
  { id: 'hard', label: 'Hard' },
]

const m = (tex: string) => `\\(${tex}\\)`
const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)]
const nonZero = (min: number, max: number) => {
  let n = 0
  while (n === 0) n = rand(min, max)
  return n
}
const by = <T,>(d: Difficulty, easy: T, medium: T, hard: T) => (d === 'easy' ? easy : d === 'medium' ? medium : hard)

function shuffleChoices(correct: string, distractors: string[]) {
  const pool = Array.from(new Set(distractors.filter((x) => x !== correct)))
  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[pool[i], pool[j]] = [pool[j], pool[i]]
  }
  const all = [correct, ...pool.slice(0, 3)]
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[all[i], all[j]] = [all[j], all[i]]
  }
  return { choices: all, answerIndex: all.indexOf(correct) }
}

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b)
}
function fracTex(n: number, d: number) {
  const g = gcd(n, d)
  const [a, b] = [n / g, d / g]
  return b === 1 ? `${a}` : `\\frac{${a}}{${b}}`
}
const signed = (n: number) => (n < 0 ? `- ${-n}` : `+ ${n}`)
const coef = (c: number) => (c === 1 ? '' : c === -1 ? '-' : `${c}`)

/** Builds a polynomial like 3x^{2} - x + 4 from [coefficient, power] pairs. */
function polyTex(terms: [number, number][]) {
  let s = ''
  terms
    .filter(([c]) => c !== 0)
    .forEach(([c, p], i) => {
      const abs = Math.abs(c)
      const body = p === 0 ? `${abs}` : `${abs === 1 ? '' : abs}x${p === 1 ? '' : `^{${p}}`}`
      s += i === 0 ? `${c < 0 ? '-' : ''}${body}` : ` ${c < 0 ? '-' : '+'} ${body}`
    })
  return s || '0'
}

const input = (answer: number, answerTex = `${answer}`) => ({ kind: 'input' as const, answer, answerTex })

/* ================= Arithmetic ================= */

function addition(d: Difficulty): Gen {
  const [lo, hi] = by(d, [1, 9], [10, 99], [100, 999])
  const a = rand(lo, hi)
  const b = rand(lo, hi)
  return {
    ...input(a + b),
    prompt: 'Add the numbers.',
    display: `${a} + ${b}`,
    hint: d === 'easy' ? `Start at ${m(`${Math.max(a, b)}`)} and count up ${m(`${Math.min(a, b)}`)} more.` : 'Add the ones first, then the tens, carrying when a column passes 9.',
    steps:
      d === 'easy'
        ? [`Start with the bigger number, ${m(`${Math.max(a, b)}`)}.`, `Count up ${m(`${Math.min(a, b)}`)}: ${m(`${a} + ${b} = ${a + b}`)}.`]
        : [`Line the numbers up by place value.`, `Add column by column, carrying as needed: ${m(`${a} + ${b} = ${a + b}`)}.`],
  }
}

function subtraction(d: Difficulty): Gen {
  const [lo, hi] = by(d, [2, 18], [20, 99], [200, 999])
  const a = rand(lo, hi)
  const b = rand(d === 'easy' ? 1 : Math.floor(lo / 2), a - 1)
  return {
    ...input(a - b),
    prompt: 'Subtract the numbers.',
    display: `${a} - ${b}`,
    hint: d === 'easy' ? `Count back ${m(`${b}`)} from ${m(`${a}`)}.` : 'Subtract the ones first, borrowing from the next column if the top digit is smaller.',
    steps: [
      d === 'easy' ? `Start at ${m(`${a}`)} and count back ${m(`${b}`)} steps.` : 'Line the numbers up by place value and subtract column by column.',
      `${m(`${a} - ${b} = ${a - b}`)}.`,
    ],
  }
}

function multiplication(d: Difficulty): Gen {
  const a = by(d, rand(1, 5), rand(6, 12), rand(12, 49))
  const b = by(d, rand(1, 10), rand(3, 12), rand(3, 9))
  const p = a * b
  if (d === 'hard') {
    const tens = Math.floor(a / 10) * 10
    const ones = a % 10
    return {
      ...input(p),
      prompt: 'Multiply the numbers.',
      display: `${a} \\times ${b}`,
      hint: `Split ${m(`${a}`)} into ${m(`${tens} + ${ones}`)} and multiply each part by ${m(`${b}`)}.`,
      steps: [`${m(`${tens} \\times ${b} = ${tens * b}`)} and ${m(`${ones} \\times ${b} = ${ones * b}`)}.`, `Add: ${m(`${tens * b} + ${ones * b} = ${p}`)}.`],
    }
  }
  return {
    ...input(p),
    prompt: 'Multiply the numbers.',
    display: `${a} \\times ${b}`,
    hint: d === 'easy' ? `Think of ${m(`${a}`)} groups of ${m(`${b}`)}.` : `Split one factor: ${m(`${a} \\times ${b} = ${a} \\times ${b - 2} + ${a} \\times 2`)}.`,
    steps:
      d === 'easy'
        ? [`${m(`${a} \\times ${b}`)} means ${m(`${a}`)} groups of ${m(`${b}`)}.`, `Skip-count by ${m(`${b}`)}: ${m(`${a} \\times ${b} = ${p}`)}.`]
        : [`${m(`${a} \\times ${b - 2} = ${a * (b - 2)}`)} and ${m(`${a} \\times 2 = ${a * 2}`)}.`, `Add the parts: ${m(`${a * (b - 2)} + ${a * 2} = ${p}`)}.`],
  }
}

function division(d: Difficulty): Gen {
  const divisor = by(d, rand(2, 5), rand(6, 12), rand(3, 9))
  const q = by(d, rand(1, 10), rand(2, 12), rand(11, 30))
  const n = divisor * q
  return {
    ...input(q),
    prompt: 'Divide the numbers.',
    display: `${n} \\div ${divisor}`,
    hint: `Ask yourself: ${m(`${divisor} \\times \\, ? = ${n}`)}`,
    steps: [`Division undoes multiplication, so find the number that multiplies ${m(`${divisor}`)} to give ${m(`${n}`)}.`, `${m(`${divisor} \\times ${q} = ${n}`)}, so ${m(`${n} \\div ${divisor} = ${q}`)}.`],
  }
}

function fractions(d: Difficulty): Gen {
  if (d === 'easy') {
    const den = rand(3, 9)
    const a = rand(1, den - 1)
    const b = rand(1, den - 1)
    return {
      ...input((a + b) / den, fracTex(a + b, den)),
      prompt: 'Add the fractions. Type your answer as a fraction like 3/4.',
      display: `\\frac{${a}}{${den}} + \\frac{${b}}{${den}}`,
      hint: 'When the bottoms match, add the tops and keep the bottom.',
      steps: [`Same denominator, so add the numerators: ${m(`\\frac{${a} + ${b}}{${den}} = \\frac{${a + b}}{${den}}`)}.`, `Simplify if possible: ${m(fracTex(a + b, den))}.`],
    }
  }
  const b = rand(2, 6)
  let dd = rand(2, 6)
  while (dd === b) dd = rand(2, 6)
  const a = rand(1, b - 1)
  const c = rand(1, dd - 1)
  if (d === 'medium') {
    const num = a * dd + c * b
    const den = b * dd
    return {
      ...input(num / den, fracTex(num, den)),
      prompt: 'Add the fractions. Type your answer as a fraction like 7/6.',
      display: `\\frac{${a}}{${b}} + \\frac{${c}}{${dd}}`,
      hint: `Rewrite both fractions over a common denominator, such as ${m(`${den}`)}.`,
      steps: [
        `${m(`\\frac{${a}}{${b}} = \\frac{${a * dd}}{${den}}`)} and ${m(`\\frac{${c}}{${dd}} = \\frac{${c * b}}{${den}}`)}.`,
        `Add the tops: ${m(`\\frac{${num}}{${den}} = ${fracTex(num, den)}`)}.`,
      ],
    }
  }
  return {
    ...input((a * c) / (b * dd), fracTex(a * c, b * dd)),
    prompt: 'Multiply the fractions. Type your answer as a fraction like 2/9.',
    display: `\\frac{${a}}{${b}} \\times \\frac{${c}}{${dd}}`,
    hint: 'Multiply top times top and bottom times bottom.',
    steps: [`${m(`\\frac{${a} \\times ${c}}{${b} \\times ${dd}} = \\frac{${a * c}}{${b * dd}}`)}.`, `Simplify: ${m(fracTex(a * c, b * dd))}.`],
  }
}

/* ================= Algebra ================= */

function oneStep(d: Difficulty): Gen {
  const x = by(d, rand(1, 12), rand(-9, 15), rand(-12, 12))
  if (d === 'easy') {
    const a = rand(1, 12)
    return {
      ...input(x, `x = ${x}`),
      prompt: `Solve for ${m('x')}.`,
      display: `x + ${a} = ${x + a}`,
      hint: `Subtract ${m(`${a}`)} from both sides.`,
      steps: [`Subtract ${m(`${a}`)} from both sides: ${m(`x = ${x + a} - ${a}`)}.`, `So ${m(`x = ${x}`)}.`],
    }
  }
  if (d === 'medium') {
    const a = rand(2, 9)
    return {
      ...input(x, `x = ${x}`),
      prompt: `Solve for ${m('x')}.`,
      display: `${a}x = ${a * x}`,
      hint: `Divide both sides by ${m(`${a}`)}.`,
      steps: [`Divide both sides by ${m(`${a}`)}: ${m(`x = \\frac{${a * x}}{${a}}`)}.`, `So ${m(`x = ${x}`)}.`],
    }
  }
  const a = rand(2, 8)
  const c = rand(-9, 9)
  return {
    ...input(a * c, `x = ${a * c}`),
    prompt: `Solve for ${m('x')}.`,
    display: `\\frac{x}{${a}} = ${c}`,
    hint: `Multiply both sides by ${m(`${a}`)} to undo the division.`,
    steps: [`Multiply both sides by ${m(`${a}`)}: ${m(`x = ${c} \\times ${a}`)}.`, `So ${m(`x = ${a * c}`)}.`],
  }
}

function twoStep(d: Difficulty): Gen {
  if (d === 'hard') {
    const x = rand(-8, 8)
    const a = rand(2, 6)
    const b = nonZero(-6, 6)
    const c = a * (x + b)
    return {
      ...input(x, `x = ${x}`),
      prompt: `Solve for ${m('x')}.`,
      display: `${a}(x ${signed(b)}) = ${c}`,
      hint: `Divide both sides by ${m(`${a}`)} first, then undo the ${m(`${b}`)}.`,
      steps: [`Divide by ${m(`${a}`)}: ${m(`x ${signed(b)} = ${c / a}`)}.`, `${b > 0 ? 'Subtract' : 'Add'} ${m(`${Math.abs(b)}`)}: ${m(`x = ${x}`)}.`],
    }
  }
  const x = d === 'easy' ? rand(1, 10) : rand(-8, 10)
  const a = rand(2, 9)
  const b = d === 'easy' ? rand(1, 15) : nonZero(-15, 15)
  const c = a * x + b
  return {
    ...input(x, `x = ${x}`),
    prompt: `Solve for ${m('x')}.`,
    display: `${a}x ${signed(b)} = ${c}`,
    hint: `Undo the constant first, then divide by ${m(`${a}`)}.`,
    steps: [
      `${b > 0 ? 'Subtract' : 'Add'} ${m(`${Math.abs(b)}`)} on both sides: ${m(`${a}x = ${c - b}`)}.`,
      `Divide both sides by ${m(`${a}`)}: ${m(`x = \\frac{${c - b}}{${a}} = ${x}`)}.`,
    ],
  }
}

function expressions(d: Difficulty): Gen {
  if (d === 'hard') {
    const a = nonZero(-3, 4)
    const b = rand(-6, 6)
    const c = rand(-9, 9)
    const x = nonZero(-4, 4)
    const v = a * x * x + b * x + c
    return {
      ...input(v),
      prompt: `Evaluate the expression when ${m(`x = ${x}`)}.`,
      display: polyTex([[a, 2], [b, 1], [c, 0]]),
      hint: `Replace each ${m('x')} with ${m(`(${x})`)} and square before multiplying.`,
      steps: [`${m(`${a}(${x})^2 ${signed(b)}(${x}) ${signed(c)}`)}.`, `${m(`= ${a * x * x} ${signed(b * x)} ${signed(c)} = ${v}`)}.`],
    }
  }
  const a = rand(2, 9)
  const b = d === 'easy' ? rand(1, 9) : nonZero(-9, 9)
  const x = d === 'easy' ? rand(1, 9) : nonZero(-6, 6)
  const v = a * x + b
  return {
    ...input(v),
    prompt: `Evaluate the expression when ${m(`x = ${x}`)}.`,
    display: `${a}x ${signed(b)}`,
    hint: `${m(`${a}x`)} means ${m(`${a} \\times x`)}. Multiply first, then add.`,
    steps: [`Substitute: ${m(`${a}(${x}) ${signed(b)}`)}.`, `${m(`= ${a * x} ${signed(b)} = ${v}`)}.`],
  }
}

function quadratics(d: Difficulty): Gen {
  if (d === 'easy') {
    const k = rand(2, 12)
    const { choices, answerIndex } = shuffleChoices(`x = \\pm ${k}`, [`x = ${k}`, `x = \\pm ${k * k}`, `x = \\pm ${k + 1}`, `x = \\pm ${k * 2}`])
    return {
      kind: 'choice',
      prompt: `Solve for ${m('x')}.`,
      display: `x^2 = ${k * k}`,
      choices,
      answerIndex,
      hint: 'Take the square root of both sides. Remember a negative number squared is positive too.',
      steps: [`${m(`x = \\pm\\sqrt{${k * k}}`)}.`, `So ${m(`x = \\pm ${k}`)}.`],
    }
  }
  const [lo, hi] = d === 'medium' ? [1, 7] : [-7, 7]
  const r1 = d === 'medium' ? rand(lo, hi) : nonZero(lo, hi)
  let r2 = d === 'medium' ? rand(lo, hi) : nonZero(lo, hi)
  while (r2 === r1) r2 = d === 'medium' ? rand(lo, hi) : nonZero(lo, hi)
  const sum = r1 + r2
  const prod = r1 * r2
  const [a, b] = [Math.min(r1, r2), Math.max(r1, r2)]
  const roots = (p: number, q: number) => `x = ${Math.min(p, q)},\\ x = ${Math.max(p, q)}`
  const { choices, answerIndex } = shuffleChoices(roots(a, b), [roots(-a, -b), roots(a, -b), roots(-a, b), roots(a + 1, b + 1)])
  return {
    kind: 'choice',
    prompt: 'Find both solutions of the quadratic equation.',
    display: `${polyTex([[1, 2], [-sum, 1], [prod, 0]])} = 0`,
    choices,
    answerIndex,
    hint: `Find two numbers that multiply to ${m(`${prod}`)} and add to ${m(`${-sum}`)}.`,
    steps: [`Factor: ${m(`(x ${signed(-r1)})(x ${signed(-r2)}) = 0`)}.`, `Set each factor to zero: ${m(`x = ${r1}`)} or ${m(`x = ${r2}`)}.`],
  }
}

/* ================= Geometry ================= */

const TRIPLES = [
  [3, 4, 5],
  [6, 8, 10],
  [5, 12, 13],
  [8, 15, 17],
  [9, 12, 15],
  [7, 24, 25],
] as const

type Unit = 'cm' | 'm'
const pickUnit = (): Unit => pick(['cm', 'm'] as const)
/** Plain-text length label for diagrams, e.g. "8 cm". */
const len = (n: number | string, u: Unit) => `${n} ${u}`
/** LaTeX length, area and volume units. */
const uL = (u: Unit) => `\\text{ ${u}}`
const uA = (u: Unit) => `\\text{ ${u}}^2`
const uV = (u: Unit) => `\\text{ ${u}}^3`

function area(d: Difficulty): Gen {
  const u = pickUnit()
  if (d === 'hard') {
    const [a, b, c] = pick(TRIPLES)
    const A = (a * b) / 2
    return {
      ...input(A, `${A}${uA(u)}`),
      prompt: `Find the area of the right triangle in ${m(uA(u).trim())}.`,
      display: '',
      diagram: { type: 'right-triangle', legA: len(a, u), legB: len(b, u), hyp: len(c, u) },
      hint: `Area of a triangle is ${m('A = \\frac{1}{2} b h')}. The two legs are the base and height; ignore the hypotenuse.`,
      steps: [
        `Use the legs: ${m(`A = \\frac{1}{2} \\times ${b}${uL(u)} \\times ${a}${uL(u)}`)}.`,
        `${m(`A = ${A}${uA(u)}`)}. Length times length gives square units.`,
      ],
    }
  }
  const w = rand(3, 14)
  const h = rand(2, 10)
  if (d === 'medium') {
    const P = 2 * (w + h)
    return {
      ...input(P, `${P}${uL(u)}`),
      prompt: `Find the perimeter of the rectangle in ${m(uL(u).trim())}.`,
      display: '',
      diagram: { type: 'rectangle', width: len(w, u), height: len(h, u) },
      hint: `Perimeter is the distance all the way around: ${m('P = 2w + 2h')}. It is a length, so it stays in ${m(uL(u).trim())}.`,
      steps: [`${m(`P = 2(${w}${uL(u)}) + 2(${h}${uL(u)})`)}.`, `${m(`P = ${2 * w} + ${2 * h} = ${P}${uL(u)}`)}.`],
    }
  }
  return {
    ...input(w * h, `${w * h}${uA(u)}`),
    prompt: `Find the area of the rectangle in ${m(uA(u).trim())}.`,
    display: '',
    diagram: { type: 'rectangle', width: len(w, u), height: len(h, u) },
    hint: `Area of a rectangle is ${m('A = w \\times h')}, measured in square units.`,
    steps: [`Use ${m('A = w \\times h')}.`, `${m(`A = ${w}${uL(u)} \\times ${h}${uL(u)} = ${w * h}${uA(u)}`)}.`],
  }
}

function circles(d: Difficulty): Gen {
  const u = pickUnit()
  const r = rand(2, 12)
  if (d === 'easy') {
    const L = uL(u)
    const { choices, answerIndex } = shuffleChoices(`${2 * r}\\pi${L}`, [`${r}\\pi${L}`, `${r * r}\\pi${L}`, `${4 * r}\\pi${L}`, `${2 * r}\\pi${uA(u)}`])
    return {
      kind: 'choice',
      prompt: `Find the exact circumference of the circle with radius ${m(`r = ${r}${L}`)}.`,
      display: '',
      choices,
      answerIndex,
      diagram: { type: 'circle', radius: `r = ${len(r, u)}` },
      hint: `Circumference is ${m('C = 2\\pi r')}. It is a length, so the unit is ${m(L.trim())}.`,
      steps: [`Use ${m('C = 2\\pi r')}.`, `${m(`C = 2\\pi \\cdot ${r}${L} = ${2 * r}\\pi${L}`)}.`],
    }
  }
  const A = uA(u)
  const { choices, answerIndex } = shuffleChoices(`${r * r}\\pi${A}`, [`${2 * r}\\pi${A}`, `${r * r}\\pi${uL(u)}`, `${2 * r * r}\\pi${A}`, `${r}\\pi${A}`])
  if (d === 'medium') {
    return {
      kind: 'choice',
      prompt: `Find the exact area of the circle with radius ${m(`r = ${r}${uL(u)}`)}.`,
      display: '',
      choices,
      answerIndex,
      diagram: { type: 'circle', radius: `r = ${len(r, u)}` },
      hint: `Area is ${m('A = \\pi r^2')}, measured in square units. Don't confuse it with circumference ${m('2\\pi r')}.`,
      steps: [`Use ${m('A = \\pi r^2')}.`, `${m(`A = \\pi \\cdot (${r}${uL(u)})^2 = ${r * r}\\pi${A}`)}.`],
    }
  }
  return {
    kind: 'choice',
    prompt: `A circle has circumference ${m(`${2 * r}\\pi${uL(u)}`)}. Find its exact area.`,
    display: '',
    choices,
    answerIndex,
    diagram: { type: 'circle', radius: 'r = ?' },
    hint: `Use ${m('C = 2\\pi r')} to find the radius first, then ${m('A = \\pi r^2')}.`,
    steps: [`${m(`2\\pi r = ${2 * r}\\pi${uL(u)}`)}, so ${m(`r = ${r}${uL(u)}`)}.`, `${m(`A = \\pi \\cdot (${r}${uL(u)})^2 = ${r * r}\\pi${A}`)}.`],
  }
}

function pythagorean(d: Difficulty): Gen {
  const u = pickUnit()
  const L = uL(u)
  const [a, b, c] = pick(d === 'easy' ? TRIPLES.slice(0, 2) : TRIPLES)
  if (d === 'hard') {
    return {
      ...input(a, `a = ${a}${L}`),
      prompt: `Find the missing leg ${m('a')} in ${m(L.trim())}.`,
      display: '',
      diagram: { type: 'right-triangle', legA: 'a = ?', legB: len(b, u), hyp: len(c, u) },
      hint: `Rearrange the theorem: ${m('a^2 = c^2 - b^2')}.`,
      steps: [`${m(`a^2 = ${c}^2 - ${b}^2 = ${c * c} - ${b * b} = ${a * a}`)}.`, `${m(`a = \\sqrt{${a * a}} = ${a}${L}`)}.`],
    }
  }
  return {
    ...input(c, `c = ${c}${L}`),
    prompt: `Find the length of the hypotenuse ${m('c')} in ${m(L.trim())}.`,
    display: '',
    diagram: { type: 'right-triangle', legA: len(a, u), legB: len(b, u), hyp: 'c = ?' },
    hint: `Use the Pythagorean theorem ${m('a^2 + b^2 = c^2')}.`,
    steps: [`${m(`c^2 = ${a}^2 + ${b}^2 = ${a * a} + ${b * b} = ${c * c}`)}.`, `Take the square root: ${m(`c = \\sqrt{${c * c}} = ${c}${L}`)}.`],
  }
}

function volume(d: Difficulty): Gen {
  const u = pickUnit()
  const V = uV(u)
  if (d === 'easy') {
    const s = rand(2, 6)
    return {
      ...input(s ** 3, `${s ** 3}${V}`),
      prompt: `Find the volume of the cube in ${m(V.trim())}.`,
      display: '',
      diagram: { type: 'prism', length: len(s, u), width: len(s, u), height: len(s, u) },
      hint: `A cube has equal edges, so ${m('V = s^3')}, measured in cubic units.`,
      steps: [`${m(`V = s \\times s \\times s`)}.`, `${m(`V = ${s} \\times ${s} \\times ${s} = ${s ** 3}${V}`)}.`],
    }
  }
  const l = rand(3, 10)
  const w = rand(2, 8)
  const h = rand(2, 9)
  if (d === 'medium') {
    return {
      ...input(l * w * h, `${l * w * h}${V}`),
      prompt: `Find the volume of the rectangular prism in ${m(V.trim())}.`,
      display: '',
      diagram: { type: 'prism', length: len(l, u), width: len(w, u), height: len(h, u) },
      hint: `Volume of a box is ${m('V = l \\times w \\times h')}.`,
      steps: [`${m(`V = ${l} \\times ${w} \\times ${h}`)}.`, `${m(`V = ${l * w} \\times ${h} = ${l * w * h}${V}`)}.`],
    }
  }
  return {
    ...input(h, `h = ${h}${uL(u)}`),
    prompt: `The prism has volume ${m(`${l * w * h}${V}`)}. Find its height ${m('h')} in ${m(uL(u).trim())}.`,
    display: '',
    diagram: { type: 'prism', length: len(l, u), width: len(w, u), height: 'h = ?' },
    hint: `Rearrange ${m('V = l w h')} to ${m('h = \\frac{V}{l w}')}.`,
    steps: [`Base area: ${m(`l w = ${l} \\times ${w} = ${l * w}${uA(u)}`)}.`, `${m(`h = \\frac{${l * w * h}${V}}{${l * w}${uA(u)}} = ${h}${uL(u)}`)}.`],
  }
}

function angles(d: Difficulty): Gen {
  if (d === 'easy') {
    const a = rand(15, 75)
    return {
      ...input(90 - a, `${90 - a}^\\circ`),
      prompt: 'Find the missing angle in the right triangle, in degrees.',
      display: '',
      diagram: { type: 'triangle', angles: ['90°', `${a}°`, '?'], right: true },
      hint: `The angles of a triangle add to ${m('180^\\circ')}, and the right angle uses ${m('90^\\circ')} of that.`,
      steps: [`${m(`x = 180^\\circ - 90^\\circ - ${a}^\\circ`)}.`, `${m(`x = ${90 - a}^\\circ`)}.`],
    }
  }
  if (d === 'medium') {
    const a = rand(30, 80)
    const b = rand(30, 150 - a)
    const c = 180 - a - b
    return {
      ...input(c, `${c}^\\circ`),
      prompt: 'Find the missing angle of the triangle, in degrees.',
      display: '',
      diagram: { type: 'triangle', angles: [`${a}°`, `${b}°`, '?'] },
      hint: `Interior angles of any triangle add to ${m('180^\\circ')}.`,
      steps: [`${m(`x = 180^\\circ - ${a}^\\circ - ${b}^\\circ`)}.`, `${m(`x = ${c}^\\circ`)}.`],
    }
  }
  const apex = 2 * rand(10, 60)
  const base = (180 - apex) / 2
  return {
    ...input(base, `${base}^\\circ`),
    prompt: `An isosceles triangle has a top angle of ${m(`${apex}^\\circ`)}. Find one base angle, in degrees.`,
    display: '',
    diagram: { type: 'triangle', angles: ['?', '?', `${apex}°`], isosceles: true },
    hint: `The two base angles of an isosceles triangle are equal. Subtract the top angle from ${m('180^\\circ')} and split the rest.`,
    steps: [`${m(`180^\\circ - ${apex}^\\circ = ${180 - apex}^\\circ`)} for both base angles.`, `${m(`${180 - apex}^\\circ \\div 2 = ${base}^\\circ`)}.`],
  }
}

/* ================= Trigonometry ================= */

const SPECIAL: { deg: number; rad: string; sin: string; cos: string; tan: string }[] = [
  { deg: 0, rad: '0', sin: '0', cos: '1', tan: '0' },
  { deg: 30, rad: '\\frac{\\pi}{6}', sin: '\\frac{1}{2}', cos: '\\frac{\\sqrt{3}}{2}', tan: '\\frac{\\sqrt{3}}{3}' },
  { deg: 45, rad: '\\frac{\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '\\frac{\\sqrt{2}}{2}', tan: '1' },
  { deg: 60, rad: '\\frac{\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '\\frac{1}{2}', tan: '\\sqrt{3}' },
  { deg: 90, rad: '\\frac{\\pi}{2}', sin: '1', cos: '0', tan: '\\text{undefined}' },
  { deg: 120, rad: '\\frac{2\\pi}{3}', sin: '\\frac{\\sqrt{3}}{2}', cos: '-\\frac{1}{2}', tan: '-\\sqrt{3}' },
  { deg: 135, rad: '\\frac{3\\pi}{4}', sin: '\\frac{\\sqrt{2}}{2}', cos: '-\\frac{\\sqrt{2}}{2}', tan: '-1' },
  { deg: 150, rad: '\\frac{5\\pi}{6}', sin: '\\frac{1}{2}', cos: '-\\frac{\\sqrt{3}}{2}', tan: '-\\frac{\\sqrt{3}}{3}' },
  { deg: 180, rad: '\\pi', sin: '0', cos: '-1', tan: '0' },
]
const TRIG_VALUES = Array.from(new Set(SPECIAL.flatMap((s) => [s.sin, s.cos, s.tan]).filter((v) => v !== '\\text{undefined}')))

function unitCircle(d: Difficulty): Gen {
  const fn = d === 'hard' ? 'tan' : pick(['sin', 'cos'] as const)
  const pool = by(d, SPECIAL.slice(0, 5), SPECIAL, SPECIAL.filter((s) => s.deg !== 90))
  const angle = pick(pool)
  const correct = angle[fn]
  const { choices, answerIndex } = shuffleChoices(correct, TRIG_VALUES)
  const rule = { sin: 'Sine is the y-coordinate', cos: 'Cosine is the x-coordinate', tan: 'Tangent is y divided by x' }[fn]
  return {
    kind: 'choice',
    prompt: 'Find the exact value using the unit circle.',
    display: `\\${fn}\\left(${angle.deg}^\\circ\\right)`,
    choices,
    answerIndex,
    diagram: { type: 'unit-circle', degrees: angle.deg },
    hint: `The point at angle ${m('\\theta')} is ${m('(\\cos\\theta,\\ \\sin\\theta)')}. ${rule}.`,
    steps: [
      `The point on the unit circle at ${m(`${angle.deg}^\\circ`)} is ${m(`\\left(${angle.cos},\\ ${angle.sin}\\right)`)}.`,
      `${rule}, so ${m(`\\${fn}\\left(${angle.deg}^\\circ\\right) = ${correct}`)}.`,
    ],
  }
}

const RATIO_RULE = {
  sin: '\\frac{\\text{opposite}}{\\text{hypotenuse}}',
  cos: '\\frac{\\text{adjacent}}{\\text{hypotenuse}}',
  tan: '\\frac{\\text{opposite}}{\\text{adjacent}}',
}

function ratios(d: Difficulty): Gen {
  const [a, b, c] = pick(d === 'easy' ? TRIPLES.slice(0, 2) : TRIPLES)
  if (d === 'hard') {
    return {
      ...input(a),
      prompt: `In the right triangle, ${m(`\\sin(\\theta) = ${fracTex(a, c)}`)} and the hypotenuse is ${m(`${c}`)}. Find the side opposite ${m('\\theta')}.`,
      display: '',
      diagram: { type: 'right-triangle', legA: '?', legB: `${b}`, hyp: `${c}`, showAngle: true },
      hint: `${m(`\\sin(\\theta) = ${RATIO_RULE.sin}`)}, so opposite = hypotenuse × sine.`,
      steps: [`${m(`\\text{opposite} = ${c} \\times ${fracTex(a, c)}`)}.`, `${m(`\\text{opposite} = ${a}`)}.`],
    }
  }
  const fn = d === 'easy' ? pick(['sin', 'cos'] as const) : pick(['sin', 'cos', 'tan'] as const)
  const ratio = { sin: [a, c], cos: [b, c], tan: [a, b] }[fn]
  const correct = fracTex(ratio[0], ratio[1])
  const { choices, answerIndex } = shuffleChoices(correct, [fracTex(b, c), fracTex(a, c), fracTex(a, b), fracTex(b, a), fracTex(c, a)])
  return {
    kind: 'choice',
    prompt: `In the right triangle, the side opposite ${m('\\theta')} is ${m(`${a}`)}, the adjacent side is ${m(`${b}`)}, and the hypotenuse is ${m(`${c}`)}. Find the ratio below.`,
    display: `\\${fn}(\\theta)`,
    choices,
    answerIndex,
    diagram: { type: 'right-triangle', legA: `${a}`, legB: `${b}`, hyp: `${c}`, showAngle: true },
    hint: `Remember SOH-CAH-TOA: ${m(`\\${fn}(\\theta) = ${RATIO_RULE[fn]}`)}.`,
    steps: [`${m(`\\${fn}(\\theta) = ${RATIO_RULE[fn]}`)}.`, `${m(`\\${fn}(\\theta) = \\frac{${ratio[0]}}{${ratio[1]}} = ${correct}`)}.`],
  }
}

function radians(d: Difficulty): Gen {
  const angle = pick(by(d, SPECIAL.slice(1, 5), SPECIAL.slice(1), SPECIAL.slice(1)))
  if (d === 'hard') {
    return {
      ...input(angle.deg, `${angle.deg}^\\circ`),
      prompt: 'Convert the angle from radians to degrees. Type just the number.',
      display: angle.rad,
      diagram: { type: 'unit-circle', degrees: angle.deg },
      hint: `Multiply by ${m('\\frac{180^\\circ}{\\pi}')}.`,
      steps: [`${m(`${angle.rad} \\times \\frac{180^\\circ}{\\pi}`)}.`, `The ${m('\\pi')} cancels: ${m(`${angle.deg}^\\circ`)}.`],
    }
  }
  const { choices, answerIndex } = shuffleChoices(
    angle.rad,
    SPECIAL.filter((s) => s.deg !== 0).map((s) => s.rad),
  )
  return {
    kind: 'choice',
    prompt: 'Convert the angle from degrees to radians.',
    display: `${angle.deg}^\\circ`,
    choices,
    answerIndex,
    diagram: { type: 'unit-circle', degrees: angle.deg },
    hint: `Multiply by ${m('\\frac{\\pi}{180^\\circ}')}.`,
    steps: [`${m(`${angle.deg}^\\circ \\times \\frac{\\pi}{180^\\circ} = \\frac{${angle.deg}\\pi}{180}`)}.`, `Simplify: ${m(angle.rad)}.`],
  }
}

/* ================= Pre-Calculus ================= */

function functions(d: Difficulty): Gen {
  if (d === 'hard') {
    const a = rand(2, 5)
    const b = rand(-6, 6)
    const c = rand(1, 4)
    const x = rand(-3, 3)
    const inner = x * x + c
    const v = a * inner + b
    return {
      ...input(v),
      prompt: `Given ${m(`f(x) = ${a}x ${signed(b)}`)} and ${m(`g(x) = x^2 + ${c}`)}, evaluate the composition.`,
      display: `(f \\circ g)(${x})`,
      hint: `Work inside-out: compute ${m(`g(${x})`)} first, then plug the result into ${m('f')}.`,
      steps: [`${m(`g(${x}) = (${x})^2 + ${c} = ${inner}`)}.`, `${m(`f(${inner}) = ${a} \\cdot ${inner} ${signed(b)} = ${v}`)}.`],
    }
  }
  const a = nonZero(-4, 5)
  const b = rand(-10, 10)
  const x = rand(-4, 4)
  const pow = d === 'easy' ? 1 : 2
  const v = a * x ** pow + b
  return {
    ...input(v),
    prompt: `Evaluate ${m(`f(${x})`)} for the function below.`,
    display: `f(x) = ${polyTex([[a, pow], [b, 0]])}`,
    hint: `Replace every ${m('x')} with ${m(`(${x})`)}${pow === 2 ? ', and square before multiplying' : ''}.`,
    steps: [`${m(`f(${x}) = ${a}(${x})${pow === 2 ? '^2' : ''} ${signed(b)}`)}.`, `${m(`= ${a * x ** pow} ${signed(b)} = ${v}`)}.`],
  }
}

function exponents(d: Difficulty): Gen {
  const base = pick([2, 3, 5])
  const n = rand(2, base === 2 ? 6 : 4)
  const y = base ** n
  if (d === 'easy') {
    return {
      ...input(y),
      prompt: 'Evaluate the power.',
      display: `${base}^{${n}}`,
      hint: `${m(`${base}^{${n}}`)} means ${m(`${base}`)} multiplied by itself ${m(`${n}`)} times.`,
      steps: [`${m(`${base}^{${n}} = ${Array(n).fill(base).join(' \\times ')}`)}.`, `${m(`= ${y}`)}.`],
    }
  }
  if (d === 'medium') {
    return {
      ...input(n, `x = ${n}`),
      prompt: `Solve for ${m('x')}.`,
      display: `${base}^{x} = ${y}`,
      hint: `Write ${m(`${y}`)} as a power of ${m(`${base}`)}.`,
      steps: [`${m(`${y} = ${base}^{${n}}`)}.`, `Same base, so the exponents match: ${m(`x = ${n}`)}.`],
    }
  }
  const k = nonZero(-3, 3)
  return {
    ...input(n - k, `x = ${n - k}`),
    prompt: `Solve for ${m('x')}.`,
    display: `${base}^{x ${signed(k)}} = ${y}`,
    hint: `Write ${m(`${y}`)} as a power of ${m(`${base}`)}, then set the exponents equal.`,
    steps: [`${m(`${y} = ${base}^{${n}}`)}, so ${m(`x ${signed(k)} = ${n}`)}.`, `${m(`x = ${n - k}`)}.`],
  }
}

function logarithms(d: Difficulty): Gen {
  if (d === 'hard') {
    const base = pick([2, 3])
    const p = rand(1, 3)
    const q = rand(1, 3)
    return {
      ...input(p + q),
      prompt: 'Evaluate using the product rule for logarithms.',
      display: `\\log_{${base}} ${base ** p} + \\log_{${base}} ${base ** q}`,
      hint: `${m('\\log_b M + \\log_b N = \\log_b (MN)')}, or evaluate each log separately.`,
      steps: [`${m(`\\log_{${base}} ${base ** p} = ${p}`)} and ${m(`\\log_{${base}} ${base ** q} = ${q}`)}.`, `${m(`${p} + ${q} = ${p + q}`)}.`],
    }
  }
  const base = d === 'easy' ? pick([2, 10]) : pick([2, 3, 5, 10])
  const n = d === 'easy' ? rand(1, base === 2 ? 4 : 3) : rand(base === 10 ? 1 : 2, base === 2 ? 7 : 4)
  return {
    ...input(n),
    prompt: 'Evaluate the logarithm.',
    display: `\\log_{${base}} ${base ** n}`,
    hint: `Ask: ${m(`${base}`)} raised to what power gives ${m(`${base ** n}`)}?`,
    steps: [`${m(`\\log_{${base}} y = k`)} means ${m(`${base}^k = y`)}.`, `Since ${m(`${base}^{${n}} = ${base ** n}`)}, the answer is ${m(`${n}`)}.`],
  }
}

/* ================= Calculus ================= */

function derivatives(d: Difficulty): Gen {
  const a = rand(2, 6)
  const n = rand(2, 4)
  if (d === 'easy') {
    const correct = polyTex([[a * n, n - 1]])
    const { choices, answerIndex } = shuffleChoices(correct, [polyTex([[a, n - 1]]), polyTex([[a * n, n]]), polyTex([[a * (n - 1), n - 1]]), polyTex([[a * n, n + 1]])])
    return {
      kind: 'choice',
      prompt: `Find the derivative ${m("f'(x)")}.`,
      display: `f(x) = ${polyTex([[a, n]])}`,
      choices,
      answerIndex,
      diagram: { type: 'graph', fn: (x) => a * x ** n, label: `f(x) = ${a}x^${n}`, xMin: -2, xMax: 2 },
      hint: `Power rule: ${m('\\frac{d}{dx} x^n = n x^{n-1}')}.`,
      steps: [`Bring the exponent down and multiply: ${m(`${n} \\cdot ${a} = ${a * n}`)}.`, `Lower the exponent by one: ${m(`f'(x) = ${correct}`)}.`],
    }
  }
  const b = nonZero(-5, 5)
  const c = d === 'hard' ? nonZero(-6, 6) : 0
  const terms: [number, number][] = d === 'hard' ? [[a, 3], [b, 2], [c, 1]] : [[a, n], [b, 1]]
  const deriv = terms.map(([k, p]) => [k * p, p - 1] as [number, number])
  const correct = polyTex(deriv)
  const { choices, answerIndex } = shuffleChoices(correct, [
    polyTex(terms.map(([k, p]) => [k, p - 1])),
    polyTex(terms.map(([k, p]) => [k * p, p])),
    polyTex(deriv.slice(0, -1)),
    polyTex(deriv.map(([k, p], i) => [i === 0 ? k + 1 : k, p])),
  ])
  const f = (x: number) => terms.reduce((s, [k, p]) => s + k * x ** p, 0)
  return {
    kind: 'choice',
    prompt: `Find the derivative ${m("f'(x)")}.`,
    display: `f(x) = ${polyTex(terms)}`,
    choices,
    answerIndex,
    diagram: { type: 'graph', fn: f, label: 'f(x)', xMin: -2, xMax: 2 },
    hint: 'Differentiate each term on its own with the power rule, then add the results.',
    steps: [
      `Apply ${m('\\frac{d}{dx} kx^n = knx^{n-1}')} to each term.`,
      `${m(`f'(x) = ${correct}`)}.`,
    ],
  }
}

function tangents(d: Difficulty): Gen {
  const x0 = rand(-2, 2)
  if (d === 'easy') {
    const b = rand(-3, 3)
    const slope = 2 * x0
    return {
      ...input(slope),
      prompt: `Find the slope of the tangent line at ${m(`x = ${x0}`)}, that is, ${m(`f'(${x0})`)}.`,
      display: `f(x) = ${polyTex([[1, 2], [b, 0]])}`,
      diagram: { type: 'graph', fn: (x) => x * x + b, label: 'f(x)', xMin: -3, xMax: 3, tangentAt: x0, tangentSlope: slope },
      hint: `${m("f'(x) = 2x")}. Constants have a derivative of zero.`,
      steps: [`${m("f'(x) = 2x")}.`, `${m(`f'(${x0}) = 2(${x0}) = ${slope}`)}.`],
    }
  }
  if (d === 'hard') {
    const b = rand(-4, 4)
    const slope = 3 * x0 * x0 + b
    return {
      ...input(slope),
      prompt: `Find the slope of the tangent line at ${m(`x = ${x0}`)}, that is, ${m(`f'(${x0})`)}.`,
      display: `f(x) = ${polyTex([[1, 3], [b, 1]])}`,
      diagram: { type: 'graph', fn: (x) => x ** 3 + b * x, label: 'f(x)', xMin: -3, xMax: 3, tangentAt: x0, tangentSlope: slope },
      hint: `Differentiate first, then substitute ${m(`x = ${x0}`)}.`,
      steps: [`${m(`f'(x) = ${polyTex([[3, 2], [b, 0]])}`)}.`, `${m(`f'(${x0}) = 3(${x0})^2 ${signed(b)} = ${slope}`)}.`],
    }
  }
  const a = nonZero(-3, 3)
  const b = rand(-4, 4)
  const slope = 2 * a * x0 + b
  return {
    ...input(slope),
    prompt: `Find the slope of the tangent line at ${m(`x = ${x0}`)}, that is, ${m(`f'(${x0})`)}.`,
    display: `f(x) = ${polyTex([[a, 2], [b, 1]])}`,
    diagram: { type: 'graph', fn: (x) => a * x * x + b * x, label: 'f(x)', xMin: -4, xMax: 4, tangentAt: x0, tangentSlope: slope },
    hint: `Differentiate first, then substitute ${m(`x = ${x0}`)}.`,
    steps: [`${m(`f'(x) = ${polyTex([[2 * a, 1], [b, 0]])}`)}.`, `${m(`f'(${x0}) = ${2 * a}(${x0}) ${signed(b)} = ${slope}`)}.`],
  }
}

function integrals(d: Difficulty): Gen {
  const k = rand(1, d === 'hard' ? 3 : 4)
  if (d === 'easy') {
    const c = rand(2, 6)
    return {
      ...input(c * k),
      prompt: 'Evaluate the definite integral (the shaded area).',
      display: `\\int_0^{${k}} ${c} \\, dx`,
      diagram: { type: 'graph', fn: () => c, label: `y = ${c}`, xMin: -1, xMax: k + 1, shade: [0, k] },
      hint: `The shaded region is a rectangle with height ${m(`${c}`)} and width ${m(`${k}`)}.`,
      steps: [`${m(`\\int ${c}\\,dx = ${c}x`)}.`, `${m(`\\left[${c}x\\right]_0^{${k}} = ${c * k} - 0 = ${c * k}`)}.`],
    }
  }
  if (d === 'hard') {
    return {
      ...input(k ** 3),
      prompt: 'Evaluate the definite integral (the shaded area).',
      display: `\\int_0^{${k}} 3x^2 \\, dx`,
      diagram: { type: 'graph', fn: (x) => 3 * x * x, label: 'y = 3x²', xMin: -1, xMax: k + 1, shade: [0, k] },
      hint: `An antiderivative of ${m('3x^2')} is ${m('x^3')}.`,
      steps: [`${m('\\int 3x^2\\,dx = x^3')}.`, `${m(`\\left[x^3\\right]_0^{${k}} = ${k ** 3} - 0 = ${k ** 3}`)}.`],
    }
  }
  const a = rand(1, 4) * 2
  const v = (a * k * k) / 2
  return {
    ...input(v),
    prompt: 'Evaluate the definite integral (the shaded area).',
    display: `\\int_0^{${k}} ${a}x \\, dx`,
    diagram: { type: 'graph', fn: (x) => a * x, label: `y = ${a}x`, xMin: -1, xMax: k + 1, shade: [0, k] },
    hint: `An antiderivative of ${m(`${a}x`)} is ${m(`${coef(a / 2)}x^2`)}.`,
    steps: [`${m(`\\int ${a}x\\,dx = ${coef(a / 2)}x^2`)}.`, `${m(`\\left[${coef(a / 2)}x^2\\right]_0^{${k}} = ${a / 2} \\cdot ${k * k} - 0 = ${v}`)}.`],
  }
}

/* ================= Registry ================= */

export type Subtopic = { id: string; label: string; gen: (d: Difficulty) => Gen }

export const SUBTOPICS: Record<Topic, Subtopic[]> = {
  arithmetic: [
    { id: 'addition', label: 'Addition', gen: addition },
    { id: 'subtraction', label: 'Subtraction', gen: subtraction },
    { id: 'multiplication', label: 'Multiplication', gen: multiplication },
    { id: 'division', label: 'Division', gen: division },
    { id: 'fractions', label: 'Fractions', gen: fractions },
  ],
  algebra: [
    { id: 'one-step', label: 'One-Step Equations', gen: oneStep },
    { id: 'two-step', label: 'Two-Step Equations', gen: twoStep },
    { id: 'expressions', label: 'Evaluating Expressions', gen: expressions },
    { id: 'quadratics', label: 'Quadratics', gen: quadratics },
  ],
  geometry: [
    { id: 'area', label: 'Area & Perimeter', gen: area },
    { id: 'circles', label: 'Circles', gen: circles },
    { id: 'pythagorean', label: 'Pythagorean Theorem', gen: pythagorean },
    { id: 'volume', label: 'Volume', gen: volume },
    { id: 'angles', label: 'Angles', gen: angles },
  ],
  trigonometry: [
    { id: 'unit-circle', label: 'Unit Circle', gen: unitCircle },
    { id: 'ratios', label: 'SOH-CAH-TOA', gen: ratios },
    { id: 'radians', label: 'Radians', gen: radians },
  ],
  precalculus: [
    { id: 'functions', label: 'Functions', gen: functions },
    { id: 'exponents', label: 'Exponents', gen: exponents },
    { id: 'logarithms', label: 'Logarithms', gen: logarithms },
  ],
  calculus: [
    { id: 'derivatives', label: 'Derivatives', gen: derivatives },
    { id: 'tangents', label: 'Tangent Lines', gen: tangents },
    { id: 'integrals', label: 'Integrals', gen: integrals },
  ],
}

export const DEFAULT_SUBTOPICS = Object.fromEntries(Object.entries(SUBTOPICS).map(([t, list]) => [t, list[0].id])) as Record<Topic, string>

export function getSubtopic(topic: Topic, id: string) {
  return SUBTOPICS[topic].find((s) => s.id === id) ?? SUBTOPICS[topic][0]
}

export function generateProblem(topic: Topic, subtopic: string, difficulty: Difficulty): Problem {
  const sub = getSubtopic(topic, subtopic)
  return { ...sub.gen(difficulty), topic, subtopic: sub.id, difficulty } as Problem
}

function parseNumber(raw: string): number | null {
  const s = raw
    .trim()
    .replace(/\s+/g, '')
    .replace(/^[a-z]=/i, '')
    .replace('−', '-')
    .replace(/(°|deg(rees)?|(sq)?(cm|mm|km|m|units?)(\^?[23²³])?)$/i, '')
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/)
  if (frac) {
    const d = Number(frac[2])
    return d === 0 ? null : Number(frac[1]) / d
  }
  const n = Number(s)
  return s !== '' && Number.isFinite(n) ? n : null
}

export function checkAnswer(problem: Problem, value: number | string): boolean {
  if (problem.kind === 'choice') return value === problem.answerIndex
  const n = parseNumber(String(value))
  return n !== null && Math.abs(n - problem.answer) < 1e-6
}

export function correctAnswerLatex(problem: Problem) {
  return problem.kind === 'choice' ? problem.choices[problem.answerIndex] : problem.answerTex
}

export function problemKey(p: Problem) {
  return `${p.subtopic}|${p.prompt}|${p.display}`
}
