import { fireEvent, render, screen } from '@testing-library/react'
import { MotionConfig } from 'motion/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App.tsx'
import { ToastProvider } from './components/ui/ToastProvider.tsx'
import { AuthProvider } from './context/AuthContext.tsx'
import { LearningProvider } from './context/LearningContext.tsx'
import { PreviewWorkspaceProvider } from './context/PreviewWorkspaceContext.tsx'

function renderAtRoute(initialEntry: string) {
  return render(
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <LearningProvider>
            <PreviewWorkspaceProvider>
              <MemoryRouter initialEntries={[initialEntry]}>
                <AppRoutes />
              </MemoryRouter>
            </PreviewWorkspaceProvider>
          </LearningProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>,
  )
}

describe('AppRoutes (Phase 2 Auth & Refined UI)', () => {
  it('renders the redesigned cinematic landing page sections and Demo Preview label on /', () => {
    renderAtRoute('/')

    expect(
      screen.getByRole('heading', {
        name: /Every great journey begins with a Sankalp\./i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: /Discover → Learn → Practice → Revise → Master/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Consistency beats intensity\./i),
    ).toBeInTheDocument()
    expect(screen.getAllByText(/Demo Preview/i).length).toBeGreaterThan(0)
  })

  it('redirects unauthenticated users from protected /app to /login', async () => {
    renderAtRoute('/app')
    expect(
      await screen.findByRole(
        'heading',
        { name: /Welcome back to Sankalp/i },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()
  })

  it('redirects unauthenticated users from protected /admin to /login', async () => {
    renderAtRoute('/admin')
    expect(
      await screen.findByRole('heading', {
        name: /Welcome back to Sankalp/i,
      }),
    ).toBeInTheDocument()
  })

  it('renders isolated Demo Preview dashboard and toggles empty state cleanly on /demo', async () => {
    renderAtRoute('/demo')

    expect(
      await screen.findByRole(
        'heading',
        {
          name: /Your personal space to learn consistently and build momentum\./i,
        },
        { timeout: 5000 },
      ),
    ).toBeInTheDocument()

    const toggleBtn = screen.getByRole('button', { name: /Preview Empty State/i })
    fireEvent.click(toggleBtn)

    expect(
      screen.getByText(/Your learning journey starts here\./i),
    ).toBeInTheDocument()
  })

  it('allows adding a dynamic custom subject inside Demo My Learning (/demo/learning)', async () => {
    renderAtRoute('/demo/learning')

    expect(
      await screen.findByRole('heading', { name: /^My Learning$/i }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Add Subject/i }))

    const input = await screen.findByLabelText(/Subject or Course Title/i)
    fireEvent.change(input, { target: { value: 'Compiler Design Sem 6' } })
    fireEvent.click(screen.getByRole('button', { name: /Add to Workspace/i }))

    expect(
      await screen.findByRole('heading', { name: /Compiler Design Sem 6/i }),
    ).toBeInTheDocument()
  })

  it('renders Demo Topic Details on /demo/topics/dsa-arrays-fundamentals', async () => {
    renderAtRoute('/demo/topics/dsa-arrays-fundamentals')

    expect(
      await screen.findByRole('heading', {
        name: /Arrays — Fundamentals & Complexity/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Theory & Core Concepts/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Practice Section/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Personal Notes/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /Revision Information/i }),
    ).toBeInTheDocument()
  })

  it('validates login form and exposes Google sign-in button', async () => {
    renderAtRoute('/login')
    expect(
      await screen.findByRole('heading', { name: /Welcome back to Sankalp/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: /Sign in with Google/i }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /^Sign In$/i }))
    expect(
      await screen.findByText(/Enter a valid email address\./i),
    ).toBeInTheDocument()
    expect(
      screen.getByText(/Password must be at least 6 characters\./i),
    ).toBeInTheDocument()
  })

  it('validates signup password strength indicator cleanly', async () => {
    renderAtRoute('/signup')
    expect(
      await screen.findByRole('heading', { name: /Create your Sankalp account/i }),
    ).toBeInTheDocument()

    const passwordInput = screen.getByLabelText(/^Password$/i)
    fireEvent.change(passwordInput, { target: { value: 'StrongPass1!' } })
    expect(screen.getByText(/Password strength: Strong/i)).toBeInTheDocument()
  })

  it('renders expired recovery link state, /unauthorized, /status, and 404 routes cleanly', async () => {
    renderAtRoute('/reset-password')
    expect(
      await screen.findByRole('heading', {
        name: /Recovery link expired or invalid/i,
      }),
    ).toBeInTheDocument()
  })

  it('renders /unauthorized, /status, and 404 fallback pages cleanly', async () => {
    renderAtRoute('/unauthorized')
    expect(
      await screen.findByRole('heading', { name: /Access Restricted/i }),
    ).toBeInTheDocument()
  })

  it('renders environment status on /status', async () => {
    renderAtRoute('/status')
    expect(
      await screen.findByRole('heading', {
        name: /Environment & Integration Status/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Asia/Kolkata')).toBeInTheDocument()
  })

  it('renders 404 page on unknown routes', async () => {
    renderAtRoute('/unknown-phase2-route')
    expect(
      await screen.findByRole('heading', { name: /Page not found/i }),
    ).toBeInTheDocument()
  })
})
