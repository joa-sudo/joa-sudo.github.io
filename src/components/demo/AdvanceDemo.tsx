import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { advanceSystem } from '../../content/systems/advance'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { playAdvanceSound } from '../../lib/shutterSound'
import '../../styles/demo.css'

/**
 * 过片机构演示（原理示意）
 *
 * 拖动 / 用方向键操纵过片杆，行程 0–162°，分成 7 个阶段：
 * a 过片杆→传动轴　b 棘轮棘爪　c 齿轮组　d 输片一格　e 收片　f 快门上弦　g 反光镜储能。
 * 阶段说明取自 content/systems/advance.ts 的 process 数组与 parts 角色。
 */

const LEVER_START = -38
const LEVER_TRAVEL = 162
const PIVOT = { x: 110, y: 150 }
const LEVER_LEN = 132

const RATCHET = { x: 275, y: 150, r: 26 }
const GEAR_A = { x: 275, y: 210, r: 34 }
const GEAR_B = { x: 335, y: 210, r: 26 }
const GEAR_C = { x: 335, y: 260, r: 24 }
const SPROCKET = { x: 335, y: 312, r: 28 }
const SPOOL = { x: 620, y: 376, r: 36 }

/** 胶片：24mm 高 = 72 单位，36mm 宽 = 108 单位 */
const FILM = { y: 340, h: 72, x0: 80, x1: 584, frame: 108 }

interface Stage {
  key: string
  name: string
  detail: string
  /** 对应 advanceSystem.process 的序号 */
  process: number
  /** 高亮的机构 id */
  part: string
  from: number
  to: number
}

const STAGES: Stage[] = [
  {
    key: 'a',
    name: '过片杆旋转 → 传动轴转动',
    detail: '使用者扳动过片杆，杠杆绕轴转过约 162° 的行程，把旋转传给传动轴。',
    process: 0,
    part: 'lever',
    from: 0,
    to: 20,
  },
  {
    key: 'b',
    name: '棘轮与棘爪单向传动',
    detail: '棘齿在棘爪配合下只允许单向转动，阻止回弹倒转，保证一次扳动只推进一格。',
    process: 1,
    part: 'ratchet',
    from: 20,
    to: 42,
  },
  {
    key: 'c',
    name: '传动齿轮组分配动力',
    detail: '上传动齿轮与下传动齿轮把传动轴的旋转分配到机身下方，送往输片齿轮轴。',
    process: 1,
    part: 'gears',
    from: 42,
    to: 62,
  },
  {
    key: 'd',
    name: '输片齿轮轴牵引胶片前进一格',
    detail: '输片齿轮轴的凸齿与胶片齿孔啮合，把胶片向前推进 24×36mm 一格。',
    process: 2,
    part: 'sprocket',
    from: 62,
    to: 96,
  },
  {
    key: 'e',
    name: '收片轴卷收已输送的胶片',
    detail: '收片轴同步卷绕已经输送的胶片，其离合结构配合不断变化的卷径。',
    process: 2,
    part: 'spool',
    from: 96,
    to: 116,
  },
  {
    key: 'f',
    name: '快门帘幕复位上弦',
    detail: '后帘上弦齿轮把两片帘幕拉回已上弦状态，卷筒内的扭转弹簧重新蓄能。',
    process: 3,
    part: 'shutter',
    from: 116,
    to: 140,
  },
  {
    key: 'g',
    name: '反光镜上弦凸轮复位、弹簧重新储能',
    detail: '行程末段，反光镜储能凸轮把反光镜弹簧重新拉紧，为下一次释放储备能量。',
    process: 4,
    part: 'mirror',
    from: 140,
    to: LEVER_TRAVEL,
  },
]

function gearPath(cx: number, cy: number, rOuter: number, rInner: number, teeth: number): string {
  const pts: string[] = []
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    pts.push(
      `${(cx + rOuter * Math.cos(a0)).toFixed(2)},${(cy + rOuter * Math.sin(a0)).toFixed(2)}`,
      `${(cx + rInner * Math.cos(a0 + step * 0.3)).toFixed(2)},${(cy + rInner * Math.sin(a0 + step * 0.3)).toFixed(2)}`,
      `${(cx + rInner * Math.cos(a0 + step * 0.7)).toFixed(2)},${(cy + rInner * Math.sin(a0 + step * 0.7)).toFixed(2)}`,
      `${(cx + rOuter * Math.cos(a0 + step)).toFixed(2)},${(cy + rOuter * Math.sin(a0 + step)).toFixed(2)}`,
    )
  }
  return `M${pts.join('L')}Z`
}

function ratchetPath(cx: number, cy: number, rOuter: number, rInner: number, teeth: number): string {
  const pts: string[] = []
  const step = (Math.PI * 2) / teeth
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step
    pts.push(
      `${(cx + rInner * Math.cos(a0)).toFixed(2)},${(cy + rInner * Math.sin(a0)).toFixed(2)}`,
      `${(cx + rOuter * Math.cos(a0 + step * 0.8)).toFixed(2)},${(cy + rOuter * Math.sin(a0 + step * 0.8)).toFixed(2)}`,
    )
  }
  return `M${pts.join('L')}Z`
}

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v))
}

export function AdvanceDemo({
  compact = false,
  showNote = true,
}: { compact?: boolean; showNote?: boolean } = {}): JSX.Element {
  const reduced = useReducedMotion()
  const [angle, setAngle] = useState(0)
  const [auto, setAuto] = useState(false)
  const rafRef = useRef<number | null>(null)
  const autoStartRef = useRef(0)
  const autoFromRef = useRef(0)

  const stageIndex = useMemo(() => {
    const i = STAGES.findIndex((s) => angle >= s.from && angle <= s.to)
    return i === -1 ? STAGES.length - 1 : i
  }, [angle])

  const stage = STAGES[stageIndex]
  const proc = advanceSystem.process[stage.process]

  const upperGear = advanceSystem.parts.find((p) => p.name.startsWith('上传动齿轮'))
  const lowerGear = advanceSystem.parts.find((p) => p.name.startsWith('下传动齿轮'))

  const filmProgress = clamp01((angle - 62) / (96 - 62))
  const spoolProgress = clamp01((angle - 96) / (116 - 96))
  const shutterProgress = clamp01((angle - 116) / (140 - 116))
  const mirrorProgress = clamp01((angle - 140) / (LEVER_TRAVEL - 140))

  const leverDeg = LEVER_START + angle

  const arcStart = {
    x: PIVOT.x + LEVER_LEN * Math.cos((LEVER_START * Math.PI) / 180),
    y: PIVOT.y + LEVER_LEN * Math.sin((LEVER_START * Math.PI) / 180),
  }
  const arcEnd = {
    x: PIVOT.x + LEVER_LEN * Math.cos(((LEVER_START + LEVER_TRAVEL) * Math.PI) / 180),
    y: PIVOT.y + LEVER_LEN * Math.sin(((LEVER_START + LEVER_TRAVEL) * Math.PI) / 180),
  }

  const dim = (part: string) => (stage.part === part ? 1 : 0.42)

  const stopAuto = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setAuto(false)
  }, [])

  const runAuto = useCallback(() => {
    // 扳动一次过片杆：合成过片的棘轮齿音与齿轮咬合声
    playAdvanceSound()
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    if (reduced) {
      setAngle(LEVER_TRAVEL)
      setAuto(false)
      return
    }
    autoFromRef.current = angle >= LEVER_TRAVEL ? 0 : angle
    autoStartRef.current = performance.now()
    setAuto(true)
    const step = () => {
      const t = performance.now() - autoStartRef.current
      const p = clamp01(t / 4200)
      const eased = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      const next = autoFromRef.current + (LEVER_TRAVEL - autoFromRef.current) * eased
      setAngle(Math.round(next))
      if (p >= 1) {
        rafRef.current = null
        setAuto(false)
        return
      }
      rafRef.current = requestAnimationFrame(step)
    }
    rafRef.current = requestAnimationFrame(step)
  }, [angle, reduced])

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
  }, [])

  const shutterFrontX = 800 - shutterProgress * 100
  const shutterRearX = 700 - shutterProgress * 100
  const mirrorDeg = -90 + 45 * mirrorProgress
  const mirrorRad = (mirrorDeg * Math.PI) / 180
  const mirrorEnd = {
    x: 700 + 80 * Math.cos(mirrorRad),
    y: 268 + 80 * Math.sin(mirrorRad),
  }

  return (
    <section className={`demo ${compact ? 'demo--compact' : ''}`} aria-label="过片机构演示">
      <header className="demo__head">
        <h3 className="demo__title">过片机构演示 · FILM ADVANCE</h3>
        <p className="demo__sub">
          一次拨动同时完成三件事：把胶片推进一格、把快门帘幕复位上弦、把反光镜弹簧重新储能。
          拖动滑杆（或用方向键）扳动过片杆，观察动力如何沿传动链传递。
        </p>
      </header>

      <div className="demo__body">
        <div>
          <div className="demo__stage">
            <svg viewBox="0 0 940 480" role="img" aria-labelledby="advance-title advance-desc">
              <title id="advance-title">过片机构传动链原理示意</title>
              <desc id="advance-desc">
                过片杆的旋转经传动轴传给棘轮，再经传动齿轮组带动输片齿轮轴，
                输片齿轮轴牵引胶片前进一格，收片轴同步卷收，行程末段完成快门上弦与反光镜储能。
              </desc>
              <defs>
                <pattern id="adv-film-frames" width={FILM.frame} height={FILM.h} patternUnits="userSpaceOnUse">
                  <rect width={FILM.frame} height={FILM.h} fill="var(--charcoal-3)" />
                  <rect
                    x={6}
                    y={6}
                    width={FILM.frame - 12}
                    height={FILM.h - 12}
                    fill="var(--brown)"
                    opacity="0.55"
                  />
                </pattern>
                <pattern id="adv-perf" width="15" height="12" patternUnits="userSpaceOnUse">
                  <rect width="15" height="12" fill="none" />
                  <rect x="4" y="2" width="7" height="7" fill="var(--charcoal)" opacity="0.8" />
                </pattern>
                <linearGradient id="adv-film-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--film-orange)" stopOpacity="0.35" />
                  <stop offset="1" stopColor="var(--brown)" stopOpacity="0.5" />
                </linearGradient>
              </defs>

              {/* 传动链 */}
              <g opacity={dim('lever')}>
                <path
                  d={`M ${arcStart.x.toFixed(1)} ${arcStart.y.toFixed(1)} A ${LEVER_LEN} ${LEVER_LEN} 0 0 1 ${arcEnd.x.toFixed(1)} ${arcEnd.y.toFixed(1)}`}
                  fill="none"
                  stroke="var(--silver)"
                  strokeWidth="1"
                  strokeDasharray="4 5"
                  opacity="0.6"
                />
                <circle cx={PIVOT.x} cy={PIVOT.y} r="11" fill="var(--charcoal-3)" stroke="var(--silver)" />
                <g transform={`rotate(${leverDeg} ${PIVOT.x} ${PIVOT.y})`}>
                  <rect
                    x={PIVOT.x - 8}
                    y={PIVOT.y - 4}
                    width={LEVER_LEN}
                    height="8"
                    fill="var(--silver)"
                    rx="4"
                  />
                  <circle cx={PIVOT.x + LEVER_LEN} cy={PIVOT.y} r="13" fill="var(--gold)" />
                </g>
                <text x={PIVOT.x - 4} y={PIVOT.y + 40} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  过片杆
                </text>
                <text x={PIVOT.x - 4} y={PIVOT.y + 54} fill="var(--brown)" fontSize="10.5" fontFamily="var(--font-mono)">
                  行程 162°
                </text>
              </g>

              <g opacity={dim('lever')}>
                <rect x="118" y="142" width="132" height="16" rx="8" fill="var(--charcoal-3)" stroke="var(--silver)" />
                <g transform={`rotate(${angle} 200 150)`}>
                  <line x1="200" y1="150" x2="200" y2="134" stroke="var(--gold)" strokeWidth="2.5" />
                  <line x1="200" y1="150" x2="216" y2="150" stroke="var(--gold)" strokeWidth="2.5" />
                </g>
                <text x="150" y="132" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  传动轴
                </text>
              </g>

              <g opacity={dim('ratchet')}>
                <g transform={`rotate(${angle} ${RATCHET.x} ${RATCHET.y})`}>
                  <path
                    d={ratchetPath(RATCHET.x, RATCHET.y, RATCHET.r, RATCHET.r - 7, 12)}
                    fill="var(--gold)"
                    opacity="0.85"
                  />
                  <circle cx={RATCHET.x} cy={RATCHET.y} r="7" fill="var(--charcoal)" />
                </g>
                <path
                  d={`M 316 100 L 300 128 L 310 132 Z`}
                  fill="var(--silver)"
                  transform={`rotate(${Math.sin((angle / 162) * Math.PI * 24) * 5} 316 100)`}
                />
                <text x="252" y="104" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  棘轮 / 棘爪
                </text>
              </g>

              <g opacity={dim('gears')}>
                <g transform={`rotate(${-angle} ${GEAR_A.x} ${GEAR_A.y})`}>
                  <path d={gearPath(GEAR_A.x, GEAR_A.y, GEAR_A.r, GEAR_A.r - 7, 16)} fill="var(--silver)" opacity="0.85" />
                  <circle cx={GEAR_A.x} cy={GEAR_A.y} r="8" fill="var(--charcoal)" />
                </g>
                <g transform={`rotate(${angle * 1.307} ${GEAR_B.x} ${GEAR_B.y})`}>
                  <path d={gearPath(GEAR_B.x, GEAR_B.y, GEAR_B.r, GEAR_B.r - 6, 13)} fill="var(--silver-2)" opacity="0.85" />
                  <circle cx={GEAR_B.x} cy={GEAR_B.y} r="6" fill="var(--charcoal)" />
                </g>
                <g transform={`rotate(${-angle * 1.416} ${GEAR_C.x} ${GEAR_C.y})`}>
                  <path d={gearPath(GEAR_C.x, GEAR_C.y, GEAR_C.r, GEAR_C.r - 6, 12)} fill="var(--silver)" opacity="0.85" />
                  <circle cx={GEAR_C.x} cy={GEAR_C.y} r="6" fill="var(--charcoal)" />
                </g>
                <text x="248" y="256" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  传动齿轮组
                </text>
              </g>

              <g opacity={dim('sprocket')}>
                <g transform={`rotate(${angle * 1.214} ${SPROCKET.x} ${SPROCKET.y})`}>
                  <circle cx={SPROCKET.x} cy={SPROCKET.y} r={SPROCKET.r} fill="var(--charcoal-3)" stroke="var(--silver)" />
                  {Array.from({ length: 8 }).map((_, i) => {
                    const a = (i * Math.PI * 2) / 8
                    return (
                      <circle
                        key={i}
                        cx={SPROCKET.x + 20 * Math.cos(a)}
                        cy={SPROCKET.y + 20 * Math.sin(a)}
                        r="3.2"
                        fill="var(--gold)"
                      />
                    )
                  })}
                  <circle cx={SPROCKET.x} cy={SPROCKET.y} r="6" fill="var(--charcoal)" />
                </g>
                <text x="378" y="300" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  输片齿轮轴
                </text>
              </g>

              {/* 胶片与齿孔 */}
              <g opacity={dim('sprocket')}>
                <rect x={FILM.x0} y={FILM.y} width={FILM.x1 - FILM.x0} height={FILM.h} fill="url(#adv-film-grad)" />
                <g transform={`translate(${(filmProgress * FILM.frame).toFixed(2)} 0)`}>
                  <rect
                    x={FILM.x0}
                    y={FILM.y}
                    width={FILM.x1 - FILM.x0}
                    height={FILM.h}
                    fill="url(#adv-film-frames)"
                    stroke="var(--silver)"
                    strokeWidth="0.8"
                  />
                  <rect
                    x={FILM.x0}
                    y={FILM.y}
                    width={FILM.x1 - FILM.x0}
                    height={12}
                    fill="url(#adv-perf)"
                  />
                </g>
                <text x={FILM.x0} y={FILM.y + FILM.h + 18} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  胶片前进 {Math.round(filmProgress * 100)}% · 一格 = 24×36mm
                </text>
              </g>

              <g opacity={dim('spool')}>
                <g transform={`rotate(${angle * 0.85} ${SPOOL.x} ${SPOOL.y})`}>
                  <circle
                    cx={SPOOL.x}
                    cy={SPOOL.y}
                    r={SPOOL.r + spoolProgress * 6}
                    fill="var(--brown)"
                    stroke="var(--silver)"
                  />
                  <circle cx={SPOOL.x} cy={SPOOL.y} r="8" fill="var(--charcoal)" />
                  <line
                    x1={SPOOL.x}
                    y1={SPOOL.y}
                    x2={SPOOL.x + SPOOL.r + spoolProgress * 6}
                    y2={SPOOL.y}
                    stroke="var(--gold)"
                    strokeWidth="2"
                  />
                </g>
                <text x={SPOOL.x - 40} y={SPOOL.y + 66} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  收片轴
                </text>
              </g>

              {/* 计数窗 */}
              <g opacity={dim('sprocket')}>
                <rect x="700" y="424" width="96" height="34" rx="2" fill="var(--charcoal)" stroke="var(--silver)" />
                <text
                  x="748"
                  y="447"
                  fill="var(--gold-soft)"
                  fontSize="16"
                  fontFamily="var(--font-mono)"
                  textAnchor="middle"
                >
                  {angle >= 96 ? '13' : '12'}
                </text>
                <text x="806" y="447" fill="var(--brown)" fontSize="11" fontFamily="var(--font-mono)">
                  计数窗
                </text>
              </g>

              {/* 快门帘幕复位（阶段 f） */}
              <g opacity={dim('shutter')}>
                <rect x="660" y="62" width="160" height="80" fill="var(--charcoal-3)" stroke="var(--silver)" />
                <rect x={shutterFrontX} y="62" width="100" height="80" fill="var(--silver)" opacity="0.75" />
                <rect x={shutterRearX} y="62" width="100" height="80" fill="var(--brown)" opacity="0.85" />
                <text x="660" y="158" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  快门帘幕复位上弦
                </text>
              </g>

              {/* 反光镜储能（阶段 g） */}
              <g opacity={dim('mirror')}>
                <rect x="660" y="186" width="160" height="104" fill="none" stroke="rgba(139,158,165,.2)" />
                <line x1="700" y1="268" x2={mirrorEnd.x} y2={mirrorEnd.y} stroke="var(--silver-2)" strokeWidth="4" />
                <path
                  d="M 780 258 L 792 258 L 798 238 L 806 258 L 818 258"
                  fill="none"
                  stroke="var(--gold)"
                  strokeWidth="2"
                  transform={`translate(${(mirrorProgress * 10).toFixed(1)} 0)`}
                />
                <text x="660" y="306" fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  反光镜储能凸轮 / 弹簧
                </text>
              </g>
            </svg>
          </div>

          <div className="demo__controls">
            <div className="demo__control">
              <span className="demo__control-label">
                <span>过片杆行程（可用方向键微调）</span>
                <b>{angle}° / 162°</b>
              </span>
              <input
                className="demo__range"
                type="range"
                min={0}
                max={LEVER_TRAVEL}
                step={1}
                value={angle}
                onChange={(e) => {
                  stopAuto()
                  setAngle(Number(e.target.value))
                }}
                aria-label="过片杆行程角度"
                aria-valuetext={`${angle} 度`}
              />
            </div>
          </div>

          <div className="demo__controls">
            <div className="demo__btns">
              <button
                type="button"
                className={`demo__btn ${auto ? 'demo__btn--on' : ''}`}
                data-mech-sound="advance"
                onClick={runAuto}
                aria-label="自动演示一次完整过片"
              >
                {auto ? '演示中…' : '自动演示一次过片'}
              </button>
              <button
                type="button"
                className="demo__btn"
                onClick={() => {
                  stopAuto()
                  setAngle(0)
                }}
                aria-label="复位过片杆到起始位置"
              >
                复位
              </button>
            </div>
            <p className="demo__hint">
              当前阶段：<code>{stage.key}</code> · {stage.name}
            </p>
          </div>
        </div>

        <aside className="demo__aside">
          <h4 className="demo__readout-k">过片过程（7 个阶段）</h4>
          <ol className="demo__stages">
            {STAGES.map((s, i) => (
              <li
                key={s.key}
                className={`demo__stage-item ${i === stageIndex ? 'demo__stage-item--on' : ''} ${
                  i < stageIndex ? 'demo__stage-item--done' : ''
                }`}
                aria-current={i === stageIndex ? 'step' : undefined}
              >
                <span className="demo__stage-num">{s.key}</span>
                <span>{s.name}</span>
              </li>
            ))}
          </ol>

          <div className="demo__explain" aria-live="polite">
            <p className="demo__explain-title">
              阶段 {stage.key} · {stage.name}
            </p>
            <p className="demo__explain-text">{stage.detail}</p>
            {stage.part === 'gears' && (
              <p className="demo__explain-text">
                {upperGear ? `${upperGear.name}：${upperGear.role}` : ''}
                {lowerGear ? `${lowerGear.name}：${lowerGear.role}` : ''}
              </p>
            )}
            {stage.process === 2 && (
              <p className="demo__explain-text">
                同时：{advanceSystem.process[5].title}——{advanceSystem.process[5].detail}
              </p>
            )}
            <p className="demo__explain-src">
              <b>机械过程：</b>
              {proc.step} {proc.title}——{proc.detail}
            </p>
          </div>
        </aside>
      </div>

      {showNote && (
        <p className="principle-note demo__note">原理示意，非实机仿真。</p>
      )}
    </section>
  )
}
