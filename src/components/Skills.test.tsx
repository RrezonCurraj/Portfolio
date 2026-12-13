import { render, screen } from '@testing-library/react'
import { Skills } from './Skills'

it('shows engineering, creative work and AI integrations', () => {
  render(<Skills />)
  expect(screen.getByRole('heading', { name: 'AI & automation' })).toBeInTheDocument()
  for (const skill of ['Claude API', 'Gemini API', 'n8n']) expect(screen.getByText(skill)).toBeVisible()
  expect(screen.getByText(/Example automation/)).toBeVisible()

  expect(screen.getByRole('heading', { name: 'Frontend engineering' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Creative development' })).toBeInTheDocument()
  expect(screen.getByRole('heading', { name: 'Backend & infrastructure' })).toBeInTheDocument()
})
