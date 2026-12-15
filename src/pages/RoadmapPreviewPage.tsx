import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { SurfaceCard } from '../components/ui/SurfaceCard.tsx'
import { MASTER_ROADMAP_PHASES } from '../data/roadmap.ts'

export function RoadmapPreviewPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-navy-900">
          Sankalp Master Roadmap
        </h1>
        <p className="mt-1 text-sm text-navy-700">
          Phased execution plan from automated foundation to controlled
          production deployment.
        </p>
      </div>

      <div className="grid gap-4">
        {MASTER_ROADMAP_PHASES.map((phase) => (
          <SurfaceCard key={phase.number}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-navy-900">
                Phase {phase.number}: {phase.title}
              </h2>
              <StatusBadge
                label={phase.status === 'in-progress' ? 'Active' : 'Planned'}
                tone={phase.status === 'in-progress' ? 'sunrise' : 'neutral'}
              />
            </div>
            <p className="mt-2 text-sm leading-relaxed text-navy-700">
              {phase.summary}
            </p>
          </SurfaceCard>
        ))}
      </div>
    </div>
  )
}
