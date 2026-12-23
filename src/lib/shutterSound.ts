/**
 * 机构音效：用 Web Audio 现场合成，不使用外部音频文件。
 *
 * 四种机构音：
 * - playShutterSound()        快门：反光镜抬起 + 帘幕开合 + 机械复位
 * - playAdvanceSound()        过片：扳杆解锁 + 棘轮齿音 + 齿轮咬合 + 片齿拖行 + 收片轴卷紧
 * - playRewindReleaseSound()  回卷释放：弹簧按钮弹起 + 单向锁定解除 + 机构松开的下行声
 * - playRewindCrankSound()    回卷摇柄：棘轮连续咔哒 + 胶片倒走的拖行声
 *
 * 每一段声音都经过自己的总音量节点，避免多层叠加时削顶。
 * 这些音效是依据机构动作特性合成的界面反馈音，不宣称是 Pentax MX 实机录音。
 */

let ctx: AudioContext | null = null
let noise: AudioBuffer | null = null

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const Ctor = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  if (!ctx) ctx = new Ctor()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

/** 每段声音的总音量：接在所有声层之后，避免叠加削顶 */
function master(c: AudioContext, level: number): GainNode {
  const g = c.createGain()
  g.gain.value = level
  g.connect(c.destination)
  return g
}

/** 预生成一段白噪声，作为机械声的基础 */
function getNoise(c: AudioContext): AudioBuffer {
  if (noise) return noise
  const len = Math.floor(c.sampleRate * 0.4)
  const buf = c.createBuffer(1, len, c.sampleRate)
  const data = buf.getChannelData(0)
  for (let i = 0; i < len; i += 1) data[i] = Math.random() * 2 - 1
  noise = buf
  return buf
}

function burst(
  c: AudioContext,
  out: AudioNode,
  at: number,
  gain: number,
  type: BiquadFilterType,
  freq: number,
  q: number,
  dur: number,
): void {
  const src = c.createBufferSource()
  src.buffer = getNoise(c)
  const filter = c.createBiquadFilter()
  filter.type = type
  filter.frequency.value = freq
  filter.Q.value = q
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.003)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(filter).connect(g).connect(out)
  src.start(at)
  src.stop(at + dur + 0.05)
}

function thud(
  c: AudioContext,
  out: AudioNode,
  at: number,
  gain: number,
  freq: number,
  dur: number,
): void {
  const osc = c.createOscillator()
  osc.type = 'sine'
  osc.frequency.setValueAtTime(freq, at)
  osc.frequency.exponentialRampToValueAtTime(freq * 0.55, at + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.006)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(g).connect(out)
  osc.start(at)
  osc.stop(at + dur + 0.05)
}

/** 噪声经滤波后频率由 f0 滑到 f1：用于拖行声、卷绕声的音调走向 */
function sweep(
  c: AudioContext,
  out: AudioNode,
  at: number,
  gain: number,
  type: BiquadFilterType,
  f0: number,
  f1: number,
  q: number,
  dur: number,
): void {
  const src = c.createBufferSource()
  src.buffer = getNoise(c)
  const filter = c.createBiquadFilter()
  filter.type = type
  filter.Q.value = q
  filter.frequency.setValueAtTime(f0, at)
  filter.frequency.exponentialRampToValueAtTime(Math.max(40, f1), at + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.02)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  src.connect(filter).connect(g).connect(out)
  src.start(at)
  src.stop(at + dur + 0.05)
}

/** 振子音高由 f0 滑到 f1：用于齿轮咬合、卷轴转动的低频层 */
function tone(
  c: AudioContext,
  out: AudioNode,
  at: number,
  gain: number,
  type: OscillatorType,
  f0: number,
  f1: number,
  dur: number,
): void {
  const osc = c.createOscillator()
  osc.type = type
  osc.frequency.setValueAtTime(f0, at)
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, f1), at + dur)
  const g = c.createGain()
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(gain, at + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
  osc.connect(g).connect(out)
  osc.start(at)
  osc.stop(at + dur + 0.05)
}

/** 金属棘齿的一记轻响 */
function tick(
  c: AudioContext,
  out: AudioNode,
  at: number,
  gain: number,
  freq = 2100,
  q = 3,
  dur = 0.035,
): void {
  burst(c, out, at, gain, 'bandpass', freq, q, dur)
}

/** 播放一次快门咔嗒声 */
export function playShutterSound(): void {
  const c = getCtx()
  if (!c) return
  // 总音量：与另外三段机构声保持同一响度区间
  const out = master(c, 1.55)
  const t = c.currentTime + 0.001
  // 机身与帘幕：两记噪声脉冲
  burst(c, out, t, 0.5, 'bandpass', 2600, 1.1, 0.055)
  burst(c, out, t + 0.055, 0.34, 'bandpass', 1700, 1.4, 0.07)
  // 反光镜抬起的闷响与机身余振
  thud(c, out, t, 0.28, 168, 0.11)
  thud(c, out, t + 0.02, 0.1, 92, 0.16)
  // 机械复位的一记金属轻响
  burst(c, out, t + 0.032, 0.16, 'highpass', 5200, 0.7, 0.025)
}

/**
 * 过片声：一次完整扳动过片杆的机械过程，时长与演示动画（约 4.2 秒）对齐。
 * 依次是：扳杆推过棘爪 → 棘轮齿音渐密 → 齿轮组咬合 → 片齿拖行 → 收片轴卷紧 → 落定。
 */
export function playAdvanceSound(): void {
  const c = getCtx()
  if (!c) return
  const out = master(c, 2.6)
  const t0 = c.currentTime + 0.01

  // ① 扳杆推过棘爪的一记金属声
  tick(c, out, t0, 0.34, 2500, 2.2, 0.05)
  thud(c, out, t0 + 0.012, 0.16, 150, 0.09)

  // ② 棘轮齿音：行程中段最密，到末端渐缓
  //    间隔按 0.965 递减，用计数上限兜底，避免等比数列收敛时死循环
  let at = t0 + 0.12
  let gap = 0.115
  for (let i = 0; i < 48 && at < t0 + 3.45; i += 1) {
    const k = (at - t0) / 3.45
    tick(c, out, at, 0.26 - 0.11 * k, 2250 - 380 * k, 2.8, 0.032)
    gap *= 0.965
    at += gap
  }

  // ③ 齿轮组咬合的低频
  tone(c, out, t0 + 0.5, 0.07, 'sawtooth', 62, 96, 2.6)

  // ④ 片齿拖行的摩擦声
  sweep(c, out, t0 + 0.9, 0.1, 'bandpass', 820, 1500, 1.2, 2.4)

  // ⑤ 收片轴把胶片卷紧：音调上行
  sweep(c, out, t0 + 2.1, 0.13, 'bandpass', 480, 980, 1.8, 1.5)
  tone(c, out, t0 + 2.2, 0.05, 'triangle', 120, 210, 1.4)

  // ⑥ 行程到底的一记落定声
  thud(c, out, t0 + 3.85, 0.2, 96, 0.22)
  tick(c, out, t0 + 3.9, 0.16, 1600, 2.4, 0.05)
}

/**
 * 回卷释放按钮的声音：机身底部的弹簧按钮被按下后弹起，
 * 输片齿轮轴的单向锁定随之解除，机构松开、胶片开始被倒走。
 */
export function playRewindReleaseSound(): void {
  const c = getCtx()
  if (!c) return
  const out = master(c, 1.3)
  const t0 = c.currentTime + 0.01

  // ① 弹簧按钮弹起的清脆金属声
  burst(c, out, t0, 0.42, 'highpass', 2600, 0.8, 0.03)
  tick(c, out, t0 + 0.012, 0.3, 3400, 2.2, 0.035)

  // ② 单向锁定解除的一记闷响
  thud(c, out, t0 + 0.03, 0.22, 118, 0.12)
  burst(c, out, t0 + 0.03, 0.14, 'bandpass', 760, 1.6, 0.06)

  // ③ 机构松开、胶片开始倒走的下行声
  sweep(c, out, t0 + 0.08, 0.12, 'bandpass', 1900, 480, 1.4, 0.7)

  // ④ 按钮回弹的一记细响
  tick(c, out, t0 + 0.42, 0.12, 2700, 3, 0.025)
}

/**
 * 回卷摇柄的声音：棘轮连续咔哒，胶片被倒着拉回暗盒，
 * 卷径缩小时阻力减小，底部拖行声也随之变轻。
 */
export function playRewindCrankSound(): void {
  const c = getCtx()
  if (!c) return
  const out = master(c, 1.6)
  const t0 = c.currentTime + 0.01

  // ① 棘轮连续咔哒（同样加计数上限，避免收敛死循环）
  let at = t0
  let gap = 0.1
  for (let i = 0; i < 40 && at < t0 + 1.7; i += 1) {
    tick(c, out, at, 0.85, 1900, 2, 0.03)
    gap *= 0.99
    at += gap
  }

  // ② 胶片倒着被拉走的拖行声
  sweep(c, out, t0, 0.09, 'bandpass', 520, 380, 1.1, 1.7)

  // ③ 卷轴转动的低频
  tone(c, out, t0, 0.055, 'sawtooth', 54, 78, 1.7)

  // ④ 胶片脱离收片轴的一记轻响
  tick(c, out, t0 + 1.72, 0.14, 2400, 2.6, 0.04)
}
