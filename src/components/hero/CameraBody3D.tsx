import { useCallback, useEffect, useRef, useState } from 'react'
import type { RefObject } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import { anchors } from '../../content/anchors'
import { parts } from '../../content/parts'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import type { PointerOffset } from '../../hooks/usePointerParallax'
import { buildCameraModel } from '../../three/buildCameraModel'

/**
 * 首屏机身模型：three.js 实时渲染的几何模型（非贴图立方体）。
 *
 * 几何体由代码构建，材质贴图全部为 Canvas 即时绘制，
 * 不使用任何实拍照片作为贴图，实拍照片仅用于确认形制与部件位置。
 *
 * 交互：拖拽旋转、方向键微调、点击热点查看部件详情。
 * 选中某个部件时，视角会转到该部件所在的一侧。
 */

interface Props {
  onSelect: (id: string) => void
  selectedId: string | null
  /** 鼠标归一化偏移：机身朝鼠标方向微微转动 */
  pointer?: RefObject<PointerOffset>
}

const DEG = Math.PI / 180
/** 初始与归位视角：偏向机身右侧（快门速度盘一侧）并略微俯视 */
const HOME = { theta: -0.42, phi: 1.38 }
/** 视角目标点（略偏机头，使镜头不顶出画面） */
const TARGET = new THREE.Vector3(0, -4, 8)

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

interface ViewState {
  theta: number
  phi: number
  tTheta: number
  tPhi: number
  radius: number
  dragging: boolean
}

export function CameraBody3D({ onSelect, selectedId, pointer }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const hotRefs = useRef(new Map<string, HTMLButtonElement>())
  const viewRef = useRef<ViewState>({
    theta: HOME.theta,
    phi: HOME.phi,
    tTheta: HOME.theta,
    tPhi: HOME.phi,
    radius: 200,
    dragging: false,
  })
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const [snap, setSnap] = useState(true)
  const snapRef = useRef(true)
  const [supported, setSupported] = useState(true)
  const reduced = useReducedMotion()

  useEffect(() => {
    snapRef.current = snap
  }, [snap])

  // 选中部件时把视角转到该部件所在的一侧
  useEffect(() => {
    if (!selectedId) return
    const anchor = anchors[selectedId]
    if (!anchor) return
    const n = new THREE.Vector3(anchor.n[0], anchor.n[1], anchor.n[2]).normalize()
    const phi = clamp(Math.acos(clamp(n.y, -1, 1)), 0.3, Math.PI - 0.3)
    let theta = Math.atan2(n.x, n.z)
    const view = viewRef.current
    // 取最短旋转路径
    while (theta - view.tTheta > Math.PI) theta -= Math.PI * 2
    while (theta - view.tTheta < -Math.PI) theta += Math.PI * 2
    view.tTheta = theta
    view.tPhi = phi
  }, [selectedId])

  // three.js 场景
  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      setSupported(false)
      return
    }
    if (!renderer.getContext()) {
      setSupported(false)
      return
    }

    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.95

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture

    const camera = new THREE.PerspectiveCamera(18, 1, 1, 2000)
    camera.position.set(0, 0, 200)

    const model = buildCameraModel()
    scene.add(model.group)

    scene.add(new THREE.HemisphereLight(0xdfe7ee, 0x14161a, 0.55))
    const key = new THREE.DirectionalLight(0xfff3e4, 2.1)
    key.position.set(130, 190, 170)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xdae6f2, 0.75)
    fill.position.set(-190, 70, -110)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0xffffff, 1.1)
    rim.position.set(-70, 130, -210)
    scene.add(rim)

    const view = viewRef.current
    const projected = new THREE.Vector3()

    // 整机包围盒的八个角点：用于按当前视线自动取景
    const bbox = new THREE.Box3().setFromObject(model.group)
    const corners: THREE.Vector3[] = []
    for (const cx of [bbox.min.x, bbox.max.x]) {
      for (const cy of [bbox.min.y, bbox.max.y]) {
        for (const cz of [bbox.min.z, bbox.max.z]) {
          corners.push(new THREE.Vector3(cx, cy, cz))
        }
      }
    }

    /** 需要重绘的标记：尺寸变化、热点显示状态变化时置位 */
    let dirty = true
    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
      dirty = true
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    const applyCamera = () => {
      const sinPhi = Math.sin(view.phi)
      const dir = new THREE.Vector3(
        sinPhi * Math.sin(view.theta),
        Math.cos(view.phi),
        sinPhi * Math.cos(view.theta),
      ).normalize()
      // 画面上方：常规视角取世界上方，接近垂直时改用机头方向，避免朝向退化
      const upRef = Math.abs(dir.y) > 0.72
        ? new THREE.Vector3(0, 0, 1).addScaledVector(dir, -dir.z).normalize()
        : new THREE.Vector3(0, 1, 0)
      const right = new THREE.Vector3().crossVectors(upRef, dir).normalize()
      const up = new THREE.Vector3().crossVectors(dir, right).normalize()
      // 按当前视线方向反推观察距离，保证整机始终完整入画
      const tanV = Math.tan((camera.fov * DEG) / 2)
      const tanH = tanV * camera.aspect
      let needed = 0
      for (const c of corners) {
        const vx = c.x - TARGET.x
        const vy = c.y - TARGET.y
        const vz = c.z - TARGET.z
        const z = vx * dir.x + vy * dir.y + vz * dir.z
        const x = Math.abs(vx * right.x + vy * right.y + vz * right.z)
        const y = Math.abs(vx * up.x + vy * up.y + vz * up.z)
        needed = Math.max(needed, z + x / tanH, z + y / tanV)
      }
      view.radius = needed * 1.04
      camera.position.copy(TARGET).addScaledVector(dir, view.radius)
      camera.up.copy(upRef)
      camera.lookAt(TARGET)
    }

    const updateHotspots = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      for (const part of parts) {
        const el = hotRefs.current.get(part.id)
        if (!el) continue
        const anchor = anchors[part.id]
        if (!anchor) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }
        projected.set(anchor.p[0], anchor.p[1], anchor.p[2])
        const vx = camera.position.x - projected.x
        const vy = camera.position.y - projected.y
        const vz = camera.position.z - projected.z
        const facing = anchor.n[0] * vx + anchor.n[1] * vy + anchor.n[2] * vz
        projected.project(camera)
        if (projected.z > 1 || facing < 6) {
          el.style.opacity = '0'
          el.style.pointerEvents = 'none'
          continue
        }
        const x = (projected.x * 0.5 + 0.5) * w
        const y = (-projected.y * 0.5 + 0.5) * h
        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`
        el.style.opacity = '1'
        el.style.pointerEvents = 'auto'
        el.style.zIndex = String(120 - Math.round(projected.z * 60))
      }
    }

    let last = performance.now()
    const loop = (now: number) => {
      // 按真实时间步长做阻尼，低帧率设备上同样能快速到位
      const dt = Math.min(0.08, Math.max(0.001, (now - last) / 1000))
      last = now
      let moved = false
      if (!view.dragging) {
        // 镜头朝鼠标方向微微偏转（叠加在拖拽视角之上）
        const off = reduced ? null : pointer?.current
        const leanTheta = off ? off.x * 0.22 : 0
        const leanPhi = off ? off.y * 0.1 : 0
        const tTheta = view.tTheta + leanTheta
        const tPhi = clamp(view.tPhi + leanPhi, 0.28, Math.PI - 0.28)
        const k = reduced ? 1 : 1 - Math.pow(0.0015, dt)
        const dTheta = (tTheta - view.theta) * k
        const dPhi = (tPhi - view.phi) * k
        if (Math.abs(dTheta) > 1e-5 || Math.abs(dPhi) > 1e-5) moved = true
        view.theta += dTheta
        view.phi += dPhi
      }
      // 相机完全静止时不再重绘：静止画面重复渲染会白白吃满 CPU
      // （拖拽时例外，视角在动，必须逐帧重绘）
      if (!moved && !dirty && !view.dragging) return
      dirty = false
      applyCamera()
      renderer.render(scene, camera)
      updateHotspots()
    }
    renderer.setAnimationLoop(loop)

    // 离开视口就停掉渲染循环：常驻空转会占满主线程，拖慢整页交互
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          renderer.setAnimationLoop(e.isIntersecting ? loop : null)
        }
      },
      { threshold: 0 },
    )
    io.observe(host)

    return () => {
      renderer.setAnimationLoop(null)
      io.disconnect()
      ro.disconnect()
      scene.remove(model.group)
      model.dispose()
      envRT.dispose()
      pmrem.dispose()
      renderer.dispose()
    }
  }, [reduced])

  // 拖拽旋转
  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('[data-hotspot]')) return
    const host = hostRef.current
    if (!host) return
    host.setPointerCapture?.(e.pointerId)
    dragRef.current = { x: e.clientX, y: e.clientY }
    viewRef.current.dragging = true
  }, [])

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    drag.x = e.clientX
    drag.y = e.clientY
    const view = viewRef.current
    view.theta = view.tTheta = view.tTheta - dx * 0.009
    view.phi = view.tPhi = clamp(view.tPhi - dy * 0.007, 0.28, Math.PI - 0.28)
  }, [])

  const endDrag = useCallback((e: React.PointerEvent) => {
    const host = hostRef.current
    if (host && e.pointerId !== undefined) host.releasePointerCapture?.(e.pointerId)
    dragRef.current = null
    const view = viewRef.current
    view.dragging = false
    if (!snapRef.current) return
    // 刻度吸附：方位角与俯仰角都靠到最近的 15° 刻度
    const tick = 15 * DEG
    view.tTheta = Math.round(view.tTheta / tick) * tick
    view.tPhi = clamp(Math.round(view.tPhi / tick) * tick, 0.28, Math.PI - 0.28)
  }, [])

  const onKeyDown = useCallback((e: React.KeyboardEvent) => {
    const view = viewRef.current
    const tick = 15 * DEG
    if (e.key === 'ArrowLeft') { e.preventDefault(); view.tTheta -= tick }
    else if (e.key === 'ArrowRight') { e.preventDefault(); view.tTheta += tick }
    else if (e.key === 'ArrowUp') { e.preventDefault(); view.tPhi = clamp(view.tPhi - tick, 0.28, Math.PI - 0.28) }
    else if (e.key === 'ArrowDown') { e.preventDefault(); view.tPhi = clamp(view.tPhi + tick, 0.28, Math.PI - 0.28) }
    else if (e.key === 'Home') { e.preventDefault(); view.tTheta = HOME.theta; view.tPhi = HOME.phi }
  }, [])

  const reset = useCallback(() => {
    const view = viewRef.current
    view.tTheta = HOME.theta
    view.tPhi = HOME.phi
  }, [])

  return (
    <div className="body-stage">
      <div
        ref={hostRef}
        className="body-scene"
        role="group"
        aria-label="可拖拽旋转的 Pentax MX 机身模型，含部件热点"
        tabIndex={0}
        onKeyDown={onKeyDown}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <canvas ref={canvasRef} className="body-canvas" />
        <div className="body-hotspots">
          {parts.map((part) => (
            <button
              key={part.id}
              type="button"
              ref={(el) => {
                if (el) hotRefs.current.set(part.id, el)
                else hotRefs.current.delete(part.id)
              }}
              data-hotspot={part.id}
              className={`hotspot${selectedId === part.id ? ' hotspot--active' : ''}`}
              aria-label={part.name}
              onClick={() => onSelect(part.id)}
            >
              <span className="hotspot__dot" />
              <span className="hotspot__label">{part.name}</span>
            </button>
          ))}
        </div>
        {!supported && (
          <p className="body-fallback">当前浏览器不支持 WebGL，无法显示机身模型。</p>
        )}
      </div>

      <div className="body-controls">
        <button type="button" className="body-btn" onClick={reset}>
          归位
        </button>
        <label className="body-toggle">
          <input
            type="checkbox"
            checked={snap}
            onChange={(e) => setSnap(e.target.checked)}
          />
          <span>刻度吸附</span>
        </label>
      </div>
    </div>
  )
}
