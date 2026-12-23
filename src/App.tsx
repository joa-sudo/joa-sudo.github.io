import { useCallback, useEffect, useMemo, useRef, useState } from 'react'

import { NavRail } from './components/layout/NavRail'
import { GrainOverlay } from './components/ui/GrainOverlay'
import { CameraCursor } from './components/ui/CameraCursor'

import {
  Timeline,
  AnatomySection,
  GestureSection,
  ExperienceSection,
  ConclusionSection,
} from './components/sections'

import { HeroStage } from './components/hero'
import { partsById } from './content/parts'
import type { Part } from './content/types'

import { useSectionGate } from './hooks/useSectionGate'
import { useReducedMotion } from './hooks/useReducedMotion'
import { usePointerParallax } from './hooks/usePointerParallax'

const NAV_ITEMS = [
  { id: 'intro', label: '咔嚓' },
  { id: 'history', label: '历史' },
  { id: 'anatomy', label: '结构' },
  { id: 'gesture', label: '互动' },
  { id: 'experience', label: '体验' },
  { id: 'conclusion', label: '总结' },
]

const NAV_IDS = NAV_ITEMS.map((n) => n.id)

export default function App() {
  const [selectedPartId, setSelectedPartId] = useState<string | null>(null)
  const reduced = useReducedMotion()
  /** 首屏容器：鼠标视差与滚动视差的 CSS 变量都写在这里 */
  const heroRef = useRef<HTMLElement | null>(null)
  /** 鼠标位置：文字层读 CSS 变量，3D 场景直接读 ref */
  const pointer = usePointerParallax(heroRef, reduced)

  /** 首屏滚动视差：标题与模型以不同速度离开 */
  useEffect(() => {
    if (reduced) return
    let raf = 0
    const onScroll = () => {
      if (raf) return
      raf = requestAnimationFrame(() => {
        const el = heroRef.current
        if (el) el.style.setProperty('--hero-scroll', `${Math.min(window.scrollY, 420)}px`)
        raf = 0
      })
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      if (raf) cancelAnimationFrame(raf)
    }
  }, [reduced])
  /** 章节闸门：章节之间只能靠顶部目录栏跳转，滚动不越章 */
  const gate = useSectionGate(NAV_IDS)
  const active = gate.currentId
  const selectedPart: Part | null = useMemo(
    () => (selectedPartId ? partsById[selectedPartId] ?? null : null),
    [selectedPartId],
  )

  /** 从总结跳往其他章节后，出现的“返回总结”快捷入口 */
  const [backTo, setBackTo] = useState<string | null>(null)

  const navigate = useCallback(
    (id: string, from?: string) => {
      gate.goTo(id, reduced)
      if (from) setBackTo(from)
    },
    [gate, reduced],
  )

  useEffect(() => {
    if (!backTo) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return
      const target = backTo
      setBackTo(null)
      gate.goTo(target, reduced)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [backTo, gate, reduced])

  const onSelectPart = useCallback((id: string) => {
    setSelectedPartId((cur) => (cur === id ? null : id))
  }, [])

  return (
    <>
      <GrainOverlay />
      <CameraCursor />
      <NavRail
        items={NAV_ITEMS}
        active={active}
        onNavigate={navigate}
      />

      <div className="page">
        {/* ── Hero ─────────────────────────────────────────────── */}
        <section className="hero" id="intro" ref={heroRef}>
          <div className="hero__head">
            <h1 className="hero__title">
              当每一次快门
              <br />
              都需要亲手<span className="hero__quote">“上弦”</span>
            </h1>
            <p className="hero__sub">
              人扳动过片杆的那一刻，相机内部发生了什么？——
              Pentax MX 胶片相机的结构与操作研究
            </p>
          </div>

          <div className="hero__stage">
            <HeroStage
              onSelectPart={onSelectPart}
              selectedPart={selectedPart}
              onClosePart={() => setSelectedPartId(null)}
              pointer={pointer}
            />
          </div>

          <ul className="hero__specs">
            <li><span>推出年份</span><b>1976</b></li>
            <li><span>类型</span><b>手动机械单反</b></li>
            <li><span>快门</span><b>横走式布帘焦平面</b></li>
            <li><span>机身尺寸</span><b>135.8 × 82.5 × 49.3 mm</b></li>
            <li><span>重量</span><b>495 g</b></li>
          </ul>
        </section>

                <div className="sprocket" aria-hidden="true" />

        {/* ── 01 历史 ─────────────────────────────────────────── */}
        <section className="section" id="history">
          <div className="section__inner">
            <Timeline />
          </div>
        </section>

        <div className="sprocket" aria-hidden="true" />

        {/* ── 02 结构 ─────────────────────────────────────────── */}
        <section className="section section--paper" id="anatomy">
          <div className="section__inner">
            <AnatomySection />
          </div>
        </section>

        <div className="sprocket" aria-hidden="true" />

        {/* ── 03 动作 ─────────────────────────────────────────── */}
        <section className="section" id="gesture">
          <div className="section__inner">
            <GestureSection />
          </div>
        </section>

        <div className="sprocket" aria-hidden="true" />

        {/* ── 04 体验 ─────────────────────────────────────────── */}
        <section className="section section--paper-2" id="experience">
          <div className="section__inner">
            <ExperienceSection />
          </div>
        </section>

        <div className="sprocket" aria-hidden="true" />

        {/* ── 05 总结 ─────────────────────────────────────────── */}
        <section className="section" id="conclusion">
          <div className="section__inner">
            <ConclusionSection onJump={(id) => navigate(id, 'conclusion')} />
          </div>
        </section>

        <div className="sprocket" aria-hidden="true" />

                <footer className="footer">
          <div className="footer__inner">
            <div>
              <div className="footer__title">
                当每一次快门都需要亲手“上弦”　yesterday once more
              </div>
            </div>
            <ul className="footer__list">
              <li>各图的图注、署名与许可收在图角的“来源”热点里，点击展开</li>
              <li>本页按章节分段阅读：章节之间请点击顶部目录切换，不做连续滚动</li>
            </ul>
          </div>
        </footer>
      </div>

      {backTo && (
        <button
          type="button"
          className="back-jump"
          onClick={() => {
            const target = backTo
            setBackTo(null)
            gate.goTo(target, reduced)
          }}
        >
          ← 返回总结
        </button>
      )}

    </>
  )
}
