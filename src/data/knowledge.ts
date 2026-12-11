export type Category = '基础概念' | '搜索与推理' | '机器学习' | '深度学习' | '自然语言处理' | '智能应用与伦理'

export interface QuizItem {
  question: string
  options: string[]
  answer: number
  explanation: string
}

export interface KnowledgeItem {
  id: string
  title: string
  aliases: string[]
  category: Category
  difficulty: 1 | 2 | 3
  minutes: number
  summary: string
  explanation: string
  example: string
  pitfall: string
  keywords: string[]
  prereqs: string[]
  source: string
  quiz: QuizItem
}

export const knowledgeBase: KnowledgeItem[] = [
  {
    id: 'ai-agent', title: '人工智能与智能体', aliases: ['AI概念', '什么是人工智能', '智能体'],
    category: '基础概念', difficulty: 1, minutes: 25,
    summary: '人工智能研究如何构建能够感知环境、表示知识、推理并采取行动以实现目标的智能体。',
    explanation: '人工智能不是单一算法，而是研究智能行为及其计算实现的学科。智能体通过传感器感知环境，依据内部状态与目标进行决策，再通过执行器影响环境。评价一个系统时，应同时观察任务、环境、性能标准和行动能力，而不能只看是否使用了热门模型。',
    example: '本网站的问答模块可看作简化智能体：输入是问题，内部状态是课程知识索引，行动是返回证据条目或拒答，性能标准包括命中率与响应时间。',
    pitfall: '“能生成流畅文字”不等于在所有任务上都具有可靠智能；流畅度与事实正确性需要分别评价。',
    keywords: ['人工智能', '智能体', '感知', '决策', '环境', '目标'], prereqs: [],
    source: 'Russell & Norvig《Artificial Intelligence: A Modern Approach》第4版，第1—2章',
    quiz: { question: '描述智能体时，下列哪一组要素最完整？', options: ['界面、颜色、动画、服务器', '感知、决策、行动、性能标准', '模型、显卡、数据、代码', '输入、按钮、文本、链接'], answer: 1, explanation: '智能体需要感知环境并采取行动，其表现还要由明确性能标准评价。' }
  },
  {
    id: 'state-search', title: '状态空间搜索', aliases: ['搜索问题', '状态空间', '宽度优先搜索'],
    category: '搜索与推理', difficulty: 2, minutes: 35,
    summary: '把问题表示为初始状态、动作、转移模型、目标测试和路径代价，再用搜索策略寻找解。',
    explanation: '状态空间搜索的核心是明确“在哪里”“能做什么”“行动后到哪里”“是否达到目标”以及“代价是多少”。宽度优先搜索在单位边代价下能找到最浅解，但内存开销可能很大；深度优先搜索节省内存，却不保证最优，也可能深入无效分支。',
    example: '迷宫寻路中，格子位置是状态，上下左右移动是动作，出口是目标，步数可作为路径代价。',
    pitfall: '不能把“找到一条路径”和“找到代价最小的路径”混为一谈；不同搜索策略的完备性与最优性不同。',
    keywords: ['状态', '动作', '目标测试', '路径代价', '宽度优先', '深度优先'], prereqs: ['ai-agent'],
    source: 'Russell & Norvig《Artificial Intelligence: A Modern Approach》第4版，第3章',
    quiz: { question: '在状态空间问题中，“目标测试”的作用是什么？', options: ['计算显卡利用率', '判断当前状态是否为解', '随机生成初始状态', '增加路径代价'], answer: 1, explanation: '目标测试用于判断状态是否满足任务目标。' }
  },
  {
    id: 'astar', title: 'A*搜索与启发式函数', aliases: ['A星', '启发式搜索', 'h(n)', '评价函数'],
    category: '搜索与推理', difficulty: 3, minutes: 40,
    summary: 'A*以f(n)=g(n)+h(n)综合已发生代价与到目标的估计代价，启发式质量影响搜索效率。',
    explanation: 'g(n)表示从初始状态到节点n的实际路径代价，h(n)估计从n到目标的剩余代价。若启发式不高估真实剩余代价，则称其可采纳；在适当条件下，A*可保证最优。好的启发式应在保持可采纳的同时尽量接近真实代价，从而减少扩展节点数。',
    example: '网格地图中，在只能横竖移动且每步代价相同时，曼哈顿距离是不高估实际最短步数的启发式。',
    pitfall: '估计值越大并不总是越好；一旦高估真实代价，可能失去最优性保证。',
    keywords: ['A*', '启发式', '可采纳', 'g(n)', 'h(n)', 'f(n)', '曼哈顿距离'], prereqs: ['state-search'],
    source: 'Russell & Norvig《Artificial Intelligence: A Modern Approach》第4版，第3章',
    quiz: { question: 'A*搜索中的评价函数通常写作什么？', options: ['f(n)=g(n)+h(n)', 'f(n)=g(n)-h(n)', 'f(n)=g(n)×h(n)', 'f(n)=h(n)/g(n)'], answer: 0, explanation: 'A*将已发生代价g(n)与估计剩余代价h(n)相加。' }
  },
  {
    id: 'ml-paradigms', title: '机器学习的基本范式', aliases: ['机器学习是什么', '监督无监督强化学习区别', '学习范式'],
    category: '机器学习', difficulty: 1, minutes: 30,
    summary: '机器学习从数据或交互经验中改进任务表现，常见范式包括监督学习、无监督学习和强化学习。',
    explanation: '监督学习使用带标签样本学习输入到输出的映射；无监督学习从无标签数据中发现聚类、降维等结构；强化学习通过动作与奖励交互学习策略。三者区别主要在经验来源和学习信号，而不是“算法是否复杂”。',
    example: '垃圾邮件分类属于监督学习；按相似度给未标注文章分组属于聚类；智能体通过游戏奖励学习操作属于强化学习。',
    pitfall: '分类并不总等于监督学习：若完全没有标签，按相似性分组通常是聚类，而非有监督分类。',
    keywords: ['机器学习', '监督学习', '无监督学习', '强化学习', '标签', '奖励', '聚类'], prereqs: ['ai-agent'],
    source: '周志华《机器学习》，第1章；Mitchell《Machine Learning》',
    quiz: { question: '使用大量“邮件文本—是否垃圾邮件”标签训练分类器，属于哪种范式？', options: ['无监督学习', '监督学习', '强化学习', '状态空间搜索'], answer: 1, explanation: '训练样本包含明确输出标签，因此属于监督学习。' }
  },
  {
    id: 'supervised-pipeline', title: '监督学习工作流程', aliases: ['分类流程', '训练流程', '特征与标签'],
    category: '机器学习', difficulty: 2, minutes: 35,
    summary: '监督学习通常包括问题定义、数据治理、特征表示、训练、验证、测试和部署监测。',
    explanation: '首先明确预测对象与使用场景，再检查标签质量、样本代表性和数据泄漏。训练集用于拟合参数，验证集用于选择超参数与模型，测试集只在方案确定后用于相对独立地估计泛化表现。部署后还要监测数据分布变化和错误成本。',
    example: '构建课程问题分类器时，应先定义类别，再划分学生提问数据；不能把同一问题的近重复文本同时放进训练集和测试集。',
    pitfall: '反复根据测试集结果调参会把测试集变成变相训练数据，使评估过于乐观。',
    keywords: ['监督学习', '训练集', '验证集', '测试集', '特征', '标签', '数据泄漏'], prereqs: ['ml-paradigms'],
    source: '李航《统计学习方法》第2版；周志华《机器学习》第2章',
    quiz: { question: '验证集在典型监督学习流程中的主要用途是什么？', options: ['最终公布模型成绩', '选择模型和超参数', '替代全部训练数据', '生成标签'], answer: 1, explanation: '验证集用于模型选择和调参，测试集用于相对独立的最终评估。' }
  },
  {
    id: 'evaluation', title: '分类评价指标与数据划分', aliases: ['准确率精确率召回率', '混淆矩阵', 'F1值', '评估模型'],
    category: '机器学习', difficulty: 2, minutes: 40,
    summary: '准确率适合类别较均衡且错误成本相近的场景；类别不均衡时需结合精确率、召回率和F1。',
    explanation: '精确率衡量被模型判为正类的样本中有多少真正为正类，召回率衡量真正正类中有多少被找回。F1是精确率与召回率的调和平均。Accuracy=（TP+TN）/总数，Precision=TP/（TP+FP），Recall=TP/（TP+FN）。指标选择应由任务错误成本决定。',
    example: '罕见疾病筛查中，若只追求准确率，模型可能倾向全部预测为阴性；此时通常需要特别关注阳性召回率及漏诊代价。',
    pitfall: '不能只报告一个百分比而不说明数据集、类别分布、划分方式和指标定义。',
    keywords: ['准确率', '精确率', '召回率', 'F1', '混淆矩阵', 'TP', 'FP', 'FN'], prereqs: ['supervised-pipeline'],
    source: '周志华《机器学习》，第2章',
    quiz: { question: '“所有真正为正的样本中，被正确识别为正的比例”对应哪个指标？', options: ['精确率', '召回率', '特异度', '路径代价'], answer: 1, explanation: '召回率Recall=TP/（TP+FN）。' }
  },
  {
    id: 'overfitting', title: '过拟合、欠拟合与正则化', aliases: ['过拟合怎么办', '正则化', '泛化能力'],
    category: '机器学习', difficulty: 2, minutes: 35,
    summary: '过拟合表现为训练表现好而新样本表现差；可通过更多有效数据、简化模型、正则化和早停等缓解。',
    explanation: '模型容量、噪声、样本数量和训练时长共同影响拟合状态。欠拟合是模型连训练数据中的主要规律也未学到；过拟合则是把训练集中的偶然噪声当成规律。正则化通过惩罚过复杂参数提高泛化可能性，交叉验证可帮助选择合适强度。',
    example: '决策树若不限制深度，可能把每个训练样本都单独分开；通过剪枝或限制叶节点样本数，可降低这种风险。',
    pitfall: '训练误差接近零不必然代表模型优秀，关键要看未参与训练的样本表现。',
    keywords: ['过拟合', '欠拟合', '正则化', '泛化', '交叉验证', '早停', '剪枝'], prereqs: ['evaluation'],
    source: 'Goodfellow, Bengio & Courville《Deep Learning》，第5章',
    quiz: { question: '下列哪种现象最可能表示过拟合？', options: ['训练集和测试集误差都很高', '训练误差很低而测试误差明显较高', '训练误差与测试误差都较低', '模型无法读取数据'], answer: 1, explanation: '训练集很好而新数据明显变差，是典型过拟合信号。' }
  },
  {
    id: 'decision-tree', title: '决策树与信息增益', aliases: ['决策树原理', '熵', '信息增益', 'ID3'],
    category: '机器学习', difficulty: 2, minutes: 40,
    summary: '决策树通过一系列特征判断划分样本；信息增益度量划分前后不确定性的下降。',
    explanation: '熵刻画集合类别分布的不确定性，某特征划分带来的熵下降称为信息增益。ID3倾向选择信息增益较大的特征，但更通用的方法还会考虑增益率、基尼指数与连续值处理。树模型可解释性较强，却容易在深树条件下过拟合。',
    example: '根据“是否周末、是否下雨、是否有社团活动”判断学生是否去图书馆，可形成一棵嵌套判断树。',
    pitfall: '信息增益可能偏好取值很多的特征，不能把信息增益大直接等同于泛化一定更好。',
    keywords: ['决策树', '熵', '信息增益', '基尼指数', 'ID3', '剪枝'], prereqs: ['supervised-pipeline'],
    source: '周志华《机器学习》，第4章；李航《统计学习方法》第2版，第5章',
    quiz: { question: '信息增益主要衡量什么？', options: ['划分后文件体积增加量', '划分带来的类别不确定性下降', '树的显示宽度', '训练用时增加量'], answer: 1, explanation: '信息增益是按某特征划分前后熵的减少量。' }
  },
  {
    id: 'neural-network', title: '神经网络与前向传播', aliases: ['神经网络原理', '神经元', '激活函数', '前向传播'],
    category: '深度学习', difficulty: 2, minutes: 40,
    summary: '神经网络由带权连接与非线性激活构成，通过前向传播计算输出，再由训练过程调整参数。',
    explanation: '单个神经元对输入做加权求和并经过激活函数。多个层组合可表达复杂非线性映射；没有非线性激活时，多层线性变换仍可合并为一层线性变换。前向传播负责从输入算出预测，损失函数衡量预测与目标的差异。',
    example: '在手写数字识别中，输入是像素特征，输出层给出十个数字类别的分数，训练目标由真实数字标签提供。',
    pitfall: '“层数越多”不必然越好；深度增加也会带来优化、算力与过拟合问题。',
    keywords: ['神经网络', '权重', '偏置', '激活函数', '前向传播', '损失函数'], prereqs: ['ml-paradigms'],
    source: 'Goodfellow, Bengio & Courville《Deep Learning》，第6章',
    quiz: { question: '神经网络中引入非线性激活函数的主要意义是什么？', options: ['让所有输出变成文字', '增强对非线性关系的表达能力', '保证不需要训练数据', '消除全部过拟合'], answer: 1, explanation: '非线性激活使多层网络能够表达复杂非线性映射。' }
  },
  {
    id: 'backpropagation', title: '反向传播与梯度下降', aliases: ['反向传播原理', '梯度下降', '链式法则', '学习率'],
    category: '深度学习', difficulty: 3, minutes: 45,
    summary: '反向传播利用链式法则高效计算损失对各参数的梯度，梯度下降据此迭代更新参数。',
    explanation: '前向传播得到预测和损失后，反向传播从输出端向输入端逐层传递局部导数。梯度下降沿损失下降方向更新参数，学习率控制步长。学习率过大可能震荡，过小则训练缓慢；实际训练常采用小批量梯度估计及自适应优化器。',
    example: '若某权重增大使损失上升，其梯度为正，按“参数减去学习率乘梯度”的规则更新会使该权重减小。',
    pitfall: '反向传播不是另一种独立学习范式，而是计算梯度的方法；参数更新通常由优化算法完成。',
    keywords: ['反向传播', '梯度', '链式法则', '梯度下降', '学习率', '优化器'], prereqs: ['neural-network'],
    source: 'Goodfellow, Bengio & Courville《Deep Learning》，第6、8章',
    quiz: { question: '反向传播的核心数学工具是什么？', options: ['链式法则', '曼哈顿距离', '信息增益', '拓扑排序'], answer: 0, explanation: '反向传播利用链式法则组合各层局部导数。' }
  },
  {
    id: 'cnn', title: '卷积神经网络与视觉特征', aliases: ['CNN', '卷积网络', '图像识别', '池化'],
    category: '深度学习', difficulty: 3, minutes: 40,
    summary: '卷积神经网络利用局部连接、权重共享等机制提取空间特征，适合图像等网格数据。',
    explanation: '卷积核在输入上滑动，对局部区域做加权计算并生成特征图。权重共享减少参数并带来一定的平移适应性；池化或步幅卷积可降低空间分辨率。深层网络可逐步组合边缘、纹理、部件和对象级特征。',
    example: '垃圾图像分类模型可先学习边缘和纹理，再在更高层组合成瓶身、纸张等具有判别力的结构。',
    pitfall: '卷积网络并不会天然理解图像语义，数据偏差、背景捷径和分布变化仍可能导致错误。',
    keywords: ['CNN', '卷积', '卷积核', '特征图', '池化', '权重共享', '图像'], prereqs: ['neural-network'],
    source: 'Goodfellow, Bengio & Courville《Deep Learning》，第9章',
    quiz: { question: '卷积神经网络中“权重共享”主要指什么？', options: ['所有样本使用同一标签', '同一卷积核在不同位置复用参数', '所有层输出完全相同', '测试集共享给训练集'], answer: 1, explanation: '同一卷积核在不同空间位置复用，可显著减少参数。' }
  },
  {
    id: 'text-vector', title: '文本表示、TF-IDF与BM25', aliases: ['文本向量化', 'TFIDF', 'BM25', '检索算法', '词频逆文档频率'],
    category: '自然语言处理', difficulty: 2, minutes: 45,
    summary: '稀疏文本检索用词项权重表示文档；BM25在词频、逆文档频率之外加入文档长度归一化与饱和机制。',
    explanation: 'TF-IDF提高在少数文档中集中出现词项的权重。BM25进一步限制词频无限增长的影响，并用平均文档长度调节长短文档的可比性。本系统把标题、别名、关键词与正文分字段加权，再通过中文词组与二元字符片段共同索引，兼顾术语匹配和未登录表达。',
    example: '“反向传播”若在课程库中只集中出现于少数条目，其逆文档频率较高，对区分问题主题比普通词“介绍”更有帮助。',
    pitfall: '稀疏检索擅长字面术语匹配，但同义表达、复杂推理与上下文消解能力有限，不能把相似度当作事实置信度。',
    keywords: ['TF-IDF', 'BM25', '词频', '逆文档频率', '文本表示', '检索', '长度归一化'], prereqs: ['ml-paradigms'],
    source: 'Manning, Raghavan & Schütze《Introduction to Information Retrieval》；Robertson & Zaragoza（2009）',
    quiz: { question: 'BM25加入文档长度归一化的主要目的是什么？', options: ['让所有文档一样长', '减少长短文档不可比带来的评分偏差', '自动生成图片', '替代全部词项权重'], answer: 1, explanation: '长度归一化用于降低文档长度差异对评分的影响。' }
  },
  {
    id: 'rag', title: '检索增强生成与可追溯问答', aliases: ['RAG', '检索增强生成', '知识库问答', '大模型幻觉'],
    category: '自然语言处理', difficulty: 3, minutes: 40,
    summary: '检索增强生成先获取外部知识，再把证据提供给生成模型，以提升知识更新能力与答案可追溯性。',
    explanation: '典型RAG包含知识处理、索引、检索、上下文组装和生成。检索可以补充模型参数中没有的课程资料，但检索错误、证据不完整或生成不忠实仍会导致错误。工程上应展示来源、设置无答案阈值，并分别评价检索命中和答案忠实度。本原型只实现可解释检索与证据呈现，不调用生成式大模型。',
    example: '课程助手先检索到“BM25”条目，再把条目摘要与出处呈现给学生；若最高相关度不足，则提示换个问法而非编造答案。',
    pitfall: '接入RAG不等于消灭幻觉；还需要评价检索质量、上下文覆盖和生成内容与证据的一致性。',
    keywords: ['RAG', '检索增强生成', '知识库', '证据', '幻觉', '可追溯', '召回'], prereqs: ['text-vector'],
    source: 'Lewis et al.（2020）；Gao et al.（2023）',
    quiz: { question: '下列哪项最能提高课程问答的可追溯性？', options: ['隐藏全部来源', '展示支持答案的知识条目与出处', '只增加回答长度', '无论相关问题都输出固定答案'], answer: 1, explanation: '来源和证据让学生能够核查答案依据。' }
  },
  {
    id: 'recommender', title: '个性化推荐与学习路径', aliases: ['推荐系统', '学习路径推荐', '个性化学习', '先修关系'],
    category: '智能应用与伦理', difficulty: 2, minutes: 40,
    summary: '学习路径推荐综合学习者状态、目标、资源难度和先修关系，给出有序且可解释的学习任务。',
    explanation: '通用推荐系统关注用户与物品的匹配，学习路径还必须处理知识点的先后约束。原型以目标类别、当前水平、每周可用时间和错题记录计算优先级，再按先修关系拓扑排序并分配到各周。它属于透明的规则与图排序方法，不声称具有深层认知诊断能力。',
    example: '若学生在“文本表示”自测中答错且选择项目实践目标，系统会提高该条目优先级，并确保它出现在RAG任务之前。',
    pitfall: '推荐结果只是基于有限自报信息与少量题目的建议，不能替代教师诊断，也不应被理解为能力定论。',
    keywords: ['推荐系统', '学习路径', '个性化', '先修关系', '拓扑排序', '学习者模型'], prereqs: ['ml-paradigms'],
    source: 'Ma et al.（2023）；Koren, Bell & Volinsky（2009）',
    quiz: { question: '学习路径推荐相比普通内容推荐额外强调什么？', options: ['页面颜色一致', '知识点之间的先修顺序', '推荐条目越多越好', '隐藏推荐依据'], answer: 1, explanation: '学习具有累积性，因此路径必须考虑先修关系与学习顺序。' }
  },
  {
    id: 'ai-ethics', title: 'AI公平、隐私与学术诚信', aliases: ['人工智能伦理', '算法公平', '隐私保护', 'AI使用声明'],
    category: '智能应用与伦理', difficulty: 1, minutes: 30,
    summary: 'AI应用应同时评价公平性、隐私、安全、透明与责任边界，教育场景还需如实披露AI辅助范围。',
    explanation: '训练数据中的历史偏差可能被模型复制或放大；敏感数据的收集应遵循目的明确、最小必要和可控保存原则。面向学习者时，应说明系统能做什么、不能做什么以及数据保存在哪里。使用AI辅助课程作业，应保留关键提示词和修改记录，并由学习者核验事实、理解实现和独立完成要求由本人完成的部分。',
    example: '本系统不收集姓名与学号，问答和学习记录默认只存于当前浏览器，并提供一键清除；报告同时披露AI用于代码与文字辅助的范围。',
    pitfall: '“数据没有上传服务器”不等于没有任何风险，共用设备上的其他使用者仍可能看到本地记录。',
    keywords: ['伦理', '公平', '隐私', '透明', '学术诚信', '本地存储', '责任'], prereqs: ['ai-agent'],
    source: 'Kasneci et al.（2023）；课程《考核任务说明书及评分标准》',
    quiz: { question: '下列哪种做法更符合教育场景中的负责任AI使用？', options: ['隐瞒AI参与并虚构测试', '披露AI用途、核验结果并保护个人数据', '收集越多隐私越好', '把推荐结果当作能力定论'], answer: 1, explanation: '透明披露、人工核验和隐私保护是负责任使用的重要方面。' }
  },
  {
    id: 'knowledge-graph', title: '知识图谱与关系表示', aliases: ['知识图谱', '实体关系', '语义网络', '图表示'],
    category: '智能应用与伦理', difficulty: 2, minutes: 35,
    summary: '知识图谱用实体及其关系组织知识，可支持导航、检索、推荐和一定程度的推理。',
    explanation: '图结构通常以节点表示实体或概念，以边表示先修、包含、同义或关联等关系。构建时需明确实体消歧、关系定义和来源，避免把不确定关联当成事实。本网站把知识点作为节点，把先修关系作为有向边，用于可视化与路径排序。',
    example: '“文本表示—是先修→检索增强生成”表示学习顺序约束，不表示两个概念完全等价。',
    pitfall: '图上存在连线不必然代表严格因果关系；关系类型和证据来源必须明确。',
    keywords: ['知识图谱', '实体', '关系', '节点', '有向边', '先修', '推理'], prereqs: ['ai-agent'],
    source: 'Ma et al.（2023）；Zhang, Liu & Wang（2023）',
    quiz: { question: '本系统的知识图谱中，有向边主要表示什么关系？', options: ['颜色相似', '先修依赖', '随机连接', '文件大小'], answer: 1, explanation: '边从先修知识指向后续知识，用于约束学习顺序。' }
  },
  {
    id: 'human-ai', title: '人机协同与提示词迭代', aliases: ['提示词工程', '人机协同', 'Prompt', 'AI辅助开发'],
    category: '智能应用与伦理', difficulty: 1, minutes: 30,
    summary: '高质量人机协同需要清晰任务上下文、可检验输出标准、工具反馈和人工核验，而非只追求一次生成。',
    explanation: '有效提示词通常说明目标用户、输入材料、功能边界、输出格式和验收条件。AI生成后，应通过构建、代码审查、边界用例和真实浏览器操作检验，再把具体错误反馈给AI修正。人工需要决定需求优先级、评估事实与测试证据，并承担最终表达和学术诚信责任。',
    example: '与其只说“做一个学习网站”，更有效的是说明“答案须来自内置知识库，低相关度时拒答，给出命中词、出处和可复现测试”。',
    pitfall: '把AI输出直接当成已验证结果，会放大事实错误、死按钮和虚构测试等风险。',
    keywords: ['人机协同', '提示词', '迭代', '人工核验', '测试', 'AI辅助开发'], prereqs: ['ai-agent'],
    source: '课程《考核任务说明书及评分标准》；Lewis et al.（2020）',
    quiz: { question: '下列哪种AI辅助开发流程最可靠？', options: ['一次生成后不检查', '明确验收标准并用真实测试驱动修改', '只截首页不操作', '虚构全部测试数据'], answer: 1, explanation: '明确标准和真实反馈能把生成结果转化为可验证的工程成果。' }
  },
  {
    id: 'intelligent-tutoring', title: '智能导师系统与形成性评价', aliases: ['智能导师', 'ITS', '形成性评价', '自适应学习'],
    category: '智能应用与伦理', difficulty: 2, minutes: 35,
    summary: '智能导师系统通过学习者模型、领域知识与教学策略提供适应性反馈，形成性评价强调在学习过程中改进。',
    explanation: '典型智能导师包含领域模型、学习者模型和教学模型。学习者模型估计当前掌握状态，教学模型决定提示、练习与反馈。形成性评价的目的不是只给分数，而是发现误解并调整后续学习。本原型以错题分布作为非常简化的学习者状态，用解释反馈和路径重排模拟部分功能。',
    example: '学生答错“精确率与召回率”后，系统不仅显示正确答案，还解释指标含义，并在下一轮优先安排同类概念。',
    pitfall: '少量选择题无法完整刻画认知状态，不能据此推断学习者的智力、能力或长期表现。',
    keywords: ['智能导师', 'ITS', '学习者模型', '形成性评价', '自适应', '反馈'], prereqs: ['recommender'],
    source: 'VanLehn（2011）；Ma et al.（2023）',
    quiz: { question: '形成性评价的主要目的是什么？', options: ['只在期末排名', '在学习过程中提供反馈并促进改进', '隐藏错误原因', '替代全部学习活动'], answer: 1, explanation: '形成性评价重在诊断和反馈，而不是一次性终结判断。' }
  }
]

export const categories: Category[] = ['基础概念', '搜索与推理', '机器学习', '深度学习', '自然语言处理', '智能应用与伦理']
export const knowledgeById = new Map(knowledgeBase.map(item => [item.id, item]))
