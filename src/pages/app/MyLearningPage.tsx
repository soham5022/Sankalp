import { BookOpen, Plus } from 'lucide-react'
import { useMemo, useState } from 'react'
import { AddSubjectModal } from '../../components/learning/AddSubjectModal.tsx'
import { SubjectCard } from '../../components/learning/SubjectCard.tsx'
import { Badge } from '../../components/ui/Badge.tsx'
import { Button } from '../../components/ui/Button.tsx'
import { EmptyState } from '../../components/ui/EmptyState.tsx'
import { PageHeader } from '../../components/ui/PageHeader.tsx'
import { SearchInput } from '../../components/ui/SearchInput.tsx'
import { Tabs } from '../../components/ui/Tabs.tsx'
import { usePreviewWorkspace } from '../../hooks/usePreviewWorkspace.ts'

type FilterTab = 'all' | 'engineering' | 'academics' | 'custom'

export function MyLearningPage() {
  const { subjects } = usePreviewWorkspace()
  const [filter, setFilter] = useState<FilterTab>('all')
  const [query, setQuery] = useState('')
  const [addOpen, setAddOpen] = useState(false)

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return subjects.filter((subj) => {
      const matchesTab =
        filter === 'all' ||
        (filter === 'engineering' && subj.category === 'Engineering Core') ||
        (filter === 'academics' && subj.category === 'College Academics') ||
        (filter === 'custom' && !subj.isStarterRoadmap)

      const matchesQuery =
        !q ||
        subj.title.toLowerCase().includes(q) ||
        subj.description.toLowerCase().includes(q) ||
        subj.category.toLowerCase().includes(q)

      return matchesTab && matchesQuery
    })
  }, [subjects, filter, query])

  return (
    <div className="space-y-6">
      <PageHeader
        title="My Learning"
        subtitle="Manage all your active subjects, semester courses, exam tracks, and custom skills in one place."
        badge={<Badge tone="orange">{subjects.length} Active</Badge>}
        actions={
          <Button
            variant="primary"
            leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setAddOpen(true)}
          >
            Add Subject
          </Button>
        }
      />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <Tabs
          ariaLabel="Filter subjects by category"
          value={filter}
          onChange={setFilter}
          items={[
            { id: 'all', label: 'All Subjects', count: subjects.length },
            { id: 'engineering', label: 'Engineering' },
            { id: 'academics', label: 'College Academics' },
            { id: 'custom', label: 'Custom Added' },
          ]}
        />
        <SearchInput
          value={query}
          onChange={setQuery}
          placeholder="Filter subjects..."
          containerClassName="w-full sm:w-64"
        />
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<BookOpen className="h-7 w-7" aria-hidden="true" />}
          title="Your learning journey starts here."
          description={
            subjects.length === 0
              ? 'Choose a roadmap or add your first subject to begin organizing your modules and study goals.'
              : 'No subjects match your current filter. Clear search or add a new custom subject.'
          }
          action={
            <Button
              variant="primary"
              leftIcon={<Plus className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setAddOpen(true)}
            >
              Add Subject
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((subject) => (
            <SubjectCard key={subject.id} subject={subject} />
          ))}
        </div>
      )}

      <AddSubjectModal open={addOpen} onClose={() => setAddOpen(false)} />
    </div>
  )
}
