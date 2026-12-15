import { MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell.tsx'
import { HomeFoundationPage } from './pages/HomeFoundationPage.tsx'

const SystemStatusPage = lazy(() =>
  import('./pages/SystemStatusPage.tsx').then((m) => ({
    default: m.SystemStatusPage,
  })),
)
const RoadmapPreviewPage = lazy(() =>
  import('./pages/RoadmapPreviewPage.tsx').then((m) => ({
    default: m.RoadmapPreviewPage,
  })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({
    default: m.NotFoundPage,
  })),
)

export function AppRoutes() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="py-12 text-center text-sm text-navy-500">
            Loading workspace view...
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<HomeFoundationPage />} />
          <Route path="/status" element={<SystemStatusPage />} />
          <Route path="/roadmap" element={<RoadmapPreviewPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </AppShell>
  )
}

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </MotionConfig>
  )
}

export default App
