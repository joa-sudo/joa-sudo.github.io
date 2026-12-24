import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import { dialFace, knurlBump, leatherBump, lensRingText, serialPlate, textPlate } from './textures'

/**
 * Pentax MX 机身几何模型。
 *
 * 诚实性约束：模型由代码直接构建（长方体、圆柱、拉伸多边形等基本体），
 * 不使用任何实拍照片作为贴图，贴图全部由 src/three/textures.ts 以
 * Canvas 2D 即时绘制（刻度、铭牌文字、蒙皮噪声、滚花）。
 * 形制与比例依据「宾得MX照片」中的实拍照片量取：
 * 机身 135.8 × 82.5 × 49.3 mm，镜头为 SMC Pentax-M 50mm f/1.4。
 *
 * 坐标系（three.js 场景坐标，单位 mm）：
 *   +X ＝ 机身左侧（回卷钮一侧，从相机正面看向机身时出现在画面右侧）
 *   +Y ＝ 向上
 *   +Z ＝ 机身正面（镜头朝向）
 * 机身自身右侧（快门速度盘、过片杆一侧）位于 -X，因此在正面视图中
 * 出现在画面左侧，与实拍照片的左右关系一致。
 */

/** 机身本体关键尺寸（mm） */
export const BODY = {
  width: 135.8,
  depth: 49.3,
  front: 24.65,
  back: -24.65,
  bottom: -41.4,
  /** 蒙皮箱体上缘 */
  coreTop: 12,
  /** 顶盖上表面 */
  plateTop: 22,
  /** 五棱镜罩顶面 */
  prismTop: 41.4,
  /** 底盖上缘 */
  bottomTop: -36.6,
} as const

/** 镜头光轴在机身坐标中的位置 */
export const LENS_AXIS = { x: 5, y: -10 } as const

interface Mats {
  chrome: THREE.MeshStandardMaterial
  chromeSatin: THREE.MeshStandardMaterial
  blackMetal: THREE.MeshStandardMaterial
  leather: THREE.MeshStandardMaterial
  plastic: THREE.MeshStandardMaterial
  knurl: THREE.MeshStandardMaterial
  brass: THREE.MeshStandardMaterial
  gold: THREE.MeshStandardMaterial
  glass: THREE.MeshPhysicalMaterial
  finderGlass: THREE.MeshPhysicalMaterial
  dark: THREE.MeshStandardMaterial
  red: THREE.MeshStandardMaterial
}

function makeMaterials(): Mats {
  const leatherTex = leatherBump()
  const knurlTex = knurlBump()
  knurlTex.repeat.set(26, 1)

  return {
    chrome: new THREE.MeshStandardMaterial({
      color: 0xa7ada6,
      metalness: 1,
      roughness: 0.3,
      envMapIntensity: 0.85,
    }),
    chromeSatin: new THREE.MeshStandardMaterial({
      color: 0x8d968e,
      metalness: 0.95,
      roughness: 0.36,
      envMapIntensity: 1,
    }),
    blackMetal: new THREE.MeshStandardMaterial({
      color: 0x2b1a12,
      metalness: 0.4,
      roughness: 0.55,
    }),
    leather: new THREE.MeshStandardMaterial({
      color: 0x46251a,
      metalness: 0.05,
      roughness: 0.93,
      bumpMap: leatherTex,
      bumpScale: 0.9,
    }),
    plastic: new THREE.MeshStandardMaterial({
      color: 0x241610,
      metalness: 0.15,
      roughness: 0.48,
    }),
    knurl: new THREE.MeshStandardMaterial({
      color: 0x33201a,
      metalness: 0.45,
      roughness: 0.5,
      bumpMap: knurlTex,
      bumpScale: 0.9,
    }),
    brass: new THREE.MeshStandardMaterial({
      color: 0xcc9e4c,
      metalness: 1,
      roughness: 0.3,
    }),
    gold: new THREE.MeshStandardMaterial({
      color: 0xd9b25e,
      metalness: 1,
      roughness: 0.24,
    }),
    glass: new THREE.MeshPhysicalMaterial({
      color: 0x1b2426,
      metalness: 0,
      roughness: 0.05,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.8,
    }),
    finderGlass: new THREE.MeshPhysicalMaterial({
      color: 0xb0b7ae,
      metalness: 0,
      roughness: 0.06,
      clearcoat: 1,
      envMapIntensity: 1.5,
    }),
    dark: new THREE.MeshStandardMaterial({ color: 0x1c120c, metalness: 0.2, roughness: 0.42 }),
    red: new THREE.MeshStandardMaterial({
      color: 0x8e3320,
      emissive: 0x3a1008,
      metalness: 0.1,
      roughness: 0.25,
    }),
  }
}

function rbox(w: number, h: number, d: number, r: number, mat: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 2, r), mat)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function cyl(rt: number, rb: number, h: number, seg: number, mat: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat)
  mesh.castShadow = true
  mesh.receiveShadow = true
  return mesh
}

function place(mesh: THREE.Object3D, x: number, y: number, z: number): THREE.Object3D {
  mesh.position.set(x, y, z)
  return mesh
}

/** 贴附文字：使用 Canvas 绘制的贴图，带轻微偏移避免 z-fighting */
function decal(tex: THREE.Texture, w: number, h: number): THREE.Mesh {
  const mat = new THREE.MeshStandardMaterial({
    map: tex,
    transparent: true,
    roughness: 0.42,
    metalness: 0.25,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
    polygonOffsetUnits: -2,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat)
  mesh.renderOrder = 2
  return mesh
}

export interface CameraModel {
  group: THREE.Group
  /** 可动部件：供动作演示（旋转／按压／拨动）驱动 */
  parts: {
    focusRing: THREE.Group
    apertureRing: THREE.Group
    speedDial: THREE.Group
    advanceLever: THREE.Group
    shutterRelease: THREE.Group
  }
  dispose: () => void
}

/**
 * 构建整机模型。
 */
export function buildCameraModel(): CameraModel {
  const M = makeMaterials()
  const group = new THREE.Group()
  const disposables: { dispose: () => void }[] = []

  const track = <T extends THREE.Mesh>(m: T): T => {
    disposables.push(m.geometry, m.material as unknown as { dispose: () => void })
    return m
  }

  // ── 机身本体 ───────────────────────────────────────────────
  // 蒙皮箱体（前面板、后盖与侧框的黑色覆饰层）
  const coreH = BODY.coreTop - BODY.bottomTop
  const core = track(rbox(BODY.width, coreH, BODY.depth, 2.6, M.leather))
  place(core, 0, BODY.bottomTop + coreH / 2, 0)
  group.add(core)

  // 镀铬顶盖（正面与背面各露出一条镀铬带）
  const topH = BODY.plateTop - BODY.coreTop
  const top = track(rbox(BODY.width, topH, BODY.depth, 2.6, M.chrome))
  place(top, 0, BODY.coreTop + topH / 2, 0)
  group.add(top)

  // 镀铬底盖
  const botH = BODY.bottomTop - BODY.bottom
  const bot = track(rbox(BODY.width - 2.4, botH, BODY.depth - 1.8, 1.6, M.chromeSatin))
  place(bot, 0, BODY.bottom + botH / 2, 0)
  group.add(bot)

  // 顶盖两侧的蒙皮镶片（五棱镜罩两肩）
  const patchA = track(rbox(30, 0.6, 9, 0.25, M.leather))
  place(patchA, 39, BODY.plateTop - 0.05, 6)
  group.add(patchA)
  const patchB = track(rbox(24, 0.6, 8, 0.25, M.leather))
  place(patchB, -31, BODY.plateTop - 0.05, 7)
  group.add(patchB)

  // 正面 MX 铭牌
  const badgePlate = track(rbox(15.5, 7.4, 0.8, 0.4, M.chrome))
  place(badgePlate, -45, 17, BODY.front + 0.1)
  group.add(badgePlate)
  const badgeText = decal(
    textPlate('MX', { width: 512, height: 160, fontSize: 110, letterSpacing: 8, color: '#5A4A38' }),
    13.5,
    6,
  )
  place(badgeText, -45, 17, BODY.front + 0.55)
  group.add(badgeText)

  // 自拍杆（正面左侧）
  const timerBody = track(cyl(3.4, 3.4, 6, 20, M.chromeSatin))
  timerBody.rotation.x = Math.PI / 2
  place(timerBody, -34, 5, BODY.front + 2.2)
  group.add(timerBody)
  const timerCap = track(cyl(1.9, 1.9, 1.2, 16, M.dark))
  timerCap.rotation.x = Math.PI / 2
  place(timerCap, -34, 5, BODY.front + 5.3)
  group.add(timerCap)

  // 背带环（左右上角）
  for (const sx of [-1, 1]) {
    const lug = track(new THREE.Mesh(new THREE.TorusGeometry(4.2, 1.1, 10, 24), M.chrome))
    lug.rotation.y = Math.PI / 2
    place(lug, sx * 66.5, 14, 0)
    group.add(lug)
    const lugBase = track(rbox(3, 6, 8, 0.8, M.chrome))
    place(lugBase, sx * 65.6, 13, 0)
    group.add(lugBase)
  }

  // ── 背面 ───────────────────────────────────────────────────
  // 胶片后盖
  const door = track(rbox(44, 42, 1.6, 1.6, M.blackMetal))
  place(door, 4.5, -9, BODY.back - 0.5)
  group.add(door)
  // 备忘夹
  const memo = track(rbox(31, 28, 0.9, 1, M.plastic))
  place(memo, 4.5, -12, BODY.back - 1.5)
  group.add(memo)
  // 机背铭刻
  const backText = decal(
    textPlate('ASAHI OPT. CO., JAPAN', { width: 1024, height: 128, fontSize: 58, letterSpacing: 4, color: '#6E5A48' }),
    30,
    3.8,
  )
  backText.rotation.y = Math.PI
  place(backText, -41, 17, BODY.back - 0.06)
  group.add(backText)

  // ── 五棱镜罩 ───────────────────────────────────────────────
  // 侧面轮廓（Z-Y 平面）在 X 方向拉伸后按高度收分，形成正面看去的梯形
  const prismShape = new THREE.Shape()
  prismShape.moveTo(11, BODY.plateTop)
  prismShape.lineTo(11, 33.5)
  prismShape.lineTo(4, BODY.prismTop)
  prismShape.lineTo(-12, BODY.prismTop)
  prismShape.lineTo(-20, 33)
  prismShape.lineTo(-20, BODY.plateTop)
  prismShape.closePath()

  const prismGeo = new THREE.ExtrudeGeometry(prismShape, { depth: 44, bevelEnabled: false })
  prismGeo.rotateY(-Math.PI / 2)
  // 按高度收分：越高越窄（正面看为梯形）
  {
    const pos = prismGeo.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const x = pos.getX(i)
      const y = pos.getY(i)
      const t = THREE.MathUtils.clamp((y - BODY.plateTop) / (BODY.prismTop - BODY.plateTop), 0, 1)
      const f = 1 - 0.4 * t
      pos.setX(i, -22 + (x + 22) * f)
    }
    pos.needsUpdate = true
    prismGeo.computeVertexNormals()
  }
  const prism = track(new THREE.Mesh(prismGeo, M.chrome))
  prism.position.x = 26
  prism.castShadow = true
  prism.receiveShadow = true
  group.add(prism)

  // 五棱镜罩正面的 PENTAX 铭牌
  const pentaxText = decal(
    textPlate('PENTAX', { width: 1024, height: 220, fontSize: 150, letterSpacing: 12, color: '#3A2618' }),
    21,
    4.4,
  )
  place(pentaxText, 4, 26.8, 11.06)
  group.add(pentaxText)

  // 五棱镜罩前坡上的 ASAHI 铭刻
  const asahiText = decal(
    textPlate('ASAHI', { width: 512, height: 128, fontSize: 78, letterSpacing: 6, color: '#5A4A38' }),
    12.5,
    3.2,
  )
  asahiText.rotation.x = -0.85
  place(asahiText, 4, 37.6, 7.6)
  group.add(asahiText)

  // 棱镜正面指示窗
  const windowPlate = track(rbox(5.5, 3.4, 0.8, 0.5, M.dark))
  place(windowPlate, 3, 31.4, 11.2)
  group.add(windowPlate)

  // 热靴：底座 + 两条导轨 + X 同步接点
  const shoeBase = track(rbox(19, 1.4, 15, 0.6, M.plastic))
  place(shoeBase, 4, BODY.prismTop + 0.5, -4.5)
  group.add(shoeBase)
  for (const sx of [-1, 1]) {
    const rail = track(rbox(2.6, 2.6, 15, 0.5, M.chrome))
    place(rail, 4 + sx * 7.6, BODY.prismTop + 1.6, -4.5)
    group.add(rail)
  }
  const contact = track(cyl(2.4, 2.4, 1.2, 18, M.gold))
  place(contact, 4, BODY.prismTop + 1.4, -4.5)
  group.add(contact)

  // 目镜（取景器出口）：自棱镜背面伸出机背
  const eyeFrame = track(rbox(27, 18, 4, 1.4, M.chromeSatin))
  place(eyeFrame, 4, 28, -22.5)
  group.add(eyeFrame)
  const eyeBezel = track(rbox(22, 14, 1.4, 1, M.plastic))
  place(eyeBezel, 4, 28, -25.1)
  group.add(eyeBezel)
  const eyeGlass = track(new THREE.Mesh(new THREE.PlaneGeometry(18.5, 11), M.finderGlass))
  place(eyeGlass, 4, 28, -26.2)
  eyeGlass.rotation.y = Math.PI
  group.add(eyeGlass)

  // ── 顶盖控件 ───────────────────────────────────────────────
  // 快门速度盘（兼感光度设定）：滚花边 + 刻度盘面
  const dialGroup = new THREE.Group()
  place(dialGroup, -27, BODY.plateTop + 3, -10)
  group.add(dialGroup)
  const dialBody = track(cyl(12, 12.6, 6, 48, M.knurl))
  dialGroup.add(dialBody)
  const dialTop = track(new THREE.Mesh(
    new THREE.CircleGeometry(11.6, 48),
    new THREE.MeshStandardMaterial({ map: dialFace(), metalness: 0.2, roughness: 0.5 }),
  ))
  dialTop.rotation.x = -Math.PI / 2
  place(dialTop, 0, 3.05, 0)
  dialGroup.add(dialTop)
  disposables.push(dialTop.material as unknown as { dispose: () => void })
  // 感光度设定按钮（盘心）
  const asaButton = track(cyl(3, 3, 1.4, 20, M.chrome))
  place(asaButton, 0, 3.4, 0)
  dialGroup.add(asaButton)
  // 基准标记
  const indexMark = track(new THREE.Mesh(new THREE.CircleGeometry(1.4, 3), M.red))
  indexMark.rotation.x = -Math.PI / 2
  indexMark.rotation.z = Math.PI
  place(indexMark, -27, BODY.plateTop + 0.3, -1.5)
  group.add(indexMark)

  // 快门释放钮
  const releaseGroup = new THREE.Group()
  place(releaseGroup, -42, BODY.plateTop + 1.1, 2)
  group.add(releaseGroup)
  const release = track(cyl(4.6, 5, 2.6, 28, M.chrome))
  releaseGroup.add(release)
  const releaseTop = track(cyl(3.4, 3.4, 0.6, 24, M.chromeSatin))
  place(releaseTop, 0, 1.5, 0)
  releaseGroup.add(releaseTop)

  // 计数盘
  const counterRing = track(cyl(5, 5, 1.2, 24, M.chromeSatin))
  place(counterRing, -50, BODY.plateTop + 0.4, -1)
  group.add(counterRing)
  const counterFace = track(cyl(3.8, 3.8, 1.4, 24, M.dark))
  place(counterFace, -50, BODY.plateTop + 0.5, -1)
  group.add(counterFace)

  // 过片杆（镀铬臂）与杆头
  // 过片杆以靠近快门钮的一端为轴心，可整体摆动
  const leverGroup = new THREE.Group()
  leverGroup.rotation.y = 2.576
  place(leverGroup, -37.4, BODY.plateTop + 1.1, -2.25)
  group.add(leverGroup)
  const lever = track(rbox(25, 2.3, 11, 1, M.chrome))
  place(lever, 12.5, 0, 0)
  leverGroup.add(lever)
  const leverCap = track(rbox(10, 3, 8, 1.6, M.plastic))
  place(leverCap, 25, 0.7, 0)
  leverGroup.add(leverCap)

  // 回卷钮与折叠摇臂
  const rewind = track(cyl(11, 11.4, 5.4, 40, M.knurl))
  place(rewind, 50, BODY.plateTop + 2.4, -10)
  group.add(rewind)
  const rewindHub = track(cyl(4.4, 4.4, 1.4, 20, M.chromeSatin))
  place(rewindHub, 50, BODY.plateTop + 5.5, -10)
  group.add(rewindHub)
  const crank = track(rbox(17, 1.7, 3.6, 0.8, M.chrome))
  crank.rotation.y = -0.46
  place(crank, 58.5, BODY.plateTop + 4.6, -6)
  group.add(crank)

  // 顶盖上的小窗（黄铜边框）
  const smallWindow = track(rbox(7.4, 0.8, 4.4, 0.4, M.brass))
  place(smallWindow, 38, BODY.plateTop + 0.2, 1.5)
  group.add(smallWindow)

  // ── 镜头（SMC Pentax-M 50mm f/1.4） ─────────────────────────
  const lx = LENS_AXIS.x
  const ly = LENS_AXIS.y
  const mount = track(cyl(21.5, 21.5, 3, 48, M.chromeSatin))
  mount.rotation.x = Math.PI / 2
  place(mount, lx, ly, 26)
  group.add(mount)
  const apertureGroup = new THREE.Group()
  place(apertureGroup, lx, ly, 32)
  group.add(apertureGroup)
  const aperture = track(cyl(22.5, 22.5, 10, 48, M.knurl))
  aperture.rotation.x = Math.PI / 2
  apertureGroup.add(aperture)
  const focusGroup = new THREE.Group()
  place(focusGroup, lx, ly, 46)
  group.add(focusGroup)
  const focus = track(cyl(25.5, 25.5, 18, 56, M.knurl))
  focus.rotation.x = Math.PI / 2
  focusGroup.add(focus)
  const bezel = track(cyl(22.5, 22.5, 4.5, 48, M.blackMetal))
  bezel.rotation.x = Math.PI / 2
  place(bezel, lx, ly, 57.2)
  group.add(bezel)
  // 前端刻字圈
  const ringText = track(new THREE.Mesh(
    new THREE.RingGeometry(17.6, 22.4, 64),
    new THREE.MeshStandardMaterial({
      map: lensRingText(),
      metalness: 0.3,
      roughness: 0.45,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    }),
  ))
  place(ringText, lx, ly, 59.5)
  ringText.renderOrder = 2
  group.add(ringText)
  disposables.push(ringText.material as unknown as { dispose: () => void })
  // 前组镜片
  const glass = track(new THREE.Mesh(new THREE.CircleGeometry(17.4, 48), M.glass))
  place(glass, lx, ly, 58.8)
  group.add(glass)

  // ── 底盖细节 ───────────────────────────────────────────────
  const y = BODY.bottom
  // 圆形盖板（带槽形拨杆）
  const roundCover = track(cyl(11, 11, 1.2, 32, M.blackMetal))
  place(roundCover, -53, y + 0.4, -5)
  group.add(roundCover)
  const roundCoverRim = track(new THREE.Mesh(new THREE.TorusGeometry(11, 0.7, 8, 40), M.chrome))
  roundCoverRim.rotation.x = Math.PI / 2
  place(roundCoverRim, -53, y - 0.2, -5)
  group.add(roundCoverRim)
  const coverSlot = track(rbox(12, 1, 2.6, 0.4, M.chrome))
  coverSlot.rotation.y = 0.5
  place(coverSlot, -53, y - 0.3, -5)
  group.add(coverSlot)
  // 电池仓盖
  const battery = track(cyl(10.5, 10.5, 1.2, 32, M.blackMetal))
  place(battery, 21, y + 0.4, -5)
  group.add(battery)
  const batteryRim = track(new THREE.Mesh(new THREE.TorusGeometry(10.5, 0.7, 8, 40), M.chrome))
  batteryRim.rotation.x = Math.PI / 2
  place(batteryRim, 21, y - 0.2, -5)
  group.add(batteryRim)
  const batteryText = decal(
    textPlate('OPEN BATTERY', { width: 512, height: 128, fontSize: 46, letterSpacing: 3, color: '#7E6E5C' }),
    15,
    3.6,
  )
  batteryText.rotation.x = Math.PI / 2
  place(batteryText, 21, y - 0.35, -5)
  group.add(batteryText)
  // 三脚架螺孔
  const tripod = track(cyl(6, 6, 1.2, 24, M.chrome))
  place(tripod, -36, y + 0.2, -17)
  group.add(tripod)
  const tripodHole = track(cyl(3.6, 3.6, 1.6, 24, M.dark))
  place(tripodHole, -36, y + 0.3, -17)
  group.add(tripodHole)
  // 底盖中央黄铜接点
  const brassFitting = track(cyl(4.6, 4.6, 1.4, 24, M.brass))
  place(brassFitting, 6, y + 0.3, -11)
  group.add(brassFitting)
  const brassHole = track(cyl(1.8, 1.8, 1.8, 16, M.dark))
  place(brassHole, 6, y + 0.4, -11)
  group.add(brassHole)
  // 马达接点
  for (let i = 0; i < 3; i++) {
    const dot = track(cyl(2.2, 2.2, 1, 16, M.gold))
    place(dot, 42 + i * 5, y + 0.4, 12)
    group.add(dot)
  }
  // 机身编号刻字
  const serial = decal(serialPlate('9554745'), 22, 5.5)
  serial.rotation.x = Math.PI / 2
  place(serial, -29, y - 0.05, 11)
  group.add(serial)

  const dispose = () => {
    for (const d of disposables) d.dispose()
    group.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.isMesh) {
        mesh.geometry.dispose()
        const mat = mesh.material
        if (Array.isArray(mat)) mat.forEach((m) => m.dispose())
        else mat.dispose()
      }
    })
  }

  return {
    group,
    parts: {
      focusRing: focusGroup,
      apertureRing: apertureGroup,
      speedDial: dialGroup,
      advanceLever: leverGroup,
      shutterRelease: releaseGroup,
    },
    dispose,
  }
}
