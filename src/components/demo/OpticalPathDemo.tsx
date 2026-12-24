import { useCallback, useEffect, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'

import { viewfinderSystem } from '../../content/systems/viewfinder'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import '../../styles/demo.css'

/**
 * 取景光路演示（原理示意）
 *
 * 取景状态：镜头 → 45° 反光镜 → 对焦屏 → 五棱镜（4 次反射）→ 目镜。
 * 按下快门：反光镜抬起，光线改道直达胶片平面完成曝光，随后反光镜复位。
 * 整条光路连同反光镜共 5 次反射。
 */

type PartKey = 'mirror' | 'screen' | 'prism' | 'eyepiece' | 'film'
type Phase = 'idle' | 'lift' | 'expose' | 'return' | 'done'

const PART_ORDER: PartKey[] = ['mirror', 'screen', 'prism', 'eyepiece', 'film']

const PHASE_LABEL: Record<Phase, string> = {
  idle: '取景状态',
  lift: '反光镜抬起',
  expose: '曝光',
  return: '反光镜复位',
  done: '曝光完成',
}

function partByPrefix(prefix: string) {
  return viewfinderSystem.parts.find((p) => p.name.startsWith(prefix))
}

/** 光路折点：屏幕 → 五棱镜 4 次反射 → 目镜 */
const PRISM_PATH = 'M 380 172 L 250 87 L 416 150 L 241 150 L 420 92'
const MIRROR_PIVOT = { x: 330, y: 320 }
const MIRROR_LEN = 99

export function OpticalPathDemo({
  compact = false,
  showNote = true,
}: { compact?: boolean; showNote?: boolean } = {}): JSX.Element {
  const reduced = useReducedMotion()
  const [progress, setProgress] = useState(0)
  const [phase, setPhase] = useState<Phase>('idle')
  const [selected, setSelected] = useState<PartKey | null>(null)
  /** 来源行默认收起，点击才展开 */
  const [srcOpen, setSrcOpen] = useState(false)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const tick = useCallback(() => {
    const elapsed = performance.now() - startRef.current
    const p = Math.min(1, elapsed / 1800)
    let next: Phase
    let prog: number
    if (p < 0.35) {
      prog = p / 0.35
      next = 'lift'
    } else if (p < 0.7) {
      prog = 1
      next = 'expose'
    } else if (p < 1) {
      prog = 1 - (p - 0.7) / 0.3
      next = 'return'
    } else {
      prog = 0
      next = 'done'
    }
    setProgress(prog)
    setPhase(next)
    if (p >= 1) {
      rafRef.current = null
      return
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [])

  const fire = useCallback(() => {
    stop()
    if (reduced) {
      setProgress(0)
      setPhase('done')
      return
    }
    setProgress(0)
    setPhase('lift')
    startRef.current = performance.now()
    rafRef.current = requestAnimationFrame(tick)
  }, [reduced, stop, tick])

  useEffect(() => () => stop(), [stop])

  // 反光镜角度：45°（取景）→ 90°（竖起，垂直于光轴）
  const mirrorAngle = (-45 - 45 * progress) * (Math.PI / 180)
  const mirrorEnd = {
    x: MIRROR_PIVOT.x + MIRROR_LEN * Math.cos(mirrorAngle),
    y: MIRROR_PIVOT.y + MIRROR_LEN * Math.sin(mirrorAngle),
  }

  const finderOpacity = Math.max(0, 1 - progress / 0.25)
  const directOpacity = Math.max(0, Math.min(1, (progress - 0.55) / 0.25))
  const flashOpacity = progress > 0.3 && progress < 0.75 ? 1 : progress >= 0.75 ? Math.max(0, 1 - (progress - 0.75) / 0.25) : 0

  const info = (() => {
    if (selected === 'mirror') {
      const p = partByPrefix('反光镜（')
      return { title: '反光镜（Mirror）', text: p?.role ?? '', src: '取景系统 · 部件' }
    }
    if (selected === 'screen') {
      const p = partByPrefix('对焦屏（')
      return { title: '对焦屏（Focusing screen）', text: p?.role ?? '', src: '取景系统 · 部件' }
    }
    if (selected === 'prism') {
      const p = partByPrefix('五棱镜（')
      return { title: '五棱镜（Pentaprism）', text: p?.role ?? '', src: '取景系统 · 部件' }
    }
    if (selected === 'eyepiece') {
      const p = partByPrefix('目镜（')
      return { title: '目镜（Eyepiece）', text: p?.role ?? '', src: '取景系统 · 部件' }
    }
    if (selected === 'film') {
      const step = viewfinderSystem.process[4]
      return {
        title: '胶片平面（Film plane）',
        text: step.detail,
        src: `取景系统 · 工作过程 ${step.step} ${step.title}`,
      }
    }
    return null
  })()

  const onPartKey = (e: ReactKeyboardEvent<SVGGElement>, key: PartKey) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      setSelected((cur) => (cur === key ? null : key))
    }
  }

  return (
    <section className={`demo ${compact ? 'demo--compact' : ''}`} aria-label="取景光路演示">
      <header className="demo__head">
        <h3 className="demo__title">光路演示 · OPTICAL PATH</h3>
        <p className="demo__sub">
          取景状态下，光线经反光镜折向对焦屏，再由五棱镜折转进入目镜；
          按下快门后反光镜抬起，光线改道直达胶片平面。点击图中部件可查看其作用。
        </p>
      </header>

      <div className="demo__body">
        <div>
          <div className="demo__stage">
            <svg viewBox="0 0 780 470" role="img" aria-labelledby="optical-title optical-desc">
              <title id="optical-title">单反取景与曝光光路原理示意</title>
              <desc id="optical-desc">
                取景光路：镜头、反光镜、对焦屏、五棱镜、目镜；按下快门后反光镜抬起，光线直射胶片平面。
              </desc>
              <defs>
                <linearGradient id="opt-beam" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0" stopColor="var(--gold-soft)" stopOpacity="0.15" />
                  <stop offset="1" stopColor="var(--film-orange)" stopOpacity="0.55" />
                </linearGradient>
                <marker id="opt-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--film-orange)" />
                </marker>
                <marker id="opt-arrow-s" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                  <path d="M 0 0 L 10 5 L 0 10 z" fill="var(--gold-soft)" />
                </marker>
              </defs>

              {/* 机身轮廓 */}
              <path
                d="M 150 232 L 150 100 L 205 100 L 205 34 L 455 34 L 455 182 L 700 182 L 700 432 L 150 432 Z"
                fill="rgba(44,28,16,.3)"
                stroke="rgba(139,158,165,.28)"
                strokeWidth="1"
              />

              {/* 被摄物光线 */}
              <g opacity="0.85">
                <line x1="10" y1="262" x2="66" y2="262" stroke="var(--gold-soft)" strokeWidth="2" markerEnd="url(#opt-arrow-s)" />
                <line x1="10" y1="298" x2="66" y2="298" stroke="var(--gold-soft)" strokeWidth="2" markerEnd="url(#opt-arrow-s)" />
                <text x="10" y="250" fill="var(--silver)" fontSize="10.5" fontFamily="var(--font-mono)">
                  被摄物光线
                </text>
              </g>

              {/* 镜头 */}
              <g>
                <path d="M 78 248 L 78 312 L 100 322 L 100 238 Z" fill="rgba(139,158,165,.25)" stroke="var(--silver)" />
                <path d="M 112 240 L 112 320 L 134 326 L 134 234 Z" fill="rgba(139,158,165,.2)" stroke="var(--silver)" />
                <text x="86" y="345" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  镜头
                </text>
              </g>

              {/* 入射光束 */}
              <polygon points="150,252 370,280 150,308" fill="url(#opt-beam)" opacity={0.55 + directOpacity * 0.45} />

              {/* 反光镜（可点击） */}
              <g
                role="button"
                tabIndex={0}
                aria-label="反光镜"
                onClick={() => setSelected((c) => (c === 'mirror' ? null : 'mirror'))}
                onKeyDown={(e) => onPartKey(e, 'mirror')}
                style={{ cursor: 'pointer' }}
              >
                <line
                  x1={MIRROR_PIVOT.x}
                  y1={MIRROR_PIVOT.y}
                  x2={mirrorEnd.x}
                  y2={mirrorEnd.y}
                  stroke={selected === 'mirror' ? 'var(--gold)' : 'var(--silver-2)'}
                  strokeWidth="5"
                />
                <circle cx={MIRROR_PIVOT.x} cy={MIRROR_PIVOT.y} r="4" fill="var(--charcoal)" />
              </g>
              <text x="248" y="352" fill={selected === 'mirror' ? 'var(--gold)' : 'var(--silver)'} fontSize="11" fontFamily="var(--font-mono)">
                反光镜 45°
              </text>

              {/* 反射光束（随反光镜抬起而扫向胶片方向） */}
              <g transform={`rotate(${90 * progress} 370 280)`} opacity={finderOpacity}>
                <line x1="370" y1="280" x2="370" y2="176" stroke="var(--gold-soft)" strokeWidth="2" markerEnd="url(#opt-arrow-s)" />
              </g>

              {/* 对焦屏（可点击） */}
              <g
                role="button"
                tabIndex={0}
                aria-label="对焦屏"
                onClick={() => setSelected((c) => (c === 'screen' ? null : 'screen'))}
                onKeyDown={(e) => onPartKey(e, 'screen')}
                style={{ cursor: 'pointer' }}
              >
                <line
                  x1="250"
                  y1="170"
                  x2="405"
                  y2="170"
                  stroke={selected === 'screen' ? 'var(--gold)' : 'var(--silver-2)'}
                  strokeWidth="5"
                />
              </g>
              <text x="250" y="152" fill={selected === 'screen' ? 'var(--gold)' : 'var(--silver)'} fontSize="11" fontFamily="var(--font-mono)">
                对焦屏
              </text>

              {/* 五棱镜（可点击） */}
              <g
                role="button"
                tabIndex={0}
                aria-label="五棱镜"
                onClick={() => setSelected((c) => (c === 'prism' ? null : 'prism'))}
                onKeyDown={(e) => onPartKey(e, 'prism')}
                style={{ cursor: 'pointer' }}
              >
                <polygon
                  points="215,105 330,45 445,105 400,175 255,175"
                  fill="rgba(139,158,165,.1)"
                  stroke={selected === 'prism' ? 'var(--gold)' : 'var(--silver)'}
                  strokeWidth="1.5"
                />
              </g>
              <text x="228" y="36" fill={selected === 'prism' ? 'var(--gold)' : 'var(--silver)'} fontSize="11" fontFamily="var(--font-mono)">
                五棱镜
              </text>

              {/* 棱镜内光路：4 次反射 */}
              <g opacity={finderOpacity}>
                <path
                  d={PRISM_PATH}
                  fill="none"
                  stroke="var(--gold-soft)"
                  strokeWidth="2"
                  markerEnd="url(#opt-arrow-s)"
                />
                {[
                  { x: 250, y: 87, n: '②' },
                  { x: 416, y: 150, n: '③' },
                  { x: 241, y: 150, n: '④' },
                  { x: 420, y: 92, n: '⑤' },
                ].map((p) => (
                  <g key={p.n}>
                    <circle cx={p.x} cy={p.y} r="8" fill="var(--charcoal)" stroke="var(--gold)" strokeWidth="1" />
                    <text x={p.x} y={p.y + 3.5} fill="var(--gold)" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono)">
                      {p.n}
                    </text>
                  </g>
                ))}
                <circle cx="370" cy="280" r="8" fill="var(--charcoal)" stroke="var(--gold)" strokeWidth="1" />
                <text x="370" y="283" fill="var(--gold)" fontSize="9" textAnchor="middle" fontFamily="var(--font-mono)">
                  ①
                </text>
              </g>

              {/* 目镜与眼睛（可点击） */}
              <g
                role="button"
                tabIndex={0}
                aria-label="目镜"
                onClick={() => setSelected((c) => (c === 'eyepiece' ? null : 'eyepiece'))}
                onKeyDown={(e) => onPartKey(e, 'eyepiece')}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x="500"
                  y="78"
                  width="42"
                  height="32"
                  rx="4"
                  fill="rgba(139,158,165,.15)"
                  stroke={selected === 'eyepiece' ? 'var(--gold)' : 'var(--silver)'}
                />
                <path d="M 556 94 q 14 -14 28 0 q -14 14 -28 0" fill="none" stroke="var(--silver)" strokeWidth="1.5" />
              </g>
              <text x="494" y="62" fill={selected === 'eyepiece' ? 'var(--gold)' : 'var(--silver)'} fontSize="11" fontFamily="var(--font-mono)">
                目镜
              </text>
              <g opacity={finderOpacity}>
                <line x1="420" y1="92" x2="498" y2="94" stroke="var(--gold-soft)" strokeWidth="2" markerEnd="url(#opt-arrow-s)" />
              </g>

              {/* 直射胶片的光束 */}
              <g opacity={directOpacity}>
                <polygon points="150,268 700,280 150,292" fill="url(#opt-beam)" />
                <line x1="370" y1="280" x2="686" y2="280" stroke="var(--film-orange)" strokeWidth="2" markerEnd="url(#opt-arrow)" />
              </g>

              {/* 快门帘幕与胶片平面（可点击） */}
              <g
                role="button"
                tabIndex={0}
                aria-label="胶片平面"
                onClick={() => setSelected((c) => (c === 'film' ? null : 'film'))}
                onKeyDown={(e) => onPartKey(e, 'film')}
                style={{ cursor: 'pointer' }}
              >
                <rect x="672" y="190" width="14" height="230" fill="var(--brown)" opacity="0.8" />
                <rect
                  x="686"
                  y="190"
                  width="26"
                  height="230"
                  fill="var(--charcoal-3)"
                  stroke={selected === 'film' ? 'var(--gold)' : 'var(--silver)'}
                />
                <rect x="688" y="232" width="22" height="96" fill="none" stroke="var(--gold-soft)" strokeDasharray="3 3" />
                <rect x="688" y="232" width="22" height="96" fill="var(--film-orange)" opacity={flashOpacity * 0.85} />
              </g>
              <text x="640" y="444" fill={selected === 'film' ? 'var(--gold)' : 'var(--silver)'} fontSize="11" fontFamily="var(--font-mono)">
                胶片平面
              </text>
              <text x="640" y="176" fill="var(--brown)" fontSize="10.5" fontFamily="var(--font-mono)">
                快门帘幕
              </text>
            </svg>
          </div>

          <div className="demo__cards" role="group" aria-label="光学部件">
            {PART_ORDER.map((key) => (
              <button
                key={key}
                type="button"
                className={`demo__card ${selected === key ? 'demo__card--on' : ''}`}
                aria-pressed={selected === key}
                onClick={() => setSelected((c) => (c === key ? null : key))}
              >
                {key === 'mirror'
                  ? '反光镜'
                  : key === 'screen'
                    ? '对焦屏'
                    : key === 'prism'
                      ? '五棱镜'
                      : key === 'eyepiece'
                        ? '目镜'
                        : '胶片平面'}
              </button>
            ))}
          </div>

          <div className="demo__info" aria-live="polite">
            {info ? (
              <>
                <p className="demo__info-title">{info.title}</p>
                <p className="demo__info-text">{info.text}</p>
                <p className="demo__info-src">来源：{info.src}</p>
              </>
            ) : (
              <>
                <p className="demo__info-title">点击部件查看作用</p>
                <p className="demo__info-text">
                  取景光路为：镜头 → 45° 反光镜 → 对焦屏 → 五棱镜 → 目镜。
                  图中 ① 为反光镜的反射，②–⑤ 为五棱镜内的四次反射，光路共五次反射。
                </p>
              </>
            )}
          </div>

          <div className="demo__controls">
            <div className="demo__btns">
              <button
                type="button"
                className="demo__btn demo__btn--primary"
                onClick={fire}
                aria-label="按下快门，反光镜抬起并曝光"
              >
                {phase === 'done' || phase === 'idle' ? '按下快门' : '进行中…'}
              </button>
            </div>
            <p className="demo__hint">
              反光镜抬起时取景画面变黑（模拟真实单反的中断），曝光结束后自动复位。
            </p>
          </div>

          <div className="demo__readout" aria-live="polite">
            <span>
              <span className="demo__readout-k">状态</span>
              <span className="demo__readout-v demo__readout-v--gold">{PHASE_LABEL[phase]}</span>
            </span>
            <span>
              <span className="demo__readout-k">反光镜角度</span>
              <span className="demo__readout-v demo__readout-v--mono">
                {Math.round(45 + 45 * progress)}°
              </span>
            </span>
            <span>
              <span className="demo__readout-k">反射次数</span>
              <span className="demo__readout-v demo__readout-v--mono">5 次</span>
            </span>
          </div>
          {reduced && (
            <p className="demo__hint">已检测到“减少动态效果”偏好：按下快门将直接显示最终状态。</p>
          )}
        </div>

        <aside className="demo__aside">
          <h4 className="demo__readout-k">取景过程</h4>
          <ol className="demo__stages">
            {viewfinderSystem.process.map((p) => (
              <li key={p.step} className="demo__stage-item">
                <span className="demo__stage-num">{p.step}</span>
                <span>{p.title}</span>
              </li>
            ))}
          </ol>
          <p className="demo__explain-text">
            {viewfinderSystem.process[1].detail}
          </p>
          <button
            type="button"
            className="demo__explain-src demo__src-toggle"
            onClick={() => setSrcOpen((o) => !o)}
            aria-expanded={srcOpen}
          >
            {srcOpen ? '收起来源' : '来源'}
          </button>
          {srcOpen && (
            <p className="demo__explain-src">来源：{viewfinderSystem.source}</p>
          )}
        </aside>
      </div>

      {showNote && (
        <p className="principle-note demo__note">原理示意，非实机仿真。</p>
      )}
    </section>
  )
}
