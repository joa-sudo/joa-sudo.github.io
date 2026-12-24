import { useState } from 'react'

type Mode = 'eye' | 'waist'

/**
 * 眼平取景与腰平取景的对比。
 *
 * 用示意性的线描说明两种取景方式下的身体姿态、相机位置与观察方向，
 * 不模拟真实镜头视场，也不据此断言被摄者的心理状态。
 */
export function ViewfinderCompare(): JSX.Element {
  const [mode, setMode] = useState<Mode>('eye')

  return (
    <div className={'vf vf--' + mode}>
      <div className="vf__tabs" role="group" aria-label="取景方式">
        <button
          type="button"
          className={'vf__tab' + (mode === 'eye' ? ' is-on' : '')}
          onClick={() => setMode('eye')}
          aria-pressed={mode === 'eye'}
        >
          眼平取景
        </button>
        <button
          type="button"
          className={'vf__tab' + (mode === 'waist' ? ' is-on' : '')}
          onClick={() => setMode('waist')}
          aria-pressed={mode === 'waist'}
        >
          腰平取景
        </button>
      </div>

      <div className="vf__stage">
        <figure className="vf__panel">
          <svg viewBox="0 0 420 380" role="img" aria-label="摄影者姿态与相机位置示意">
            <line className="vf__ground" x1="20" y1="344" x2="400" y2="344" />

            <g className="vf__figure">
              <circle className="vf__head" cx="108" cy="118" r="25" />
              <path className="vf__body" d="M84 152 L132 152 L140 300 L76 300 Z" />
              <path className="vf__leg" d="M96 300 L88 344" />
              <path className="vf__leg" d="M124 300 L132 344" />
            </g>

            <g className="vf__set vf__set--eye">
              <path className="vf__arm" d="M100 168 L178 128" />
              <path className="vf__arm vf__arm--far" d="M132 170 L186 136" />
              <line className="vf__sight" x1="133" y1="118" x2="176" y2="122" />
              <rect className="vf__cam" x="176" y="100" width="66" height="46" rx="4" />
              <circle className="vf__lens" cx="242" cy="123" r="17" />
              <circle className="vf__eyepiece" cx="174" cy="122" r="7" />
            </g>

            <g className="vf__set vf__set--waist">
              <path className="vf__arm" d="M100 168 L176 252" />
              <path className="vf__arm vf__arm--far" d="M132 170 L184 262" />
              <line className="vf__sight" x1="118" y1="142" x2="204" y2="226" />
              <rect className="vf__cam" x="176" y="230" width="66" height="46" rx="4" />
              <circle className="vf__lens" cx="242" cy="253" r="17" />
              <rect className="vf__screen" x="182" y="212" width="54" height="16" rx="2" />
              <text className="vf__screen-note" x="209" y="224" textAnchor="middle">
                对焦屏
              </text>
            </g>

            <text className="vf__caption" x="30" y="368">
              摄影者姿态与相机位置示意
            </text>
          </svg>
        </figure>

        <figure className="vf__panel">
          <svg viewBox="0 0 420 300" role="img" aria-label="取景画面示意">
            <rect className="vf__sky" x="0" y="0" width="420" height="196" />
            <rect className="vf__ground" x="0" y="196" width="420" height="104" />
            <rect className="vf__shop" x="24" y="52" width="96" height="144" />
            <rect className="vf__shopframe" x="36" y="70" width="72" height="58" />
            <g className="vf__people">
              <circle className="vf__p-head" cx="182" cy="132" r="13" />
              <path className="vf__p-body" d="M168 148 L196 148 L202 196 L162 196 Z" />
              <circle className="vf__p-head" cx="252" cy="140" r="11" />
              <path className="vf__p-body" d="M240 154 L264 154 L268 196 L236 196 Z" />
              <circle className="vf__p-head" cx="330" cy="136" r="12" />
              <path className="vf__p-body" d="M317 151 L343 151 L347 196 L313 196 Z" />
            </g>
            <g className="vf__frame">
              <path d="M140 96 L300 96" />
              <path d="M140 96 L140 208" />
              <path d="M300 96 L300 208" />
              <path d="M140 208 L300 208" />
              <path d="M140 96 L132 96" />
              <path d="M140 96 L140 88" />
              <path d="M300 96 L308 96" />
              <path d="M300 96 L300 88" />
              <path d="M140 208 L132 208" />
              <path d="M140 208 L140 216" />
              <path d="M300 208 L308 208" />
              <path d="M300 208 L300 216" />
            </g>
            <text className="vf__caption" x="16" y="284">
              取景画面示意
            </text>
          </svg>
        </figure>
      </div>

    </div>
  )
}
