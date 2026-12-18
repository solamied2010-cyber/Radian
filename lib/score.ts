import type { Difficulty } from '@/lib/problems'

export type ScoreState = { score: number; streak: number; best: number }

export const POINTS: Record<Difficulty, number> = { easy: 10, medium: 20, hard: 30 }
export const START_SCORE: ScoreState = { score: 0, streak: 0, best: 0 }
export const STREAK_MILESTONE = 5

export function applyResult(
  s: ScoreState,
  { correct, difficulty, solutionSeen }: { correct: boolean; difficulty: Difficulty; solutionSeen: boolean },
): ScoreState {
  if (solutionSeen) return s
  if (!correct) return { ...s, streak: 0 }
  const streak = s.streak + 1
  return { score: s.score + POINTS[difficulty], streak, best: Math.max(s.best, streak) }
}
