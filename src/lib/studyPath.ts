import { knowledgeBase, knowledgeById, type KnowledgeItem } from '../data/knowledge'

export type LearningGoal = 'exam' | 'project' | 'overview'
export type LearningLevel = 'beginner' | 'some' | 'advanced'

export interface PathInput {
  goal: LearningGoal
  level: LearningLevel
  weeklyMinutes: number
  weeks: number
  wrongIds: string[]
}

export interface PlannedTask {
  id: string
  reason: string
}

export interface StudyPlan {
  id: string
  createdAt: string
  input: PathInput
  weeks: { week: number; minutes: number; tasks: PlannedTask[] }[]
  totalMinutes: number
}

const goalPools: Record<LearningGoal, string[]> = {
  exam: ['ai-agent', 'state-search', 'astar', 'ml-paradigms', 'supervised-pipeline', 'evaluation', 'overfitting', 'decision-tree', 'neural-network', 'backpropagation', 'cnn', 'text-vector'],
  project: ['ai-agent', 'ml-paradigms', 'text-vector', 'rag', 'knowledge-graph', 'recommender', 'human-ai', 'ai-ethics', 'evaluation', 'intelligent-tutoring'],
  overview: knowledgeBase.map(item => item.id),
}

const levelDifficulty: Record<LearningLevel, number> = { beginner: 1, some: 2, advanced: 3 }

function dependenciesFor(id: string, targetPool: Set<string>): string[] {
  const item = knowledgeById.get(id)
  if (!item) return []
  return item.prereqs.flatMap(prereq => [...dependenciesFor(prereq, targetPool), prereq]).filter(dep => targetPool.has(dep))
}

function topologicalSort(ids: Set<string>) {
  const remaining = new Set(ids)
  const ordered: KnowledgeItem[] = []
  let guard = 0
  while (remaining.size && guard < knowledgeBase.length * 2) {
    guard += 1
    let progressed = false
    for (const item of knowledgeBase) {
      if (!remaining.has(item.id)) continue
      if (item.prereqs.every(prereq => !remaining.has(prereq))) {
        ordered.push(item)
        remaining.delete(item.id)
        progressed = true
      }
    }
    if (!progressed) break
  }
  return ordered
}

// Tasks are indivisible: fitting the total capacity alone does not guarantee
// that every week stays within its own limit. Use the same next-fit rule as
// the final scheduler when deciding whether a candidate set is feasible.
function fitsWeeklySchedule(ordered: KnowledgeItem[], weeklyMinutes: number, weekCount: number) {
  if (weekCount < 1 || weeklyMinutes < 1) return ordered.length === 0
  let weekIndex = 0
  let used = 0
  for (const item of ordered) {
    const taskMinutes = item.minutes + 10
    if (taskMinutes > weeklyMinutes) return false
    if (used > 0 && used + taskMinutes > weeklyMinutes) {
      weekIndex += 1
      used = 0
    }
    if (weekIndex >= weekCount) return false
    used += taskMinutes
  }
  return true
}

export function generateStudyPlan(input: PathInput): StudyPlan {
  const targetPool = new Set(goalPools[input.goal])
  const wrong = new Set(input.wrongIds)
  const capacity = input.weeklyMinutes * input.weeks
  const ranked = knowledgeBase.filter(item => targetPool.has(item.id)).map(item => {
    const goalBoost = input.goal === 'project' && ['text-vector', 'rag', 'knowledge-graph', 'recommender', 'human-ai'].includes(item.id) ? 7 : 0
    const examBoost = input.goal === 'exam' && ['evaluation', 'overfitting', 'decision-tree', 'backpropagation', 'astar'].includes(item.id) ? 5 : 0
    const wrongBoost = wrong.has(item.id) ? 20 : 0
    const difficultyFit = 4 - Math.abs(levelDifficulty[input.level] - item.difficulty) * 2
    return { item, score: goalBoost + examBoost + wrongBoost + difficultyFit + (4 - item.difficulty) }
  }).sort((a, b) => b.score - a.score || a.item.minutes - b.item.minutes)

  const selected = new Set<string>()
  let usedMinutes = 0
  for (const { item } of ranked) {
    const needed = new Set([item.id, ...dependenciesFor(item.id, targetPool)])
    const additional = [...needed].filter(id => !selected.has(id))
    const cost = additional.reduce((sum, id) => sum + (knowledgeById.get(id)?.minutes ?? 0) + 10, 0)
    const candidate = new Set([...selected, ...additional])
    const candidateOrdered = topologicalSort(candidate)
    if (
      usedMinutes + cost <= capacity
      && candidateOrdered.length === candidate.size
      && fitsWeeklySchedule(candidateOrdered, input.weeklyMinutes, input.weeks)
    ) {
      additional.forEach(id => selected.add(id))
      usedMinutes += cost
    }
  }

  if (selected.size === 0) {
    const first = knowledgeById.get('ai-agent')!
    if (input.weeks >= 1 && first.minutes + 10 <= input.weeklyMinutes) {
      selected.add(first.id)
      usedMinutes = first.minutes + 10
    }
  }

  const ordered = topologicalSort(selected)
  const weeks = Array.from({ length: input.weeks }, (_, index) => ({ week: index + 1, minutes: 0, tasks: [] as PlannedTask[] }))
  let weekIndex = 0
  for (const item of ordered) {
    const taskMinutes = item.minutes + 10
    if (weeks[weekIndex].tasks.length > 0 && weeks[weekIndex].minutes + taskMinutes > input.weeklyMinutes && weekIndex < input.weeks - 1) {
      weekIndex += 1
    }
    const reason = wrong.has(item.id)
      ? '根据自测错题优先补强，并安排再次练习。'
      : item.prereqs.some(id => selected.has(id))
        ? `在已安排的先修知识之后学习，保持路径连贯。`
        : input.goal === 'project'
          ? '与知识检索、路径推荐或项目落地直接相关。'
          : input.goal === 'exam'
            ? '覆盖课程核心概念，配套自测用于查漏补缺。'
            : '作为课程知识框架的基础或拓展内容。'
    weeks[weekIndex].tasks.push({ id: item.id, reason })
    weeks[weekIndex].minutes += taskMinutes
  }

  return {
    id: `plan-${Date.now()}`,
    createdAt: new Date().toISOString(),
    input,
    weeks,
    totalMinutes: ordered.reduce((sum, item) => sum + item.minutes + 10, 0),
  }
}

export function planToICS(plan: StudyPlan) {
  const start = new Date()
  start.setDate(start.getDate() + 1)
  const events: string[] = []
  const escapeICS = (value: string) => value.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n')
  plan.weeks.forEach(week => {
    week.tasks.forEach((task, index) => {
      const item = knowledgeById.get(task.id)
      if (!item) return
      const date = new Date(start)
      date.setDate(start.getDate() + (week.week - 1) * 7 + Math.min(index * 2, 6))
      const stamp = date.toISOString().slice(0, 10).replace(/-/g, '')
      events.push([
        'BEGIN:VEVENT',
        `UID:${plan.id}-${week.week}-${task.id}@zhijie.local`,
        `DTSTART;VALUE=DATE:${stamp}`,
        `SUMMARY:${escapeICS(`知阶学习：${item.title}`)}`,
        `DESCRIPTION:${escapeICS(`${item.summary}\n建议${item.minutes + 10}分钟。${task.reason}`)}`,
        'END:VEVENT',
      ].join('\r\n'))
    })
  })
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//ZhiJie//Study Plan//CN', 'CALSCALE:GREGORIAN', ...events, 'END:VCALENDAR'].join('\r\n')
}
