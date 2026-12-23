import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

export interface PointerOffset {
  /** 归一化后的鼠标位置：−0.5（左／上）… 0.5（右／下） */
  x: number
  y: number
}

/** 超过这个时长没有移动，就让各层慢慢回到原位 */
const IDLE_MS = 4000
/** 指数跟随速率（每秒）：越大越跟手 */
const FOLLOW_RATE = 7

/**
 * 鼠标视差：把鼠标位置归一化并平滑后写到目标元素的 CSS 变量上。
 *
 * --px / --py 为 −0.5…0.5 的偏移量，各层按自己的深度取用，
 * 于是文字与模型会朝鼠标的方向微微移动。
 * 同时把同一份偏移放进 ref，供 3D 场景直接读取（不触发 React 重渲染）。
 */
export function usePointerParallax(
  target: RefObject<HTMLElement>,
  disabled = false,
): RefObject<PointerOffset> {
  const offset = useRef<PointerOffset>({ x: 0, y: 0 })

  useEffect(() => {
    const el0 = target.current
    if (disabled) {
      if (el0) {
        el0.style.setProperty('--px', '0')
        el0.style.setProperty('--py', '0')
      }
      return
    }

    let rawX = 0
    let rawY = 0
    let lastMove = 0
    let inside = false

    const onMove = (e: PointerEvent) => {
      rawX = e.clientX / window.innerWidth - 0.5
      rawY = e.clientY / window.innerHeight - 0.5
      lastMove = performance.now()
      inside = true
    }
    const onLeave = () => {
      inside = false
    }

    let raf = 0
    let prev = performance.now()
    /** 上一次写入样式里的数值，用于跳过无变化的写入 */
    const written = { x: 0, y: 0 }
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000))
      prev = now
      // 鼠标静止或已移出页面：目标回到中位，各层缓缓归位
      const idle = !inside || now - lastMove > IDLE_MS
      const tx = idle ? 0 : rawX
      const ty = idle ? 0 : rawY
      const k = 1 - Math.exp(-FOLLOW_RATE * dt)
      const cur = offset.current
      cur.x += (tx - cur.x) * k
      cur.y += (ty - cur.y) * k
      const el = target.current
      if (el) {
        // 数值基本没变时不再写样式，避免每帧触发无谓的样式重算
        if (Math.abs(cur.x - written.x) > 0.0004 || Math.abs(cur.y - written.y) > 0.0004) {
          written.x = cur.x
          written.y = cur.y
          el.style.setProperty('--px', cur.x.toFixed(4))
          el.style.setProperty('--py', cur.y.toFixed(4))
        }
      }
      raf = requestAnimationFrame(tick)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('blur', onLeave)
    document.addEventListener('pointerleave', onLeave)
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('blur', onLeave)
      document.removeEventListener('pointerleave', onLeave)
      cancelAnimationFrame(raf)
      const el = target.current
      if (el) {
        el.style.setProperty('--px', '0')
        el.style.setProperty('--py', '0')
      }
    }
  }, [target, disabled])

  return offset
}
