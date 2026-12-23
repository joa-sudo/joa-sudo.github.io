import { useCallback, useEffect, useRef, useState } from 'react'

import { useReducedMotion } from '../../hooks/useReducedMotion'
import { playRewindCrankSound, playRewindReleaseSound } from '../../lib/shutterSound'
import '../../styles/demo.css'

/**
 * 回卷过程演示（原理示意）
 *
 * 机械互锁：必须先按下机身底部的“回卷释放按钮”，解除输片齿轮轴的单向锁定，
 * 回卷摇柄才可以转动；否则摇柄无法带动胶片倒走。
 * 回卷过程中：胶片倒着卷回暗盒，收片轴上的卷径缩小，摇柄阻力随之减小。
 */

const CARTRIDGE = { x: 40, y: 96, w: 104, h: 140 }
const FILM = { top: 140, bottom: 230, left: 144, right: 640 }
const SPOOL = { x: 690, y: 185, r: 42 }
const SPROCKET = { x: 400, y: 116, r: 24 }
const CRANK = { x: 690, y: 56 }

export function RewindDemo({
  compact = false,
  showNote = true,
}: { compact?: boolean; showNote?: boolean } = {}): JSX.Element {
  const reduced = useReducedMotion()
  const [released, setReleased] = useState(false)
  const [progress, setProgress] = useState(0)
  const rafRef = useRef<number | null>(null)
  const startRef = useRef(0)
  const fromRef = useRef(0)

  const stop = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current)
      rafRef.current = null
    }
  }, [])

  const runTo = useCallback(
    (target: number) => {
      stop()
      if (!released) return
      if (reduced) {
        setProgress(target)
        return
      }
      fromRef.current = progress
      startRef.current = performance.now()
      const duration = Math.max(320, Math.abs(target - progress) * 14)
      const step = () => {
        const t = Math.min(1, (performance.now() - startRef.current) / duration)
        const eased = 1 - Math.pow(1 - t, 3)
        setProgress(Math.round(fromRef.current + (target - fromRef.current) * eased))
        if (t >= 1) {
          rafRef.current = null
          return
        }
        rafRef.current = requestAnimationFrame(step)
      }
      rafRef.current = requestAnimationFrame(step)
    },
    [progress, reduced, released, stop],
  )

  useEffect(() => () => stop(), [stop])

  const p = progress / 100
  const filmShift = p * 500
  const spoolR = SPOOL.r - 28 * p
  const cartR = 15 + 24 * p
  const crankDeg = p * 900

  const tension = progress >= 100 ? '完成' : progress >= 84 ? '张力减小（接近完成）' : progress >= 12 ? '张力减小' : '张力大'

  return (
    <section className={`demo ${compact ? 'demo--compact' : ''}`} aria-label="回卷过程动画">
      <header className="demo__head">
        <h3 className="demo__title">回卷过程动画 · REWIND</h3>
        <p className="demo__sub">
          拍摄结束后必须先按下机身底部的回卷释放按钮，解除输片齿轮轴的单向锁定，
          才能转动回卷摇柄把胶片倒卷回暗盒。摇柄阻力由大到小，是判断回卷到位的依据。
        </p>
      </header>

      <div className="demo__body">
        <div>
          <div className="demo__stage">
            <svg viewBox="0 0 780 320" role="img" aria-labelledby="rewind-title rewind-desc">
              <title id="rewind-title">胶片回卷过程原理示意</title>
              <desc id="rewind-desc">
                胶片暗盒位于左侧，收片轴卷着已曝光的胶片位于右侧。
                解除单向锁定后转动回卷摇柄，胶片倒着卷回暗盒，收片轴卷径逐渐缩小。
              </desc>
              <defs>
                <clipPath id="rw-strip-clip">
                  <rect x={FILM.left + 6} y={FILM.top} width={FILM.right - FILM.left - 6} height={FILM.bottom - FILM.top} />
                </clipPath>
                <pattern id="rw-frames" width="108" height="90" patternUnits="userSpaceOnUse">
                  <rect width="108" height="90" fill="var(--charcoal-3)" />
                  <rect x="6" y="8" width="96" height="74" fill="var(--brown)" opacity="0.6" />
                </pattern>
                <pattern id="rw-perf" width="15" height="12" patternUnits="userSpaceOnUse">
                  <rect x="4" y="2" width="7" height="7" fill="var(--charcoal)" opacity="0.85" />
                </pattern>
              </defs>

              {/* 胶卷暗盒 */}
              <g>
                <rect
                  x={CARTRIDGE.x}
                  y={CARTRIDGE.y}
                  width={CARTRIDGE.w}
                  height={CARTRIDGE.h}
                  rx="6"
                  fill="var(--charcoal-3)"
                  stroke={released ? 'var(--gold)' : 'var(--silver)'}
                />
                <circle cx={CARTRIDGE.x + 44} cy={CARTRIDGE.y + 70} r={cartR} fill="var(--brown)" opacity="0.85" />
                <circle cx={CARTRIDGE.x + 44} cy={CARTRIDGE.y + 70} r={cartR * 0.4} fill="var(--charcoal)" />
                <rect
                  x={CARTRIDGE.x + CARTRIDGE.w - 4}
                  y={CARTRIDGE.y + 56}
                  width="14"
                  height="28"
                  fill="var(--charcoal)"
                />
                <text x={CARTRIDGE.x} y={CARTRIDGE.y - 12} fill="var(--silver)" fontSize="11.5" fontFamily="var(--font-mono)">
                  胶卷暗盒
                </text>
              </g>

              {/* 胶片（随回卷向暗盒移动） */}
              <g clipPath="url(#rw-strip-clip)">
                <g transform={`translate(${(-filmShift).toFixed(1)} 0)`}>
                  <rect x={FILM.left} y={FILM.top} width={FILM.right - FILM.left} height={FILM.bottom - FILM.top} fill="url(#rw-frames)" stroke="var(--silver)" strokeWidth="0.8" />
                  <rect x={FILM.left} y={FILM.bottom - 12} width={FILM.right - FILM.left} height="12" fill="url(#rw-perf)" />
                </g>
              </g>
              <text x={FILM.left} y={FILM.bottom + 26} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                胶片回卷进度 {progress}%
              </text>

              {/* 输片齿轮轴 */}
              <g>
                <circle cx={SPROCKET.x} cy={SPROCKET.y} r={SPROCKET.r} fill="var(--charcoal-3)" stroke="var(--silver)" />
                {Array.from({ length: 8 }).map((_, i) => {
                  const a = (i * Math.PI * 2) / 8
                  return (
                    <circle
                      key={i}
                      cx={SPROCKET.x + 17 * Math.cos(a)}
                      cy={SPROCKET.y + 17 * Math.sin(a)}
                      r="3"
                      fill="var(--gold)"
                      opacity={released ? 1 : 0.5}
                    />
                  )
                })}
                <circle cx={SPROCKET.x} cy={SPROCKET.y} r="5" fill="var(--charcoal)" />
                <text x={SPROCKET.x - 34} y={SPROCKET.y - 36} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  输片齿轮轴
                </text>
              </g>

              {/* 收片轴 */}
              <g>
                <circle cx={SPOOL.x} cy={SPOOL.y} r={spoolR} fill="var(--brown)" stroke="var(--silver)" />
                <circle cx={SPOOL.x} cy={SPOOL.y} r="7" fill="var(--charcoal)" />
                <line
                  x1={SPOOL.x}
                  y1={SPOOL.y}
                  x2={SPOOL.x + spoolR}
                  y2={SPOOL.y}
                  stroke="var(--gold)"
                  strokeWidth="2"
                  opacity="0.85"
                />
                <text x={SPOOL.x - 40} y={SPOOL.y + 76} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                  收片轴（卷径 {Math.round(spoolR)}）
                </text>
              </g>

              {/* 回卷摇柄 */}
              <g transform={`rotate(${crankDeg} ${CRANK.x} ${CRANK.y})`}>
                <circle cx={CRANK.x} cy={CRANK.y} r="9" fill="var(--charcoal-3)" stroke="var(--silver)" />
                <rect x={CRANK.x} y={CRANK.y - 3} width="52" height="6" rx="3" fill="var(--silver)" />
                <circle cx={CRANK.x + 52} cy={CRANK.y} r="8" fill={released ? 'var(--gold)' : 'var(--brown)'} />
              </g>
              <text x={CRANK.x - 44} y={CRANK.y - 20} fill="var(--silver)" fontSize="11" fontFamily="var(--font-mono)">
                回卷摇柄
              </text>

              {/* 单向锁定指示 */}
              <g transform="translate(250 34)">
                {released ? (
                  <g>
                    <path d="M 14 30 L 14 18 a 9 9 0 0 1 18 0" fill="none" stroke="var(--gold)" strokeWidth="3" transform="rotate(-28 23 22)" />
                    <rect x="8" y="28" width="30" height="22" rx="3" fill="none" stroke="var(--gold)" strokeWidth="2.5" />
                  </g>
                ) : (
                  <g>
                    <path d="M 14 30 L 14 18 a 9 9 0 0 1 18 0" fill="none" stroke="var(--film-orange)" strokeWidth="3" />
                    <rect x="8" y="28" width="30" height="22" rx="3" fill="none" stroke="var(--film-orange)" strokeWidth="2.5" />
                  </g>
                )}
                <text x="50" y="42" fill={released ? 'var(--gold-soft)' : 'var(--film-orange)'} fontSize="12" fontFamily="var(--font-mono)">
                  {released ? '单向锁定已解除' : '单向锁定未解除'}
                </text>
              </g>
            </svg>
          </div>

          <div className={`demo__lock ${released ? 'demo--lock-free' : ''}`} aria-live="polite">
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path
                d="M 5 8 L 5 5 a 4 4 0 0 1 8 0 L 13 8"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <rect x="3" y="8" width="12" height="9" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.6" />
            </svg>
            <span>
              {released
                ? '单向锁定已解除：回卷摇柄可以反向带动胶片倒走。'
                : '单向锁定未解除：必须先按下机身底部的回卷释放按钮，摇柄无法带动胶片。'}
            </span>
          </div>

          <div className="demo__controls">
            <div className="demo__btns">
              <button
                type="button"
                className={`demo__btn ${released ? 'demo__btn--on' : ''}`}
                data-mech-sound="rewind-release"
                onClick={() => {
                  playRewindReleaseSound()
                  setReleased(true)
                }}
                disabled={released}
                aria-label="按下回卷释放按钮，解除单向锁定"
              >
                {released ? '已按下回卷释放按钮' : '按下回卷释放按钮'}
              </button>
              <button
                type="button"
                className="demo__btn"
                data-mech-sound="rewind-crank"
                onClick={() => {
                  playRewindCrankSound()
                  runTo(100)
                }}
                disabled={!released}
                aria-label="连续转动回卷摇柄直到回卷完成"
              >
                转动摇柄（回卷到底）
              </button>
              <button
                type="button"
                className="demo__btn"
                onClick={() => {
                  stop()
                  setReleased(false)
                  setProgress(0)
                }}
                aria-label="复位回卷演示"
              >
                复位
              </button>
            </div>
          </div>

          <div className="demo__controls">
            <div className="demo__control">
              <span className="demo__control-label">
                <span>回卷摇柄转数（可用方向键微调）</span>
                <b>{progress}%</b>
              </span>
              <input
                className="demo__range"
                type="range"
                min={0}
                max={100}
                step={1}
                value={progress}
                disabled={!released}
                onChange={(e) => setProgress(Number(e.target.value))}
                aria-label="回卷摇柄转动进度"
                aria-valuetext={`${progress}%`}
              />
            </div>
          </div>

          <div className="demo__readout" aria-live="polite">
            <span>
              <span className="demo__readout-k">摇柄张力</span>
              <span className="demo__readout-v demo__readout-v--gold">{tension}</span>
            </span>
            <span>
              <span className="demo__readout-k">回卷进度</span>
              <span className="demo__readout-v demo__readout-v--mono">{progress}%</span>
            </span>
            <span>
              <span className="demo__readout-k">状态</span>
              <span className="demo__readout-v">
                {!released ? '待解除锁定' : progress >= 100 ? '胶片已回到暗盒' : '回卷中'}
              </span>
            </span>
          </div>
          {reduced && (
            <p className="demo__hint">已检测到“减少动态效果”偏好：摇柄将直接跳到目标进度，控件仍可使用。</p>
          )}
        </div>

        <aside className="demo__aside">
          <h4 className="demo__readout-k">回卷结构</h4>
          <ol className="demo__stages">
            <li className="demo__stage-item">
              <span className="demo__stage-num">01</span>
              <span>回卷释放按钮：机身底部，按下后解除单向锁定。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">02</span>
              <span>回卷摇柄：提起并连续旋转，把旋转传入内部机构。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">03</span>
              <span>输片齿轮轴：解锁后可反向旋转，倒送胶片。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">04</span>
              <span>收片轴与离合：反向配合，把胶片从轴上退绕。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">05</span>
              <span>胶卷暗盒：回卷终点，胶片最终被卷紧收回盒内。</span>
            </li>
          </ol>
          <p className="demo__explain-text">
            把解锁动作放在机身底部、需要专门伸手去按的位置，使它成为一次有明确意图的确认，
            而不是可能误触的随手操作。
          </p>
        </aside>
      </div>

      {showNote && (
        <p className="principle-note demo__note">原理示意，非实机仿真。</p>
      )}
    </section>
  )
}
