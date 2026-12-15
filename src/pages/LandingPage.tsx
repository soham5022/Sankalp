import { LandingClosingSection } from '../components/landing/LandingClosingSection.tsx'
import { LandingFeaturesBento } from '../components/landing/LandingFeaturesBento.tsx'
import { LandingFocusMindsetSection } from '../components/landing/LandingFocusMindsetSection.tsx'
import { LandingHero } from '../components/landing/LandingHero.tsx'
import { LandingJourneySection } from '../components/landing/LandingJourneySection.tsx'
import { LandingNavbar } from '../components/landing/LandingNavbar.tsx'
import { LandingPathsSection } from '../components/landing/LandingPathsSection.tsx'

export function LandingPage() {
  return (
    <div className="min-h-screen bg-page-bg text-navy-ink">
      <LandingNavbar />
      <main>
        <LandingHero />
        <LandingFeaturesBento />
        <LandingJourneySection />
        <LandingPathsSection />
        <LandingFocusMindsetSection />
        <LandingClosingSection />
      </main>
    </div>
  )
}
