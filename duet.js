window.DUET = [
  { name: '第一声', sky: 7, par: 3, hint: '同一拍各落在一枚和声铃上，再相遇', map: [
    'A   B  ',
    '|   |  ',
    '+-o-+-o'
  ] },
  { name: '等你起跳', sky: 7, par: 4, hint: '停在铃上不算，试着先靠左对齐', map: [
    'A-o-+',
    '    v',
    'o-B-+'
  ] },
  { name: '余音', sky: 7, par: 6, hint: '和声响过就能离开，金铃单独点亮', map: [
    '  +   +',
    '  |   |',
    '*-o-o-o',
    '  |   |',
    '  A   B'
  ] },
  { name: '错层', sky: 7, par: 7, hint: '', map: [
    '    +-o-o',
    '    |    ',
    'o-+-o    ',
    '|   |    ',
    'A-o-B    '
  ] },
  { name: '双拱桥', sky: 7, par: 9, hint: '', map: [
    'o>+   o>+',
    '| |   | |',
    'o-o-o-o-B',
    '  |   |  ',
    '  o-A-o  '
  ] },
  { name: '桅灯', sky: 7, par: 11, hint: '', map: [
    '    *    ',
    '    |    ',
    'o-+-o-o-o',
    '|   |   |',
    'A-o-o-B-o',
    '  |   |  ',
    '  +-o-o  '
  ] },
  { name: '蝴蝶结', sky: 7, par: 13, hint: '', map: [
    '+-*-o   *-o-o',
    '|   |   |   |',
    'o   o-o-o   B',
    '|     |     |',
    '+   o-o-o   o',
    '|   |   |   |',
    'o-o-o   A-o-o'
  ] },
  { name: '连音', sky: 7, par: 15, hint: '', map: [
    '  o-o-o-*-o',
    '  |       |',
    '  +-o-+-o>o',
    '  |       |',
    'A-B     o-o',
    '| |     ^ |',
    'o-o     *-o'
  ] },
  { name: '同一颗心', sky: 7, par: 17, hint: '', map: [
    '  o-*   o-o  ',
    '  | |   | |  ',
    'o-o o-o-+ o-+',
    '|     |     |',
    'o-B   A   o-o',
    '  |   |   |  ',
    '  o-o-o-o<o  ',
    '      |      ',
    '      *      '
  ] }
];

window.OPPOSITE = [
  { name: '相向', sky: 8, reverse: true, par: 2, hint: '白鸟顺风，蓝鸟朝相反的方向飞', map: [
    'A-o-o-o-B'
  ] },
  { name: '一升一落', sky: 8, reverse: true, par: 4, hint: '上下也相反，试着同时点亮两枚金铃', map: [
    'A   *',
    '|   |',
    'o-o-o',
    '|   |',
    '*   B'
  ] },
  { name: '一线之隔', sky: 8, reverse: true, par: 6, hint: '交换位置只算擦肩，要落在同一点', map: [
    'o-A-B-*',
    '  |   |',
    '  o-o-o'
  ] },
  { name: '借道', sky: 8, reverse: true, par: 8, hint: '蓝鸟逆风飞，也得顺着箭头走', map: [
    'o-o-o-o',
    '|     |',
    'B-o-o-A',
    '|     |',
    '*-o>o-o'
  ] },
  { name: '两座塔', sky: 8, reverse: true, par: 10, hint: '', map: [
    '*-o   o-*',
    '| |   | |',
    'o o-B-o o',
    '|   |   |',
    'o-A-o-o-o'
  ] },
  { name: '潮汐', sky: 8, reverse: true, par: 12, hint: '', map: [
    '  o-o-o    ',
    '  |   |    ',
    'o-A-o-*-o-B',
    '|     |   |',
    'o-o-o-o-o-o',
    '    |   ^  ',
    '    o-o-*  '
  ] },
  { name: '风车', sky: 8, reverse: true, par: 14, hint: '', map: [
    'o-* o-o-o',
    '^ | |   |',
    'o o-o o-o',
    '|   | |  ',
    'o-A-B-o-o',
    '  ^ |   |',
    'o-* o-o *',
    '|   | | |',
    'o-o-o o-o'
  ] },
  { name: '反向合奏', sky: 8, reverse: true, par: 15, hint: '方向相反，和声铃仍要同一拍落下', map: [
    '  o-o-o  ',
    '  |   |  ',
    'o-*   o-*',
    '|       v',
    'o-+-o-o-+',
    '|   |   |',
    'o-B-o-o-A'
  ] },
  { name: '双翼', sky: 8, reverse: true, par: 18, hint: '', map: [
    '+-o       o-o',
    '^ |       | |',
    '* o-o-o-*-o o',
    '|     |     |',
    'o<o-o-o-o-o-o',
    '    |   |    ',
    '  o-o   o-+  ',
    '  |       |  ',
    '  A-o-o-o-B  '
  ] }
];
