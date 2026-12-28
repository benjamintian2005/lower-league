import { fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import App from './App'

describe('Lower League Division 10 campaign screen', () => {
  it('keeps the squad screen behind the contextual season-start market and inspects players', () => {
    render(<App />)

    expect(screen.getByRole('dialog', { name: 'The market' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /inspect ravi dyer/i }))

    expect(screen.getByRole('heading', { name: 'Ravi Dyer' })).toBeInTheDocument()
    expect(screen.getAllByText('Deep-Lying Playmaker').length).toBeGreaterThan(0)

    // The inspector discloses progressively: layer 1 is who they are, traits
    // and attributes are a deliberate second and third click.
    expect(screen.queryByText('Tempo setter')).not.toBeInTheDocument()
    expect(screen.queryByText('PACE')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Identity' }))
    expect(screen.getByText('Tempo setter')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('tab', { name: 'Attributes' }))
    expect(screen.getByText('PACE')).toBeInTheDocument()
    expect(screen.queryByText('Tempo setter')).not.toBeInTheDocument()

    // Selecting another player returns to the scannable layer.
    fireEvent.click(screen.getByRole('button', { name: /inspect milo arendt/i }))
    expect(screen.queryByText('PACE')).not.toBeInTheDocument()
  })

  it('rerolls, buys, and sells a bench player while updating club finances', () => {
    render(<App />)
    const market = screen.getByRole('dialog', { name: 'The market' })
    expect(within(market).getAllByRole('button', { name: /^Sign .+ for £\d+k$/ })).toHaveLength(4)

    fireEvent.click(within(market).getByRole('button', { name: /reroll · £3k/i }))
    expect(within(market).getByText('1 / 2')).toBeInTheDocument()
    expect(screen.getByLabelText('£45k available')).toBeInTheDocument()

    const signButton = within(market).getAllByRole('button', { name: /^Sign .+ for £\d+k$/ })[0]
    const offer = signButton.getAttribute('aria-label')!.match(/^Sign (.+) for £(\d+)k$/)!
    const [, playerName, priceText] = offer
    const price = Number(priceText)
    fireEvent.click(signButton)

    expect(screen.getByRole('heading', { name: /substitutes/i })).toHaveTextContent('1 / 3')
    expect(screen.getByLabelText(`£${45 - price}k available`)).toBeInTheDocument()
    fireEvent.click(within(market).getByRole('button', { name: new RegExp(`Sell bench player ${playerName} for`) }))

    expect(screen.getByRole('heading', { name: /substitutes/i })).toHaveTextContent('0 / 3')
    expect(screen.getByLabelText(`£${45 - price + Math.floor(price / 2)}k available`)).toBeInTheDocument()
  })

  it('simulates both matchday fixtures, awards the club reward, and opens the midseason market', () => {
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /close window & continue/i }))
    expect(screen.queryByRole('dialog', { name: 'The market' })).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: /simulate matchday 1/i }))
    const report = screen.getByRole('dialog', { name: /matchday 1 complete/i })
    expect(within(report).getByLabelText(/lower league fc \d+, .+ \d+/i)).toBeInTheDocument()
    expect(within(report).getByLabelText('Other fixture results')).toBeInTheDocument()
    expect(within(report).getByText('CLUB MATCH REWARD')).toBeInTheDocument()
    expect(within(report).getByText('WHY THE MATCH PLAYED OUT THIS WAY')).toBeInTheDocument()

    fireEvent.click(within(report).getByRole('button', { name: /open midseason window/i }))
    const midseasonMarket = screen.getByRole('dialog', { name: 'The market' })
    expect(within(midseasonMarket).getByText(/midseason/i)).toBeInTheDocument()
  })
})
