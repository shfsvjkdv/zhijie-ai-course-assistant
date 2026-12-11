import { knowledgeBase, knowledgeById, type KnowledgeItem } from '../data/knowledge'

export interface ScoredItem {
  item: KnowledgeItem
  score: number
}

export interface RetrievalResult {
  accepted: boolean
  results: ScoredItem[]
  matchedTerms: string[]
  latencyMs: number
  level: '高' | '中' | '低'
}

const stopwords = new Set(['什么', '怎么', '怎样', '如何', '为什么', '请问', '一下', '介绍', '讲讲', '讲解', '概念', '原理', '区别', '哪些', '是否', '可以', '就是', '之间', '以及', '一个', '这个', '我们', '他们', '进行', '使用', '作用', '意思', '吗', '呢', '的', '了', '是', '和', '与', '在', '有', '为', '中'])

const synonymGroups = [
  ['人工智能', 'AI'], ['智能体', 'agent'], ['机器学习', 'machinelearning'], ['深度学习', 'deeplearning'],
  ['神经网络', '神经网'], ['反向传播', '反传', 'backpropagation'], ['梯度下降', 'gradientdescent'],
  ['卷积神经网络', 'CNN', '卷积网络'], ['检索增强生成', 'RAG'], ['知识库问答', '课程问答'],
  ['准确率', 'accuracy'], ['精确率', 'precision'], ['召回率', 'recall'], ['过拟合', '过度拟合'],
  ['提示词', 'prompt'], ['个性化学习', '自适应学习'], ['知识图谱', '语义网络'], ['学习路径', '路径推荐'],
  ['人工智能伦理', 'AI伦理'], ['文本表示', '文本向量化'], ['A*', 'A星', '启发式搜索'],
]

const vocabulary = Array.from(new Set([
  ...synonymGroups.flat(),
  ...knowledgeBase.flatMap(item => [item.title, ...item.aliases, ...item.keywords]),
  '训练集', '验证集', '测试集', '数据划分', '泛化', '模型评估', '监督学习', '无监督学习', '强化学习',
  '状态空间', '启发式函数', '前向传播', '学习率', '激活函数', '池化', '图像识别', '隐私保护',
  '学术诚信', '形成性评价', '智能导师', '人机协同', '拓扑排序', '信息增益', '决策树', '正则化',
])).filter(Boolean).sort((a, b) => b.length - a.length)

const normalize = (text: string) => text.toLowerCase().replace(/\s+/g, '').replace(/[，。！？；：、“”‘’（）()【】《》<>？?！!,;:'"]/g, '')

export function tokenize(text: string): string[] {
  const normalized = normalize(text)
  const tokens: string[] = []
  const latin = normalized.match(/[a-z][a-z0-9*+-]*/g) ?? []
  tokens.push(...latin)

  for (const term of vocabulary) {
    const needle = normalize(term)
    if (needle.length > 1 && normalized.includes(needle)) tokens.push(needle)
  }

  const chineseRuns = normalized.match(/[\u3400-\u9fff]+/g) ?? []
  for (const run of chineseRuns) {
    for (let i = 0; i < run.length - 1; i += 1) {
      const gram = run.slice(i, i + 2)
      if (!stopwords.has(gram)) tokens.push(gram)
    }
    for (const stopword of stopwords) {
      if (stopword.length > 1 && run.includes(stopword)) tokens.push(`stop:${stopword}`)
    }
  }

  for (const group of synonymGroups) {
    if (group.some(term => normalized.includes(normalize(term)))) {
      tokens.push(`concept:${normalize(group[0])}`)
    }
  }
  return tokens
}

const docText = (item: KnowledgeItem) => [
  ...Array(5).fill(item.title),
  ...Array(4).fill(item.aliases.join(' ')),
  ...Array(4).fill(item.keywords.join(' ')),
  ...Array(2).fill(item.summary),
  item.explanation,
  item.example,
  item.pitfall,
].join(' ')

const documents = knowledgeBase.map(item => {
  const tokens = tokenize(docText(item))
  const frequencies = new Map<string, number>()
  tokens.forEach(token => frequencies.set(token, (frequencies.get(token) ?? 0) + 1))
  return { item, frequencies, length: tokens.length }
})

const averageLength = documents.reduce((sum, doc) => sum + doc.length, 0) / documents.length
const documentFrequency = new Map<string, number>()
for (const doc of documents) {
  for (const token of doc.frequencies.keys()) {
    documentFrequency.set(token, (documentFrequency.get(token) ?? 0) + 1)
  }
}

export function retrieve(query: string): RetrievalResult {
  const started = performance.now()
  const queryTokens = tokenize(query).filter(token => !token.startsWith('stop:'))
  const uniqueTokens = Array.from(new Set(queryTokens))
  const scores = documents.map(doc => {
    let score = 0
    for (const token of uniqueTokens) {
      if (token.startsWith('concept:')) continue
      const frequency = doc.frequencies.get(token) ?? 0
      const conceptBoost = queryTokens.includes(`concept:${token}`) ? 1.2 : 0
      if (!frequency && !conceptBoost) continue
      const df = documentFrequency.get(token) ?? 0
      const idf = Math.log(1 + (documents.length - df + 0.5) / (df + 0.5))
      const k1 = 1.5
      const b = 0.72
      const saturation = frequency === 0 ? 0 : (frequency * (k1 + 1)) / (frequency + k1 * (1 - b + b * doc.length / averageLength))
      score += idf * saturation + conceptBoost
    }
    const directAlias = doc.item.aliases.some(alias => normalize(query).includes(normalize(alias)) && normalize(alias).length >= 2)
    const directTitle = normalize(query).includes(normalize(doc.item.title))
    if (directAlias) score += 3.5
    if (directTitle) score += 4.5
    return { item: doc.item, score }
  }).sort((a, b) => b.score - a.score)

  const top = scores[0]
  const second = scores[1]
  const normalizedQuery = normalize(query)
  const meaningfulTerms = vocabulary.filter(term => {
    const needle = normalize(term)
    return needle.length >= 2 && normalizedQuery.includes(needle) && !stopwords.has(needle)
  }).slice(0, 6)
  const strongMatch = meaningfulTerms.length > 0 || /bm25|tfidf|rag|cnn|a\*|ai/i.test(query)
  const accepted = query.trim().length >= 2 && top.score >= 3.2 && strongMatch
  const margin = top.score - (second?.score ?? 0)
  const level = !accepted ? '低' : top.score >= 12 && margin >= 0.5 ? '高' : '中'

  return {
    accepted,
    results: scores.slice(0, 3),
    matchedTerms: meaningfulTerms,
    latencyMs: performance.now() - started,
    level,
  }
}

export function getRelatedItems(id: string) {
  const item = knowledgeById.get(id)
  if (!item) return []
  return knowledgeBase
    .filter(candidate => candidate.id !== id && (candidate.category === item.category || candidate.prereqs.includes(id) || item.prereqs.includes(candidate.id)))
    .slice(0, 3)
}
