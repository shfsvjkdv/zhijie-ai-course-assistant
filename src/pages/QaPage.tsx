import { useCallback, useEffect, useRef, useState } from 'react'
import { AlertCircle, ArrowRight, BookMarked, Check, Clock3, Lightbulb, RotateCcw, Search, ThumbsDown, ThumbsUp, X } from 'lucide-react'
import { retrieve, type RetrievalResult } from '../lib/retrieval'
import type { HistoryEntry } from '../types/learning'

interface Props {
  initialQuery: string
  onInitialHandled: () => void
  onRecord: (entry: HistoryEntry) => void
  onFeedback: (id: string, feedback: 'helpful' | 'unhelpful') => void
}

const examples = ['机器学习和深度学习有什么关系？', '精确率和召回率有什么区别？', 'RAG为什么还需要检索？', '如何缓解过拟合？']

export default function QaPage({ initialQuery, onInitialHandled, onRecord, onFeedback }: Props) {
  const [query, setQuery] = useState('')
  const [result, setResult] = useState<RetrievalResult | null>(null)
  const [historyId, setHistoryId] = useState('')
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState<'helpful' | 'unhelpful' | null>(null)
  const handledInitial = useRef(false)

  const runQuery = useCallback((text: string) => {
    const cleaned = text.trim()
    if (cleaned.length < 2) {
      setError('请至少输入两个字符，并尽量包含具体课程术语。')
      return
    }
    setError('')
    setQuery(cleaned)
    setFeedback(null)
    const retrieval = retrieve(cleaned)
    setResult(retrieval)
    const entry: HistoryEntry = {
      id: `query-${Date.now()}`,
      query: cleaned,
      itemId: retrieval.accepted ? retrieval.results[0].item.id : undefined,
      accepted: retrieval.accepted,
      latencyMs: retrieval.latencyMs,
      createdAt: new Date().toISOString(),
    }
    setHistoryId(entry.id)
    onRecord(entry)
  }, [onRecord])

  useEffect(() => {
    if (!initialQuery || handledInitial.current) return
    handledInitial.current = true
    const timer = window.setTimeout(() => {
      runQuery(initialQuery)
      onInitialHandled()
    }, 0)
    return () => window.clearTimeout(timer)
  }, [initialQuery, onInitialHandled, runQuery])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    runQuery(query)
  }

  const giveFeedback = (value: 'helpful' | 'unhelpful') => {
    setFeedback(value)
    onFeedback(historyId, value)
  }

  const best = result?.accepted ? result.results[0].item : null

  return (
    <div className="page qa-page">
      <header className="page-title-block">
        <p className="section-kicker">GROUNDED COURSE Q&amp;A</p>
        <h1>课程知识问答</h1>
        <p>系统只依据内置课程知识库作答。它展示检索证据，不生成无依据的新事实；匹配不足时会明确拒答。</p>
      </header>

      <form className="qa-composer" onSubmit={submit}>
        <label htmlFor="course-question">输入你的课程问题</label>
        <textarea id="course-question" value={query} onChange={event => setQuery(event.target.value)} placeholder="建议包含明确术语，例如“BM25为什么要做文档长度归一化？”" rows={4} maxLength={200} />
        <div className="composer-footer">
          <span>{query.length}/200 · 当前知识库 18 个核心条目</span>
          <div>
            {query && <button type="button" className="icon-text-button" onClick={() => { setQuery(''); setResult(null); setError('') }}><RotateCcw size={16} /> 清空</button>}
            <button type="submit" className="primary-button"><Search size={17} /> 检索知识</button>
          </div>
        </div>
        {error && <p className="form-error" role="alert"><AlertCircle size={16} />{error}</p>}
      </form>

      <div className="example-row qa-examples"><span>示例</span>{examples.map(example => <button className="example-chip" key={example} onClick={() => runQuery(example)}>{example}</button>)}</div>

      {!result && (
        <div className="qa-empty">
          <BookMarked size={34} />
          <h2>先找到证据，再组织答案</h2>
          <p>检索结果会显示匹配强度、命中术语、知识出处与相邻条目。响应时间由浏览器即时测量。</p>
        </div>
      )}

      {result && !best && (
        <section className="rejection-panel" role="status">
          <AlertCircle size={28} />
          <div>
            <p className="section-kicker">LOW RELEVANCE · 已拒答</p>
            <h2>知识库中没有足够可靠的对应内容</h2>
            <p>最高检索得分 {result.results[0].score.toFixed(2)}，未达到 3.20 的展示阈值，或问题未包含可识别课程术语。系统不会把弱相关条目伪装成确定答案。</p>
            <div className="rejection-advice"><strong>可以这样改</strong><span>补充“过拟合、BM25、神经网络”等具体术语，或到知识库按分类浏览。</span></div>
          </div>
        </section>
      )}

      {result && best && (
        <div className="answer-area" data-testid="answer-area">
          <section className="answer-main">
            <div className="answer-status-row">
              <span className={`confidence-badge confidence-${result.level}`}><Check size={15} /> 匹配强度：{result.level}</span>
              <span><Clock3 size={15} /> 本地检索 {result.latencyMs.toFixed(2)} ms</span>
              <span>得分 {result.results[0].score.toFixed(2)}</span>
            </div>
            <p className="section-kicker">BEST MATCH · {best.category}</p>
            <h2>{best.title}</h2>
            <p className="answer-summary">{best.summary}</p>
            <div className="answer-explanation"><h3>知识讲解</h3><p>{best.explanation}</p></div>
            <div className="example-block"><Lightbulb size={20} /><div><h3>联系实例</h3><p>{best.example}</p></div></div>
            <div className="pitfall-block"><AlertCircle size={19} /><div><strong>常见误区</strong><p>{best.pitfall}</p></div></div>
            <div className="source-line"><BookMarked size={17} /><span><strong>依据：</strong>{best.source}</span></div>
            <div className="feedback-row">
              <span>这条证据是否解决了你的问题？</span>
              <button className={feedback === 'helpful' ? 'selected' : ''} onClick={() => giveFeedback('helpful')}><ThumbsUp size={16} /> {feedback === 'helpful' ? '已标记有帮助' : '有帮助'}</button>
              <button className={feedback === 'unhelpful' ? 'selected' : ''} onClick={() => giveFeedback('unhelpful')}><ThumbsDown size={16} /> {feedback === 'unhelpful' ? '已记录' : '未解决'}</button>
            </div>
          </section>
          <aside className="retrieval-sidebar">
            <div><h3>命中术语</h3><div className="matched-terms">{result.matchedTerms.length ? result.matchedTerms.map(term => <span key={term}>{term}</span>) : <span>字符片段匹配</span>}</div></div>
            <div><h3>相邻检索结果</h3>{result.results.slice(1).map((scored, index) => <button key={scored.item.id} onClick={() => runQuery(`请讲解${scored.item.title}`)}><span>0{index + 2}</span><strong>{scored.item.title}</strong><small>{scored.score.toFixed(2)} 分</small><ArrowRight size={15} /></button>)}</div>
            <p className="method-note">BM25得分用于比较字面相像程度，不等同于答案为真的概率。</p>
          </aside>
        </div>
      )}

      {result && !best && (
        <button className="secondary-button rejection-reset" onClick={() => { setResult(null); setQuery('') }}><X size={16} /> 返回并重新提问</button>
      )}
    </div>
  )
}
