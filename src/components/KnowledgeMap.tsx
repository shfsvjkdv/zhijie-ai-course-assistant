import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, MousePointer2 } from 'lucide-react'
import { categories, knowledgeBase, knowledgeById, type Category } from '../data/knowledge'

const categoryColor: Record<Category, string> = {
  基础概念: '#2052BB',
  搜索与推理: '#4797D9',
  机器学习: '#E92525',
  深度学习: '#EBBC3F',
  自然语言处理: '#985FDE',
  智能应用与伦理: '#0064E6',
}

interface NodePosition { x: number; y: number; tx: number; ty: number }

export default function KnowledgeMap({ onAsk }: { onAsk: (query: string) => void }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const wrapRef = useRef<HTMLDivElement>(null)
  const positionsRef = useRef<NodePosition[]>([])
  const dragRef = useRef<number | null>(null)
  const [selectedId, setSelectedId] = useState('text-vector')
  const selected = knowledgeById.get(selectedId) ?? knowledgeBase[0]

  useEffect(() => {
    const canvas = canvasRef.current
    const wrap = wrapRef.current
    if (!canvas || !wrap) return
    const context = canvas.getContext('2d')
    if (!context) return
    let frame = 0
    let width = 0
    let height = 0
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    const computeTargets = () => {
      const mobile = width < 640
      const columns = mobile ? 2 : 3
      const rows = Math.ceil(categories.length / columns)
      const cellWidth = width / columns
      const cellHeight = height / rows
      const next: NodePosition[] = knowledgeBase.map((item, index) => {
        const categoryIndex = categories.indexOf(item.category)
        const groupItems = knowledgeBase.filter(candidate => candidate.category === item.category)
        const localIndex = groupItems.findIndex(candidate => candidate.id === item.id)
        const col = categoryIndex % columns
        const row = Math.floor(categoryIndex / columns)
        const padding = Math.max(16, Math.min(30, cellHeight * 0.12))
        const usableHeight = Math.max(0, cellHeight - padding * 2)
        const step = groupItems.length > 1 ? usableHeight / (groupItems.length - 1) : 0
        const old = positionsRef.current[index]
        const tx = cellWidth * col + 18
        const ty = groupItems.length === 1
          ? cellHeight * (row + 0.5)
          : cellHeight * row + padding + localIndex * step
        return { x: old?.x ?? tx, y: old?.y ?? ty, tx, ty }
      })
      positionsRef.current = next
    }

    const resize = () => {
      const rect = wrap.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      canvas.style.width = `${width}px`
      canvas.style.height = `${height}px`
      context.setTransform(dpr, 0, 0, dpr, 0, 0)
      computeTargets()
    }

    const draw = () => {
      context.clearRect(0, 0, width, height)
      const positions = positionsRef.current
      context.lineWidth = 1
      knowledgeBase.forEach((item, index) => {
        item.prereqs.forEach(prereq => {
          const fromIndex = knowledgeBase.findIndex(candidate => candidate.id === prereq)
          const from = positions[fromIndex]
          const to = positions[index]
          if (!from || !to) return
          context.beginPath()
          context.strokeStyle = 'rgba(68, 68, 68, 0.14)'
          context.moveTo(from.x, from.y)
          context.lineTo(to.x, to.y)
          context.stroke()
        })
      })

      knowledgeBase.forEach((item, index) => {
        const point = positions[index]
        if (!point) return
        if (!reducedMotion && dragRef.current !== index) {
          point.x += (point.tx - point.x) * 0.14
          point.y += (point.ty - point.y) * 0.14
        } else if (reducedMotion) {
          point.x = point.tx
          point.y = point.ty
        }
        const active = item.id === selectedId
        context.beginPath()
        context.fillStyle = categoryColor[item.category]
        context.arc(point.x, point.y, active ? 9 : 6, 0, Math.PI * 2)
        context.fill()
        if (active) {
          context.beginPath()
          context.strokeStyle = '#444444'
          context.lineWidth = 1.5
          context.arc(point.x, point.y, 14, 0, Math.PI * 2)
          context.stroke()
        }
        context.fillStyle = active ? '#292d33' : '#555b63'
        context.font = `${active ? 600 : 400} ${active ? 12 : 11}px "IBM Plex Sans", "Microsoft YaHei", sans-serif`
        context.textAlign = 'left'
        const columns = width < 640 ? 2 : 3
        const maxLabelWidth = width / columns - 44
        let label = item.title
        if (context.measureText(label).width > maxLabelWidth) {
          while (label.length > 2 && context.measureText(`${label}…`).width > maxLabelWidth) label = label.slice(0, -1)
          label = `${label}…`
        }
        const placeLeft = point.x + 13 + context.measureText(label).width > width - 8
        context.textAlign = placeLeft ? 'right' : 'left'
        context.fillText(label, point.x + (placeLeft ? -13 : 13), point.y + 4)
      })
      if (!reducedMotion) frame = requestAnimationFrame(draw)
    }

    const pointFromEvent = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      return { x: event.clientX - rect.left, y: event.clientY - rect.top }
    }
    const nearestNode = (x: number, y: number) => {
      let nearest = -1
      let distance = Number.POSITIVE_INFINITY
      positionsRef.current.forEach((point, index) => {
        const current = Math.hypot(point.x - x, point.y - y)
        const threshold = window.matchMedia('(pointer: coarse)').matches ? 28 : 20
        if (current < threshold && current < distance) {
          nearest = index
          distance = current
        }
      })
      return nearest
    }
    const pointerDown = (event: PointerEvent) => {
      const { x, y } = pointFromEvent(event)
      const index = nearestNode(x, y)
      if (index >= 0) {
        dragRef.current = index
        setSelectedId(knowledgeBase[index].id)
        canvas.setPointerCapture(event.pointerId)
      }
    }
    const pointerMove = (event: PointerEvent) => {
      const index = dragRef.current
      if (index === null) return
      const { x, y } = pointFromEvent(event)
      const point = positionsRef.current[index]
      point.x = point.tx = Math.max(18, Math.min(width - 18, x))
      point.y = point.ty = Math.max(18, Math.min(height - 30, y))
      if (reducedMotion) draw()
    }
    const pointerUp = () => { dragRef.current = null }

    const observer = new ResizeObserver(() => { resize(); if (reducedMotion) draw() })
    observer.observe(wrap)
    canvas.addEventListener('pointerdown', pointerDown)
    canvas.addEventListener('pointermove', pointerMove)
    canvas.addEventListener('pointerup', pointerUp)
    canvas.addEventListener('pointercancel', pointerUp)
    resize()
    draw()

    return () => {
      cancelAnimationFrame(frame)
      observer.disconnect()
      canvas.removeEventListener('pointerdown', pointerDown)
      canvas.removeEventListener('pointermove', pointerMove)
      canvas.removeEventListener('pointerup', pointerUp)
      canvas.removeEventListener('pointercancel', pointerUp)
    }
  }, [selectedId])

  return (
    <section className="map-section" aria-labelledby="map-title">
      <div className="section-heading-row">
        <div>
          <p className="section-kicker">COURSE ATLAS</p>
          <h2 id="map-title">课程知识图谱</h2>
        </div>
        <span className="map-hint"><MousePointer2 size={15} /> 点选或拖动节点</span>
      </div>
      <div className="map-layout">
        <div ref={wrapRef} className="map-canvas-wrap">
          <canvas ref={canvasRef} role="img" aria-label="可交互课程知识图谱，下方提供键盘可选的知识点和详情" />
        </div>
        <aside className="map-detail" aria-live="polite">
          <span className="category-label" style={{ color: categoryColor[selected.category] }}>{selected.category}</span>
          <h3>{selected.title}</h3>
          <p>{selected.summary}</p>
          <dl className="concept-meta">
            <div><dt>建议用时</dt><dd>{selected.minutes} 分钟</dd></div>
            <div><dt>先修条目</dt><dd>{selected.prereqs.length ? selected.prereqs.map(id => knowledgeById.get(id)?.title).join('、') : '无'}</dd></div>
          </dl>
          <label className="map-select-label">键盘选择知识点
            <select value={selectedId} onChange={event => setSelectedId(event.target.value)}>
              {knowledgeBase.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}
            </select>
          </label>
          <button className="text-action" onClick={() => onAsk(`请讲解${selected.title}`)}>在问答中学习 <ArrowUpRight size={16} /></button>
        </aside>
      </div>
    </section>
  )
}
