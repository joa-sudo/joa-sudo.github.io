import { useEffect, useRef } from 'react'
import type { ArchivePhoto } from '../../content/encounter'
import { PhotoPlate } from './PhotoPlate'

interface Props {
  photos: ArchivePhoto[]
  onOpen: (photo: ArchivePhoto) => void
}

/**
 * 照片墙。
 *
 * 照片随鼠标产生磁吸反应：向指针方向轻微位移并倾转，同时有一层柔和的高光跟随。
 * 只在指针移动时按需重绘（rAF 节流），指针离开即复位，不做常驻动画循环。
 */
export function PhotoWall({ photos, onOpen }: Props) {
  const wallRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const wall = wallRef.current
    if (!wall) return
    if (typeof window.matchMedia !== 'function') return
    if (!window.matchMedia('(pointer: fine)').matches) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let raf = 0
    let px = 0
    let py = 0
    const plates = Array.from(wall.querySelectorAll<HTMLElement>('[data-magnetic]'))

    const apply = () => {
      raf = 0
      const wallRect = wall.getBoundingClientRect()
      for (const el of plates) {
        const r = el.getBoundingClientRect()
        const dx = (px - (r.left + r.width / 2)) / (wallRect.width / 2)
        const dy = (py - (r.top + r.height / 2)) / (wallRect.height / 2)
        const k = Math.min(1, Math.sqrt(dx * dx + dy * dy))
        const tx = dx * 9 * k
        const ty = dy * 7 * k
        el.style.transform =
          'perspective(1100px) rotateY(' +
          (dx * 7).toFixed(2) +
          'deg) rotateX(' +
          (-dy * 6).toFixed(2) +
          'deg) translate3d(' +
          tx.toFixed(1) +
          'px,' +
          ty.toFixed(1) +
          'px,0)'
        el.style.setProperty('--gx', (50 + dx * 22).toFixed(1) + '%')
        el.style.setProperty('--gy', (50 + dy * 22).toFixed(1) + '%')
      }
    }

    const onMove = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      if (!raf) raf = requestAnimationFrame(apply)
    }
    const onLeave = () => {
      for (const el of plates) {
        el.style.transform = ''
        el.style.setProperty('--gx', '50%')
        el.style.setProperty('--gy', '50%')
      }
    }

    wall.addEventListener('pointermove', onMove)
    wall.addEventListener('pointerleave', onLeave)
    return () => {
      wall.removeEventListener('pointermove', onMove)
      wall.removeEventListener('pointerleave', onLeave)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [])

  return (
    <div className="wall" ref={wallRef}>
      {photos.map((p) => (
        <PhotoPlate key={p.id} photo={p} onOpen={onOpen} />
      ))}
    </div>
  )
}
