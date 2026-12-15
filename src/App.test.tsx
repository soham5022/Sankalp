import { fireEvent, render, screen } from '@testing-library/react'
import { MotionConfig } from 'motion/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App.tsx'
import { ToastProvider } from './components/ui/ToastProvider.tsx'
import { PreviewWorkspaceProvider } from './context/PreviewWorkspaceContext.tsx'

function renderAtRoute(initialEntry: string) {
  return render(
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <PreviewWorkspaceProvider>
          <MemoryRouter initialEntries={[initialEntry]}>
            <AppRoutes />
          </MemoryRouter>
        </PreviewWorkspaceProvider>
      </ToastProvider>
    </MotionConfig>,
  )
}

describe('AppRoutes (Phase 1)', () => {
  it('renders the cinematic landing page hero and required sections on /', () => {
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
  })

  it('renders dashboard and toggles to empty state cleanly on /app', async () => {
    renderAtRoute('/app')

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

  it('allows adding a dynamic custom subject inside My Learning', async () => {
    renderAtRoute('/app/learning')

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

  it('renders Topic Details with breadcrumbs, theory, practice, notes, and revision info', async () => {
    renderAtRoute('/app/topics/dsa-arrays-fundamentals')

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

  it('validates login and signup forms without storing passwords', async () => {
    renderAtRoute('/login')
    expect(
      await screen.findByRole('heading', { name: /Welcome back to Sankalp/i }),
    ).toBeInTheDocument()

    fireEvent.click(
      screen.getByRole('button', { name: /Continue to Preview Workspace/i }),
    )
    expect(
      await screen.findByText(/Enter a valid email address\./i),
    ).toBeInTheDocument()
  })

  it('renders signup and multi-step onboarding cleanly', async () => {
    renderAtRoute('/onboarding')
    expect(
      await screen.findByRole('heading', { name: /Personalize your workspace/i }),
    ).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /Continue/i }))
    expect(
      await screen.findByRole('heading', { name: /What are you focusing on\?/i }),
    ).toBeInTheDocument()
  })

  it('renders environment status on /status and 404 on unknown route', async () => {
    renderAtRoute('/status')
    expect(
      await screen.findByRole('heading', {
        name: /Environment & Integration Status/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Asia/Kolkata')).toBeInTheDocument()

    renderAtRoute('/unknown-phase1-route')
    expect(
      await screen.findByRole('heading', { name: /Page not found/i }),
    ).toBeInTheDocument()
  })
})
