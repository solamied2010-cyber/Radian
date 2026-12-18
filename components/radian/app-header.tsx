import { Flame, House, Star, Trophy, Volume2, VolumeX } from 'lucide-react'
import type { ReactNode } from 'react'

import type { ScoreState } from '@/lib/score'
import { cn } from '@/lib/utils'

export function Logo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn('size-9 shrink-0', className)} aria-hidden="true">
      <rect width="64" height="64" rx="16" className="fill-topic transition-colors duration-500" />
      <path
        d="M12 35l7-3 9 15 10-31h15"
        fill="none"
        className="stroke-topic-foreground"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function Stat({
  icon,
  label,
  value,
  testId,
  className,
}: {
  icon: ReactNode
  label: string
  value: number
  testId: string
  className?: string
}) {
  return (
    <div className={cn('flex items-center gap-2 rounded-full border bg-card px-3 py-1.5 shadow-xs transition-colors', className)}>
      {icon}
      <span className="hidden text-sm text-muted-foreground sm:inline">{label}</span>
      <span key={value} data-testid={testId} className="animate-pop font-display text-base font-bold tabular-nums">
        {value}
      </span>
    </div>
  )
}

export function AppHeader({
  score,
  muted,
  onToggleMute,
  onHome,
  isHome,
}: {
  score: ScoreState
  muted: boolean
  onToggleMute: () => void
  onHome: () => void
  isHome: boolean
}) {
  const hot = score.streak >= 3
  return (
    <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <button
          type="button"
          onClick={onHome}
          aria-label="Radian home"
          aria-current={isHome ? 'page' : undefined}
          className="flex min-w-0 items-center gap-2.5 rounded-xl text-left transition-opacity hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden"
        >
          <Logo />
          <div className="min-w-0">
            <p className="truncate font-display text-xl leading-none font-extrabold tracking-tight">Radian</p>
            <p className="mt-1 hidden truncate text-xs text-muted-foreground sm:block">Math practice, arithmetic to calculus</p>
          </div>
        </button>
        <div className="flex shrink-0 items-center gap-2">
          {!isHome && (
            <button
              type="button"
              onClick={onHome}
              className="flex h-9 items-center gap-1.5 rounded-full border bg-card px-3 text-sm font-medium text-muted-foreground shadow-xs transition-all hover:border-topic/60 hover:text-foreground active:scale-95 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden"
            >
              <House className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Home</span>
              <span className="sr-only sm:hidden">Home</span>
            </button>
          )}
          <Stat
            icon={<Flame className={cn('size-4 text-hint transition-transform', hot && 'scale-125')} />}
            label="Streak"
            value={score.streak}
            testId="streak"
            className={cn(score.streak > 0 && 'border-hint/60 bg-hint-soft', hot && 'animate-glow')}
          />
          <Stat icon={<Star className="size-4 text-topic" />} label="Score" value={score.score} testId="score" />
          <div className="hidden md:block">
            <Stat icon={<Trophy className="size-4 text-success" />} label="Best streak" value={score.best} testId="best" />
          </div>
          <button
            type="button"
            onClick={onToggleMute}
            aria-pressed={!muted}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            title={muted ? 'Sound off' : 'Sound on'}
            className="grid size-9 place-items-center rounded-full border bg-card text-muted-foreground shadow-xs transition-all hover:text-foreground hover:border-topic/60 active:scale-90 focus-visible:ring-3 focus-visible:ring-ring/40 focus-visible:outline-hidden"
          >
            {muted ? <VolumeX className="size-4" /> : <Volume2 className="size-4 text-topic-ink" />}
          </button>
        </div>
      </div>
    </header>
  )
}
