// 六章的显示顺序与存档标识分开。id 随关卡移动，不随画面序号改变。
(() => {
'use strict';
const finale=[
  {name:'两座灯塔', sky:8, par:10, reverse:true, hint:'逆风里，两只蓝铃要同时响', map:[
    'o-+-o-B-o',
    '|   |   |',
    'A-o-*-o-o',
    '|       |',
    'o-o   o-+'
  ]},
  {name:'这一声以后', sky:9, par:13, hint:'那根虚线，只能走一次', map:[
    '  o-+-A',
    '  |   |',
    'o-B   +-o',
    '|       |',
    'o-o-o-o-o',
    '  |   |',
    '  o~*-o'
  ]},
  {name:'逆风渡口', sky:9, par:14, reverse:true, hint:'蓝鸟逆风，过线前想好归路', map:[
    'o-B-*   o-o',
    '~   |   | |',
    'o   o-o-o o',
    '|   |   | |',
    'A-o-o   o~*',
    '    |   |',
    '    o-*-o'
  ]},
  {name:'隔夜的歌', sky:4, par:14, echo:true, hint:'隔着一拍，也能让两铃同响', map:[
    'o-o-o   o-o-o',
    '|   |   |   |',
    '*   o-o-o   A',
    '|   |   |   |',
    'o-o-o   +-+-o',
    '  |       |',
    '  o-o-B-o-o'
  ]},
  {name:'最后一封信', sky:5, par:19, echo:true, hint:'风会迟到，线会断，和声要一起', map:[
    '  +-A   o-*',
    '  ~ |   | |',
    'o-B o-o-o o-o',
    '|     |     |',
    '+-o-o o o-*-o',
    '    | | |',
    '    o-o-o',
    '      |',
    '      o'
  ]},
  {name:'等你', sky:0, par:4, echo:true, final:true, hint:'还记得最初那根电线吗？',map:['A-o-o-B']}
];
const old=window.LEVELS;
const chapters=[
 {name:'同一阵风',theme:'吹向同一个方向',end:'最后半步，换我向你走来。',sky:0,levels:old.slice(0,12)},
 {name:'听见彼此',theme:'两只蓝铃，同时落下',end:'海的两边，响起了同一个和弦。',sky:7,levels:window.DUET},
 {name:'背道而驰',theme:'蓝鸟迎着风飞',end:'有时，背过身才能靠近。',sky:8,levels:window.OPPOSITE},
 {name:'无法回头',theme:'过一次就断的线',end:'回不了头，就一起往前走。',sky:9,levels:window.FRAGILE},
 {name:'迟来的回声',theme:'蓝鸟晚一拍',end:'你站过的地方，风还记得。',sky:4,levels:[...old.slice(12),...window.EXTRA_ECHO]},
 {name:'等你',theme:'把走过的路连起来',end:'风停了。你来了。',sky:3,levels:finale}
];
const levels=chapters.flatMap(({levels},chapter)=>levels.map(l=>({...l,chapter,id:l.name})));
if(new Set(levels.map(l=>l.id)).size!==levels.length)throw Error('关卡名称重复');
window.CHAPTERS=chapters;
window.LEVELS=levels;
window.LEGACY_IDS=old.map(l=>l.name);
})();
