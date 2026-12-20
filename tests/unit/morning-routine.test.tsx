import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { todayIso } from '@/lib/date'
import {
  dailyAlgoFor,
  dailyPotdFor,
  FAMOUS_DSA_ALGOS,
  MORNING_HABIT_IDS,
} from '@/lib/hobbies/morning'
import { useHobbies } from '@/lib/hobbies/store'
import MorningRoutine from '@/components/MorningRoutine'

describe('morning routine helpers', () => {
  it('ships 16 famous DSA algorithms with sample question, framings, intuition, steps, complexity, and Python code', () => {
    expect(FAMOUS_DSA_ALGOS.length).toBeGreaterThanOrEqual(16)
    for (const algo of FAMOUS_DSA_ALGOS) {
      expect(algo.sampleQuestion.prompt.length).toBeGreaterThan(20)
      expect(algo.sampleQuestion.example.length).toBeGreaterThan(5)
      expect(algo.sampleQuestion.framings.length).toBeGreaterThanOrEqual(2)
      expect(algo.intuition.length).toBeGreaterThan(20)
      expect(algo.whenToUse.length).toBeGreaterThan(0)
      expect(algo.steps.length).toBeGreaterThan(0)
      expect(algo.time).toContain('O(')
      expect(algo.space).toContain('O(')
      expect(algo.code).toMatch(/def |class /)
    }
  })

  it('picks deterministic daily algorithm and POTD per date and rotates across days', () => {
    expect(dailyAlgoFor('2026-12-20').id).toBe(dailyAlgoFor('2026-12-20').id)
    expect(dailyAlgoFor('2026-12-20').id).not.toBe(dailyAlgoFor('2026-12-21').id)

    const potd = dailyPotdFor('2026-12-20')
    expect(potd.id).toBe(dailyPotdFor('2026-12-20').id)
    expect(potd.id).not.toBe(dailyPotdFor('2026-12-21').id)
    expect(potd.approach).toBeTruthy()
    expect(potd.solution).toBeTruthy()
  })

  it('seeds the three morning habits once and respects user deletion afterward', () => {
    useHobbies.getState().reset()
    useHobbies.getState().ensureMorningHabits()
    expect(useHobbies.getState().items.map((i) => i.id)).toEqual([
      MORNING_HABIT_IDS.aiNews,
      MORNING_HABIT_IDS.potd,
      MORNING_HABIT_IDS.dsaAlgo,
    ])

    useHobbies.getState().removeWork(MORNING_HABIT_IDS.aiNews)
    useHobbies.getState().ensureMorningHabits()
    expect(useHobbies.getState().items.map((i) => i.id)).not.toContain(MORNING_HABIT_IDS.aiNews)
  })
})

describe('MorningRoutine component', () => {
  beforeEach(() => {
    useHobbies.getState().reset()
  })

  it('renders all three morning habits, toggles ticks into the Hobbies store, and expands intuition & code', async () => {
    const today = todayIso()
    render(<MorningRoutine />)

    expect(await screen.findByTestId('morning-routine')).toBeTruthy()
    expect(screen.getByText('Read AI News')).toBeTruthy()
    expect(screen.getByText(/POTD:/)).toBeTruthy()
    expect(screen.getByText(/Algo:/)).toBeTruthy()
    expect(screen.getByText('0 / 3')).toBeTruthy()

    fireEvent.click(screen.getByTestId(`morning-tick-${MORNING_HABIT_IDS.aiNews}`))
    fireEvent.click(screen.getByTestId(`morning-tick-${MORNING_HABIT_IDS.potd}`))
    expect(useHobbies.getState().entries[MORNING_HABIT_IDS.aiNews]?.[today]).toBe('tick')
    expect(useHobbies.getState().entries[MORNING_HABIT_IDS.potd]?.[today]).toBe('tick')
    expect(screen.getByText('2 / 3')).toBeTruthy()

    fireEvent.click(screen.getByTestId('toggle-morning-potd'))
    expect(screen.getByText('Algorithmic approach')).toBeTruthy()
    expect(screen.getByText('Python solution')).toBeTruthy()

    fireEvent.click(screen.getByTestId('toggle-morning-algo'))
    expect(screen.getByText('Sample question')).toBeTruthy()
    expect(screen.getAllByText('How interviewers frame it').length).toBeGreaterThanOrEqual(1)
    expect(screen.getByText('Intuition')).toBeTruthy()
    expect(screen.getByText('Algorithm steps')).toBeTruthy()
    expect(screen.getByText('Python implementation')).toBeTruthy()
  })
})
