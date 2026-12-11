import { useCallback, useEffect, useState } from 'react'
import { BookOpen, BrainCircuit, Home, Library, Map, MessageSquareText, Route, ShieldCheck, Trash2 } from 'lucide-react'
import './App.css'
import Dashboard from './pages/Dashboard'
import QaPage from './pages/QaPage'
import PathPage from './pages/PathPage'
import QuizPage from './pages/QuizPage'
import LibraryPage from './pages/LibraryPage'
import { useLocalStorage } from './hooks/useLocalStorage'
import { initialLearningState, type HistoryEntry, type LearningState } from './types/learning'
import type { StudyPlan } from './lib/studyPath'

type PageId = 'dashboard' | 'qa' | 'path' | 'quiz' | 'library'

const navigation = [
  { id: 'dashboard' as const, label: '学习台', icon: Home },
  { id: 'qa' as const, label: '智能问答', icon: MessageSquareText },
  { id: 'path' as const, label: '学习路径', icon: Route },
  { id: 'quiz' as const, label: '自测复习', icon: BookOpen },
  { id: 'library' as const, label: '知识库', icon: Library },
]

const pageIds = navigation.map(item => item.id)

export default function App() {
  const initialHash = window.location.hash.slice(1) as PageId
  const [activePage, setActivePage] = useState<PageId>(pageIds.includes(initialHash) ? initialHash : 'dashboard')
  const [presetQuery, setPresetQuery] = useState('')
  const [learning, setLearning] = useLocalStorage<LearningState>('zhijie-learning-v1', initialLearningState)

  const navigate = useCallback((page: PageId) => {
    setActivePage(page)
    window.location.hash = page
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }, [])

  useEffect(() => {
    const onHashChange = () => {
      const hash = window.location.hash.slice(1) as PageId
      if (pageIds.includes(hash)) setActivePage(hash)
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const ask = useCallback((query: string) => {
    setPresetQuery(query)
    navigate('qa')
  }, [navigate])

  const clearPresetQuery = useCallback(() => setPresetQuery(''), [])

  const recordQuery = useCallback((entry: HistoryEntry) => {
    setLearning(previous => ({ ...previous, history: [entry, ...previous.history].slice(0, 30) }))
  }, [setLearning])

  const recordFeedback = useCallback((id: string, feedback: 'helpful' | 'unhelpful') => {
    setLearning(previous => ({ ...previous, history: previous.history.map(entry => entry.id === id ? { ...entry, feedback } : entry) }))
  }, [setLearning])

  const recordAnswer = useCallback((id: string, correct: boolean) => {
    setLearning(previous => ({
      ...previous,
      quizTotal: previous.quizTotal + 1,
      quizCorrect: previous.quizCorrect + (correct ? 1 : 0),
      wrongIds: correct ? previous.wrongIds.filter(itemId => itemId !== id) : Array.from(new Set([...previous.wrongIds, id])),
    }))
  }, [setLearning])

  const savePlan = useCallback((plan: StudyPlan) => {
    setLearning(previous => ({ ...previous, plan }))
  }, [setLearning])

  const toggleTask = useCallback((id: string) => {
    setLearning(previous => ({
      ...previous,
      completedTaskIds: previous.completedTaskIds.includes(id) ? previous.completedTaskIds.filter(itemId => itemId !== id) : [...previous.completedTaskIds, id],
    }))
  }, [setLearning])

  const resetData = () => {
    if (window.confirm('确定清除本浏览器中的全部问答、自测和学习路径记录吗？此操作不可撤销。')) {
      setLearning(initialLearningState)
      navigate('dashboard')
    }
  }

  return (
    <div className="app-shell">
      <aside className="desktop-sidebar">
        <button className="brand" onClick={() => navigate('dashboard')} aria-label="知阶首页">
          <span className="brand-mark"><BrainCircuit size={25} /></span>
          <span><strong>知阶</strong><small>ZHIJIE · AI STUDY</small></span>
        </button>
        <nav className="side-nav" aria-label="主导航">
          <p>学习工作区</p>
          {navigation.map(item => {
            const Icon = item.icon
            return <button key={item.id} className={activePage === item.id ? 'active' : ''} onClick={() => navigate(item.id)} aria-current={activePage === item.id ? 'page' : undefined}><Icon size={19} /><span>{item.label}</span>{activePage === item.id && <i />}</button>
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="local-note"><ShieldCheck size={20} /><div><strong>本地优先</strong><p>记录仅存于此浏览器，可在下清除。</p></div></div>
          <button className="reset-button" onClick={resetData}><Trash2 size={16} /> 清除学习数据</button>
          <p className="version-note">课程设计原型 · v1.0</p>
        </div>
      </aside>

      <header className="mobile-header">
        <button className="brand" onClick={() => navigate('dashboard')} aria-label="知阶首页"><span className="brand-mark"><BrainCircuit size={22} /></span><span><strong>知阶</strong><small>AI STUDY</small></span></button>
        <span><Map size={15} /> 18 个知识条目</span>
      </header>

      <main className="main-content" id="main-content">
        {activePage === 'dashboard' && <Dashboard state={learning} onAsk={ask} onNavigate={navigate} />}
        {activePage === 'qa' && <QaPage initialQuery={presetQuery} onInitialHandled={clearPresetQuery} onRecord={recordQuery} onFeedback={recordFeedback} />}
        {activePage === 'path' && <PathPage plan={learning.plan} wrongIds={learning.wrongIds} completedTaskIds={learning.completedTaskIds} onPlan={savePlan} onToggleTask={toggleTask} onAsk={ask} />}
        {activePage === 'quiz' && <QuizPage quizTotal={learning.quizTotal} quizCorrect={learning.quizCorrect} wrongIds={learning.wrongIds} onAnswer={recordAnswer} onAsk={ask} />}
        {activePage === 'library' && <LibraryPage onAsk={ask} />}
        <footer className="app-footer"><span>知阶 · 《人工智能导论》课程学习助手</span><span>答案有依据 · 推荐有理由 · 数据可清除</span></footer>
      </main>

      <nav className="mobile-nav" aria-label="移动端主导航">
        {navigation.map(item => {
          const Icon = item.icon
          return <button key={item.id} className={activePage === item.id ? 'active' : ''} onClick={() => navigate(item.id)} aria-current={activePage === item.id ? 'page' : undefined}><Icon size={20} /><span>{item.label}</span></button>
        })}
      </nav>
    </div>
  )
}
