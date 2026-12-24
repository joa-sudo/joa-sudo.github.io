import { useEffect, useRef, useState } from 'react'
import { playShutterSound } from '../../lib/shutterSound'

interface Flash {
  id: number
  x: number
  y: number
}

/**
 * 页面专属的“暗盒鼠标”：
 * - 鼠标指针换成胶卷暗盒的抠图（样式见 cursor.css）
 * - 每次按下鼠标：合成一记快门咔嗒声，并在指针位置闪出一小片闪光
 *
 * 闪光为界面反馈，不模拟真实相机闪光灯的亮度与时序。
 */
export function CameraCursor(): JSX.Element {
  const [flashes, setFlashes] = useState<Flash[]>([])
  const counter = useRef(0)

  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      // 只在鼠标主键时发声并闪光，触摸与右键不触发
      if (e.pointerType !== 'mouse' || e.button !== 0) return
      // 自带机构音效的按钮（data-mech-sound）不再叠加通用的点击声
      const el = e.target as Element | null
      const hasOwnSound = Boolean(el && typeof el.closest === 'function' && el.closest('[data-mech-sound]'))
      if (!hasOwnSound) playShutterSound()
      counter.current += 1
      const id = counter.current
      setFlashes((prev) => [...prev, { id, x: e.clientX, y: e.clientY }])
      window.setTimeout(() => {
        setFlashes((prev) => prev.filter((f) => f.id !== id))
      }, 700)
    }
    window.addEventListener('pointerdown', onDown)
    return () => window.removeEventListener('pointerdown', onDown)
  }, [])

  return (
    <>
      {flashes.map((f) => (
        <span
          key={f.id}
          className="shutter-flash"
          style={{ left: `${f.x}px`, top: `${f.y}px` }}
          aria-hidden="true"
        />
      ))}
    </>
  )
}
