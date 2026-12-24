import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'

import type { Gesture } from '../../content/types'
import { buildCameraModel } from '../../three/buildCameraModel'

/**
 * 动作章节的三维互动场景。
 *
 * 参考「网页风格参考」中以 canvas + requestAnimationFrame 驱动的做法：
 * 机身模型本身即演示对象——切换动作标签时，对应机构开始运动、
 * 视角转到能看清该机构的位置，并用一枚脉冲标记指出动作发生处，
 * 拖拽可自由改变观察角度。
 *
 * 诚实性约束：动作为原理示意（机构按实机行程方向摆动），
 * 不是对某一台实机动作的测量复现。
 */

interface Props {
  gesture: Gesture
}

const DEG = Math.PI / 180
const TARGET = new THREE.Vector3(0, 0, 14)

interface ActionDef {
  /** 动作发生的机构位置（机身坐标，mm） */
  at: [number, number, number]
  /** 动作说明 */
  label: string
  /** 默认观察机位（方位角 / 俯仰角） */
  view: { theta: number; phi: number }
}

const ACTIONS: Record<Gesture['id'], ActionDef> = {
  grip: {
    at: [26, -20, 22],
    label: '机身随握持姿势摆动',
    view: { theta: -0.6, phi: 1.3 },
  },
  rotate: {
    at: [30.5, -10, 46],
    label: '对焦环与光圈环转动',
    view: { theta: -0.3, phi: 1.42 },
  },
  press: {
    at: [-42, 24.5, 2],
    label: '快门钮下压',
    view: { theta: -0.72, phi: 1.05 },
  },
  pull: {
    at: [-57, 24.5, -15],
    label: '过片杆沿行程摆动',
    view: { theta: -0.95, phi: 0.95 },
  },
}

export function GestureScene({ gesture }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const gestureRef = useRef<Gesture>(gesture)
  const dragRef = useRef<{ x: number; y: number } | null>(null)
  const viewRef = useRef({ theta: -0.6, phi: 1.3, tTheta: -0.6, tPhi: 1.3 })

  // 切换动作时，视角转到能看清该机构的机位
  useEffect(() => {
    const target = ACTIONS[gesture.id].view
    const view = viewRef.current
    let theta = target.theta
    while (theta - view.tTheta > Math.PI) theta -= Math.PI * 2
    while (theta - view.tTheta < -Math.PI) theta += Math.PI * 2
    view.tTheta = theta
    view.tPhi = target.phi
    gestureRef.current = gesture
  }, [gesture])

  useEffect(() => {
    const host = hostRef.current
    const canvas = canvasRef.current
    if (!host || !canvas) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
    } catch {
      return
    }
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1))
    renderer.toneMapping = THREE.ACESFilmicToneMapping
    renderer.toneMappingExposure = 0.95

    const scene = new THREE.Scene()
    const pmrem = new THREE.PMREMGenerator(renderer)
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04)
    scene.environment = envRT.texture

    const camera = new THREE.PerspectiveCamera(24, 1, 1, 2000)

    const model = buildCameraModel()
    scene.add(model.group)

    scene.add(new THREE.HemisphereLight(0xdfe7ee, 0x14161a, 0.5))
    const key = new THREE.DirectionalLight(0xfff3e4, 2)
    key.position.set(130, 190, 170)
    scene.add(key)
    const fill = new THREE.DirectionalLight(0xdae6f2, 0.7)
    fill.position.set(-190, 70, -110)
    scene.add(fill)
    const rim = new THREE.DirectionalLight(0xffffff, 1)
    rim.position.set(-70, 130, -210)
    scene.add(rim)

    // 动作标记：一枚始终朝向镜头的金色圆环
    const marker = new THREE.Mesh(
      new THREE.RingGeometry(5.5, 6.6, 48),
      new THREE.MeshBasicMaterial({
        color: 0xc9a24a,
        transparent: true,
        opacity: 0.85,
        side: THREE.DoubleSide,
        depthTest: false,
      }),
    )
    marker.renderOrder = 3
    scene.add(marker)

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

    const view = viewRef.current
    const resize = () => {
      const w = host.clientWidth
      const h = host.clientHeight
      if (!w || !h) return
      renderer.setSize(w, h, false)
      camera.aspect = w / h
      camera.updateProjectionMatrix()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(host)

    let last = performance.now()
    const loop = (now: number) => {
      const dt = Math.min(0.08, Math.max(0.001, (now - last) / 1000))
      last = now
      const t = now / 1000
      const g = gestureRef.current
      const parts = model.parts

      // 视角缓动
      const k = 1 - Math.pow(0.002, dt)
      view.theta += (view.tTheta - view.theta) * k
      view.phi += (view.tPhi - view.phi) * k

      const sinPhi = Math.sin(view.phi)
      const dir = new THREE.Vector3(
        sinPhi * Math.sin(view.theta),
        Math.cos(view.phi),
        sinPhi * Math.cos(view.theta),
      ).normalize()
      const upRef = Math.abs(dir.y) > 0.72
        ? new THREE.Vector3(0, 0, 1).addScaledVector(dir, -dir.z).normalize()
        : new THREE.Vector3(0, 1, 0)
      const right = new THREE.Vector3().crossVectors(upRef, dir).normalize()
      const up = new THREE.Vector3().crossVectors(dir, right).normalize()

      // 按当前视线方向反推观察距离，保证整机完整入画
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
      const radius = needed * 1.12

      camera.position.copy(TARGET).addScaledVector(dir, radius)
      camera.up.copy(upRef)
      camera.lookAt(TARGET)

      switch (g.id) {
        case 'rotate': {
          // 对焦环、光圈环与速度盘各自旋转
          parts.focusRing.rotation.z -= dt * 1.1
          parts.apertureRing.rotation.z -= dt * 0.75
          parts.speedDial.rotation.y += dt * 0.85
          break
        }
        case 'press': {
          // 快门钮下压后复位
          const phase = (t % 2.2) / 2.2
          const press = phase < 0.16 ? Math.sin((phase / 0.16) * Math.PI) : 0
          parts.shutterRelease.position.y = 22 + 1.1 - press * 1.5
          break
        }
        case 'pull': {
          // 过片杆沿行程方向摆动
          const phase = (t % 1.9) / 1.9
          const swing = Math.sin(phase * Math.PI * 2) * 0.4
          parts.advanceLever.rotation.y = 2.576 + swing
          break
        }
        case 'grip': {
          // 机身在手中缓慢摆动
          model.group.rotation.z = Math.sin(t * 0.85) * 0.032
          model.group.rotation.x = Math.sin(t * 0.62 + 1.2) * 0.018
          break
        }
      }

      // 动作标记跟随当前动作的机构位置
      const at = ACTIONS[g.id].at
      marker.position.set(at[0], at[1], at[2])
      marker.quaternion.copy(camera.quaternion)
      marker.scale.setScalar(1 + Math.sin(t * 2.6) * 0.12)

      renderer.render(scene, camera)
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
  }, [])

  const onPointerDown = (e: React.PointerEvent) => {
    const host = hostRef.current
    if (!host) return
    host.setPointerCapture?.(e.pointerId)
    dragRef.current = { x: e.clientX, y: e.clientY }
  }
  const onPointerMove = (e: React.PointerEvent) => {
    const drag = dragRef.current
    if (!drag) return
    const dx = e.clientX - drag.x
    const dy = e.clientY - drag.y
    drag.x = e.clientX
    drag.y = e.clientY
    const view = viewRef.current
    view.tTheta = view.theta = view.tTheta - dx * 0.009
    view.tPhi = view.phi = Math.min(Math.PI - 0.35, Math.max(0.35, view.tPhi - dy * 0.007))
  }
  const endDrag = (e: React.PointerEvent) => {
    const host = hostRef.current
    if (host) host.releasePointerCapture?.(e.pointerId)
    dragRef.current = null
  }

  const action = ACTIONS[gesture.id]

  return (
    <div className="gesture__scene" ref={hostRef}>
      <canvas
        ref={canvasRef}
        className="gesture__scene-canvas"
        role="img"
        aria-label={`${gesture.name}：${action.label}（三维动作示意）`}
      />
      <div className="gesture__scene-tag" aria-hidden="true">
        <span className="gesture__scene-tag-dot" />
        {gesture.index} {gesture.name}　{action.label}
      </div>
      <span className="gesture__scene-hint">拖拽可改变观察角度</span>
      <div
        className="gesture__scene-hit"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      />
    </div>
  )
}
