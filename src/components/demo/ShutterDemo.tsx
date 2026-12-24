import { useCallback, useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '../../hooks/useReducedMotion'
import { playShutterSound } from '../../lib/shutterSound'
import '../../styles/demo.css'

/**
 * 快门运动演示（横走式焦平面快门原理示意）
 *
 * 机构模型：前帘与后帘同向横走，左侧为后帘卷筒、右侧为前帘卷筒。
 * - 前帘离开起始位置后，其左边缘即为已曝光区域的右界，
 * - 后帘跟随遮断，其右边缘即为已曝光区域的左界，
 * - 两帘之间露出的部分即为曝光缝隙。
 * 1/60 秒及以下：前帘先横越整个画幅，后帘才释放（全幅开启一段时间）。
 * 1/125 秒及以上：后帘几乎立刻跟上，两帘之间保留一道移动的窄缝。
 */

type Phase = 'idle' | 'opening' | 'slit' | 'closing' | 'done'

interface SpeedSpec {
  /** 速度盘刻度 */
  label: string
  /** 读数文字 */
  readout: string
  /** slow：前帘先走完整个画幅，fast：两帘之间保留移动窄缝 */
  mode: 'slow' | 'fast'
  /** 前帘横越画幅所需时间（毫秒） */
  travel: number
  /** 全幅开启的保持时间（毫秒，仅 slow 模式使用） */
  hold: number
  /** 窄缝占画幅宽度的比例（仅 fast 模式使用） */
  slit: number
}

const SPEEDS: SpeedSpec[] = [
  { label: 'B', readout: 'B 门（手动保持）', mode: 'slow', travel: 1900, hold: 2000, slit: 0 },
  { label: '1', readout: '1 秒', mode: 'slow', travel: 1700, hold: 1500, slit: 0 },
  { label: '1/2', readout: '1/2 秒', mode: 'slow', travel: 1450, hold: 900, slit: 0 },
  { label: '1/4', readout: '1/4 秒', mode: 'slow', travel: 1250, hold: 620, slit: 0 },
  { label: '1/8', readout: '1/8 秒', mode: 'slow', travel: 1080, hold: 440, slit: 0 },
  { label: '1/15', readout: '1/15 秒', mode: 'slow', travel: 940, hold: 330, slit: 0 },
  { label: '1/30', readout: '1/30 秒', mode: 'slow', travel: 840, hold: 250, slit: 0 },
  { label: '1/60', readout: '1/60 秒', mode: 'slow', travel: 720, hold: 190, slit: 0 },
  { label: '1/125', readout: '1/125 秒', mode: 'fast', travel: 620, hold: 0, slit: 0.3 },
  { label: '1/250', readout: '1/250 秒', mode: 'fast', travel: 470, hold: 0, slit: 0.16 },
  { label: '1/500', readout: '1/500 秒', mode: 'fast', travel: 350, hold: 0, slit: 0.075 },
  { label: '1/1000', readout: '1/1000 秒', mode: 'fast', travel: 260, hold: 0, slit: 0.035 },
]

/** 画幅区（24×36mm，横向走帘） */
const FRAME = { x: 40, y: 64, w: 400, h: 266 }
const FRAME_RIGHT = FRAME.x + FRAME.w
const OVERHANG = 30

const PHASE_LABEL: Record<Phase, string> = {
  idle: '待击发',
  opening: '前帘行进中',
  slit: '缝隙扫过',
  closing: '后帘跟随',
  done: '曝光完成',
}

function phaseDetail(phase: Phase, mode: 'slow' | 'fast'): string {
  if (phase === 'idle') return '按下释放按钮，前帘先离开起始位置。'
  if (phase === 'opening')
    return mode === 'slow'
      ? '前帘沿导轨横走，画幅由左向右依次开启。'
      : '前帘先行离开，后帘即将跟上。'
  if (phase === 'slit') return '两帘之间保留一道沿画幅移动的狭窄缝隙。'
  if (phase === 'closing')
    return mode === 'slow'
      ? '慢速调速器计时结束后后帘释放，横越画幅遮断光线。'
      : '后帘完成剩余行程，光线被完全遮断。'
  return '曝光结束，两片帘幕停在画幅另一侧，等待下一次过片把它们复位。'
}

export function ShutterDemo({
  compact = false,
  showNote = true,
}: { compact?: boolean; showNote?: boolean } = {}): JSX.Element {
  const reduced = useReducedMotion()
  const [speedIndex, setSpeedIndex] = useState(8)
  const [phase, setPhase] = useState<Phase>('idle')
  const [running, setRunning] = useState(false)

  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const phaseRef = useRef<Phase>('idle')
  const speedRef = useRef(SPEEDS[8])

  const lightRef = useRef<SVGRectElement | null>(null)
  const frontRef = useRef<SVGRectElement | null>(null)
  const rearRef = useRef<SVGRectElement | null>(null)
  const frontEdgeRef = useRef<SVGLineElement | null>(null)
  const rearEdgeRef = useRef<SVGLineElement | null>(null)
  const leftDrumRef = useRef<SVGGElement | null>(null)
  const rightDrumRef = useRef<SVGGElement | null>(null)
  const gapRef = useRef<HTMLSpanElement | null>(null)

  const spec = SPEEDS[speedIndex]
  speedRef.current = spec

  /** 把两帘位置写进 SVG（不触发 React 重渲染） */
  const applyPositions = useCallback((openX: number, closeX: number) => {
    const gap = Math.max(0, openX - closeX)
    if (lightRef.current) {
      lightRef.current.setAttribute('x', String(closeX))
      lightRef.current.setAttribute('width', String(gap))
    }
    if (frontRef.current) {
      frontRef.current.setAttribute('x', String(openX))
      frontRef.current.setAttribute('width', String(Math.max(0, FRAME_RIGHT + OVERHANG - openX)))
    }
    if (rearRef.current) {
      rearRef.current.setAttribute('width', String(Math.max(0, closeX - (FRAME.x - OVERHANG))))
    }
    if (frontEdgeRef.current) {
      frontEdgeRef.current.setAttribute('x1', String(openX))
      frontEdgeRef.current.setAttribute('x2', String(openX))
    }
    if (rearEdgeRef.current) {
      rearEdgeRef.current.setAttribute('x1', String(closeX))
      rearEdgeRef.current.setAttribute('x2', String(closeX))
    }
    const left = leftDrumRef.current
    if (left) left.setAttribute('transform', `rotate(${((openX - FRAME.x) / FRAME.w) * 540} 18 197)`)
    const right = rightDrumRef.current
    if (right) right.setAttribute('transform', `rotate(${((closeX - FRAME.x) / FRAME.w) * 540} 462 197)`)
    if (gapRef.current) {
      gapRef.current.textContent = `${Math.round((gap / FRAME.w) * 100)}%`
    }
  }, [])

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
    setRunning(false)
  }, [])

  const tick = useCallback(() => {
    const s = speedRef.current
    const delay = s.mode === 'slow' ? s.travel + s.hold : s.travel * s.slit
    const total = delay + s.travel
    const elapsed = performance.now() - startRef.current

    const openX = FRAME.x + FRAME.w * Math.min(1, elapsed / s.travel)
    const closeX = FRAME.x + FRAME.w * Math.min(1, Math.max(0, elapsed - delay) / s.travel)
    applyPositions(openX, closeX)

    let next: Phase
    if (elapsed >= total) next = 'done'
    else if (s.mode === 'fast') {
      if (elapsed < delay) next = 'opening'
      else if (elapsed < s.travel) next = 'slit'
      else next = 'closing'
    } else {
      next = elapsed < s.travel ? 'opening' : 'closing'
    }

    if (next !== phaseRef.current) {
      phaseRef.current = next
      setPhase(next)
    }

    if (next === 'done') {
      rafRef.current = null
      setRunning(false)
      return
    }
    rafRef.current = requestAnimationFrame(tick)
  }, [applyPositions])

  const play = useCallback(() => {
    // 释放快门：合成一记快门咔嗒声
    playShutterSound()
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
    rafRef.current = null

    if (reduced) {
      // 降低动效偏好：直接跳到最终状态，控件仍可使用
      applyPositions(FRAME.x + FRAME.w, FRAME.x + FRAME.w)
      phaseRef.current = 'done'
      setPhase('done')
      setRunning(false)
      return
    }

    applyPositions(FRAME.x, FRAME.x)
    phaseRef.current = 'opening'
    setPhase('opening')
    setRunning(true)
    startRef.current = performance.now()
    rafRef.current = requestAnimationFrame(tick)
  }, [applyPositions, reduced, tick])

  const reset = useCallback(() => {
    stop()
    applyPositions(FRAME.x, FRAME.x)
    phaseRef.current = 'idle'
    setPhase('idle')
  }, [applyPositions, stop])

  const selectSpeed = useCallback(
    (i: number) => {
      stop()
      setSpeedIndex(i)
      applyPositions(FRAME.x, FRAME.x)
      phaseRef.current = 'idle'
      setPhase('idle')
    },
    [applyPositions, stop],
  )

  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current)
  }, [])

  useEffect(() => {
    applyPositions(FRAME.x, FRAME.x)
  }, [applyPositions])

  return (
    <section className={`demo ${compact ? 'demo--compact' : ''}`} aria-label="快门运动演示">
      <header className="demo__head">
        <h3 className="demo__title">快门运动演示 · SHUTTER</h3>
        <p className="demo__sub">
          横走式焦平面快门。选择速度后释放快门，观察前帘、后帘与曝光缝隙的关系：
          高速挡位两帘之间保留一道移动的窄缝，慢速挡位前帘先横越整个画幅。
        </p>
      </header>

      <div className="demo__body">
        <div>
          <div className="demo__stage">
            <svg viewBox="0 0 480 300" role="img" aria-labelledby="shutter-demo-title shutter-demo-desc">
              <title id="shutter-demo-title">横走式焦平面快门帘幕运动示意</title>
              <desc id="shutter-demo-desc">
                画幅为 24×36 毫米。前帘自左向右横走开启曝光，后帘随后跟进遮断光线，
                两帘之间露出的部分即为曝光缝隙。
              </desc>
              <defs>
                <clipPath id="shutter-frame-clip">
                  <rect x={FRAME.x} y={FRAME.y} width={FRAME.w} height={FRAME.h} />
                </clipPath>
                <linearGradient id="shutter-light-grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0" stopColor="var(--gold-soft)" stopOpacity="0.95" />
                  <stop offset="1" stopColor="var(--film-orange)" stopOpacity="0.95" />
                </linearGradient>
                <pattern id="shutter-ribs-front" width="9" height="9" patternUnits="userSpaceOnUse">
                  <rect width="9" height="9" fill="var(--silver)" />
                  <rect width="3.5" height="9" fill="var(--silver-2)" />
                </pattern>
                <pattern id="shutter-ribs-rear" width="9" height="9" patternUnits="userSpaceOnUse">
                  <rect width="9" height="9" fill="var(--brown)" />
                  <rect width="3.5" height="9" fill="var(--charcoal-3)" />
                </pattern>
              </defs>

              {/* 画幅外框与标注 */}
              <rect
                x={FRAME.x}
                y={FRAME.y}
                width={FRAME.w}
                height={FRAME.h}
                fill="var(--charcoal-3)"
                stroke="var(--silver)"
                strokeWidth="1"
              />
              <text x={FRAME.x} y={FRAME.y - 12} fill="var(--silver)" fontSize="12" fontFamily="var(--font-mono)">
                画幅 24 × 36 mm
              </text>
              <text
                x={FRAME_RIGHT}
                y={FRAME.y - 12}
                fill="var(--silver)"
                fontSize="11"
                fontFamily="var(--font-mono)"
                textAnchor="end"
              >
                走帘方向 →
              </text>

              <g clipPath="url(#shutter-frame-clip)">
                {/* 曝光区域 */}
                <rect
                  ref={lightRef}
                  x={FRAME.x}
                  y={FRAME.y}
                  width={0}
                  height={FRAME.h}
                  fill="url(#shutter-light-grad)"
                />
                {/* 前帘（右侧帘幕） */}
                <rect
                  ref={frontRef}
                  x={FRAME.x}
                  y={FRAME.y}
                  width={FRAME.w}
                  height={FRAME.h}
                  fill="url(#shutter-ribs-front)"
                  opacity="0.92"
                />
                {/* 后帘（左侧帘幕） */}
                <rect
                  ref={rearRef}
                  x={FRAME.x - OVERHANG}
                  y={FRAME.y}
                  width={0}
                  height={FRAME.h}
                  fill="url(#shutter-ribs-rear)"
                  opacity="0.95"
                />
                {/* 两条帘幕的前缘 */}
                <line
                  ref={frontEdgeRef}
                  x1={FRAME.x}
                  x2={FRAME.x}
                  y1={FRAME.y}
                  y2={FRAME.y + FRAME.h}
                  stroke="var(--charcoal)"
                  strokeWidth="2"
                />
                <line
                  ref={rearEdgeRef}
                  x1={FRAME.x}
                  x2={FRAME.x}
                  y1={FRAME.y}
                  y2={FRAME.y + FRAME.h}
                  stroke="var(--gold)"
                  strokeWidth="2"
                />
              </g>

              {/* 卷筒 */}
              <g ref={leftDrumRef}>
                <circle cx="18" cy="197" r="14" fill="var(--charcoal-3)" stroke="var(--silver)" />
                <path d="M18 183 L18 197" stroke="var(--gold)" strokeWidth="2" />
              </g>
              <g ref={rightDrumRef}>
                <circle cx="462" cy="197" r="14" fill="var(--charcoal-3)" stroke="var(--silver)" />
                <path d="M462 183 L462 197" stroke="var(--gold)" strokeWidth="2" />
              </g>
              <text x="18" y="228" fill="var(--silver)" fontSize="10.5" textAnchor="middle" fontFamily="var(--font-mono)">
                后帘卷筒
              </text>
              <text x="462" y="228" fill="var(--silver)" fontSize="10.5" textAnchor="middle" fontFamily="var(--font-mono)">
                前帘卷筒
              </text>

              <text x={FRAME.x} y={FRAME.y + FRAME.h + 22} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                <tspan fill="var(--gold)">金线</tspan> = 后帘前缘　<tspan fill="var(--charcoal)">深线</tspan> = 前帘前缘
              </text>
            </svg>
          </div>

          <div className="demo__controls">
            <div className="demo__control">
              <span className="demo__control-label">
                <span>速度盘挡位</span>
                <b>{spec.readout}</b>
              </span>
              <div className="demo__btns" role="group" aria-label="快门速度选择">
                {SPEEDS.map((s, i) => (
                  <button
                    key={s.label}
                    type="button"
                    className={`demo__btn ${i === speedIndex ? 'demo__btn--on' : ''}`}
                    aria-pressed={i === speedIndex}
                    aria-label={`快门速度 ${s.label} 秒`}
                    onClick={() => selectSpeed(i)}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="demo__controls">
            <div className="demo__btns">
              <button
                type="button"
                className="demo__btn demo__btn--primary"
                data-mech-sound="shutter"
                onClick={play}
                aria-label={running ? '快门运动演示中' : phase === 'idle' ? '释放快门' : '重播快门运动'}
              >
                {running ? '运行中…' : phase === 'idle' ? '释放快门' : '重播'}
              </button>
              <button type="button" className="demo__btn" onClick={reset} aria-label="复位到上弦状态">
                复位
              </button>
            </div>
            <p className="demo__hint">
              {spec.mode === 'fast'
                ? '高速挡位：后帘几乎立刻跟上，两帘之间保留一道移动的窄缝。'
                : '慢速挡位：前帘先横越整个画幅，全幅开启一段时间后后帘才释放。'}
            </p>
          </div>

          <div className="demo__readout" aria-live="polite">
            <span>
              <span className="demo__readout-k">当前速度</span>
              <span className="demo__readout-v demo__readout-v--mono">{spec.readout}</span>
            </span>
            <span>
              <span className="demo__readout-k">阶段</span>
              <span className="demo__readout-v demo__readout-v--gold">{PHASE_LABEL[phase]}</span>
            </span>
            <span>
              <span className="demo__readout-k">曝光缝隙 / 画幅宽</span>
              <span className="demo__readout-v demo__readout-v--mono">
                <span ref={gapRef}>0%</span>
              </span>
            </span>
          </div>
          <p className="demo__hint">{phaseDetail(phase, spec.mode)}</p>
          {reduced && (
            <p className="demo__hint">
              已检测到“减少动态效果”偏好：动画将直接跳到最终状态，控件仍可正常操作。
            </p>
          )}
        </div>

        <aside className="demo__aside">
          <h4 className="demo__readout-k">结构说明</h4>
          <ul className="demo__stages">
            <li className="demo__stage-item">
              <span className="demo__stage-num">01</span>
              <span>前帘：快门释放后先行横越画幅，开始曝光。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">02</span>
              <span>后帘：在速度盘规定的延迟之后释放，遮断光线结束曝光。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">03</span>
              <span>高速凸轮：1/60–1/1000 区间决定两帘之间的释放间隔。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">04</span>
              <span>慢速调速器：1 秒–1/30 区间由杠杆重叠量决定延迟长度。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">05</span>
              <span>开口帘锁扣：扣住已上弦的前帘，直到按下快门按钮才解开。</span>
            </li>
          </ul>
          <p className="demo__explain-text">
            画面上的暖色区域是曝光缝隙：前帘前缘与后帘前缘之间露出的部分，快门速度越快，缝隙越窄。
          </p>
        </aside>
      </div>

      {showNote && (
        <p className="principle-note demo__note">原理示意，非实机仿真。</p>
      )}
    </section>
  )
}
