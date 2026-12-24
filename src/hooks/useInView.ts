import { useEffect, useRef, useState } from 'react'

export function useInView<T extends HTMLElement>(threshold = 0.25) {
  const ref = useRef<T | null>(null)
  const [inView, setInView] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setInView(true) }),
      // 阈值数组里补一个 0：元素比视口高很多时（如整段故事），
      // 能达到的最大可见比例可能低于 threshold，观察器就永远不触发，
      // 内容会一直停在 opacity:0。0 阈值保证「进入视口即触发」，
      // threshold 只保留为附加的触发点。
      { threshold: [0, threshold] }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])

  return { ref, inView }
}
