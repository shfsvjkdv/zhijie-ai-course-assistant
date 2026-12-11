import { useState } from 'react'
import { ArrowRight, BookOpenCheck, Check, CheckCircle2, RotateCcw, Target, X } from 'lucide-react'
import { knowledgeBase, knowledgeById, type KnowledgeItem } from '../data/knowledge'

interface Props {
  quizTotal: number
  quizCorrect: number
  wrongIds: string[]
  onAnswer: (id: string, correct: boolean) => void
  onAsk: (query: string) => void
}

export default function QuizPage({ quizTotal, quizCorrect, wrongIds, onAnswer, onAsk }: Props) {
  const [count, setCount] = useState(5)
  const [queue, setQueue] = useState<KnowledgeItem[]>([])
  const [index, setIndex] = useState(0)
  const [selected, setSelected] = useState<number | null>(null)
  const [locked, setLocked] = useState(false)
  const [sessionCorrect, setSessionCorrect] = useState(0)
  const [finished, setFinished] = useState(false)
  const current = queue[index]
  const lifetimeAccuracy = quizTotal ? Math.round(quizCorrect / quizTotal * 100) : 0

  const start = () => {
    const wrongFirst = knowledgeBase.filter(item => wrongIds.includes(item.id))
    const remaining = knowledgeBase.filter(item => !wrongIds.includes(item.id)).sort(() => Math.random() - 0.5)
    setQueue([...wrongFirst, ...remaining].slice(0, count))
    setIndex(0)
    setSelected(null)
    setLocked(false)
    setSessionCorrect(0)
    setFinished(false)
  }

  const submit = () => {
    if (selected === null || locked || !current) return
    const correct = selected === current.quiz.answer
    setLocked(true)
    if (correct) setSessionCorrect(value => value + 1)
    onAnswer(current.id, correct)
  }

  const next = () => {
    if (index + 1 >= queue.length) {
      setFinished(true)
      return
    }
    setIndex(value => value + 1)
    setSelected(null)
    setLocked(false)
  }

  return (
    <div className="page quiz-page">
      <header className="page-title-block">
        <p className="section-kicker">FORMATIVE ASSESSMENT</p>
        <h1>自测与错题巩固</h1>
        <p>错题会优先出现在下一轮，并反哺学习路径。这里的结果只反映当前小样本练习，不作为课程成绩或能力定论。</p>
      </header>

      <section className="quiz-stats" aria-label="自测统计">
        <div><Target size={20} /><span>累计正确率<strong>{lifetimeAccuracy}%</strong></span></div>
        <div><BookOpenCheck size={20} /><span>累计作答<strong>{quizTotal} 题</strong></span></div>
        <div><RotateCcw size={20} /><span>待巩固知识<strong>{wrongIds.length} 项</strong></span></div>
      </section>

      {queue.length === 0 && (
        <section className="quiz-start">
          <div className="quiz-start-visual"><span>?</span><i /><i /><i /></div>
          <div><p className="section-kicker">ADAPTIVE PRACTICE</p><h2>用几道小题，找到下一步</h2><p>每题提交后立即显示解释。若已有错题，系统会先抽取对应知识点；其余题目随机排序。</p><label>本轮题量<select value={count} onChange={event => setCount(Number(event.target.value))}><option value={5}>5 题 · 约 5 分钟</option><option value={10}>10 题 · 约 10 分钟</option></select></label><button className="primary-button" onClick={start}>开始自测 <ArrowRight size={17} /></button></div>
        </section>
      )}

      {current && !finished && (
        <section className="question-panel" data-testid="question-panel">
          <div className="question-progress"><span>第 {index + 1} 题 / 共 {queue.length} 题</span><span>本轮答对 {sessionCorrect} 题</span></div>
          <progress value={index + (locked ? 1 : 0)} max={queue.length} aria-label="本轮答题进度" />
          <p className="question-category">{current.category} · {current.title}</p>
          <h2>{current.quiz.question}</h2>
          <div className="answer-options" role="radiogroup" aria-label="答案选项">
            {current.quiz.options.map((option, optionIndex) => {
              const isCorrect = locked && optionIndex === current.quiz.answer
              const isWrong = locked && selected === optionIndex && optionIndex !== current.quiz.answer
              return <button role="radio" aria-checked={selected === optionIndex} disabled={locked} className={`${selected === optionIndex ? 'selected' : ''} ${isCorrect ? 'correct' : ''} ${isWrong ? 'wrong' : ''}`} key={option} onClick={() => setSelected(optionIndex)}><span>{String.fromCharCode(65 + optionIndex)}</span>{option}{isCorrect && <Check size={18} />}{isWrong && <X size={18} />}</button>
            })}
          </div>
          {locked && <div className={`answer-feedback ${selected === current.quiz.answer ? 'correct-feedback' : 'wrong-feedback'}`} role="status"><strong>{selected === current.quiz.answer ? '回答正确' : '需要再巩固'}</strong><p>{current.quiz.explanation}</p><button className="text-action" onClick={() => onAsk(`请讲解${current.title}`)}>查看完整讲解 <ArrowRight size={15} /></button></div>}
          <div className="question-actions"><button className="secondary-button" onClick={() => { setQueue([]); setSelected(null); setLocked(false) }}>退出本轮</button>{!locked ? <button className="primary-button" disabled={selected === null} onClick={submit}>提交答案</button> : <button className="primary-button" onClick={next}>{index + 1 === queue.length ? '查看结果' : '下一题'} <ArrowRight size={16} /></button>}</div>
        </section>
      )}

      {finished && (
        <section className="quiz-result" data-testid="quiz-result"><CheckCircle2 size={44} /><p className="section-kicker">SESSION COMPLETE</p><h2>本轮答对 {sessionCorrect} / {queue.length} 题</h2><p>正确率 {Math.round(sessionCorrect / queue.length * 100)}%。错题已加入待巩固列表；重新生成学习路径时会自动提高其优先级。</p><div><button className="primary-button" onClick={start}><RotateCcw size={17} /> 再测一轮</button><button className="secondary-button" onClick={() => setQueue([])}>返回设置</button></div></section>
      )}

      {wrongIds.length > 0 && queue.length === 0 && <section className="wrong-list"><h2>当前待巩固</h2><div>{wrongIds.map(id => { const item = knowledgeById.get(id); return item ? <button key={id} onClick={() => onAsk(`请讲解${item.title}`)}>{item.title}<ArrowRight size={15} /></button> : null })}</div></section>}
    </div>
  )
}
