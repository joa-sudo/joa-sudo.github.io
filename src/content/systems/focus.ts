import type { SystemContent } from '../types'

export const focusSystem: SystemContent = {
  id: 'focus',
  index: '4',
  title: '对焦系统',
  subtitle: '通过镜头移动改变成像清晰位置',
  figure: {
    src: '/img/ifixit/aperture-coupling-ring.jpg',
    caption:
      '机身镜头卡口处的光圈联动环与触点：镜头通过这一环形机构把光圈值传给机身，它也是镜头与机身之间唯一的机械接口；镜头内部的对焦螺旋机构不在本图范围内。',
    credit:
      '图片：Sam Gustafson, How the Pentax MX Works, iFixit（镜头卡口与光圈联动 Aperture Coupling Ring 章节），CC BY-NC-SA。说明：iFixit 拆解所用为黑色机身版本的 Pentax MX，而使用者自己的照片为镀铬版本；本图展示的是机身上的卡口部分，不包含 SMC Pentax-M 50mm f/1.7 镜头内部结构。',
  },
  parts: [
    {
      name: '对焦环（Focusing ring）',
      role: '镜头前段可旋转的操作环，使用者通过转动它改变焦点，是手动对焦的直接输入端。',
    },
    {
      name: '螺旋对焦机构（Helicoid focusing mechanism）',
      role: '把对焦环的旋转转换为镜组沿光轴的移动，从而改变成像位置；这是手动镜头普遍采用的原理，本研究所用镜头具体采用哪一种镜组移动方案尚未取得资料，待核实。',
      verify: '待核实',
    },
    {
      name: '对焦距离刻度（Focus distance scale）',
      role: '把对焦环转过的角度对应到距离刻度，使用者可以先读数，再在取景器中校验实际合焦状态。',
    },
    {
      name: '裂像对焦屏（Split-image focusing screen）',
      role: '对焦屏中央的裂像圆环在合焦时上下两半重合成完整影像，未合焦时出现错位，是主要的合焦判据。',
    },
    {
      name: '微棱镜环（Microprism collar）',
      role: '环绕裂像区域的微棱镜在失焦时把影像打碎成闪烁颗粒，合焦后恢复为清晰影像，用于判断残余离焦。',
    },
    {
      name: '光圈联动环（Aperture coupling ring）',
      role: '机身卡口内的环形机构，靠一圈线圈弹簧压在轨道中，并带有测触点；镜头通过它把当前光圈值传递给机身。',
    },
    {
      name: '景深预览连杆（Aperture preview linkage）',
      role: '由机身上的自拍杆兼拨杆驱动，把镜头光圈临时收小以预览实际景深；连杆动作后的光圈复位过程未做实机验证，待核实。',
      verify: '待核实',
    },
    {
      name: '自拍杆（Self-timer lever）',
      role: '兼作景深预览拨杆的杆件，扳动时通过连杆带动光圈联动环，使镜头光圈临时收小。',
    },
  ],
  process: [
    {
      step: '01',
      title: '旋转对焦环',
      detail: '使用者旋转镜头对焦环，旋转量经螺旋机构转换为镜组沿光轴的位移。',
    },
    {
      step: '02',
      title: '读取距离',
      detail: '对焦距离刻度显示当前被设定的距离，划片指示可在合焦后用于小幅修正。',
    },
    {
      step: '03',
      title: '观察裂像',
      detail: '取景器中央的裂像区域把画面分成上下两半，未合焦时两半相互错开。',
    },
    {
      step: '04',
      title: '用微棱镜判读',
      detail: '裂像周围的微棱镜区域在失焦时呈现破碎的颗粒感，可用于判断离焦还剩多少。',
    },
    {
      step: '05',
      title: '合焦',
      detail: '继续微调对焦环，直到裂像两半重合、周围影像恢复为清晰的完整画面。',
    },
    {
      step: '06',
      title: '景深预览',
      detail: '需要判断景深时，扳动机身上的自拍杆兼拨杆，经景深预览连杆驱动光圈联动环，把镜头光圈临时收小。',
    },
  ],
  human: [
    {
      action: '左手托住镜头并旋转对焦环',
      effect: '旋转经螺旋机构转换为镜组前后移动，取景器中的画面随之改变清晰状态。',
    },
    {
      action: '先读对焦距离刻度再微调对焦环',
      effect: '把抽象的距离判断转成一个可以先验估算再在画面中校验的读数，减少盲目旋转。',
    },
    {
      action: '观察取景器中央的裂像是否重合',
      effect: '裂像重合给出最直接的成功反馈，使用者据此决定继续微调还是进入曝光。',
    },
    {
      action: '在微棱镜区域观察颗粒状破碎',
      effect: '在裂像接近重合时，微棱镜提供的残余离焦信息帮助判断是否已经到达最佳清晰点。',
    },
    {
      action: '扳动自拍杆兼拨杆预览景深',
      effect: '镜头光圈被临时收小，取景画面变暗，所见的景深范围接近实际拍摄时的效果。',
    },
  ],
  analysis: [
    {
      point: '对焦是手与眼构成的闭环',
      detail:
        '使用者旋转对焦环后必须回到取景器读取反馈，再决定是否继续旋转，整个过程没有任何自动判断介入，动作与视觉判断交替推进。',
    },
    {
      point: '判断被放进取景器内部',
      detail:
        '裂像与微棱镜不是外挂辅助件，而是直接做在成像光路里的对焦屏结构，使用者不必离开取景姿势就能获得判定依据。',
    },
    {
      point: '机身与镜头以一个环和一组触点划界',
      detail:
        '光圈联动环是机身能够作用于镜头的唯一通道，对焦完全由镜头自身承担，这种清晰的分工也意味着 MX 的机身无法承担任何自动对焦功能。',
    },
    {
      point: '手动对焦把时间成本转移给使用者',
      detail:
        '每一次拍摄都要投入一次明确的合焦过程，相较自动化机型，这一环节无法被压缩，只能通过刻度、对焦屏等设计降低判断难度。',
    },
  ],
  source:
    '资料：Sam Gustafson, How the Pentax MX Works, iFixit，https://www.ifixit.com/Device/Pentax_MX；原厂说明书相关页',
}
