import { useMemo, useState } from 'react'
import { ArrowRight, BookOpen, Clock3, Search } from 'lucide-react'
import { categories, knowledgeBase, knowledgeById, type Category } from '../data/knowledge'

export default function LibraryPage({ onAsk }: { onAsk: (query: string) => void }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState<Category | '全部'>('全部')
  const filtered = useMemo(() => knowledgeBase.filter(item => {
    const inCategory = category === '全部' || item.category === category
    const haystack = [item.title, item.summary, item.category, ...item.aliases, ...item.keywords].join(' ').toLowerCase()
    return inCategory && haystack.includes(query.trim().toLowerCase())
  }), [category, query])

  return (
    <div className="page library-page">
      <header className="page-title-block">
        <p className="section-kicker">VERIFIED COURSE COLLECTION</p>
        <h1>课程知识库</h1>
        <p>18 个核心条目均包含讲解、实例、误区、先修关系与自测题。问答系统只能从这里检索证据。</p>
      </header>
      <div className="library-toolbar">
        <label className="library-search"><Search size={18} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="搜索术语、别名或关键词" aria-label="搜索知识库" /></label>
        <span>{filtered.length} / {knowledgeBase.length} 条</span>
      </div>
      <div className="category-filters" aria-label="按分类筛选">
        {(['全部', ...categories] as const).map(item => <button key={item} className={category === item ? 'active' : ''} onClick={() => setCategory(item)}>{item}</button>)}
      </div>
      {filtered.length === 0 ? <div className="qa-empty"><BookOpen size={32} /><h2>没有匹配条目</h2><p>请缩短关键词或切换分类。</p></div> : (
        <div className="library-list">
          {filtered.map((item, index) => (
            <details key={item.id} className="knowledge-entry">
              <summary>
                <span className="entry-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="entry-title"><small>{item.category}</small><strong>{item.title}</strong></span>
                <span className="entry-time"><Clock3 size={15} /> {item.minutes} 分钟</span>
                <span className="entry-toggle">展开</span>
              </summary>
              <div className="entry-body">
                <p className="entry-summary">{item.summary}</p>
                <div className="entry-columns"><div><h3>知识讲解</h3><p>{item.explanation}</p></div><div><h3>实例</h3><p>{item.example}</p></div></div>
                <div className="entry-prereqs"><strong>先修：</strong>{item.prereqs.length ? item.prereqs.map(id => knowledgeById.get(id)?.title).join('、') : '无，可直接学习'}</div>
                <div className="source-line"><BookOpen size={17} /><span><strong>依据：</strong>{item.source}</span></div>
                <button className="text-action" onClick={() => onAsk(`请讲解${item.title}`)}>进入问答视图 <ArrowRight size={16} /></button>
              </div>
            </details>
          ))}
        </div>
      )}
    </div>
  )
}
