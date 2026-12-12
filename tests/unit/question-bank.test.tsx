import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { render, screen, cleanup } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import QuestionBank, { type Bank } from '@/components/syllabus/QuestionBank'

const SAMPLE_BANK: Bank = {
  title: 'Question bank',
  intro: ['Intro copy'],
  groups: [
    {
      title: 'How to use this',
      intro: 'First paragraph.',
      intros: ['First paragraph.', 'Second paragraph: Likelihood note.', 'Third paragraph: How to practise.'],
      table: [
        ['Round', 'Focus'],
        ['Screen', 'Story'],
      ],
      legend: ['Very likely: always asked'],
    },
    {
      title: 'Systems',
      intro: 'Group intro',
      questions: [
        {
          q: 'How does the multi-agent router work?',
          likelihood: 'vl',
          round: 'deep',
          section: 'Multi-agent system',
          notes: [{ label: 'Why asked', text: 'Tests state and orchestration.' }],
        },
        {
          q: 'Why hybrid retrieval?',
          likelihood: 'l',
          round: 'technical',
          section: 'Hybrid RAG',
          notes: [{ label: 'Why asked', text: 'Tests recall/precision.' }],
        },
      ],
    },
    {
      title: 'Checklist fixes',
      intro: '',
      checklist: ['Add latency metric', 'Clarify team size'],
    },
  ],
}

beforeEach(() => {
  window.localStorage.clear()
})

afterEach(cleanup)

describe('QuestionBank', () => {
  it('renders all intro paragraphs, section subheadings, and interactive checklist', async () => {
    const user = userEvent.setup()
    render(<QuestionBank bank={SAMPLE_BANK} />)

    expect(screen.getByText('Second paragraph: Likelihood note.')).toBeTruthy()
    expect(screen.getByText('Third paragraph: How to practise.')).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Multi-agent system', level: 3 })).toBeTruthy()
    expect(screen.getByRole('heading', { name: 'Hybrid RAG', level: 3 })).toBeTruthy()

    const box = screen.getByRole('checkbox', { name: 'Add latency metric' }) as HTMLInputElement
    expect(box.checked).toBe(false)
    await user.click(box)
    expect(box.checked).toBe(true)
    expect(window.localStorage.getItem('aeg.qb.fixes.v1')).toContain('Add latency metric')
  })
})
