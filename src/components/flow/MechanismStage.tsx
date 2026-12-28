import { useEffect, useRef, useState } from 'react'

/**
 * 机构动作示意图：十步流程中每一步的机械动作。
 *
 * 三栏并列：
 * · 俯视——顶盖控件与片路（暗盒、片门、输片齿轮、收片轴）
 * · 镜头正视——对焦环与光圈环
 * · 片门剖面——胶片平面、前后帘与反光镜
 *
 * 十步共用一张连续的图，胶片格数跨步骤累积：
 * 装卷 → 推进一格 → 曝光 → 再推进 → 倒回 → 取出。
 * 被曝的那一格会留下标记，右侧剖面同时亮起曝光闪光。
 *
 * 诚实性约束：这是机构动作的原理示意。
 * 机构按实机行程方向摆动，角度与长度用于说明运动关系，
 * 不是对某一台实机动作的测量复现，图形也不按比例。
 */

/** 一格胶片在图上占的横向长度 */
const PITCH = 58
/** 片门在图上的横坐标 */
const GATE_X = 254

/** 图上各处可变状态 */
interface Pose {
  /** 底盖开启角度 0~1 */
  door: number
  /** 暗盒落位 0~1 */
  cassette: number
  /** 已推进的格数 */
  frames: number
  /** 过片杆行程 0~1 */
  lever: number
  /** 速度盘转角 */
  speed: number
  /** 感光度盘转角 */
  asa: number
  /** 对焦环转角 */
  focus: number
  /** 光圈环转角 */
  aperture: number
  /** 快门钮下压 0~1 */
  press: number
  /** 反光镜抬起 0~1 */
  mirror: number
  /** 前帘行程 0~1 */
  fCurtain: number
  /** 后帘行程 0~1 */
  rCurtain: number
  /** 回卷钮转角 */
  rewind: number
  /** 裂像错位 0~1 */
  split: number
  /** 测光指示：0 偏欠 1 合适 2 过度 */
  led: number
  /** 测光指示是否点亮 */
  ledOn: number
  /** 曝光瞬间的闪光 */
  flash: number
}

const ZERO: Pose = {
  door: 0,
  cassette: 0,
  frames: 0,
  lever: 0,
  speed: 0,
  asa: 0,
  focus: 0,
  aperture: 0,
  press: 0,
  mirror: 0,
  fCurtain: 0,
  rCurtain: 0,
  rewind: 0,
  split: 1,
  led: 0,
  ledOn: 0,
  flash: 0,
}

interface Frame {
  t: number
  v: Partial<Pose>
}

interface Timeline {
  /** 时长（毫秒） */
  dur: number
  frames: Frame[]
  /** 本步推进的格数（相对当前格位） */
  frameDelta?: number
  /** 本步结束时回到的格位 */
  frameTo?: number
  /** 曝光发生的时刻（相对时长），用于记录被曝的那一格 */
  fire?: number
}

/** 平滑过渡 */
function smooth(x: number): number {
  const c = Math.min(1, Math.max(0, x))
  return c * c * (3 - 2 * c)
}

/**
 * 在关键帧之间取值。
 *
 * 每个机构独立求值：找出该机构被指定过的所有时刻，
 * 取它前后相邻的两个值插值；若此刻之前／之后没有指定值，
 * 就保持最初或最终的那一个。
 * 这样「暗盒在 0.62 落位、此后不再出现」这类写法才能成立。
 */
function sample(frames: Frame[], p: number, pose: Pose): void {
  if (!frames.length) return
  const keys = Array.from(
    new Set(frames.flatMap((f) => Object.keys(f.v))),
  ) as (keyof Pose)[]

  for (const key of keys) {
    const pts = frames
      .filter((f) => f.v[key] !== undefined)
      .map((f) => ({ t: f.t, v: f.v[key] as number }))
    if (!pts.length) continue
    if (p <= pts[0].t) {
      pose[key] = pts[0].v
      continue
    }
    const last = pts[pts.length - 1]
    if (p >= last.t) {
      pose[key] = last.v
      continue
    }
    let i = 0
    while (i < pts.length - 1 && pts[i + 1].t <= p) i++
    const a = pts[i]
    const b = pts[i + 1]
    const span = b.t - a.t
    const k = span > 0 ? smooth((p - a.t) / span) : 1
    pose[key] = a.v + (b.v - a.v) * k
  }
}

/**
 * 十步的机构动作时间线。
 * 每一步只改动它涉及的机构，其余状态保持上一次的结果，
 * 因此胶片格数等状态可以跨步骤累积。
 */
const TIMELINES: Timeline[] = [
  {
    // 1 装卷：打开底盖，暗盒落入片室，合上底盖
    dur: 2200,
    frames: [
      { t: 0, v: { door: 0, cassette: 0 } },
      { t: 0.22, v: { door: 1 } },
      { t: 0.62, v: { cassette: 1 } },
      { t: 0.92, v: { door: 0 } },
    ],
  },
  {
    // 2 扳动过片杆上弦：单向棘轮推片一格
    dur: 1900,
    frames: [
      { t: 0, v: { lever: 0 } },
      { t: 0.36, v: { lever: 1 } },
      { t: 0.74, v: { lever: 0 } },
    ],
    frameDelta: 1,
  },
  {
    // 3 拨动 ASA 感光度盘
    dur: 1300,
    frames: [
      { t: 0, v: { asa: 0 } },
      { t: 1, v: { asa: 1 } },
    ],
  },
  {
    // 4 拨动快门速度盘
    dur: 1300,
    frames: [
      { t: 0, v: { speed: 0 } },
      { t: 1, v: { speed: 1 } },
    ],
  },
  {
    // 5 旋转对焦环：裂像在合焦时重合
    dur: 1700,
    frames: [
      { t: 0, v: { focus: 0, split: 1 } },
      { t: 1, v: { focus: 1, split: 0 } },
    ],
  },
  {
    // 6 半按快门启动测光并调整光圈
    dur: 1700,
    frames: [
      { t: 0, v: { press: 0, aperture: 0, led: 0, ledOn: 0 } },
      { t: 0.36, v: { press: 0.5, led: 0, ledOn: 1 } },
      { t: 1, v: { aperture: 1, led: 1, ledOn: 1 } },
    ],
  },
  {
    // 7 完全按下快门曝光：反光镜抬起，前帘释放
    dur: 2400,
    frames: [
      { t: 0, v: { press: 0.5, mirror: 0, fCurtain: 0, rCurtain: 0, led: 1, ledOn: 1, flash: 0 } },
      { t: 0.14, v: { press: 1 } },
      { t: 0.3, v: { mirror: 1 } },
      { t: 0.4, v: { flash: 1 } },
      { t: 0.56, v: { fCurtain: 1, flash: 0 } },
      { t: 0.72, v: { rCurtain: 1 } },
      { t: 1, v: { press: 0, mirror: 0, fCurtain: 0, rCurtain: 0, led: 0, ledOn: 0 } },
    ],
    fire: 0.46,
  },
  {
    // 8 再次过片：推片一格并重新上弦
    dur: 1900,
    frames: [
      { t: 0, v: { lever: 0 } },
      { t: 0.36, v: { lever: 1 } },
      { t: 0.74, v: { lever: 0 } },
    ],
    frameDelta: 1,
  },
  {
    // 9 回卷：胶片倒卷回暗盒
    dur: 2600,
    frames: [
      { t: 0, v: { rewind: 0 } },
      { t: 1, v: { rewind: 1 } },
    ],
    frameTo: 0,
  },
  {
    // 10 卸卷：打开底盖取出暗盒
    dur: 1900,
    frames: [
      { t: 0, v: { door: 0, cassette: 1 } },
      { t: 0.26, v: { door: 1 } },
      { t: 0.78, v: { cassette: 0 } },
    ],
  },
]

/** 每一步的一句话说明，显示在图下方 */
const CAPTIONS = [
  '底盖打开，暗盒落入片室，片头伸入片道',
  '过片杆扳到底，单向棘轮把胶片推进一格并上弦',
  'ASA 感光度盘转动，测光基准随之改变',
  '快门速度盘转动，曝光时间被设定并锁定',
  '对焦环旋转，裂像圆环在合焦时上下重合',
  '半按快门接通测光，光圈环转动使指示变绿',
  '快门钮按到底，反光镜抬起，前帘释放后后帘跟上',
  '过片杆再次扳动，胶片再走一格并重新上弦',
  '回卷摇柄转动，胶片倒卷回暗盒',
  '底盖打开，暗盒取出，拍摄流程结束',
]

interface Props {
  stepIndex: number
}

export function MechanismStage({ stepIndex }: Props): JSX.Element {
  const partsRef = useRef<Record<string, SVGGElement | null>>({})
  const poseRef = useRef<Pose>({ ...ZERO })
  const rafRef = useRef(0)
  const [exposed, setExposed] = useState<number[]>([])
  const exposedRef = useRef<number[]>([])
  /** 当前片门处的格位，跨步骤累积 */
  const frameRef = useRef(0)

  /** 注册可动部件 */
  const part = (name: string) => (el: SVGGElement | null) => {
    partsRef.current[name] = el
  }

  /** 把状态写到 SVG 上 */
  const apply = (pose: Pose) => {
    const g = partsRef.current
    const set = (name: string, t: string) => {
      const el = g[name]
      if (el) el.setAttribute('transform', t)
    }
    // 暗盒：未落位时停在机身下缘之外
    set('cassette', `translate(0 ${(1 - pose.cassette) * 96})`)
    // 底盖：以暗盒一端为轴掀起
    set('door', `rotate(${-pose.door * 58} 62 356)`)
    // 胶片：按推进格数平移
    set('film', `translate(${pose.frames * PITCH} 0)`)
    // 收片轴：随胶片卷上而转
    set('spool', `rotate(${pose.frames * 26} 500 312)`)
    // 输片齿轮：齿与齿孔啮合
    set('gear', `rotate(${pose.frames * 74} 400 312)`)
    // 回卷钮
    set('rewind', `rotate(${pose.rewind * 300} 86 116)`)
    // 速度盘 / 感光度盘 / 对焦环 / 光圈环
    set('speed', `rotate(${pose.speed * 42} 180 112)`)
    set('asa', `rotate(${pose.asa * 36} 264 112)`)
    set('focus', `rotate(${pose.focus * 34} 644 250)`)
    set('aperture', `rotate(${pose.aperture * 30} 644 250)`)
    // 快门钮：下压
    set('shutter', `translate(0 ${pose.press * 5})`)
    // 过片杆：绕轴摆动
    set('lever', `rotate(${pose.lever * 26} 452 108)`)
    // 反光镜：铰接在下端，自 45 度斜置翻平让开光路
    set('mirror', `translate(820 392) rotate(${-45 + pose.mirror * 45})`)
    // 前后帘：先后自上而下横越画幅，让出与遮住曝光框
    set('curtainF', `translate(0 ${pose.fCurtain * 86})`)
    set('curtainR', `translate(0 ${pose.rCurtain * 86})`)
    // 斜置时把光反射向取景方向；翻平后光直达胶片
    const ray = g['ray']
    if (ray) ray.setAttribute('opacity', pose.mirror > 0.4 ? '0' : '1')
    const beam = g['beam']
    if (beam) beam.setAttribute('opacity', pose.mirror > 0.4 ? '1' : '0')
    // 两句说明随镜面位置互换
    const noteA = g['noteA']
    const noteB = g['noteB']
    if (noteA) noteA.setAttribute('opacity', pose.mirror > 0.3 ? '0' : '1')
    if (noteB) noteB.setAttribute('opacity', pose.mirror > 0.3 ? '1' : '0')
    // 裂像：合焦时上下两半错位归零
    set('split', `translate(0 ${pose.split * 9})`)
    // 测光指示
    const led = g['led']
    if (led) {
      led.setAttribute('fill', pose.led < 0.5 ? '#B4553A' : pose.led < 1.5 ? '#6FA05A' : '#B4553A')
      led.setAttribute('opacity', pose.ledOn > 0.5 ? '1' : '0')
    }
    // 曝光闪光
    const flash = g['flash']
    if (flash) flash.setAttribute('opacity', String(pose.flash))
  }

  useEffect(() => {
    const tl = TIMELINES[stepIndex]
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const start = performance.now()
    let fired = false

    const tick = (now: number) => {
      const raw = (now - start) / tl.dur
      const p = reduce ? 1 : Math.min(1, raw)
      const pose = poseRef.current
      sample(tl.frames, p, pose)
      // 片门处的格位：推进则加一格，回卷则退回起点
      const from = frameRef.current
      const to = tl.frameTo ?? (tl.frameDelta ? from + tl.frameDelta : from)
      pose.frames = from + (to - from) * smooth(p)
      if (tl.fire !== undefined && !fired && p >= tl.fire) {
        fired = true
        // 片门处的那一格：推进到第几格，曝的就是第几格
        const hit = Math.round(pose.frames) - 1
        if (hit >= 0 && !exposedRef.current.includes(hit)) {
          exposedRef.current.push(hit)
          setExposed(exposedRef.current.slice())
        }
      }
      apply(pose)
      if (p < 1) {
        rafRef.current = requestAnimationFrame(tick)
      } else {
        frameRef.current = to
      }
    }
    rafRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(rafRef.current)
  }, [stepIndex])

  /** 重新渲染后把当前状态补画一次 */
  useEffect(() => {
    apply(poseRef.current)
  }, [exposed])

  return (
    <div className="mech">
      <svg
        className="mech__svg"
        viewBox="0 0 1000 470"
        role="img"
        aria-label={`第 ${stepIndex + 1} 步的机构动作示意：${CAPTIONS[stepIndex]}`}
      >
        <defs>
          <clipPath id="mech-film-clip">
            <rect x="134" y="300" width="394" height="18" />
          </clipPath>
        </defs>

        {/* ══ 左：机身俯视 ═════════════════════════════════════ */}
        <rect className="mech__shell" x="24" y="24" width="544" height="412" rx="18" />

        <g className="mech__ctrl">
          <g ref={part('rewind')}>
            <circle className="mech__knob" cx="86" cy="116" r="22" />
            <rect className="mech__crank" x="86" y="102" width="29" height="7" rx="3" />
            <circle className="mech__knob-dot" cx="115" cy="105" r="5" />
          </g>
          <text className="mech__tag" x="86" y="166" textAnchor="middle">回卷钮</text>

          <g ref={part('speed')}>
            <circle className="mech__dial" cx="180" cy="112" r="28" />
            <rect className="mech__dial-mark" x="176" y="84" width="8" height="14" rx="2" />
            <circle className="mech__dial-core" cx="180" cy="112" r="8" />
          </g>
          <text className="mech__tag" x="180" y="166" textAnchor="middle">快门速度盘</text>

          <g ref={part('asa')}>
            <circle className="mech__dial mech__dial--sm" cx="264" cy="112" r="20" />
            <rect className="mech__dial-mark mech__dial-mark--sm" x="261" y="92" width="6" height="11" rx="2" />
          </g>
          <text className="mech__tag" x="264" y="166" textAnchor="middle">ASA 盘</text>

          <g ref={part('shutter')}>
            <circle className="mech__shutter" cx="324" cy="110" r="13" />
            <circle className="mech__shutter-core" cx="324" cy="110" r="5" />
          </g>
          <text className="mech__tag" x="324" y="166" textAnchor="middle">快门钮</text>

          <g>
            <rect className="mech__finder" x="352" y="88" width="66" height="46" rx="6" />
            <g ref={part('split')}>
              <path className="mech__split" d="M364 99 h21 v33 h-21 z" />
              <path className="mech__split" d="M364 132 h21 v-33 h-21 z" />
            </g>
            <circle ref={part('led')} className="mech__led" cx="402" cy="111" r="7" opacity="0" />
          </g>
          <text className="mech__tag" x="385" y="166" textAnchor="middle">取景显示</text>

          <g ref={part('lever')}>
            <rect className="mech__lever" x="452" y="106" width="58" height="9" rx="4" />
            <circle className="mech__knob-dot" cx="506" cy="110" r="7" />
          </g>
          <text className="mech__tag" x="500" y="166" textAnchor="middle">过片杆</text>
        </g>

        <g className="mech__path">
          <g ref={part('cassette')}>
            <rect className="mech__cassette" x="44" y="272" width="90" height="80" rx="8" />
            <circle className="mech__cassette-core" cx="89" cy="312" r="23" />
            <circle className="mech__cassette-hole" cx="89" cy="312" r="8" />
          </g>
          <text className="mech__tag" x="89" y="396" textAnchor="middle">暗盒</text>

          <g ref={part('door')}>
            <rect className="mech__door" x="44" y="356" width="90" height="10" rx="4" />
          </g>

          <g ref={part('film')} clipPath="url(#mech-film-clip)">
            <rect className="mech__film" x="-600" y="304" width="1400" height="12" />
            {Array.from({ length: 12 }).map((_, i) => (
              <g key={i}>
                <rect
                  className={`mech__frame${exposed.includes(i) ? ' is-exposed' : ''}`}
                  x={GATE_X - (i + 1) * PITCH - 27}
                  y="305"
                  width="54"
                  height="10"
                />
                {Array.from({ length: 6 }).map((__, k) => (
                  <rect
                    key={k}
                    className="mech__perf"
                    x={GATE_X - (i + 1) * PITCH - 24 + k * 9}
                    y="317"
                    width="5"
                    height="5"
                  />
                ))}
              </g>
            ))}
          </g>

          <path className="mech__gate" d="M240 296 v32 M268 296 v32 M240 312 h28" />
          <text className="mech__tag" x="254" y="396" textAnchor="middle">片门</text>

          <g ref={part('gear')}>
            <circle className="mech__gear" cx="400" cy="312" r="18" />
            {Array.from({ length: 12 }).map((_, i) => (
              <rect
                key={i}
                className="mech__tooth"
                x={400 + Math.cos((i * Math.PI) / 6) * 18 - 3}
                y={312 + Math.sin((i * Math.PI) / 6) * 18 - 3}
                width="6"
                height="6"
              />
            ))}
          </g>
          <text className="mech__tag" x="400" y="396" textAnchor="middle">输片齿轮</text>

          <g ref={part('spool')}>
            <circle className="mech__spool" cx="500" cy="312" r="25" />
            <circle className="mech__spool-core" cx="500" cy="312" r="7" />
            {Array.from({ length: 6 }).map((_, i) => (
              <rect
                key={i}
                className="mech__spoke"
                x="498"
                y="287"
                width="4"
                height="25"
                transform={`rotate(${i * 60} 500 312)`}
              />
            ))}
          </g>
          <text className="mech__tag" x="500" y="396" textAnchor="middle">收片轴</text>
        </g>

        {/* ══ 中：镜头正视 ═════════════════════════════════════ */}
        <g className="mech__lenspanel">
          <rect className="mech__cut-frame" x="584" y="24" width="120" height="412" rx="14" />
          <text className="mech__cut-title" x="644" y="56" textAnchor="middle">镜头正视</text>

          <circle className="mech__lens" cx="644" cy="250" r="54" />
          <circle className="mech__lens-inner" cx="644" cy="250" r="38" />
          <g ref={part('focus')}>
            {Array.from({ length: 28 }).map((_, i) => (
              <rect
                key={i}
                className="mech__knurl"
                x="642"
                y="196"
                width="4"
                height="10"
                transform={`rotate(${i * (360 / 28)} 644 250)`}
              />
            ))}
          </g>
          <g ref={part('aperture')}>
            {Array.from({ length: 20 }).map((_, i) => (
              <rect
                key={i}
                className="mech__knurl mech__knurl--ap"
                x="642"
                y="212"
                width="4"
                height="9"
                transform={`rotate(${i * (360 / 20)} 644 250)`}
              />
            ))}
          </g>
          <circle className="mech__glass" cx="644" cy="250" r="26" />

          <text className="mech__cut-note" x="644" y="330" textAnchor="middle">对焦环</text>
          <text className="mech__cut-note" x="644" y="350" textAnchor="middle">光圈环</text>
          <text className="mech__cut-note mech__cut-note--dim" x="644" y="396" textAnchor="middle">转角为示意</text>
        </g>

        {/* ══ 右：曝光时序 + 光路与反光镜 ═══════════════════════ */}
        <g className="mech__cut">
          {/* ── 曝光时序：前帘释放 → 画幅曝光 → 后帘跟上 → 帘幕复位 ── */}
          <rect className="mech__cut-frame" x="720" y="24" width="256" height="196" rx="14" />
          <text className="mech__cut-title" x="740" y="52">曝光时序</text>

          {/* 时间轴：四个节点分两行标注，避免互相压字 */}
          <path className="mech__axis" d="M756 118 L952 118" />
          {[
            { x: 756, t: '前帘释放', up: false },
            { x: 806, t: '画幅曝光', up: true },
            { x: 876, t: '后帘跟上', up: false },
            { x: 946, t: '帘幕复位', up: true },
          ].map((n) => (
            <g key={n.t}>
              <circle className="mech__axis-dot" cx={n.x} cy="118" r="4" />
              <text
                className="mech__cut-note"
                x={n.x}
                y={n.up ? 100 : 140}
                textAnchor={n.x < 780 ? 'start' : n.x > 920 ? 'end' : 'middle'}
              >
                {n.t}
              </text>
            </g>
          ))}

          {/* 画幅开合：前帘让出后全开，后帘跟上后重新闭上 */}
          <path className="mech__aperture" d="M756 200 L806 170 L876 170 L926 200 Z" />
          <path className="mech__aperture-base" d="M756 200 L926 200" />
          {/* 曝光瞬间的一闪 */}
          <rect
            ref={part('flash')}
            className="mech__flash"
            x="806"
            y="170"
            width="70"
            height="30"
            opacity="0"
          />
          <text className="mech__cut-note mech__cut-note--dim" x="756" y="216">画幅开合（示意）</text>

          {/* ── 光路与反光镜：斜置反射向取景方向，翻平后直达胶片 ── */}
          <rect className="mech__cut-frame" x="720" y="234" width="256" height="202" rx="14" />
          <text className="mech__cut-title" x="740" y="262">光路与反光镜</text>

          {/* 胶片面在右侧竖立 */}
          <rect className="mech__cut-film" x="934" y="300" width="8" height="112" />
          <text className="mech__tag" x="948" y="316">胶片</text>

          {/* 镜头在左 */}
          <rect className="mech__lens-block" x="740" y="378" width="34" height="26" rx="3" />
          <text className="mech__tag" x="757" y="414" textAnchor="middle">镜头</text>

          {/* 取景方向：镜面反射把光送向这里 */}
          <path className="mech__ray mech__ray--reflect" d="M840 356 L862 314" />
          <text className="mech__tag" x="866" y="310">取景方向</text>

          {/* 直射光路：镜子翻平后自镜头直达胶片 */}
          <g ref={part('beam')}>
            <path className="mech__ray" d="M780 391 L930 391" />
          </g>
          {/* 反射光路：镜子斜置时把光反射向取景方向 */}
          <g ref={part('ray')}>
            <path className="mech__ray mech__ray--reflect" d="M840 391 L840 340" />
          </g>

          {/* 反光镜：铰接在下端，自 45 度斜置翻平 */}
          <g ref={part('mirror')}>
            <rect className="mech__mirror" x="0" y="-4" width="62" height="8" />
          </g>

          <g ref={part('noteA')}>
            <text className="mech__cut-note" x="740" y="430">斜置：光被反射向取景方向</text>
          </g>
          <g ref={part('noteB')} opacity="0">
            <text className="mech__cut-note" x="740" y="430">翻平：光路让开，直达胶片</text>
          </g>
        </g>
      </svg>

      <p className="mech__caption">{CAPTIONS[stepIndex]}</p>
    </div>
  )
}
