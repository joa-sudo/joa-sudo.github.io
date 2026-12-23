import type { FigureRef, System } from './types'

/**
 * 各系统的实证照片组（iFixit 拆解记录）。
 *
 * 诚实性约束：
 * 1. 全部来自 iFixit《How the Pentax MX Works》设备页与分步指南，按 CC BY-NC-SA 署名；
 * 2. 拆解样机为镀铬顶盖、黑色皮纹机身版本，与本研究的实拍照片为同一配置；
 *    Pentax MX 另有全黑机身版本，本研究未取得该版本实物，拆解图不对应全黑版本；
 * 3. 图注只描述影像中可辨认的部件与装置名称，不替代文字分析；
 */

const CREDIT = (chapter: string) =>
  `图片：Sam Gustafson, How the Pentax MX Works, iFixit（${chapter} 章节），CC BY-NC-SA。拆解样机为镀铬顶盖、黑色皮纹机身版本；Pentax MX 另有全黑机身版本，本研究未取得该版本实物。`

export const systemFigures: Record<System, FigureRef[]> = {
  shutter: [
    {
      src: '/img/ifixit/shutter-curtains.jpg',
      caption: '快门帘幕总成：横走式橡胶化丝质帘幕，两片帘幕分别卷在左右卷轴上。',
      credit: CREDIT('Shutter Curtains'),
    },
    {
      src: '/img/ifixit/shutter-assembly.jpg',
      caption: '快门组件整体：帘幕、卷轴与传动部分装配在一起的状态。',
      credit: CREDIT('Shutter Assembly'),
    },
    {
      src: '/img/ifixit/high-speed-shutter-mechanism.jpg',
      caption: '高速快门机构：1 秒至 1/1000 秒由高速凸轮机构控制。',
      credit: CREDIT('High Speed Shutter Mechanism'),
    },
    {
      src: '/img/ifixit/slow-speed-governor.jpg',
      caption: '慢速调速器：慢于 1 秒的档位由独立的调速机构控制。',
      credit: CREDIT('Slow Speed Governor'),
    },
    {
      src: '/img/ifixit/shutter-roller-tensioning-gears.jpg',
      caption: '帘幕张力齿轮组：卷轴与帘幕张力调整相关的一组齿轮。',
      credit: CREDIT('Shutter Roller Tensioning Gears'),
    },
    {
      src: '/img/ifixit/opening-curtain-wind-gear-screw.jpg',
      caption: '前帘卷紧齿轮处的固定螺丝，是拆解时需要记录位置的装配基准之一。',
      credit: CREDIT('Opening Curtain Wind Gear Screw'),
    },
  ],
  advance: [
    {
      src: '/img/ifixit/film-advance-mechanism.jpg',
      caption: '过片机构内部：可见传动轴、棘轮与棘爪以及一组传动齿轮，胶片由输片齿轮轴牵引前进一格。',
      credit: CREDIT('Film Advance Mechanism'),
    },
    {
      src: '/img/ifixit/advance-lever-cap.jpg',
      caption: '过片杆与杆头：杆体末端以反螺纹固定一枚塑料杆头，拆卸时需逆时针旋开。',
      credit: CREDIT('Advance Lever Cap'),
    },
    {
      src: '/img/ifixit/frame-counter.jpg',
      caption: '计数机构：棘齿齿轮上的柱体驱动计数盘，后盖打开时计数盘复位至 S（-2）位。',
      credit: CREDIT('Frame Counter'),
    },
    {
      src: '/img/ifixit/wind-shaft-screw.jpg',
      caption: '传动轴固定螺丝：过片传动轴在机身内的紧固位置。',
      credit: CREDIT('Wind Shaft Screw'),
    },
  ],
  rewind: [
    {
      src: '/img/ifixit/bottom-cover.jpg',
      caption: '底盖：底盖同时容纳电池仓、三脚架孔与马达驱动接点。',
      credit: CREDIT('Bottom Cover Removal'),
    },
    {
      src: '/img/ifixit/top-cover.jpg',
      caption: '顶盖：顶盖上集成过片杆、计数机构、速度指示机构与五棱镜罩，是外部操作件的集中所在。',
      credit: CREDIT('Top Cover Removal'),
    },
    {
      src: '/img/ifixit/main-pcb.jpg',
      caption: '主板：测光与状态指示的电路部分；快门释放本身仍为纯机械。',
      credit: CREDIT('Main PCB'),
    },
  ],
  focus: [
    {
      src: '/img/ifixit/aperture-coupling-ring.jpg',
      caption: '光圈联动环：机身侧与镜头光圈环联动的环形件，卸下后可看到镜组前端与联动位置。',
      credit: CREDIT('Aperture Coupling Ring'),
    },
    {
      src: '/img/ifixit/mirror-box.jpg',
      caption: '反光镜箱：取景光路与成像光路在此处分开，镜箱内可换装不同对焦屏。',
      credit: CREDIT('Mirror Box'),
    },
    {
      src: '/img/ifixit/mirror-box-mechanism.jpg',
      caption: '反光镜机构：反光镜抬起、落下与上弦凸轮之间由一组杠杆连接。',
      credit: CREDIT('Mirror Box Mechanism'),
    },
  ],
  viewfinder: [
    {
      src: '/img/ifixit/viewfinder.jpg',
      caption: '取景器组件：五棱镜、目镜与对焦屏构成折转后的观察光路。',
      credit: CREDIT('Viewfinder'),
    },
    {
      src: '/img/ifixit/viewfinder-speed-indication-adjustment.jpg',
      caption: '取景器速度指示的调整位置：取景器内显示的快门速度由机构传递，需通过此处的调整机构设定。',
      credit: CREDIT('Viewfinder Speed Indication Adjustment'),
    },
    {
      src: '/img/ifixit/speed-indicator-adjustment-lock-screw.jpg',
      caption: '测光速度指示调节螺丝：调整后需要锁紧，属于需要标记原始位置的装配件。',
      credit: CREDIT('Speed Indicator Adjustment Lock Screw'),
    },
    {
      src: '/img/ifixit/front-board.jpg',
      caption: '前面板：取景光路的前端开口与自拍杆、景深预览操作件所在的面板。',
      credit: CREDIT('Front Board Removal'),
    },
  ],
  body: [
    {
      src: '/img/ifixit/body-three-quarter.jpg',
      caption: '整机四分之三视角：镀铬顶盖配黑色皮纹机身的 Pentax MX，与本研究使用的实拍照片为同一配置。',
      credit: CREDIT('Pentax MX 设备页整机照片'),
    },
    {
      src: '/img/ifixit/mirror-charge-cam-screw.jpg',
      caption: '反光镜上弦凸轮处的螺丝：过片动作通过它为反光镜弹簧储能。',
      credit: CREDIT('Mirror Charge Cam Screw'),
    },
    {
      src: '/img/ifixit/mirror-charge-lever-screw.jpg',
      caption: '反光镜上弦杆处的螺丝：与上弦凸轮配合完成反光镜复位。',
      credit: CREDIT('Mirror Charge Lever Screw'),
    },
    {
      src: '/img/ifixit/self-timer-lever.jpg',
      caption: '自拍杆组件：位于镜头卡口附近的自拍与景深预览操作件。',
      credit: CREDIT('Self-timer Lever'),
    },
    {
      src: '/img/ifixit/pentax-mx-guide-cover.jpg',
      caption: 'iFixit 拆解指南封面：整套 Pentax MX 拆解记录的入口页图像。',
      credit: CREDIT('Pentax MX 拆解指南封面'),
    },
  ],
}
