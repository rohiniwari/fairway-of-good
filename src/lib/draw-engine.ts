// ── Draw Engine ────────────────────────────────────────────────────────────────
// Handles both random and algorithmic weighted draw generation

export type DrawMode = 'random' | 'weighted_most' | 'weighted_least'

/**
 * Generate 5 unique draw numbers (1–45)
 */
export function generateDrawNumbers(
  mode: DrawMode,
  allUserScores: number[] = []
): number[] {
  if (mode === 'random' || allUserScores.length === 0) {
    return randomDraw()
  }
  return weightedDraw(mode, allUserScores)
}

function randomDraw(): number[] {
  const pool = Array.from({ length: 45 }, (_, i) => i + 1)
  const result: number[] = []
  while (result.length < 5) {
    const idx = Math.floor(Math.random() * pool.length)
    result.push(pool.splice(idx, 1)[0])
  }
  return result.sort((a, b) => a - b)
}

function weightedDraw(mode: DrawMode, scores: number[]): number[] {
  // Build frequency map
  const freq: Record<number, number> = {}
  for (let i = 1; i <= 45; i++) freq[i] = 0
  for (const s of scores) {
    if (s >= 1 && s <= 45) freq[s] = (freq[s] || 0) + 1
  }

  // Build weighted pool
  const pool: number[] = []
  const maxFreq = Math.max(...Object.values(freq))

  for (let n = 1; n <= 45; n++) {
    const f = freq[n] || 0
    // weighted_most: higher frequency = more chance
    // weighted_least: lower frequency = more chance (inverse)
    const weight = mode === 'weighted_most'
      ? Math.max(1, f * 3 + 1)
      : Math.max(1, (maxFreq - f) * 3 + 1)
    for (let w = 0; w < weight; w++) pool.push(n)
  }

  const result: number[] = []
  const poolCopy = [...pool]
  while (result.length < 5) {
    const idx = Math.floor(Math.random() * poolCopy.length)
    const num = poolCopy.splice(idx, 1)[0]
    if (!result.includes(num)) result.push(num)
  }
  return result.sort((a, b) => a - b)
}

/**
 * Count how many of a user's scores match the drawn numbers
 */
export function countMatches(userScores: number[], drawnNumbers: number[]): number {
  return userScores.filter(s => drawnNumbers.includes(s)).length
}

/**
 * Calculate prize pool distribution
 */
export function calculatePrizePools(totalPool: number, jackpotRollover: number) {
  return {
    fiveMatch: totalPool * 0.4 + jackpotRollover,
    fourMatch: totalPool * 0.35,
    threeMatch: totalPool * 0.25,
  }
}

/**
 * Calculate individual prize based on pool and number of winners in tier
 */
export function calculateIndividualPrize(poolAmount: number, winnerCount: number): number {
  if (winnerCount === 0) return 0
  return Math.floor((poolAmount / winnerCount) * 100) / 100
}

/**
 * Calculate prize pool from active subscribers
 */
export function calculateTotalPrizePool(
  monthlyCount: number,
  yearlyCount: number,
  charityPercent = 0.15
): number {
  const monthlyRevenue = monthlyCount * 9.99
  const yearlyRevenue = yearlyCount * (89.99 / 12) // annualised to monthly
  const total = monthlyRevenue + yearlyRevenue
  // Prize pool = subscription revenue minus charity contributions
  return (total * (1 - charityPercent)) * 0.75 // 75% of non-charity goes to prize pool
}

export type MatchType = '3_match' | '4_match' | '5_match' | null

export function getMatchType(matchCount: number): MatchType {
  if (matchCount >= 5) return '5_match'
  if (matchCount === 4) return '4_match'
  if (matchCount === 3) return '3_match'
  return null
}
