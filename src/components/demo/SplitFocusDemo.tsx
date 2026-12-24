import { useMemo, useState } from 'react'

import '../../styles/demo.css'

/**
 * 裂像对焦示意（原理示意）
 *
 * 左panel：随“对焦环”连续变化，裂像两半上下错位、微棱镜环破碎。
 * 右panel：合焦参考，裂像两半重合、微棱镜环呈均匀马赛克。
 */

interface Facet {
  points: string
  cx: number
  cy: number
  seed: number
}

/** 稳定的伪随机，保证每次渲染马赛克形态一致 */
function rnd(i: number): number {
  const x = Math.sin(i * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

function buildFacets(): Facet[] {
  const facets: Facet[] = []
  const bands = 3
  const sectors = 20
  const r0 = 44
  const r1 = 72
  let n = 0
  for (let b = 0; b < bands; b++) {
    const ra = r0 + ((r1 - r0) * b) / bands
    const rb = r0 + ((r1 - r0) * (b + 1)) / bands
    for (let s = 0; s < sectors; s++) {
      const a0 = (s * Math.PI * 2) / sectors
      const a1 = ((s + 1) * Math.PI * 2) / sectors
      const p = (r: number, a: number) => `${(110 + r * Math.cos(a)).toFixed(1)} ${(110 + r * Math.sin(a)).toFixed(1)}`
      facets.push({
        points: `${p(ra, a0)} ${p(rb, a0)} ${p(rb, a1)} ${p(ra, a1)}`,
        cx: 110 + ((ra + rb) / 2) * Math.cos((a0 + a1) / 2),
        cy: 110 + ((ra + rb) / 2) * Math.sin((a0 + a1) / 2),
        seed: n++,
      })
    }
  }
  return facets
}

function Facets({ facets, defocus, prefix }: { facets: Facet[]; defocus: number; prefix: string }) {
  return (
    <g clipPath={`url(#${prefix}-ring)`}>
      {facets.map((f) => {
        const angle = (rnd(f.seed) * 2 - 1) * 42 * defocus
        const dx = (rnd(f.seed + 77) * 2 - 1) * 10 * defocus
        const dy = (rnd(f.seed + 133) * 2 - 1) * 10 * defocus
        const rad = (angle * Math.PI) / 180
        const cos = Math.cos(rad)
        const sin = Math.sin(rad)
        const nums = f.points.split(' ').map(Number)
        const pts: string[] = []
        for (let i = 0; i + 1 < nums.length; i += 2) {
          const rx = nums[i] - f.cx
          const ry = nums[i + 1] - f.cy
          pts.push(
            `${(f.cx + rx * cos - ry * sin + dx).toFixed(1)} ${(f.cy + rx * sin + ry * cos + dy).toFixed(1)}`,
          )
        }
        return (
          <polygon
            key={f.seed}
            points={pts.join(' ')}
            fill="var(--silver-2)"
            fillOpacity={0.05 + defocus * 0.4}
            stroke="var(--silver-2)"
            strokeOpacity={0.18 + defocus * 0.4}
            strokeWidth="0.6"
          />
        )
      })}
    </g>
  )
}

function Scene({ prefix }: { prefix: string }) {
  return (
    <g id={`${prefix}-scene`}>
      <rect x="0" y="0" width="220" height="220" fill="var(--charcoal-3)" />
      <rect x="0" y="0" width="220" height="110" fill="var(--silver)" opacity="0.22" />
      <rect x="0" y="110" width="220" height="110" fill="var(--brown)" opacity="0.5" />
      <line x1="0" y1="110" x2="220" y2="110" stroke="var(--paper)" strokeWidth="1.4" opacity="0.8" />
      <rect x="106" y="36" width="12" height="150" fill="var(--charcoal)" />
      <rect x="140" y="70" width="54" height="40" fill="var(--charcoal-3)" />
      <circle cx="44" cy="46" r="13" fill="var(--gold-soft)" opacity="0.75" />
      <rect x="18" y="150" width="34" height="26" fill="var(--charcoal-3)" />
    </g>
  )
}

function ViewfinderPanel({
  prefix,
  defocus,
  title,
  badge,
}: {
  prefix: string
  defocus: number
  title: string
  badge: string
}) {
  const facets = useMemo(() => buildFacets(), [])
  const offset = defocus * 17

  return (
    <div className="demo__panel">
      <p className="demo__panel-title">
        <span>{title}</span>
        <b>{badge}</b>
      </p>
      <svg viewBox="0 0 220 220" role="img" aria-label={`${title}：取景器画面示意`}>
        <defs>
          <clipPath id={`${prefix}-field`}>
            <circle cx="110" cy="110" r="86" />
          </clipPath>
          <clipPath id={`${prefix}-ring`}>
            <path
              clipRule="evenodd"
              d="M 110 24 a 86 86 0 1 0 0 172 a 86 86 0 1 0 0 -172 Z M 110 68 a 42 42 0 1 0 0 84 a 42 42 0 1 0 0 -84 Z"
            />
          </clipPath>
          <clipPath id={`${prefix}-disc`}>
            <circle cx="110" cy="110" r="42" />
          </clipPath>
          <clipPath id={`${prefix}-up`}>
            <rect x="0" y="0" width="220" height="110" />
          </clipPath>
          <clipPath id={`${prefix}-low`}>
            <rect x="0" y="110" width="220" height="110" />
          </clipPath>
          <filter id={`${prefix}-blur`} x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation={2.4} />
          </filter>
          <Scene prefix={prefix} />
        </defs>

        <g clipPath={`url(#${prefix}-field)`}>
          {/* 取景画面 */}
          <use href={`#${prefix}-scene`} />

          {/* 微棱镜环：失焦时破碎 */}
          <g clipPath={`url(#${prefix}-ring)`}>
            <use href={`#${prefix}-scene`} filter={`url(#${prefix}-blur)`} opacity={defocus * 0.85} />
          </g>
          <Facets facets={facets} defocus={defocus} prefix={prefix} />

          {/* 裂像圆：上下两半错位 */}
          <g clipPath={`url(#${prefix}-disc)`}>
            <g clipPath={`url(#${prefix}-up)`}>
              <g transform={`translate(0 ${(-offset).toFixed(2)})`}>
                <use href={`#${prefix}-scene`} />
              </g>
            </g>
            <g clipPath={`url(#${prefix}-low)`}>
              <g transform={`translate(0 ${offset.toFixed(2)})`}>
                <use href={`#${prefix}-scene`} />
              </g>
            </g>
          </g>
          <circle cx="110" cy="110" r="42" fill="none" stroke="var(--gold)" strokeWidth="1.4" />
          <line x1="70" y1="110" x2="150" y2="110" stroke="var(--gold)" strokeWidth="1" opacity="0.85" />
          <circle cx="110" cy="110" r="72" fill="none" stroke="rgba(139,158,165,.4)" strokeWidth="1" />
        </g>
        <circle cx="110" cy="110" r="86" fill="none" stroke="var(--silver)" strokeWidth="1.2" />
      </svg>
    </div>
  )
}

export function SplitFocusDemo({
  compact = false,
  showNote = true,
}: { compact?: boolean; showNote?: boolean } = {}): JSX.Element {
  const [ring, setRing] = useState(0)
  const defocus = 1 - ring / 180
  const offset = defocus * 17

  const stateLabel = defocus > 0.66 ? '未合焦' : defocus > 0.12 ? '接近合焦' : '合焦'

  return (
    <section className={`demo ${compact ? 'demo--compact' : ''}`} aria-label="裂像对焦示意">
      <header className="demo__head">
        <h3 className="demo__title">裂像对焦示意 · SPLIT IMAGE</h3>
        <p className="demo__sub">
          对焦屏中央的裂像圆环在失焦时上下两半错开，周围微棱镜环把影像打碎；
          合焦后两半重合、微棱镜恢复为均匀马赛克。拖动滑杆模拟旋转对焦环。
        </p>
      </header>

      <div className="demo__body">
        <div>
          <div className="demo__panels">
            <ViewfinderPanel prefix="sfA" defocus={defocus} title="左：当前对焦状态" badge={stateLabel} />
            <ViewfinderPanel prefix="sfB" defocus={0} title="右：合焦参考" badge="合焦" />
          </div>

          <div className="demo__controls">
            <div className="demo__control">
              <span className="demo__control-label">
                <span>旋转对焦环（可用方向键微调）</span>
                <b>{ring}°</b>
              </span>
              <input
                className="demo__range"
                type="range"
                min={0}
                max={180}
                step={1}
                value={ring}
                onChange={(e) => setRing(Number(e.target.value))}
                aria-label="对焦环旋转角度"
                aria-valuetext={`${ring} 度${ring >= 178 ? '，已合焦' : ''}`}
              />
            </div>
            <div className="demo__btns">
              <button
                type="button"
                className={`demo__btn ${ring === 0 ? 'demo__btn--on' : ''}`}
                onClick={() => setRing(0)}
                aria-label="切换到未合焦状态"
              >
                未合焦
              </button>
              <button
                type="button"
                className={`demo__btn ${ring === 180 ? 'demo__btn--on' : ''}`}
                onClick={() => setRing(180)}
                aria-label="切换到合焦状态"
              >
                合焦
              </button>
            </div>
          </div>

          <div className="demo__readout" aria-live="polite">
            <span>
              <span className="demo__readout-k">状态</span>
              <span className="demo__readout-v demo__readout-v--gold">{stateLabel}</span>
            </span>
            <span>
              <span className="demo__readout-k">裂像错位</span>
              <span className="demo__readout-v demo__readout-v--mono">{offset.toFixed(1)} px</span>
            </span>
            <span>
              <span className="demo__readout-k">微棱镜环</span>
              <span className="demo__readout-v">{defocus > 0.12 ? '破碎颗粒' : '均匀平整'}</span>
            </span>
          </div>
          <p className="demo__hint">
            提示：把滑杆推到 180°，左panel 的裂像两半会重合、微棱镜恢复平整，与右侧参考一致。
          </p>
        </div>

        <aside className="demo__aside">
          <h4 className="demo__readout-k">对焦结构</h4>
          <ol className="demo__stages">
            <li className="demo__stage-item">
              <span className="demo__stage-num">01</span>
              <span>对焦环：手动旋转，改变镜组位置。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">02</span>
              <span>裂像对焦屏：失焦时两半错开，是主要的合焦判据。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">03</span>
              <span>微棱镜环：失焦时把影像打碎成颗粒，用于判断残余离焦。</span>
            </li>
            <li className="demo__stage-item">
              <span className="demo__stage-num">04</span>
              <span>对焦距离刻度：先读数再在取景器中校验。</span>
            </li>
          </ol>
          <p className="demo__explain-text">
            裂像与微棱镜不是外挂辅助件，而是直接做在成像光路里的对焦屏结构：
            使用者不必离开取景姿势就能获得判定依据。
          </p>
        </aside>
      </div>

      {showNote && (
        <p className="principle-note demo__note">原理示意，非实机仿真。</p>
      )}
    </section>
  )
}
