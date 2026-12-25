import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Lower League squad screen', () => {
  it('inspects a starter and shows the player details', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /inspect ravi dyer/i }))

    expect(screen.getByRole('heading', { name: 'Ravi Dyer' })).toBeInTheDocument()
    expect(screen.getByText('Deep-Lying Playmaker')).toBeInTheDocument()
    expect(screen.getByText('Tempo setter')).toBeInTheDocument()
  })

  it('purchases a market player, updates funds, and lets the player enter the starting XI', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /transfer window/i }))
    const market = screen.getByRole('dialog', { name: 'The market' })
    fireEvent.click(within(market).getByRole('button', { name: /sign selma ríos for/i }))

    expect(screen.getByLabelText('£30k available')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Selma Ríos' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /substitutes/i })).toHaveTextContent('1 / 3')

    fireEvent.click(within(market).getByRole('button', { name: /close transfer market/i }))
    fireEvent.click(screen.getByRole('button', { name: /select bench player selma ríos to swap/i }))
    fireEvent.click(screen.getByRole('button', { name: /swap idris koné out for selected substitute/i }))

    expect(screen.getByRole('button', { name: /inspect selma ríos, 74 overall, lw, age 19/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /substitutes/i })).toHaveTextContent('1 / 3')
    const synergyPanel = screen.getByRole('heading', { name: 'Team chemistry' }).closest('section')
    expect(synergyPanel).toHaveTextContent('4 ACTIVE')
  })

  it('opens the next game phase without simulating a match', () => {
    render(<App />)

    fireEvent.click(screen.getByRole('button', { name: /proceed to matchday/i }))

    expect(screen.getByRole('dialog', { name: "Squad's ready." })).toBeInTheDocument()
    expect(screen.getByText(/match resolution comes later/i)).toBeInTheDocument()
  })
})
