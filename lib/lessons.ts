export type Lesson = {
  /** "Did you know?" history or real-world fact. Inline math in \( \). */
  fact: string
  /** Two short lines explaining the idea. */
  explain: [string, string]
  /** Worked example: block LaTeX problem and its solution lines. */
  example: { problem: string; solution: string }
}

export const LESSONS: Record<string, Lesson> = {
  addition: {
    fact: 'The plus sign "+" comes from the Latin word "et", meaning "and". Scribes wrote it so often that it shrank into a little cross around the 1400s.',
    explain: ['Adding means putting two amounts together to find the total.', 'For bigger numbers, add the ones column first, then the tens, carrying any extra 10 to the next column.'],
    example: { problem: '47 + 28', solution: '7 + 8 = 15, write 5 carry 1. Then 4 + 2 + 1 = 7. Answer: 75.' },
  },
  subtraction: {
    fact: 'Subtraction is the oldest way to measure change: Babylonian clay tablets from 1800 BC show scribes subtracting to track grain stores.',
    explain: ['Subtracting finds how much is left, or the difference between two numbers.', 'Work right to left. If the top digit is smaller, borrow 10 from the next column.'],
    example: { problem: '62 - 38', solution: '2 is smaller than 8, so borrow: 12 - 8 = 4. Then 5 - 3 = 2. Answer: 24.' },
  },
  multiplication: {
    fact: 'The "×" sign was introduced by English mathematician William Oughtred in 1631. Before that, people just wrote the word "times".',
    explain: ['Multiplying is repeated addition: \\(4 \\times 3\\) means four groups of three.', 'For bigger numbers, split one factor into easy pieces and add the results.'],
    example: { problem: '14 \\times 6', solution: '10 × 6 = 60 and 4 × 6 = 24. Add: 60 + 24 = 84.' },
  },
  division: {
    fact: 'Dividing a pizza evenly is division in action. The ÷ symbol, called an obelus, was first used for division in 1659 by Johann Rahn.',
    explain: ['Dividing splits a number into equal groups.', 'Think of it as multiplication backwards: what times the divisor gives the total?'],
    example: { problem: '56 \\div 7', solution: 'Ask 7 × ? = 56. Since 7 × 8 = 56, the answer is 8.' },
  },
  fractions: {
    fact: 'Ancient Egyptians wrote almost every fraction as a sum of unit fractions like \\(\\frac{1}{2} + \\frac{1}{4}\\). The Rhind Papyrus, from about 1550 BC, is full of them.',
    explain: ['A fraction is a part of a whole: the bottom says how many equal parts, the top says how many you have.', 'To add fractions, give them the same bottom number first. To multiply, go straight across.'],
    example: { problem: '\\frac{1}{2} + \\frac{1}{3}', solution: 'Common bottom of 6: 3/6 + 2/6 = 5/6.' },
  },
  'one-step': {
    fact: 'The word "algebra" comes from the Arabic "al-jabr", meaning "restoring broken parts", from a book written around 820 AD by al-Khwarizmi.',
    explain: ['An equation is a balance: whatever you do to one side, do to the other.', 'Undo the single operation on \\(x\\) with its opposite to get \\(x\\) alone.'],
    example: { problem: 'x + 9 = 15', solution: 'Subtract 9 from both sides: x = 15 - 9 = 6.' },
  },
  'two-step': {
    fact: 'Spreadsheets and phone plans are two-step equations in disguise: a fixed fee plus a cost per unit, like total = 5x + 20.',
    explain: ['Two operations are wrapped around \\(x\\), so unwrap them in reverse order.', 'Undo addition or subtraction first, then undo multiplication or division.'],
    example: { problem: '3x + 4 = 19', solution: 'Subtract 4: 3x = 15. Divide by 3: x = 5.' },
  },
  expressions: {
    fact: 'Using letters for unknown numbers became popular thanks to François Viète in the 1590s. Descartes later made \\(x\\) the go-to letter.',
    explain: ['An expression is a recipe; evaluating it means plugging in a value for the variable.', 'Replace each variable, then follow the order of operations: powers, then multiply, then add.'],
    example: { problem: '4x - 3 \\text{ when } x = 5', solution: '4(5) - 3 = 20 - 3 = 17.' },
  },
  quadratics: {
    fact: 'When you throw a ball, its path is a parabola, the shape of a quadratic. Babylonians solved quadratic problems nearly 4,000 years ago.',
    explain: ['A quadratic has an \\(x^2\\) term, so it usually has two solutions.', 'Factor it into two brackets, then set each bracket equal to zero.'],
    example: { problem: 'x^2 - 5x + 6 = 0', solution: '(x - 2)(x - 3) = 0, so x = 2 or x = 3.' },
  },
  area: {
    fact: '"Geometry" means "earth measuring". Egyptians invented it to redraw farm boundaries after the Nile flooded each year.',
    explain: ['Area is the space inside a shape; perimeter is the distance around it.', 'Rectangle area is width × height. A triangle is half of a rectangle, so it is ½ × base × height.'],
    example: { problem: '\\text{Rectangle } 6\\text{ cm} \\times 4\\text{ cm}', solution: 'Area = 6 × 4 = 24 cm². Perimeter = 2(6) + 2(4) = 20 cm.' },
  },
  circles: {
    fact: '\\(\\pi\\) has been calculated to over 100 trillion digits, yet NASA uses only about 15 digits to navigate spacecraft.',
    explain: ['Every circle has the same ratio of circumference to diameter: that ratio is \\(\\pi \\approx 3.14\\).', 'Circumference is \\(2\\pi r\\) (a length, like cm) and area is \\(\\pi r^2\\) (square units, like cm²).'],
    example: { problem: 'r = 5\\text{ cm}', solution: 'C = 2π(5) = 10π cm and A = π(5²) = 25π cm².' },
  },
  volume: {
    fact: 'Archimedes supposedly shouted "Eureka!" in his bath when he realized he could measure the volume of a crown by how much water it pushed out.',
    explain: ['Volume is how much space a 3D shape fills, measured in cubic units like cm³.', 'For a box, multiply length × width × height. A cube is a box with all three equal.'],
    example: { problem: '5\\text{ cm} \\times 3\\text{ cm} \\times 2\\text{ cm}', solution: 'V = 5 × 3 × 2 = 30 cm³.' },
  },
  angles: {
    fact: 'We split a full turn into 360° because ancient Babylonians counted in 60s and a year has roughly 360 days.',
    explain: ['The three inside angles of any triangle always add up to 180°.', 'To find a missing angle, subtract the angles you know from 180°.'],
    example: { problem: '50^\\circ + 70^\\circ + x = 180^\\circ', solution: 'x = 180° − 50° − 70° = 60°.' },
  },
  pythagorean: {
    fact: 'Builders in ancient Egypt may have used a rope with 12 evenly spaced knots, pulled into a 3-4-5 triangle, to make perfect right angles.',
    explain: ['In a right triangle, the two short sides squared add up to the long side squared.', 'Use \\(a^2 + b^2 = c^2\\), where \\(c\\) is the hypotenuse across from the right angle.'],
    example: { problem: 'a = 6\\text{ cm},\\ b = 8\\text{ cm}', solution: 'c² = 36 + 64 = 100, so c = 10 cm.' },
  },
  'unit-circle': {
    fact: 'Your phone uses sine and cosine every time it rotates the screen, and game engines use them to spin every character.',
    explain: ['The unit circle has radius 1. Any angle lands on a point \\((\\cos\\theta, \\sin\\theta)\\).', 'Cosine is the x-coordinate, sine is the y-coordinate, and tangent is y ÷ x.'],
    example: { problem: '\\cos(60^\\circ)', solution: 'The point at 60° is (1/2, √3/2). Cosine is the x-value: 1/2.' },
  },
  ratios: {
    fact: 'Ancient astronomers like Hipparchus built trig tables around 150 BC to measure distances to the Moon without leaving Earth.',
    explain: ['SOH-CAH-TOA: Sine = Opposite/Hypotenuse, Cosine = Adjacent/Hypotenuse, Tangent = Opposite/Adjacent.', 'Always label the sides from the point of view of the angle \\(\\theta\\).'],
    example: { problem: '\\text{opp} = 3,\\ \\text{hyp} = 5', solution: 'sin θ = opposite / hypotenuse = 3/5.' },
  },
  radians: {
    fact: 'A radian is the angle you get when you wrap one radius along the edge of a circle. A full turn is about 6.28 radians, which is \\(2\\pi\\).',
    explain: ['180° is the same as \\(\\pi\\) radians.', 'Degrees to radians: multiply by \\(\\frac{\\pi}{180}\\). Radians to degrees: multiply by \\(\\frac{180}{\\pi}\\).'],
    example: { problem: '90^\\circ', solution: '90 × π/180 = π/2 radians.' },
  },
  functions: {
    fact: 'Leonhard Euler introduced the \\(f(x)\\) notation in 1734. It is now used in everything from physics to spreadsheet formulas.',
    explain: ['A function is a machine: put in \\(x\\), get out exactly one value \\(f(x)\\).', 'To evaluate, replace every \\(x\\) with the input, then simplify.'],
    example: { problem: 'f(x) = 2x + 1,\\ f(4)', solution: 'f(4) = 2(4) + 1 = 9.' },
  },
  exponents: {
    fact: 'Legend says a king offered a chess inventor one grain of rice, doubled on each square. Square 64 alone would hold \\(2^{63}\\) grains, more rice than exists on Earth.',
    explain: ['An exponent counts repeated multiplication: \\(2^4 = 2 \\times 2 \\times 2 \\times 2\\).', 'To solve \\(b^x = y\\), rewrite \\(y\\) as a power of \\(b\\) and match the exponents.'],
    example: { problem: '3^x = 81', solution: '81 = 3⁴, so x = 4.' },
  },
  logarithms: {
    fact: 'John Napier invented logarithms in 1614 so astronomers could turn huge multiplications into simple additions. The Richter scale for earthquakes is logarithmic.',
    explain: ['A logarithm answers the question: what power do I raise the base to?', '\\(\\log_b y = k\\) means exactly the same as \\(b^k = y\\).'],
    example: { problem: '\\log_2 32', solution: '2⁵ = 32, so log₂ 32 = 5.' },
  },
  derivatives: {
    fact: 'Isaac Newton and Gottfried Leibniz invented calculus independently in the 1600s and argued for decades over who did it first.',
    explain: ['A derivative measures how fast a function is changing at each point.', 'Power rule: bring the exponent down in front, then lower the exponent by one.'],
    example: { problem: 'f(x) = 5x^3', solution: "f'(x) = 3 × 5x² = 15x²." },
  },
  tangents: {
    fact: "A car's speedometer shows a derivative: the slope of the distance-time graph at that exact instant.",
    explain: ['A tangent line just touches the curve at one point and matches its steepness there.', "Its slope is the derivative at that point: find \\(f'(x)\\), then plug in the x-value."],
    example: { problem: 'f(x) = x^2,\\ x = 3', solution: "f'(x) = 2x, so f'(3) = 6." },
  },
  'indefinite-integrals': {
    fact: 'The "+ C" that ends every indefinite integral is called the constant of integration. Leaving it out is the most-losing-point mistake in calculus class.',
    explain: ['An indefinite integral reverses the derivative: it answers "what function has this as its derivative?"', 'Because derivatives of constants vanish, the answer is a family of functions, so always finish with "+ C".'],
    example: { problem: '\\int 3x^2 \\, dx', solution: 'Raise the power and divide: x³ + C.' },
  },
  'definite-integrals': {
    fact: 'Archimedes found the area under a parabola around 250 BC by stacking infinitely many triangles, an early form of integration.',
    explain: ['A definite integral measures the area under a curve between two x-values.', 'Find an antiderivative, plug in the top limit, then subtract the value at the bottom limit.'],
    example: { problem: '\\int_0^2 4x\\,dx', solution: 'Antiderivative 2x². Then 2(2²) - 2(0²) = 8.' },
  },
}
