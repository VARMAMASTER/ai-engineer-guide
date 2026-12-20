import { describe, it, expect, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DsaIndex from '@/components/DsaIndex'
import ProblemList from '@/components/ProblemList'
import { dsaProblems } from '@/content/dsa'
import { questionForProblem } from '@/lib/dsa/questions'
import { useProgress } from '@/lib/progress/store'
import { emptyBlob } from '@/lib/progress/types'

beforeEach(() => {
  window.localStorage.clear()
  useProgress.setState(emptyBlob())
})

describe('DSA index', () => {
  it('shows all 18 pattern cards', () => {
    render(<DsaIndex />)
    expect(screen.getAllByRole('link', { name: /problems/i })).toHaveLength(18)
  })

  it('filters to core problems', async () => {
    render(<DsaIndex />)
    await userEvent.click(screen.getByRole('button', { name: /^core/i }))
    expect(screen.getByText(/75 problems/i)).toBeDefined()
  })

  it('filters by company', async () => {
    render(<DsaIndex />)
    await userEvent.click(screen.getByRole('button', { name: /meta/i }))
    const metaCount = dsaProblems.filter((p) => p.companies.includes('meta')).length
    expect(screen.getByText(new RegExp(`${metaCount} problems`, 'i'))).toBeDefined()
  })

  it('can expand all 170 questions with LeetCode links', async () => {
    const { container } = render(<DsaIndex />)
    await userEvent.click(screen.getByTestId('dsa-toggle-all'))
    const links = container.querySelectorAll('a[href^="https://leetcode.com/problems/"]')
    expect(links).toHaveLength(170)
    await userEvent.type(screen.getByRole('searchbox', { name: 'Search DSA questions' }), 'Contains Duplicate')
    const lc217 = screen.getByRole('link', { name: /^LC 217$/ })
    expect(lc217.getAttribute('href')).toBe('https://leetcode.com/problems/contains-duplicate/')
  })
})

describe('ProblemList', () => {
  it('links each problem to LeetCode and toggles its checkbox', async () => {
    const problems = dsaProblems.filter((p) => p.patternId === 'dsap-two-pointers')
    render(<ProblemList problems={problems} />)
    const link = screen.getByRole('link', { name: /LC 15/ })
    expect(link.getAttribute('href')).toBe('https://leetcode.com/problems/3sum/')

    const boxes = screen.getAllByRole('checkbox')
    await userEvent.click(boxes[0])
    expect(Object.keys(useProgress.getState().completed)).toContain(problems[0].id)
  })

  it('gives every checkbox its own accessible name', () => {
    const problems = dsaProblems.filter((p) => p.patternId === 'dsap-two-pointers')
    render(<ProblemList problems={problems} />)
    const names = screen
      .getAllByRole('checkbox')
      .map((b) => b.getAttribute('aria-label'))
    expect(new Set(names).size).toBe(problems.length)
    expect(names).toContain('3Sum')
  })

  it('reveals signal, algorithmic approach, complexity, Python solution, and follow-ups', async () => {
    const problems = dsaProblems.filter((p) => p.patternId === 'dsap-arrays-hashing').slice(0, 2)
    render(<ProblemList problems={problems} />)

    expect(screen.queryByTestId(`dsa-approach-${problems[0].id}`)).toBeNull()
    const toggleBtns = screen.getAllByRole('button', { name: /Approach/ })
    await userEvent.click(toggleBtns[0])

    const panel = screen.getByTestId(`dsa-approach-${problems[0].id}`)
    expect(panel.textContent).toContain('The question')
    expect(panel.textContent).toContain('How interviewers frame it')
    expect(panel.textContent).toContain('Pattern signal')
    expect(panel.textContent).toContain('Algorithmic approach')
    expect(panel.textContent).toContain('Time complexity')
    expect(panel.textContent).toContain('Python solution')
    expect(panel.textContent).toContain('Interview follow-ups')

    await userEvent.click(screen.getByTestId(`dsa-toggle-solution-${problems[0].id}`))
    expect(panel.textContent).toContain('The question')
    expect(panel.textContent).not.toContain('Python solution')

    expect(Object.keys(useProgress.getState().completed)).toHaveLength(0)

    await userEvent.click(screen.getByTestId('dsa-reveal-all'))
    expect(screen.getByTestId(`dsa-approach-${problems[1].id}`)).toBeDefined()
  })

  it('provides a question statement, example, and interview framings for all 150 DSA problems', () => {
    for (const problem of dsaProblems) {
      const q = questionForProblem(problem)
      expect(q.statement.length, problem.id).toBeGreaterThan(20)
      expect(q.example, `${problem.id} missing concrete example`).toBeTruthy()
      expect(q.framings.length, problem.id).toBeGreaterThanOrEqual(2)
    }
  })
})
