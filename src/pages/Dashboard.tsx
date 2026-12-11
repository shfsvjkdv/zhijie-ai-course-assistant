import { useState } from 'react'
import { ArrowRight, BookOpenCheck, CheckCircle2, Clock3, MessageSquareText, Route, Sparkles } from 'lucide-react'
import KnowledgeMap from '../components/KnowledgeMap'
import { knowledgeById } from '../data/knowledge'
import type { LearningState } from '../types/learning'

interface Props {
  state: LearningState
  onAsk: (query: string) => void
  onNavigate: (page: 'qa' | 'path' | 'quiz' | 'library') => void
}

export default function Dashboard({ state, onAsk, onNavigate }: Props) {
  const [query, setQuery] = useState('')
  const accuracy = state.quizTotal ? Math.round(state.quizCorrect / state.quizTotal * 100) : 0
  const plannedTasks = state.plan?.weeks.flatMap(week => week.tasks) ?? []
  const completedPlanned = plannedTasks.filter(task => state.completedTaskIds.includes(task.id)).length
  const nextTask = plannedTasks.find(task => !state.completedTaskIds.includes(task.id))

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    if (query.trim()) onAsk(query.trim())
  }

  return (
    <div className="page dashboard-page">
      <section className="dashboard-hero">
        <div className="hero-main">
          <p className="section-kicker">AI INTRODUCTION · STUDY COMPANION</p>
          <h1>把“我似乎懂了”，<br />变成看得见的掌握。</h1>
          <p className="hero-description">面向《人工智能导论》的可解释学习助手。每次回答都给出课程知识依据；每条学习路径都说明为什么推荐。</p>
          <form className="hero-ask" onSubmit={submit}>
            <label htmlFor="dashboard-question">现在想弄懂什么？</label>
            <div className="hero-ask-row">
              <input id="dashboard-question" value={query} onChange={event => setQuery(event.target.value)} placeholder="例如：精确率和召回率有什么区别？" maxLength={200} />
              <button className="primary-button" type="submit" disabled={!query.trim()}>开始检索 <ArrowRight size={18} /></button>
            </div>
          </form>
          <div className="example-row" aria-label="示例问题">
            <span>试着问</span>
            {['什么是RAG？', '过拟合怎么办？', 'A*的启发式函数'].map(example => (
              <button key={example} className="example-chip" onClick={() => onAsk(example)}>{example}</button>
            ))}
          </div>
        </div>
        <aside className="today-panel">
          <div className="today-heading"><span>学习仪表盘</span><Clock3 size={18} /></div>
          <div className="metric-primary">
            <strong>{state.history.length}</strong><span>次知识检索</span>
          </div>
          <div className="metric-grid">
            <div><strong>{accuracy}%</strong><span>自测正确率</span></div>
            <div><strong>{state.quizTotal}</strong><span>完成题目</span></div>
            <div><strong>{completedPlanned}/{plannedTasks.length}</strong><span>路径任务</span></div>
            <div><strong>{state.wrongIds.length}</strong><span>待巩固点</span></div>
          </div>
          {nextTask ? (
            <div className="next-task">
              <span>下一项学习任务</span>
              <strong>{knowledgeById.get(nextTask.id)?.title}</strong>
              <button className="text-action" onClick={() => onNavigate('path')}>继续学习 <ArrowRight size={16} /></button>
            </div>
          ) : (
            <button className="secondary-button full-width" onClick={() => onNavigate('path')}><Route size={17} /> 生成我的学习路径</button>
          )}
          <p className="privacy-note">学习记录仅保存在当前浏览器，不上传服务器。</p>
        </aside>
      </section>

      <section className="quick-actions" aria-label="核心功能">
        <button onClick={() => onNavigate('qa')}><MessageSquareText size={22} /><span><strong>证据化问答</strong><small>术语检索 · 来源可核查</small></span><ArrowRight size={18} /></button>
        <button onClick={() => onNavigate('path')}><Route size={22} /><span><strong>个性化路径</strong><small>先修约束 · 每周时间安排</small></span><ArrowRight size={18} /></button>
        <button onClick={() => onNavigate('quiz')}><BookOpenCheck size={22} /><span><strong>自适应自测</strong><small>即时解释 · 错题反哺路径</small></span><ArrowRight size={18} /></button>
      </section>

      <KnowledgeMap onAsk={onAsk} />

      <section className="recent-section">
        <div className="section-heading-row">
          <div><p className="section-kicker">RECENT ACTIVITY</p><h2>最近学习记录</h2></div>
          <button className="text-action" onClick={() => onNavigate('library')}><Sparkles size={16} /> 浏览全部知识</button>
        </div>
        {state.history.length === 0 ? (
          <div className="empty-inline"><CheckCircle2 size={22} /><p>还没有检索记录。从上方输入一个课程问题，系统会在这里保留最近的学习轨迹。</p></div>
        ) : (
          <div className="history-list">
            {state.history.slice(0, 4).map(entry => (
              <button key={entry.id} onClick={() => onAsk(entry.query)}>
                <span className={`history-status ${entry.accepted ? 'matched' : 'unmatched'}`}>{entry.accepted ? '已匹配' : '已拒答'}</span>
                <span className="history-query">{entry.query}</span>
                <span className="history-answer">{entry.itemId ? knowledgeById.get(entry.itemId)?.title : '建议调整问题'}</span>
                <ArrowRight size={16} />
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
