export type System = 'shutter' | 'advance' | 'rewind' | 'focus' | 'viewfinder' | 'body'

export interface FigureRef {
  /** public/ 下的相对路径，例如 /img/ifixit/shutter-curtains.jpg */
  src: string
  /** 图注正文 */
  caption: string
  /** 署名 / 许可（部分图无外部来源时可省略） */
  credit?: string
  /** 自绘图示时为 true，图注将以“自绘示意”措辞呈现 */
  selfDrawn?: boolean
}

export interface Part {
  id: string
  name: string
  alias?: string
  system: System
  role: string
  principle: string
  action: string
  analysis: string
  source: string
  figure?: FigureRef
  /** 未核实细节标记 */
  verify?: '待核实'
}

export interface SystemContent {
  id: System
  index: string
  title: string
  subtitle: string
  /** 结构图区引用的图片或自绘组件 key */
  figure: FigureRef
  /** 组成部件（结构） */
  parts: { name: string; role: string; verify?: '待核实' }[]
  /** 工作过程：阶段序列 */
  process: { step: string; title: string; detail: string }[]
  /** 人的操作 */
  human: { action: string; effect: string }[]
  /** 设计分析 */
  analysis: { point: string; detail: string }[]
  source: string
}

export interface HistoryNode {
  id: string
  year: string
  era: string
  title: string
  machine: string
  /** 该变化对操作行为的影响 */
  impact: string
  body: string[]
  source: string
}

export interface Gesture {
  id: 'grip' | 'rotate' | 'press' | 'pull'
  index: string
  name: string
  subtitle: string
  /** 动作示意 */
  illustration: FigureRef
  /** 对应机械结构 */
  structures: { name: string; role: string }[]
  /** 动作产生的结果 */
  result: { title: string; detail: string }[]
  /** 人的动作 → 机械反应 流程线 */
  flow: { label: string; detail: string }[]
  source: string
}

export interface FlowStep {
  index: number
  title: string
  /** 人的动作 */
  human: string
  /** 相机状态 */
  state: string
  /** 内部发生了什么 */
  internal: string
  /** 反馈提示 */
  feedback: string
}

export interface Trait {
  id: string
  index: number
  name: string
  /** Pentax MX 的设计特点 */
  feature: string
  /** 可能产生的使用影响 */
  impact: string
}

export interface ControlMode {
  id: string
  /** 操作部件 */
  name: string
  /** 旋转或按压 */
  motion: string
  /** 对应功能 */
  function: string
  /** 使用者的决策 */
  decision: string
}

export interface FeedbackKind {
  id: string
  /** 反馈类型 */
  kind: string
  /** 标题 */
  title: string
  /** 说明 */
  body: string
}

export interface Conclusion {
  index: string
  title: string
  detail: string
  /** 点击层级跳回的章节 id */
  jump: string
}

export interface SourceEntry {
  id: string
  category: string
  author: string
  title: string
  publisher?: string
  year?: string
  url?: string
  accessed?: string
  /** 用于哪一章 */
  usedIn: string
  /** 未取得原件 */
  status?: '待核实'
}
