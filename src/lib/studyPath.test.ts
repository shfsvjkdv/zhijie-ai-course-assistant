import { describe, expect, it } from 'vitest'
import { knowledgeById } from '../data/knowledge'
import { generateStudyPlan, planToICS } from './studyPath'

describe('explainable study path', () => {
  it('places prerequisites before dependent topics', () => {
    const plan = generateStudyPlan({ goal: 'project', level: 'beginner', weeklyMinutes: 180, weeks: 4, wrongIds: ['rag'] })
    const ordered = plan.weeks.flatMap(week => week.tasks).map(task => task.id)
    expect(ordered.indexOf('text-vector')).toBeLessThan(ordered.indexOf('rag'))
    for (const id of ordered) {
      const item = knowledgeById.get(id)!
      for (const prereq of item.prereqs) {
        if (ordered.includes(prereq)) expect(ordered.indexOf(prereq)).toBeLessThan(ordered.indexOf(id))
      }
    }
  })

  it('prioritizes wrong concepts and respects total capacity', () => {
    const plan = generateStudyPlan({ goal: 'project', level: 'some', weeklyMinutes: 180, weeks: 4, wrongIds: ['text-vector'] })
    const ordered = plan.weeks.flatMap(week => week.tasks).map(task => task.id)
    expect(ordered).toContain('text-vector')
    expect(plan.totalMinutes).toBeLessThanOrEqual(180 * 4)
  })

  it('creates non-empty valid calendar events', () => {
    const plan = generateStudyPlan({ goal: 'exam', level: 'beginner', weeklyMinutes: 120, weeks: 2, wrongIds: [] })
    const calendar = planToICS(plan)
    expect(calendar).toContain('BEGIN:VCALENDAR')
    expect(calendar).toContain('BEGIN:VEVENT')
    expect(calendar).toContain('SUMMARY:知阶学习：')
    expect(calendar.trim().endsWith('END:VCALENDAR')).toBe(true)
  })

  it('keeps a useful non-overflowing plan at the minimum one-week capacity', () => {
    const plan = generateStudyPlan({ goal: 'project', level: 'advanced', weeklyMinutes: 60, weeks: 1, wrongIds: ['rag'] })
    expect(plan.totalMinutes).toBeGreaterThan(0)
    expect(plan.totalMinutes).toBeLessThanOrEqual(60)
    expect(plan.weeks).toHaveLength(1)
    expect(plan.weeks[0].minutes).toBeLessThanOrEqual(60)
  })

  it('respects total and per-week capacity across 144 input combinations', () => {
    const goals = ['exam', 'project', 'overview'] as const
    const levels = ['beginner', 'some', 'advanced'] as const
    const timeOptions = [60, 90, 180, 600]
    const weekOptions = [1, 2, 4, 8]
    let checked = 0

    for (const goal of goals) for (const level of levels) for (const weeklyMinutes of timeOptions) for (const weeks of weekOptions) {
      const plan = generateStudyPlan({ goal, level, weeklyMinutes, weeks, wrongIds: ['rag', 'evaluation'] })
      const tasks = plan.weeks.flatMap(week => week.tasks)
      expect(new Set(tasks.map(task => task.id)).size).toBe(tasks.length)
      expect(plan.weeks).toHaveLength(weeks)
      expect(plan.totalMinutes).toBeLessThanOrEqual(weeklyMinutes * weeks)
      expect(tasks.reduce((sum, task) => sum + (knowledgeById.get(task.id)?.minutes ?? 0) + 10, 0)).toBe(plan.totalMinutes)
      for (const week of plan.weeks) expect(week.minutes).toBeLessThanOrEqual(weeklyMinutes)
      checked += 1
    }
    expect(checked).toBe(144)
  })
})
