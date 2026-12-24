import type { SystemContent } from '../types'

export const viewfinderSystem: SystemContent = {
  id: 'viewfinder',
  index: '5',
  title: '取景系统',
  subtitle: '把镜头形成的影像传递给使用者',
  figure: {
    src: '/img/ifixit/viewfinder.jpg',
    caption:
      '取景器总成：五棱镜位于反光镜箱上方，把经对焦屏反射上来的影像折转并送入目镜，快门速度与光圈信息也通过取景器内的指示呈现。',
    credit:
      '图片：Sam Gustafson, How the Pentax MX Works, iFixit（取景器 Viewfinder 章节），CC BY-NC-SA。',
  },
  parts: [
    {
      name: '反光镜（Mirror）',
      role: '以约 45° 置于镜头与焦平面之间，把镜头形成的影像向上反射到对焦屏，按下快门时抬起，让光线直达胶片。',
    },
    {
      name: '反光镜箱（Mirror box）',
      role: '容纳反光镜、对焦屏与五棱镜的腔体，同时构成取景光路所需的空间，并把外部杂散光挡在光路之外。',
    },
    {
      name: '五棱镜（Pentaprism）',
      role: '把来自对焦屏的光线折转并校正方向，使使用者能够以正常方向观察横向画面。',
    },
    {
      name: '对焦屏（Focusing screen）',
      role: '位于反光镜上方、五棱镜下方，是成像的实际焦平面，中央为裂像圆环、外围为微棱镜结构。',
    },
    {
      name: '菲涅尔集光环（Fresnel field lens）',
      role: '用于聚光、提高取景画面的亮度，本机是否采用菲涅尔结构及其具体形式尚未取得可核对资料，待核实。',
      verify: '待核实',
    },
    {
      name: '目镜（Eyepiece）',
      role: '取景光路的出口，把五棱镜折转后的影像送入使用者眼中，并通过遮光结构减少杂散光干扰。',
    },
  ],
  process: [
    {
      step: '01',
      title: '光线进入机身',
      detail: '被摄景物的光线经过镜头进入机身，在镜后形成实像。',
    },
    {
      step: '02',
      title: '反光镜折向取景',
      detail: '光线被约 45° 放置的反光镜向上反射，进入反光镜箱内的取景光路。',
    },
    {
      step: '03',
      title: '对焦屏成像',
      detail: '反射光在对焦屏上形成实际焦平面的影像，中央的裂像圆环与周围的微棱镜结构参与合焦判断。',
    },
    {
      step: '04',
      title: '五棱镜折转',
      detail: '影像经五棱镜折转并校正方向，再由目镜送入使用者的眼睛，取景器内同时显示快门速度与光圈信息。',
    },
    {
      step: '05',
      title: '反光镜抬起',
      detail: '按下快门按钮后反光镜抬起，取景画面瞬间变黑，光线不再折向对焦屏，而是直达胶片平面。',
    },
    {
      step: '06',
      title: '反光镜复位',
      detail: '曝光结束后反光镜复位，取景画面重新出现，为它重新储能的动作由过片行程末段的反光镜储能凸轮完成。',
    },
  ],
  human: [
    {
      action: '把眼睛贴近目镜观察画面',
      effect: '通过固定的目镜位置与眼距安排取景画面，使用者与相机之间形成稳定的观看关系。',
    },
    {
      action: '在画面中构图并同时读取取景器内的参数刻度',
      effect: '构图与参数读取在同一视野内完成，使用者不必在取景与看刻度之间反复转头。',
    },
    {
      action: '按下快门按钮',
      effect: '反光镜在释放瞬间抬起，取景画面变黑，使用者暂时失去视觉反馈。',
    },
    {
      action: '扳动自拍杆兼拨杆预览景深',
      effect: '光圈被临时收小，取景画面变暗，所见的景深范围接近实际拍摄时的效果。',
    },
    {
      action: '曝光结束后再次看向取景器',
      effect: '反光镜复位使画面重新出现，这一恢复过程需要使用者再次扳动过片杆才能预先完成储能。',
    },
  ],
  source:
    '资料：Sam Gustafson, How the Pentax MX Works, iFixit，https://www.ifixit.com/Device/Pentax_MX',
}
