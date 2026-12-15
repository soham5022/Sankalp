import { MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import { ErrorBoundary } from './components/common/ErrorBoundary.tsx'
import { ToastProvider } from './components/ui/ToastProvider.tsx'
import { WorkspaceSkeleton } from './components/ui/Skeleton.tsx'
import { PreviewWorkspaceProvider } from './context/PreviewWorkspaceContext.tsx'
import { LandingPage } from './pages/LandingPage.tsx'

const DashboardLayout = lazy(() =>
  import('./components/layout/DashboardLayout.tsx').then((m) => ({
    default: m.DashboardLayout,
  })),
)
const DashboardPage = lazy(() =>
  import('./pages/app/DashboardPage.tsx').then((m) => ({
    default: m.DashboardPage,
  })),
)
const MyLearningPage = lazy(() =>
  import('./pages/app/MyLearningPage.tsx').then((m) => ({
    default: m.MyLearningPage,
  })),
)
const RoadmapsPage = lazy(() =>
  import('./pages/app/RoadmapsPage.tsx').then((m) => ({
    default: m.RoadmapsPage,
  })),
)
const SubjectDetailsPage = lazy(() =>
  import('./pages/app/SubjectDetailsPage.tsx').then((m) => ({
    default: m.SubjectDetailsPage,
  })),
)
const ModuleDetailsPage = lazy(() =>
  import('./pages/app/ModuleDetailsPage.tsx').then((m) => ({
    default: m.ModuleDetailsPage,
  })),
)
const TopicDetailsPage = lazy(() =>
  import('./pages/app/TopicDetailsPage.tsx').then((m) => ({
    default: m.TopicDetailsPage,
  })),
)
const StudyPlannerPage = lazy(() =>
  import('./pages/app/StudyPlannerPage.tsx').then((m) => ({
    default: m.StudyPlannerPage,
  })),
)
const TasksGoalsPage = lazy(() =>
  import('./pages/app/TasksGoalsPage.tsx').then((m) => ({
    default: m.TasksGoalsPage,
  })),
)
const RevisionCenterPage = lazy(() =>
  import('./pages/app/RevisionCenterPage.tsx').then((m) => ({
    default: m.RevisionCenterPage,
  })),
)
const NotesResourcesPage = lazy(() =>
  import('./pages/app/NotesResourcesPage.tsx').then((m) => ({
    default: m.NotesResourcesPage,
  })),
)
const ProjectsPage = lazy(() =>
  import('./pages/app/ProjectsPage.tsx').then((m) => ({
    default: m.ProjectsPage,
  })),
)
const AnalyticsPage = lazy(() =>
  import('./pages/app/AnalyticsPage.tsx').then((m) => ({
    default: m.AnalyticsPage,
  })),
)
const SettingsPage = lazy(() =>
  import('./pages/app/SettingsProfileHelpPages.tsx').then((m) => ({
    default: m.SettingsPage,
  })),
)
const ProfilePage = lazy(() =>
  import('./pages/app/SettingsProfileHelpPages.tsx').then((m) => ({
    default: m.ProfilePage,
  })),
)
const HelpPage = lazy(() =>
  import('./pages/app/SettingsProfileHelpPages.tsx').then((m) => ({
    default: m.HelpPage,
  })),
)
const LoginPage = lazy(() =>
  import('./pages/auth/LoginPage.tsx').then((m) => ({
    default: m.LoginPage,
  })),
)
const SignupPage = lazy(() =>
  import('./pages/auth/SignupPage.tsx').then((m) => ({
    default: m.SignupPage,
  })),
)
const ForgotPasswordPage = lazy(() =>
  import('./pages/auth/ForgotPasswordPage.tsx').then((m) => ({
    default: m.ForgotPasswordPage,
  })),
)
const OnboardingPage = lazy(() =>
  import('./pages/auth/OnboardingPage.tsx').then((m) => ({
    default: m.OnboardingPage,
  })),
)
const LegalPlaceholderPage = lazy(() =>
  import('./pages/LegalPlaceholderPage.tsx').then((m) => ({
    default: m.LegalPlaceholderPage,
  })),
)
const SystemStatusPage = lazy(() =>
  import('./pages/SystemStatusPage.tsx').then((m) => ({
    default: m.SystemStatusPage,
  })),
)
const NotFoundPage = lazy(() =>
  import('./pages/NotFoundPage.tsx').then((m) => ({
    default: m.NotFoundPage,
  })),
)

export function AppRoutes() {
  return (
    <Suspense fallback={<WorkspaceSkeleton />}>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route path="/privacy" element={<LegalPlaceholderPage kind="privacy" />} />
        <Route path="/terms" element={<LegalPlaceholderPage kind="terms" />} />
        <Route path="/status" element={<SystemStatusPage />} />

        <Route path="/app" element={<DashboardLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="learning" element={<MyLearningPage />} />
          <Route path="roadmaps" element={<RoadmapsPage />} />
          <Route path="subjects/:subjectId" element={<SubjectDetailsPage />} />
          <Route
            path="subjects/:subjectId/modules/:moduleId"
            element={<ModuleDetailsPage />}
          />
          <Route path="topics/:topicId" element={<TopicDetailsPage />} />
          <Route path="planner" element={<StudyPlannerPage />} />
          <Route path="tasks" element={<TasksGoalsPage />} />
          <Route path="revision" element={<RevisionCenterPage />} />
          <Route path="projects" element={<ProjectsPage />} />
          <Route path="notes" element={<NotesResourcesPage />} />
          <Route path="analytics" element={<AnalyticsPage />} />
          <Route path="settings" element={<SettingsPage />} />
          <Route path="profile" element={<ProfilePage />} />
          <Route path="help" element={<HelpPage />} />
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  )
}

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ToastProvider>
          <PreviewWorkspaceProvider>
            <BrowserRouter>
              <AppRoutes />
            </BrowserRouter>
          </PreviewWorkspaceProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  )
}

export default App
