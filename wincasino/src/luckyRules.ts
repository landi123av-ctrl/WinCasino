export const SYMBOLS = [
  'Cherries', 'Bell', 'Seven', 'Lemon', 'Grapes', 'Diamond',
  'Horseshoe', 'Bar', 'Star', 'Watermelon', 'Clover', 'Crown',
]

export const PAYLINES = [
  { name: 'Center', rows: [1, 1, 1, 1], minimum: 2 },
  { name: 'Top', rows: [0, 0, 0, 0], minimum: 3 },
  { name: 'Bottom', rows: [2, 2, 2, 2], minimum: 3 },
  { name: 'Down zigzag', rows: [0, 1, 2, 1], minimum: 3 },
  { name: 'Up zigzag', rows: [2, 1, 0, 1], minimum: 3 },
]

export const PAYTABLE = {
  regular: { label: 'Standard symbols', pair: 25, triple: 75, four: 300 },
  diamond: { label: 'Diamonds', pair: 25, triple: 125, four: 750 },
  seven: { label: 'Sevens', pair: 25, triple: 250, four: 2500 },
}

export type LineWin = {
  name: string
  symbol: number
  cells: { column: number; row: number }[]
  credits: number
}

export function evaluateLine(symbols: number[], line: typeof PAYLINES[number]): LineWin[] {
  const wins: LineWin[] = []
  for (const symbol of new Set(symbols)) {
    const cells = symbols.flatMap((value, column) => value === symbol ? [{ column, row: line.rows[column] }] : [])
    if (cells.length < line.minimum) continue
    const tier = symbol === 2 ? PAYTABLE.seven : symbol === 5 ? PAYTABLE.diamond : PAYTABLE.regular
    const credits = cells.length === 4 ? tier.four : cells.length === 3 ? tier.triple : tier.pair
    wins.push({ name: line.name, symbol, cells, credits })
  }
  return wins
}

export function settleWin(reels: number[][]) {
  const wins = PAYLINES.flatMap(line =>
    evaluateLine(line.rows.map((row, column) => reels[column][row]), line),
  )
  if (!wins.length) return null
  return { wins, credits: wins.reduce((sum, win) => sum + win.credits, 0) }
}
