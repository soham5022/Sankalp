import { MotionConfig } from 'motion/react'
import { lazy, Suspense } from 'react'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import {
  AdminRoute,
  GuestOnlyRoute,
  ProtectedRoute,
} from './components/auth/RouteGuards.tsx'
import { ErrorBoundary } from './components/common/ErrorBoundary.tsx'
import { WorkspaceSkeleton } from './components/ui/Skeleton.tsx'
import { ToastProvider } from './components/ui/ToastProvider.tsx'
import { StudyTimerModal } from './components/study/StudyTimerModal.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { LearningProvider } from './context/LearningContext.tsx'
import { PlannerProvider } from './context/PlannerContext.tsx'
import { PreviewWorkspaceProvider } from './context/PreviewWorkspaceContext.tsx'
import { TimerProvider } from './context/TimerContext.tsx'
import { LandingPage } from './pages/LandingPage.tsx'

const DashboardLayout = lazy(() =>
  import('./components/layout/DashboardLayout.tsx').then((m) => ({
    default: m.DashboardLayout,
  })),
)
const AuthenticatedLayout = lazy(() =>
  import('./components/layout/AuthenticatedLayout.tsx').then((m) => ({
    default: m.AuthenticatedLayout,
  })),
)

// Real Supabase-backed authenticated workspace pages (/app & /admin)
const AuthenticatedDashboardPage = lazy(() =>
  import('./pages/app/AuthenticatedDashboardPage.tsx').then((m) => ({
    default: m.AuthenticatedDashboardPage,
  })),
)
const AuthenticatedLearningPage = lazy(() =>
  import('./pages/app/AuthenticatedLearningPage.tsx').then((m) => ({
    default: m.AuthenticatedLearningPage,
  })),
)
const AuthenticatedRoadmapsPage = lazy(() =>
  import('./pages/app/AuthenticatedRoadmapsPage.tsx').then((m) => ({
    default: m.AuthenticatedRoadmapsPage,
  })),
)
const AuthenticatedSubjectDetailsPage = lazy(() =>
  import('./pages/app/AuthenticatedSubjectDetailsPage.tsx').then((m) => ({
    default: m.AuthenticatedSubjectDetailsPage,
  })),
)
const AuthenticatedModuleDetailsPage = lazy(() =>
  import('./pages/app/AuthenticatedModuleDetailsPage.tsx').then((m) => ({
    default: m.AuthenticatedModuleDetailsPage,
  })),
)
const AuthenticatedTopicDetailsPage = lazy(() =>
  import('./pages/app/AuthenticatedTopicDetailsPage.tsx').then((m) => ({
    default: m.AuthenticatedTopicDetailsPage,
  })),
)
const AuthenticatedPlannerPage = lazy(() =>
  import('./pages/app/AuthenticatedPlannerPage.tsx').then((m) => ({
    default: m.AuthenticatedPlannerPage,
  })),
)
const AuthenticatedTasksGoalsPage = lazy(() =>
  import('./pages/app/AuthenticatedTasksGoalsPage.tsx').then((m) => ({
    default: m.AuthenticatedTasksGoalsPage,
  })),
)
const AuthenticatedModuleStubPage = lazy(() =>
  import('./pages/app/AuthenticatedPlaceholderPages.tsx').then((m) => ({
    default: m.AuthenticatedModuleStubPage,
  })),
)
const RealSettingsPage = lazy(() =>
  import('./pages/app/AuthenticatedAccountPages.tsx').then((m) => ({
    default: m.RealSettingsPage,
  })),
)
const RealProfilePage = lazy(() =>
  import('./pages/app/AuthenticatedAccountPages.tsx').then((m) => ({
    default: m.RealProfilePage,
  })),
)
const RealHelpPage = lazy(() =>
  import('./pages/app/AuthenticatedAccountPages.tsx').then((m) => ({
    default: m.RealHelpPage,
  })),
)
const AdminFoundationPage = lazy(() =>
  import('./pages/app/AdminFoundationPage.tsx').then((m) => ({
    default: m.AdminFoundationPage,
  })),
)

// Public isolated demo preview workspace (/demo/*)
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

// Auth & Public Utility Pages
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
const ResetPasswordPage = lazy(() =>
  import('./pages/auth/ResetPasswordPage.tsx').then((m) => ({
    default: m.ResetPasswordPage,
  })),
)
const AuthCallbackPage = lazy(() =>
  import('./pages/auth/AuthCallbackPage.tsx').then((m) => ({
    default: m.AuthCallbackPage,
  })),
)
const OnboardingPage = lazy(() =>
  import('./pages/auth/OnboardingPage.tsx').then((m) => ({
    default: m.OnboardingPage,
  })),
)
const UnauthorizedPage = lazy(() =>
  import('./pages/UnauthorizedPage.tsx').then((m) => ({
    default: m.UnauthorizedPage,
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

        <Route
          path="/login"
          element={
            <GuestOnlyRoute>
              <LoginPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/signup"
          element={
            <GuestOnlyRoute>
              <SignupPage />
            </GuestOnlyRoute>
          }
        />
        <Route
          path="/forgot-password"
          element={
            <GuestOnlyRoute>
              <ForgotPasswordPage />
            </GuestOnlyRoute>
          }
        />

        <Route path="/auth/callback" element={<AuthCallbackPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="/privacy" element={<LegalPlaceholderPage kind="privacy" />} />
        <Route path="/terms" element={<LegalPlaceholderPage kind="terms" />} />
        <Route path="/status" element={<SystemStatusPage />} />

        <Route
          path="/onboarding"
          element={
            <ProtectedRoute requireOnboardingComplete={false}>
              <OnboardingPage />
            </ProtectedRoute>
          }
        />

        <Route
          path="/app"
          element={
            <ProtectedRoute>
              <AuthenticatedLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AuthenticatedDashboardPage />} />
          <Route path="learning" element={<AuthenticatedLearningPage />} />
          <Route path="roadmaps" element={<AuthenticatedRoadmapsPage />} />
          <Route
            path="subjects/:subjectId"
            element={<AuthenticatedSubjectDetailsPage />}
          />
          <Route
            path="subjects/:subjectId/modules/:moduleId"
            element={<AuthenticatedModuleDetailsPage />}
          />
          <Route
            path="topics/:topicId"
            element={<AuthenticatedTopicDetailsPage />}
          />
          <Route path="planner" element={<AuthenticatedPlannerPage />} />
          <Route path="tasks" element={<AuthenticatedTasksGoalsPage />} />
          <Route
            path="revision"
            element={<AuthenticatedModuleStubPage section="revision" />}
          />
          <Route
            path="projects"
            element={<AuthenticatedModuleStubPage section="projects" />}
          />
          <Route
            path="notes"
            element={<AuthenticatedModuleStubPage section="notes" />}
          />
          <Route
            path="analytics"
            element={<AuthenticatedModuleStubPage section="analytics" />}
          />
          <Route path="settings" element={<RealSettingsPage />} />
          <Route path="profile" element={<RealProfilePage />} />
          <Route path="help" element={<RealHelpPage />} />
        </Route>

        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AuthenticatedLayout />
            </AdminRoute>
          }
        >
          <Route index element={<AdminFoundationPage />} />
        </Route>

        <Route path="/demo" element={<DashboardLayout />}>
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
          <AuthProvider>
            <LearningProvider>
              <PlannerProvider>
                <TimerProvider>
                  <PreviewWorkspaceProvider>
                    <BrowserRouter>
                      <AppRoutes />
                      <StudyTimerModal />
                    </BrowserRouter>
                  </PreviewWorkspaceProvider>
                </TimerProvider>
              </PlannerProvider>
            </LearningProvider>
          </AuthProvider>
        </ToastProvider>
      </MotionConfig>
    </ErrorBoundary>
  )
}

export default App
