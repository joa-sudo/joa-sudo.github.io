import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * 章节闸门（Section Gate）
 *
 * 展陈按章节分段阅读：当前章节内部可以自由滚动，
 * 但滚到本章上／下边界就会被拦下——章节之间只能通过顶部目录栏跳转。
 *
 * 规则：
 * - 进入某章 = 顶部目录跳转，落点为该章顶边上方一个“章前留白”距离；
 * - 本章可滚动区间 = [进入点, 下一章顶边贴到视口底边的位置]；
 * - 末章的下边界 = 文档底部（可一直读到页脚）；
 * - 越界时 wheel / 键盘被 preventDefault，scroll 事件再做一次夹紧兜底；
 * - 目录跳转期间上锁，避免平滑滚动被夹紧逻辑打断；
 * - 事件落在自带滚动条的容器（如部件面板）内时不拦截。
 */

/** 跳转后短暂的输入静默，避免刚落地就被边界判定拦住 */
const LOCK_MS = 700
/** 目录跳转动画时长上限与距离系数 */
const JUMP_MAX_MS = 900
const JUMP_PER_PX = 0.22
/** 目录跳转落点相对章节顶边的留白，与 html 的 scroll-padding-top 对齐（顶栏高度） */
const FALLBACK_GAP = 62

/** 事件目标是否落在可独立滚动的容器里 */
function insideScrollable(target: EventTarget | null): boolean {
  let node = target as Element | null
  while (node && node !== document.body && node.nodeType === 1) {
    const style = window.getComputedStyle(node)
    if (/(auto|scroll|overlay)/.test(style.overflowY) && node.scrollHeight > node.clientHeight + 1) {
      return true
    }
    node = node.parentElement
  }
  return false
}

export function useSectionGate(ids: string[]) {
  const [current, setCurrent] = useState(0)
  const lockUntil = useRef(0)
  /** 自绘跳转动画的帧句柄：非空表示正在跳转 */
  const animRef = useRef<number | null>(null)
  /** 最近一次跳转的目标章节，用于落点校正 */
  const jumpElRef = useRef<HTMLElement | null>(null)
  /** 用户最后一次手动滚轮的时间：校正时若用户已自己滚动则不打扰 */
  const userWheelRef = useRef(0)
  /** 校正定时器 */
  const correctTimer = useRef<number | undefined>(undefined)
  const correctTimer2 = useRef<number | undefined>(undefined)
  /** 跳转动画的看门狗：rAF 长时间不回调时用于兜底落点 */
  const watchdogRef = useRef<number | undefined>(undefined)
  /** 跳转动画令牌：用于识别已被新跳转取代的旧动画 */
  const animTokenRef = useRef(0)
  const key = ids.join('|')

  const list = useCallback(
    () =>
      ids
        .map((id) => document.getElementById(id))
        .filter((el): el is HTMLElement => Boolean(el)),
    [key],
  )

  /** 章前留白距离 */
  const gap = useCallback(() => {
    const v = parseFloat(window.getComputedStyle(document.documentElement).scrollPaddingTop)
    return Number.isFinite(v) && v > 0 ? v : FALLBACK_GAP
  }, [])

  /** 章节进入点：顶边上方留白处 */
  const entryOf = useCallback(
    (el: HTMLElement) => Math.max(0, Math.round(el.getBoundingClientRect().top + window.scrollY - gap())),
    [gap],
  )

  /** 当前章节允许滚动的区间 */
  const zone = useCallback(() => {
    const els = list()
    if (!els.length) return null
    const i = Math.min(Math.max(current, 0), els.length - 1)
    const vh = window.innerHeight
    const min = entryOf(els[i])
    let max: number
    if (i === els.length - 1) {
      max = document.documentElement.scrollHeight - vh
    } else {
      const nextTop = els[i + 1].getBoundingClientRect().top + window.scrollY
      max = nextTop - vh
    }
    if (max < min) max = min
    return { min, max, id: els[i].id }
  }, [list, current, entryOf])

  /** 停止进行中的跳转动画 */
  const stopAnim = useCallback(() => {
    // 递增令牌：让旧动画的看门狗失效
    animTokenRef.current++
    if (animRef.current !== null) {
      cancelAnimationFrame(animRef.current)
      animRef.current = null
    }
    if (watchdogRef.current) {
      window.clearTimeout(watchdogRef.current)
      watchdogRef.current = undefined
    }
  }, [])

  /** 落点校正：3D 场景挂载、图片解码会让章节偏移在跳转前后变化，
   *  动画结束后重新量测一次，偏差超过 4px 就补正。 */
  const scheduleCorrect = useCallback(
    (el: HTMLElement | null) => {
      jumpElRef.current = el
      if (correctTimer.current) window.clearTimeout(correctTimer.current)
      if (correctTimer2.current) window.clearTimeout(correctTimer2.current)
      const run = () => {
        const target = jumpElRef.current
        if (!target) return
        // 用户已经自己滚动过就别再动页面
        if (Date.now() - userWheelRef.current < 1500) return
        const want = entryOf(target)
        if (Math.abs(want - window.scrollY) > 4) {
          window.scrollTo({ top: want, behavior: 'instant' })
        }
      }
      correctTimer.current = window.setTimeout(run, 260)
      correctTimer2.current = window.setTimeout(run, 800)
    },
    [entryOf],
  )

  /** 自绘滚动动画：逐帧写死滚动位置，不依赖浏览器原生平滑滚动，
   *  因此不会被闸门的夹紧逻辑或用户滚动中途打断。 */
  const animateTo = useCallback(
    (target: number, el?: HTMLElement | null) => {
      stopAnim()
      const start = window.scrollY
      const diff = target - start
      if (Math.abs(diff) < 2) {
        window.scrollTo({ top: target, behavior: 'instant' })
        scheduleCorrect(el ?? null)
        return
      }
      const dur = Math.min(JUMP_MAX_MS, 280 + Math.abs(diff) * JUMP_PER_PX)
      // 锁定期覆盖整段动画，防止闸门在半途把页面夹回旧章节
      lockUntil.current = Math.max(lockUntil.current, Date.now() + dur + 120)
      const t0 = performance.now()
      const token = animTokenRef.current
      const step = (now: number) => {
        if (animTokenRef.current !== token) return
        const p = Math.min(1, (now - t0) / dur)
        const eased = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2
        window.scrollTo({ top: Math.round(start + diff * eased), behavior: 'instant' })
        if (p < 1) {
          animRef.current = requestAnimationFrame(step)
        } else {
          // 最后一帧再写一次精确落点，避免累计误差
          window.scrollTo({ top: target, behavior: 'instant' })
          animRef.current = null
          if (watchdogRef.current) {
            window.clearTimeout(watchdogRef.current)
            watchdogRef.current = undefined
          }
          scheduleCorrect(el ?? null)
        }
      }
      // 看门狗：3D 场景把主线程占满时 rAF 可能长时间不回调，
      // 超时后直接落到目标位置，保证目录跳转不会卡住。
      if (watchdogRef.current) window.clearTimeout(watchdogRef.current)
      watchdogRef.current = window.setTimeout(() => {
        watchdogRef.current = undefined
        if (animTokenRef.current !== token) return
        if (animRef.current === null) return
        animRef.current = null
        window.scrollTo({ top: target, behavior: 'instant' })
        scheduleCorrect(el ?? null)
      }, dur + 260)
      animRef.current = requestAnimationFrame(step)
    },
    [stopAnim, scheduleCorrect],
  )

  /** 目录栏跳转：切换当前章节并滚动到该章进入点 */
  const goTo = useCallback(
    (id: string, instant = false) => {
      const els = list()
      const i = ids.indexOf(id)
      if (i < 0 || !els[i]) return
      setCurrent(i)
      lockUntil.current = Date.now() + LOCK_MS
      const target = entryOf(els[i])
      if (instant) {
        stopAnim()
        window.scrollTo({ top: target, behavior: 'instant' })
        scheduleCorrect(els[i])
      } else {
        animateTo(target, els[i])
      }
    },
    [list, ids, entryOf, animateTo, stopAnim, scheduleCorrect],
  )

  // 仅在挂载时按当前滚动位置回填章节；之后章节只由目录栏切换
  useEffect(() => {
    const els = list()
    if (!els.length) return
    let i = 0
    const y = window.scrollY + 2
    els.forEach((el, k) => {
      if (el.getBoundingClientRect().top + window.scrollY <= y) i = k
    })
    setCurrent(i)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey) return
      // 用户主动滚动即接管：立即停止跳转动画
      userWheelRef.current = Date.now()
      stopAnim()
      if (Date.now() < lockUntil.current) return
      if (insideScrollable(e.target)) return
      const z = zone()
      if (!z) return
      const y = window.scrollY
      if (e.deltaY > 0 && y >= z.max - 1) {
        e.preventDefault()
      } else if (e.deltaY < 0 && y <= z.min + 1) {
        e.preventDefault()
      }
    }

    let raf = 0
    const clamp = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        raf = 0
        if (Date.now() < lockUntil.current) return
        // 目录跳转动画进行中：不夹紧，否则会打断跳转
        if (animRef.current !== null) return
        const z = zone()
        if (!z) return
        const y = window.scrollY
        if (y > z.max + 1) window.scrollTo({ top: z.max, behavior: 'instant' })
        else if (y < z.min - 1) window.scrollTo({ top: z.min, behavior: 'instant' })
      })
    }

    const onKey = (e: KeyboardEvent) => {
      if (Date.now() < lockUntil.current) return
      const el = e.target as HTMLElement | null
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      const z = zone()
      if (!z) return
      const y = window.scrollY
      const forward = e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ' || e.key === 'Spacebar'
      if (e.key === 'End') {
        e.preventDefault()
        return
      }
      if (forward && y >= z.max - 1) {
        e.preventDefault()
      } else if (!forward && e.key === 'ArrowUp' && y <= z.min + 1) {
        e.preventDefault()
      }
    }

    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('scroll', clamp, { passive: true })
    window.addEventListener('keydown', onKey)
    window.addEventListener('resize', clamp)
    return () => {
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('scroll', clamp)
      window.removeEventListener('keydown', onKey)
      window.removeEventListener('resize', clamp)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [key, zone, list, stopAnim])

  // 卸载时才取消跳转动画：主 effect 会随章节状态重跑，不能在那里中断跳转
  useEffect(
    () => () => {
      if (animRef.current !== null) cancelAnimationFrame(animRef.current)
      if (watchdogRef.current) window.clearTimeout(watchdogRef.current)
      if (correctTimer.current) window.clearTimeout(correctTimer.current)
      if (correctTimer2.current) window.clearTimeout(correctTimer2.current)
    },
    [],
  )

  const currentId = ids[Math.min(current, ids.length - 1)] ?? ids[0]

  return { current, currentId, goTo }
}
