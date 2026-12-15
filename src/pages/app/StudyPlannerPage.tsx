import { CalendarDays, Clock } from 'lucide-react'
import { useState } from 'react'
import { Badge } from '../../components/ui/Badge.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Tabs } from '../../components/ui/Tabs.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

type FocusFilter = 'all' | 'Deep Study' | 'Practice' | 'Revision'

export function StudyPlannerPage() {
  const { plannerBlocks } = usePreviewWorkspace()
  const [focusFilter, setFocusFilter] = useState<FocusFilter>('all')

  const filtered = plannerBlocks.filter(
    (block) => focusFilter === 'all' || block.focusType === focusFilter,
  )

  return (
    <div className="space-y-6">
      <PageHeader
        title="Study Planner"
        subtitle="Weekly rhythm structured in Asia/Kolkata (IST) balancing deep study, practice, and spaced revision."
        badge={<Badge tone="teal">IST · Phase 4 Full Scheduling Preview</Badge>}
      />

      <Tabs
        ariaLabel="Filter study blocks by focus type"
        value={focusFilter}
        onChange={setFocusFilter}
        items={[
          { id: 'all', label: 'All Blocks', count: plannerBlocks.length },
          { id: 'Deep Study', label: 'Deep Study' },
          { id: 'Practice', label: 'Practice' },
          { id: 'Revision', label: 'Revision' },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<CalendarDays className="h-7 w-7" aria-hidden="true" />}
          title="No study blocks scheduled yet."
          description="When you add subjects or load sample data, your weekly IST focus schedule appears here."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((block) => (
            <Card key={block.id} padding="md" className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <Badge
                  tone={
                    block.focusType === 'Deep Study'
                      ? 'orange'
                      : block.focusType === 'Practice'
                        ? 'teal'
                        : 'amber'
                  }
                >
                  {block.focusType}
                </Badge>
                <span className="font-display text-xs font-extrabold text-navy-ink">
                  {block.day}
                </span>
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-navy-ink">
                  {block.title}
                </h2>
                <p className="mt-0.5 text-xs text-text-secondary">
                  {block.subjectTitle}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-border-warm pt-3 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1.5 font-medium text-navy-ink">
                  <Clock className="h-3.5 w-3.5 text-orange-deep" aria-hidden="true" />
                  {block.timeRange}
                </span>
                <span>{block.durationMinutes} min</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
