import { useState } from 'react'
import { ArrowRight, CalendarDays, Check, CheckCircle2, Circle, Download, Route, SlidersHorizontal } from 'lucide-react'
import { knowledgeById } from '../data/knowledge'
import { generateStudyPlan, planToICS, type LearningGoal, type LearningLevel, type StudyPlan } from '../lib/studyPath'

interface Props {
  plan: StudyPlan | null
  wrongIds: string[]
  completedTaskIds: string[]
  onPlan: (plan: StudyPlan) => void
  onToggleTask: (id: string) => void
  onAsk: (query: string) => void
}

const goalLabels: Record<LearningGoal, string> = { exam: '期末复习', project: '项目实践', overview: '建立全景框架' }
const levelLabels: Record<LearningLevel, string> = { beginner: '零基础', some: '学过一部分', advanced: '已有较好基础' }

export default function PathPage({ plan, wrongIds, completedTaskIds, onPlan, onToggleTask, onAsk }: Props) {
  const [goal, setGoal] = useState<LearningGoal>(plan?.input.goal ?? 'exam')
  const [level, setLevel] = useState<LearningLevel>(plan?.input.level ?? 'beginner')
  const [weeklyMinutes, setWeeklyMinutes] = useState(plan?.input.weeklyMinutes ?? 180)
  const [weeks, setWeeks] = useState(plan?.input.weeks ?? 4)
  const allTasks = plan?.weeks.flatMap(week => week.tasks) ?? []
  const completed = allTasks.filter(task => completedTaskIds.includes(task.id)).length
  const progress = allTasks.length ? Math.round(completed / allTasks.length * 100) : 0

  const generate = (event: React.FormEvent) => {
    event.preventDefault()
    onPlan(generateStudyPlan({ goal, level, weeklyMinutes, weeks, wrongIds }))
  }

  const downloadCalendar = () => {
    if (!plan) return
    const blob = new Blob([planToICS(plan)], { type: 'text/calendar;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = '知阶学习路径.ics'
    anchor.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page path-page">
      <header className="page-title-block">
        <p className="section-kicker">EXPLAINABLE LEARNING PATH</p>
        <h1>个性化学习路径</h1>
        <p>综合目标、基础、每周时间和错题记录安排任务。推荐不是黑箱：每一项都给出理由，并遵守先修顺序。</p>
      </header>

      <div className="path-layout">
        <form className="path-controls" onSubmit={generate}>
          <div className="control-heading"><SlidersHorizontal size={19} /><h2>学习偏好</h2></div>
          <label>学习目标
            <select value={goal} onChange={event => setGoal(event.target.value as LearningGoal)}>{Object.entries(goalLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select>
          </label>
          <fieldset><legend>当前基础</legend><div className="segmented-control">{(Object.keys(levelLabels) as LearningLevel[]).map(value => <button type="button" key={value} className={level === value ? 'active' : ''} onClick={() => setLevel(value)}>{levelLabels[value]}</button>)}</div></fieldset>
          <label className="range-label"><span>每周可用时间 <strong>{weeklyMinutes} 分钟</strong></span><input type="range" min="60" max="600" step="30" value={weeklyMinutes} onChange={event => setWeeklyMinutes(Number(event.target.value))} /><small>在 1—10 小时之间选择，任务含约 10 分钟自测。</small></label>
          <label className="range-label"><span>计划周期 <strong>{weeks} 周</strong></span><input type="range" min="1" max="8" value={weeks} onChange={event => setWeeks(Number(event.target.value))} /><small>系统会在总容量内选择知识点，不为凑数填满全部时间。</small></label>
          <div className="wrong-summary"><strong>{wrongIds.length}</strong><span>个错题知识点将优先纳入</span></div>
          <button className="primary-button full-width" type="submit"><Route size={17} /> {plan ? '按当前条件重新生成' : '生成学习路径'}</button>
          <p className="control-note">重新生成会替换当前计划；已完成任务的全局记录仍保留。</p>
        </form>

        <section className="plan-output" aria-live="polite">
          {!plan ? (
            <div className="plan-empty"><Route size={42} /><h2>从可执行的一周开始</h2><p>完成左侧设置后，系统会把课程知识拆分到每周。你可以勾选进度、查看推荐原因，并导出为通用日历文件。</p><span>不会自动收集姓名、成绩或其他身份信息。</span></div>
          ) : (
            <>
              <div className="plan-header">
                <div><p className="section-kicker">CURRENT PLAN</p><h2>{goalLabels[plan.input.goal]} · {plan.input.weeks} 周</h2><p>{levelLabels[plan.input.level]} / 每周 {plan.input.weeklyMinutes} 分钟 / 共 {allTasks.length} 项</p></div>
                <button className="secondary-button" onClick={downloadCalendar}><Download size={17} /> 导出日历</button>
              </div>
              <div className="plan-progress"><div><span>已完成 {completed} / {allTasks.length}</span><strong>{progress}%</strong></div><progress value={completed} max={allTasks.length} aria-label="学习路径完成进度" /></div>
              <div className="week-list">
                {plan.weeks.map(week => (
                  <section className="week-block" key={week.week}>
                    <div className="week-heading"><h3><CalendarDays size={18} /> 第 {week.week} 周</h3><span>{week.minutes} 分钟</span></div>
                    {week.tasks.length === 0 ? <p className="week-empty">本周用于复习前序内容或机动调整。</p> : week.tasks.map(task => {
                      const item = knowledgeById.get(task.id)!
                      const done = completedTaskIds.includes(task.id)
                      return (
                        <article className={`planned-task ${done ? 'done' : ''}`} key={task.id}>
                          <button className="task-check" onClick={() => onToggleTask(task.id)} aria-label={`${done ? '取消完成' : '标记完成'}：${item.title}`}>{done ? <CheckCircle2 size={23} /> : <Circle size={23} />}</button>
                          <div className="task-content"><div className="task-title-row"><h4>{item.title}</h4><span>{item.minutes + 10} 分钟</span></div><p>{item.summary}</p><details><summary>推荐理由</summary><p>{task.reason}</p></details><button className="text-action" onClick={() => onAsk(`请讲解${item.title}`)}>学习此条目 <ArrowRight size={15} /></button></div>
                          {done && <span className="done-label"><Check size={14} /> 已完成</span>}
                        </article>
                      )
                    })}
                  </section>
                ))}
              </div>
              <p className="plan-disclaimer">说明：计划依据少量自报信息与自测记录生成，仅用于学习组织，不构成教师评价或认知能力诊断。</p>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
