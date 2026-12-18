import type { Subtopic } from '@/lib/problems'
import { cn } from '@/lib/utils'

export function SubtopicBar({ items, active, onSelect, topicLabel }: { items: Subtopic[]; active: string; onSelect: (id: string) => void; topicLabel: string }) {
  return (
    <nav aria-label={`${topicLabel} skills`} className="-mx-5 border-b border-border px-5 pb-4 sm:-mx-8 sm:px-8">
      <ul className="flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {items.map((s) => {
          const isActive = s.id === active
          return (
            <li key={s.id} className="shrink-0">
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => onSelect(s.id)}
                className={cn(
                  'rounded-full border px-4 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-all duration-200 hover:border-topic/60 hover:text-foreground active:scale-95 focus-visible:ring-3 focus-visible:ring-topic/40 focus-visible:outline-hidden',
                  isActive && 'border-topic bg-topic text-topic-foreground shadow-sm hover:text-topic-foreground',
                )}
              >
                {s.label}
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
