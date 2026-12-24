import * as THREE from 'three'

/**
 * 程序化材质贴图。
 *
 * 诚实性约束：所有贴图均由代码即时绘制（噪声、刻度、文字），
 * 不使用任何实拍照片作为贴图；照片仅用于确认形制与部件位置。
 */

function makeCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas')
  c.width = width
  c.height = height
  const ctx = c.getContext('2d')
  if (!ctx) throw new Error('无法创建 2D 上下文')
  return [c, ctx]
}

function finish(c: HTMLCanvasElement, repeat?: [number, number]): THREE.CanvasTexture {
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping
    t.wrapT = THREE.RepeatWrapping
    t.repeat.set(repeat[0], repeat[1])
  }
  return t
}

/** 蒙皮颗粒：细密噪点，用作凹凸与粗糙度变化 */
export function leatherBump(size = 256): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(size, size)
  const img = ctx.createImageData(size, size)
  for (let i = 0; i < size * size; i++) {
    const v = 96 + Math.random() * 92
    img.data[i * 4] = v
    img.data[i * 4 + 1] = v
    img.data[i * 4 + 2] = v
    img.data[i * 4 + 3] = 255
  }
  ctx.putImageData(img, 0, 0)
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.repeat.set(10, 5)
  return t
}

/** 顶盖刻度盘面：外圈 ASA 感光度、内圈快门速度 */
export function dialFace(): THREE.CanvasTexture {
  const S = 512
  const [c, ctx] = makeCanvas(S, S)
  ctx.clearRect(0, 0, S, S)
  ctx.fillStyle = '#2B1A12'
  ctx.beginPath()
  ctx.arc(S / 2, S / 2, S / 2, 0, Math.PI * 2)
  ctx.fill()

  const cx = S / 2
  const cy = S / 2

  /** 在圆周上写字（字符逐个旋转） */
  const arcText = (text: string, radius: number, size: number, color: string, startAngle: number, clockwise: boolean) => {
    ctx.fillStyle = color
    ctx.font = `600 ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const step = (Math.PI * 2) / (text.length * 1.55)
    let angle = startAngle
    for (const ch of text) {
      ctx.save()
      ctx.translate(cx + Math.cos(angle) * radius, cy + Math.sin(angle) * radius)
      ctx.rotate(angle + (clockwise ? Math.PI / 2 : -Math.PI / 2))
      ctx.fillText(ch, 0, 0)
      ctx.restore()
      angle += clockwise ? step : -step
    }
  }

  /** 刻度线 */
  const ticks = (radius: number, count: number, len: number, color: string, width = 3) => {
    ctx.strokeStyle = color
    ctx.lineWidth = width
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 - Math.PI / 2
      ctx.beginPath()
      ctx.moveTo(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius)
      ctx.lineTo(cx + Math.cos(a) * (radius + len), cy + Math.sin(a) * (radius + len))
      ctx.stroke()
    }
  }

  // 外圈：ASA 感光度（红）与快门速度（白）
  ticks(S * 0.44, 32, 16, '#E0D0B6', 4)
  arcText('ASA 25 50 100 200 400 800 1600', S * 0.40, 26, '#B4553A', -Math.PI * 0.5, true)
  ticks(S * 0.30, 24, 12, '#D6C6AC', 3)
  arcText('B 1 2 4 8 15 30 60 125 250 500 1000', S * 0.26, 24, '#EFE3CB', -Math.PI * 0.42, true)

  // 中心金属帽与 ASA 设定按钮
  ctx.fillStyle = '#33201A'
  ctx.beginPath()
  ctx.arc(cx, cy, S * 0.14, 0, Math.PI * 2)
  ctx.fill()
  ctx.strokeStyle = 'rgba(224,208,182,.45)'
  ctx.lineWidth = 2
  ctx.stroke()
  ctx.fillStyle = '#A8B8BC'
  ctx.beginPath()
  ctx.arc(cx, cy, S * 0.045, 0, Math.PI * 2)
  ctx.fill()

  return finish(c)
}

/** 平面文字贴图：用于铭牌与刻字 */
export function textPlate(
  text: string,
  opts: { width?: number; height?: number; color?: string; background?: string; fontSize?: number; letterSpacing?: number } = {},
): THREE.CanvasTexture {
  const W = opts.width ?? 1024
  const H = opts.height ?? 256
  const [c, ctx] = makeCanvas(W, H)
  if (opts.background) {
    ctx.fillStyle = opts.background
    ctx.fillRect(0, 0, W, H)
  } else {
    ctx.clearRect(0, 0, W, H)
  }
  ctx.fillStyle = opts.color ?? '#E0D0B6'
  ctx.font = `700 ${opts.fontSize ?? 120}px "Helvetica Neue", Helvetica, Arial, sans-serif`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const spacing = opts.letterSpacing ?? 6
  const chars = [...text]
  const widths = chars.map((ch) => ctx.measureText(ch).width)
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1)
  let x = W / 2 - total / 2
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], x + widths[i] / 2, H / 2)
    x += widths[i] + spacing
  }
  return finish(c)
}

/** 镜头前端刻字圈：沿圆周排布的文字 */
export function lensRingText(): THREE.CanvasTexture {
  const S = 1024
  const [c, ctx] = makeCanvas(S, S)
  ctx.clearRect(0, 0, S, S)
  const cx = S / 2
  const cy = S / 2

  const ring = (text: string, radius: number, size: number, color: string, start: number, dir: number) => {
    ctx.fillStyle = color
    ctx.font = `600 ${size}px "Helvetica Neue", Helvetica, Arial, sans-serif`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    const step = (Math.PI * 2) / (text.length * 1.5)
    let a = start
    for (const ch of text) {
      ctx.save()
      ctx.translate(cx + Math.cos(a) * radius, cy + Math.sin(a) * radius)
      ctx.rotate(a + (dir > 0 ? Math.PI / 2 : -Math.PI / 2))
      ctx.fillText(ch, 0, 0)
      ctx.restore()
      a += dir * step
    }
  }

  ring('SMC PENTAX-M 1:1.4 50mm ASAHI OPT.CO.,JAPAN', S * 0.415, 40, '#DCCCB2', Math.PI * 0.82, 1)
  return finish(c)
}

/** 底部编号刻字 */
export function serialPlate(text: string): THREE.CanvasTexture {
  const t = textPlate(text, { width: 512, height: 128, color: '#6E5A48', fontSize: 58, letterSpacing: 4 })
  return t
}

/** 滚花环：沿圆周重复的竖向棱纹，用作凹凸贴图 */
export function knurlBump(size = 256): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(size, size)
  ctx.fillStyle = '#7E6E5C'
  ctx.fillRect(0, 0, size, size)
  const teeth = 48
  for (let i = 0; i < teeth; i++) {
    const x = (i / teeth) * size
    const w = size / teeth / 2
    const g = ctx.createLinearGradient(x, 0, x + w, 0)
    g.addColorStop(0, '#5A4A3A')
    g.addColorStop(0.5, '#E0D0B6')
    g.addColorStop(1, '#5A4A3A')
    ctx.fillStyle = g
    ctx.fillRect(x, 0, w, size)
  }
  const t = new THREE.CanvasTexture(c)
  t.wrapS = THREE.RepeatWrapping
  t.wrapT = THREE.RepeatWrapping
  t.repeat.set(1, 1)
  return t
}
