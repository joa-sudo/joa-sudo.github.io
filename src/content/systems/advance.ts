import type { SystemContent } from '../types'

export const advanceSystem: SystemContent = {
  id: 'advance',
  index: '2',
  title: '过片系统',
  subtitle: '输送胶片并把相机重新推回待拍状态',
  figure: {
    src: '/img/ifixit/film-advance-mechanism.jpg',
    caption:
      '取下顶盖后可见的过片传动机构：过片杆驱动传动轴，传动轴上的棘齿把旋转传向上下传动齿轮，再经输片齿轮轴上的凸齿牵引胶片齿孔。',
    credit:
      '图片：Sam Gustafson, How the Pentax MX Works, iFixit（胶片输送 Film Transport 章节），CC BY-NC-SA。说明：iFixit 拆解所用为黑色机身版本的 Pentax MX，而使用者自己的照片为镀铬版本，两者外观不同，内部结构是否逐一对应尚未核对。',
  },
  parts: [
    {
      name: '过片杆（Advance lever）',
      role: '接受使用者的拨动动作；原厂说明书记载其棘轮式快速过片结构约有 162° 的操作行程，杆头为塑料材质。',
    },
    {
      name: '传动轴（Wind shaft）',
      role: '把过片杆的旋转传递到机身内部，是整个过片动力的入口；传动轴的紧固螺钉位置见 wind-shaft-screw.jpg。',
    },
    {
      name: '棘齿（Ratcheting gear）',
      role: '与棘爪配合只允许单向转动，阻止过片杆回弹时的倒转，并保证一次完整扳动只推进一格画幅。',
    },
    {
      name: '上传动齿轮（Upper transport gear）',
      role: '把传动轴的旋转分配到机身下方，驱动输片齿轮轴。',
    },
    {
      name: '下传动齿轮（Lower transport gear）',
      role: '与上传动齿轮啮合，构成把过片杆动力引向胶片路径的传动链。',
    },
    {
      name: '输片齿轮轴（Sprocket shaft）',
      role: '通过凸齿与胶片边缘的齿孔啮合，每完成一次过片把胶片推进 24×36mm 一格。',
    },
    {
      name: '计数机构（Frame counter mechanism）',
      role: '由棘齿上的凸柱驱动计数齿轮，驱动计数窗显示当前的画幅序号。',
    },
    {
      name: '反光镜储能凸轮（Mirror charge cam）',
      role: '在过片行程的末段重新为反光镜弹簧储能，使反光镜能够在下一次按下快门时抬起；相关螺钉位置见 mirror-charge-cam-screw.jpg。',
    },
  ],
  process: [
    {
      step: '01',
      title: '输入拨动力',
      detail: '使用者扳动过片杆，杠杆绕轴转过约 162° 的行程，把旋转传给传动轴。',
    },
    {
      step: '02',
      title: '单向锁定',
      detail: '棘齿在棘爪配合下把旋转锁定为单向，动力沿上传动齿轮向下传递，避免操作中途回弹造成传动中断。',
    },
    {
      step: '03',
      title: '输送一格',
      detail:
        '输片齿轮轴的凸齿与胶片齿孔啮合，把胶片向前推进 24×36mm 一格，收片轴同步卷绕已经曝光的部分。',
    },
    {
      step: '04',
      title: '快门复位上弦',
      detail: '后帘上弦齿轮在同一次转动中把两片帘幕拉回已上弦状态，帘幕弹簧重新蓄能，前帘再次被锁扣扣住。',
    },
    {
      step: '05',
      title: '反光镜储能',
      detail: '行程末段，反光镜储能凸轮把反光镜弹簧重新拉紧，为下一次释放储备能量。',
    },
    {
      step: '06',
      title: '计数更新',
      detail: '棘齿上的凸柱带动计数齿轮转动，计数窗显示推进之后的画幅序号，相机回到待拍状态。',
    },
  ],
  human: [
    {
      action: '扳动过片杆直到行程末端',
      effect: '一次拨动同时完成胶片输送一格、快门帘幕复位上弦、反光镜弹簧储能三项内部准备。',
    },
    {
      action: '把过片杆推回起始位置',
      effect: '杠杆回位为下一次拨动让出空间，棘齿保证这一回位动作不会让传动轴倒转。',
    },
    {
      action: '在拍摄间隙连续快速拨动过片杆',
      effect: '棘轮式快速过片结构允许在较短的往复中完成整段行程，缩短连续拍摄的准备时间。',
    },
    {
      action: '低头查看计数窗确认画幅序号',
      effect: '计数机构由棘齿上的凸柱驱动，序号随过片动作更新，使用者据此判断已拍张数。',
    },
    {
      action: '装入新胶卷后完成第一次过片',
      effect: '把胶片前端送入拍摄位置，同时完成第一次快门上弦与反光镜储能，使相机进入可拍摄状态。',
    },
  ],
  analysis: [
    {
      point: '一个动作整合三项机械准备',
      detail:
        '胶片输送、快门上弦和反光镜储能本可由三个独立操作完成，MX 把它们压缩进一次拨动，这是机械产品用机构联动换取操作效率的典型做法。',
    },
    {
      point: '棘齿是人的随意动作与机构计量之间的接口',
      detail:
        '使用者的拨动力度和节奏并不精确，棘轮式结构把这种连续、可变的输入转换成离散的、每次一格的确定位移，机械在此承担了计数与限位的职责。',
    },
    {
      point: '约 162° 行程是操作界面上的设计参数',
      detail:
        '行程长度既受棘齿齿数限制，也决定了手腕需要扫过的角度，因此它同时是机械参数和人体动作参数。',
    },
    {
      point: '过片动作构成拍摄节奏',
      detail:
        '在手动机械单反上，每一张照片之间都插入一次有明确长度的准备动作，节奏由机械行程而非电子连拍决定。',
    },
  ],
  source:
    '资料：Sam Gustafson, How the Pentax MX Works, iFixit，https://www.ifixit.com/Device/Pentax_MX；原厂说明书相关页',
}
