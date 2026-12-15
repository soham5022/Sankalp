import { Clock, Flame, Pause, Play, RotateCcw, Target } from 'lucide-react'
import { useEffect, useState } from 'react'
import motivationSunriseImg from '../../assets/motivation-peak-sunrise.jpg'
import { Badge } from '../ui/Badge.tsx'
import { Button } from '../ui/Button.tsx'
import { Card } from '../ui/Card.tsx'
import { ProgressBar } from '../ui/ProgressBar.tsx'

export function LandingFocusMindsetSection() {
  const [seconds, setSeconds] = useState(25 * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const timer = window.setInterval(() => {
      setSeconds((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => window.clearInterval(timer)
  }, [running])

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0')
  const secs = String(seconds % 60).padStart(2, '0')

  return (
    <section className="border-t border-border-warm bg-cream-warm/65 py-12 sm:py-16">
      <div className="mx-auto w-full max-w-[1760px] px-5 sm:px-8 lg:px-12 xl:px-16">
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          {/* Left: Focus Timer + Daily Goal & Streak */}
          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <Card padding="lg" className="flex flex-1 flex-col justify-between gap-5">
              <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-2 text-xs font-bold tracking-wide text-orange-deep uppercase">
                  <Clock className="h-4 w-4" aria-hidden="true" />
                  Focus &amp; Consistency
                </span>
                <Badge tone="cream">Demo Preview</Badge>
              </div>

              <div className="text-center">
                <p
                  aria-live="off"
                  className="font-display text-5xl font-extrabold tracking-tight text-navy-ink sm:text-6xl"
                >
                  {mins}:{secs}
                </p>
                <p className="mt-1.5 text-xs text-text-secondary">
                  Quiet 25-minute study session timer
                </p>
              </div>

              <div className="flex flex-wrap justify-center gap-2.5">
                <Button
                  variant="primary"
                  onClick={() => setRunning((r) => !r)}
                  leftIcon={
                    running ? (
                      <Pause className="h-4 w-4" aria-hidden="true" />
                    ) : (
                      <Play className="h-4 w-4" aria-hidden="true" />
                    )
                  }
                >
                  {running ? 'Pause' : 'Start Focus'}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    setRunning(false)
                    setSeconds(25 * 60)
                  }}
                  leftIcon={<RotateCcw className="h-4 w-4" aria-hidden="true" />}
                >
                  Reset
                </Button>
              </div>
            </Card>

            <div className="grid grid-cols-2 gap-4">
              <Card padding="sm" className="space-y-2">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                  <Target className="h-4 w-4 text-teal-deep" aria-hidden="true" />
                  <span>Daily Study Goal</span>
                </div>
                <p className="font-display text-lg font-extrabold text-navy-ink">
                  2h 15m / 3h
                </p>
                <ProgressBar value={75} tone="teal" height="sm" label="Daily Goal" />
              </Card>

              <Card padding="sm" className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-text-secondary">
                  <Flame className="h-4 w-4 text-orange-primary" aria-hidden="true" />
                  <span>Study Consistency</span>
                </div>
                <p className="font-display text-lg font-extrabold text-navy-ink">
                  7 days
                </p>
                <p className="text-xs font-medium text-teal-deep">
                  Calm daily habit
                </p>
              </Card>
            </div>
          </div>

          {/* Right: Cinematic Mountain Sunrise Quote Card */}
          <div className="relative min-h-[300px] overflow-hidden rounded-3xl border border-border-warm shadow-md lg:col-span-7">
            <img
              src={motivationSunriseImg}
              alt="Mountain summit at sunrise overlooking a sunlit valley"
              className="h-full w-full object-cover object-center"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-navy-950/88 via-navy-900/35 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-6 sm:p-10 lg:p-12">
              <blockquote className="max-w-2xl">
                <p className="text-xs font-bold tracking-[0.2em] text-sunrise-gold uppercase">
                  The Sankalp Mindset
                </p>
                <p className="mt-2.5 font-display text-2xl leading-snug font-extrabold text-cream-warm sm:text-3xl lg:text-4xl">
                  “Consistency beats intensity.
                  <br />A little progress every day changes everything.”
                </p>
              </blockquote>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
