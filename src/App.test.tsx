import { render, screen } from '@testing-library/react'
import { MotionConfig } from 'motion/react'
import { MemoryRouter } from 'react-router-dom'
import { describe, expect, it } from 'vitest'
import { AppRoutes } from './App.tsx'

function renderAtRoute(initialEntry: string) {
  return render(
    <MotionConfig reducedMotion="user">
      <MemoryRouter initialEntries={[initialEntry]}>
        <AppRoutes />
      </MemoryRouter>
    </MotionConfig>,
  )
}

describe('AppRoutes', () => {
  it('renders the Sankalp Phase 0 foundation on the root route', () => {
    renderAtRoute('/')

    expect(
      screen.getByRole('heading', { name: /Sankalp — Learn\. Build\. Evolve\./i }),
    ).toBeInTheDocument()
    expect(screen.getByText(/Phase 0 Foundation/i)).toBeInTheDocument()
  })

  it('renders the Master Roadmap phases on /roadmap', async () => {
    renderAtRoute('/roadmap')

    expect(
      await screen.findByRole('heading', { name: /Sankalp Master Roadmap/i }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: /Phase 0: Automated Development Foundation/i,
      }),
    ).toBeInTheDocument()
    expect(
      screen.getByRole('heading', {
        name: /Phase 8: Testing, Optimization and Production Deployment/i,
      }),
    ).toBeInTheDocument()
  })

  it('renders the environment status page on /status', async () => {
    renderAtRoute('/status')

    expect(
      await screen.findByRole('heading', {
        name: /Environment & Integration Status/i,
      }),
    ).toBeInTheDocument()
    expect(screen.getByText('Asia/Kolkata')).toBeInTheDocument()
  })

  it('renders the 404 page for unknown routes', async () => {
    renderAtRoute('/missing-route')

    expect(
      await screen.findByRole('heading', { name: /Route not found/i }),
    ).toBeInTheDocument()
  })
})
