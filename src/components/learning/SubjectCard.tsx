import { ArrowRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import { SUBJECT_ACCENT_STYLES } from '../../config/theme.ts'
import type { LearningSubject } from '../../types/learning.ts'
import { Badge } from '../ui/Badge.tsx'
import { Card } from '../ui/Card.tsx'
import { ProgressBar } from '../ui/ProgressBar.tsx'
import { SubjectIcon } from './SubjectIcon.tsx'

interface SubjectCardProps {
  readonly subject: LearningSubject
  readonly compact?: boolean
}

export function SubjectCard({ subject, compact = false }: SubjectCardProps) {
  const styles = SUBJECT_ACCENT_STYLES[subject.accent]
  const safeTotal = Math.max(1, subject.totalConcepts)
  const percent = Math.round((subject.completedConcepts / safeTotal) * 100)

  const progressTone =
    subject.accent === 'teal'
      ? 'teal'
      : subject.accent === 'green'
        ? 'green'
        : subject.accent === 'navy'
          ? 'navy'
          : 'orange'

  return (
    <Card interactive padding={compact ? 'sm' : 'md'} className="flex min-w-0 flex-col justify-between gap-4">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${styles.iconBg} ${styles.iconText}`}
            >
              <SubjectIcon iconKey={subject.iconKey} />
            </div>
            <div className="min-w-0">
              <h3 className="truncate font-display text-sm font-bold text-navy-ink sm:text-base">
                {subject.title}
              </h3>
              <p className="text-xs text-text-secondary">
                {subject.completedConcepts} / {subject.totalConcepts} concepts
              </p>
            </div>
          </div>
          <span className="shrink-0 font-display text-sm font-extrabold text-navy-ink">
            {percent}%
          </span>
        </div>

        {!compact ? (
          <p className="line-clamp-2 text-xs leading-relaxed text-text-secondary">
            {subject.description}
          </p>
        ) : null}

        <ProgressBar
          value={percent}
          label={`${subject.title} progress`}
          tone={progressTone}
          height="sm"
        />
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <Badge tone={styles.badgeTone}>{subject.category}</Badge>
        <Link
          to={`/demo/subjects/${subject.id}`}
          className="inline-flex items-center gap-1 text-xs font-semibold text-orange-deep hover:text-orange-primary"
        >
          <span>Continue learning</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </Card>
  )
}
