import { LandingHero } from '../components/landing/LandingHero.tsx'
import { LandingNavbar } from '../components/landing/LandingNavbar.tsx'
import { LandingPathwaysAndClosing } from '../components/landing/LandingPathwaysAndClosing.tsx'
import { LandingShowcaseSections } from '../components/landing/LandingShowcaseSections.tsx'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-page-bg text-navy-ink">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingShowcaseSections />
        <LandingPathwaysAndClosing />
      </main>
    </div>
  )
}
