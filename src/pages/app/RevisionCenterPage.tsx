import { StudyDeck } from '../../components/study/StudyDeck.tsx'
import { Check, RefreshCw } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { Card } from '../../components/ui/Card.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { Tabs } from '../../components/ui/Tabs.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

type RevTab = 'pending' | 'reviewed' | 'all'

export function RevisionCenterPage() {
  const { revisions, toggleRevisionDone } = usePreviewWorkspace()
  const [tab, setTab] = useState<RevTab>('pending')

  const filtered = revisions.filter((item) => {
    if (tab === 'pending') return !item.reviewed
    if (tab === 'reviewed') return item.reviewed
    return true
  })

  return (
    <div className="space-y-6">
      <PageHeader
        title="Revision Center"
        subtitle="Revisit key concepts right before memory fades using spaced due queues and priority levels."
        badge={<Badge tone="teal">Phase 5 Spaced Engine Preview</Badge>}
      />
      <StudyDeck scope="demo" />

      <Tabs
        ariaLabel="Filter revision items"
        value={tab}
        onChange={setTab}
        items={[
          {
            id: 'pending',
            label: 'Due & Upcoming',
            count: revisions.filter((r) => !r.reviewed).length,
          },
          {
            id: 'reviewed',
            label: 'Completed',
            count: revisions.filter((r) => r.reviewed).length,
          },
          { id: 'all', label: 'All', count: revisions.length },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<RefreshCw className="h-7 w-7" aria-hidden="true" />}
          title="No revision items in this view."
          description="As you study and rate topic confidence, spaced revision items appear here automatically."
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <Card
              key={item.id}
              padding="md"
              className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Badge
                    tone={
                      item.priority === 'high'
                        ? 'orange'
                        : item.priority === 'medium'
                          ? 'amber'
                          : 'teal'
                    }
                  >
                    {item.priority} priority
                  </Badge>
                  <span className="text-xs font-medium text-text-secondary">
                    {item.dueDate}
                  </span>
                </div>
                <Link
                  to={`/demo/topics/${item.topicId}`}
                  className="mt-2 block font-display text-base font-bold text-navy-ink hover:text-orange-deep"
                >
                  {item.topicTitle}
                </Link>
                <p className="text-xs text-text-secondary">{item.subjectTitle}</p>
              </div>

              <div className="flex items-center gap-2.5">
                <Link
                  to={`/demo/topics/${item.topicId}`}
                  className="rounded-xl border border-border-warm bg-cream-warm px-3.5 py-2 text-xs font-semibold text-navy-ink hover:border-orange-primary/35"
                >
                  Review Notes
                </Link>
                <Button
                  variant={item.reviewed ? 'outline' : 'teal'}
                  size="sm"
                  leftIcon={<Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  onClick={() => toggleRevisionDone(item.id)}
                >
                  {item.reviewed ? 'Undo' : 'Mark Revised'}
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
