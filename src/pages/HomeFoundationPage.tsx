import { Compass, Layers, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'
import { StatusBadge } from '../components/ui/StatusBadge.tsx'
import { SurfaceCard } from '../components/ui/SurfaceCard.tsx'
import { appEnv } from '../config/env.ts'

export function HomeFoundationPage() {
  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: 'easeOut' }}
      >
        <SurfaceCard className="border-sunrise-500/20 bg-gradient-to-br from-cream-50 via-cream-50 to-sunrise-100/40">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge label="Phase 0 Foundation" tone="sunrise" />
            <StatusBadge
              label={
                appEnv.isSupabaseConfigured
                  ? 'Supabase Configured'
                  : 'Supabase Pending'
              }
              tone={appEnv.isSupabaseConfigured ? 'verified' : 'neutral'}
            />
          </div>

          <h1 className="mt-4 font-display text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            Sankalp — Learn. Build. Evolve.
          </h1>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-navy-700">
            Automated development foundation is active. Core routing, theme
            tokens, reduced-motion accessibility, environment validation, test
            tooling, and Supabase client wiring are ready for Phase 1.
          </p>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/status"
              className="inline-flex items-center gap-2 rounded-xl bg-sunrise-500 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-sunrise-600"
            >
              Inspect Environment
            </Link>
            <Link
              to="/roadmap"
              className="inline-flex items-center gap-2 rounded-xl border border-cream-200 bg-cream-50 px-4 py-2.5 text-sm font-semibold text-navy-900 transition-colors hover:bg-cream-200/60"
            >
              View Master Roadmap
            </Link>
          </div>
        </SurfaceCard>
      </motion.div>

      <div className="grid gap-4 md:grid-cols-3">
        <SurfaceCard>
          <div className="flex items-center gap-2 text-sunrise-600">
            <Layers className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-navy-900">
              Clean Architecture
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-navy-700">
            Modular TypeScript foundation with React Router, Tailwind CSS v4
            sunrise tokens, and reusable UI primitives.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <div className="flex items-center gap-2 text-teal-600">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-navy-900">
              Security First
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-navy-700">
            Public client environment isolation, strict migration validation
            workflow, and RLS-ready Supabase client setup.
          </p>
        </SurfaceCard>

        <SurfaceCard>
          <div className="flex items-center gap-2 text-navy-900">
            <Compass className="h-5 w-5" aria-hidden="true" />
            <h2 className="font-display text-base font-semibold text-navy-900">
              Phased Delivery
            </h2>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-navy-700">
            Built to scale cleanly across 8 structured phases without hardcoded
            curriculum limitations.
          </p>
        </SurfaceCard>
      </div>
    </div>
  )
}
