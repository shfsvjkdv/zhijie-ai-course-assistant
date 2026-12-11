import { describe, expect, it } from 'vitest'
import { retrieve } from './retrieval'

const cases = [
  ['什么是人工智能和智能体？', 'ai-agent'],
  ['状态空间搜索中的目标测试是什么？', 'state-search'],
  ['A*搜索的启发式函数为什么不能高估？', 'astar'],
  ['监督学习无监督学习强化学习有什么区别？', 'ml-paradigms'],
  ['训练集验证集测试集如何划分？', 'supervised-pipeline'],
  ['精确率和召回率有什么区别？', 'evaluation'],
  ['训练误差低测试误差高，过拟合怎么办？', 'overfitting'],
  ['决策树的信息增益和熵是什么？', 'decision-tree'],
  ['神经网络为什么需要激活函数？', 'neural-network'],
  ['反向传播如何利用链式法则计算梯度？', 'backpropagation'],
  ['卷积神经网络CNN权重共享有什么作用？', 'cnn'],
  ['BM25为什么要进行文档长度归一化？', 'text-vector'],
  ['RAG检索增强生成如何减少幻觉？', 'rag'],
  ['个性化学习路径推荐为什么考虑先修关系？', 'recommender'],
  ['AI伦理中的隐私保护和学术诚信怎么做？', 'ai-ethics'],
  ['知识图谱如何表示实体关系？', 'knowledge-graph'],
  ['提示词工程和人机协同如何迭代？', 'human-ai'],
  ['智能导师系统ITS的学习者模型是什么？', 'intelligent-tutoring'],
] as const

describe('course knowledge retrieval', () => {
  it.each(cases)('retrieves the intended evidence for %s', (query, expected) => {
    const result = retrieve(query)
    expect(result.accepted).toBe(true)
    expect(result.results[0].item.id).toBe(expected)
  })

  it.each(['今天中午吃什么？', '如何更换汽车轮胎？', '明天天气怎么样？'])('rejects out-of-scope query: %s', query => {
    const result = retrieve(query)
    expect(result.accepted).toBe(false)
  })

  it('returns measurable finite latency and ordered scores', () => {
    const result = retrieve('什么是BM25？')
    expect(Number.isFinite(result.latencyMs)).toBe(true)
    expect(result.latencyMs).toBeGreaterThanOrEqual(0)
    expect(result.results[0].score).toBeGreaterThanOrEqual(result.results[1].score)
  })
})
