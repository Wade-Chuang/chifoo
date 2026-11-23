/* 啟賦小學堂 小工具：國語正音（zhengyin）
 * 正音班的上課順序：注音符號 → 聲調與拼音 → 正音對比 → 生活正音
 * 每課：認識（老師示範＋口訣）→ 練習 10 題
 * 讀音依教育部《重編國語辭典修訂本》；示範聲音是 make_zhengyin_audio.py 預先做好的音檔（zhengyin_audio/），
 * 容易被語音念錯的字用 say（同音字）去念。DATA 是純 JSON，make_zhengyin_audio.py 會直接讀。
 * 依 modules/MODULE_SPEC.md：只用 api，不連外部服務、不用外部圖片；內容原創。
 */
(function () {
  'use strict';

  /*DATA*/
  var DATA = {
    "syms": [
      ["ㄅ", "玻", "包", "ㄅㄠ", "🎒", "雙唇閉緊，輕輕彈開，不送氣"],
      ["ㄆ", "坡", "跑", "ㄆㄠˇ", "🏃", "雙唇彈開，送出一口氣（手放在嘴巴前面，可以感覺到）"],
      ["ㄇ", "摸", "貓", "ㄇㄠ", "🐱", "閉上嘴巴，用鼻子出聲"],
      ["ㄈ", "佛", "飛", "ㄈㄟ", "✈️", "上排牙齒輕碰下唇，吹氣（不要念成ㄏ）"],
      ["ㄉ", "得", "刀", "ㄉㄠ", "🔪", "舌尖頂上排牙齦，輕輕彈開，不送氣"],
      ["ㄊ", "特", "兔", "ㄊㄨˋ", "🐰", "舌尖彈開，送出一口氣"],
      ["ㄋ", "訥", "牛", "ㄋㄧㄡˊ", "🐮", "舌尖頂住，用鼻子出聲（不要念成ㄌ）"],
      ["ㄌ", "勒", "老", "ㄌㄠˇ", "👴", "舌尖頂住，氣從舌頭兩邊出來"],
      ["ㄍ", "哥", "狗", "ㄍㄡˇ", "🐶", "舌根頂上去再彈開，不送氣"],
      ["ㄎ", "科", "哭", "ㄎㄨ", "😭", "舌根彈開，送出一口氣"],
      ["ㄏ", "喝", "花", "ㄏㄨㄚ", "🌸", "舌根靠近上面，輕輕吐氣（不要念成ㄈ）"],
      ["ㄐ", "基", "雞", "ㄐㄧ", "🐔", "舌面貼住上面再慢慢放開，嘴角往兩邊拉，不送氣"],
      ["ㄑ", "欺", "汽車", "ㄑㄧˋ ㄔㄜ", "🚗", "和ㄐ一樣的位置，送出一口氣"],
      ["ㄒ", "希", "西瓜", "ㄒㄧ ㄍㄨㄚ", "🍉", "舌面靠近上面，輕輕吹氣"],
      ["ㄓ", "知", "豬", "ㄓㄨ", "🐷", "舌尖往上捲，碰到上面再放開（捲舌）"],
      ["ㄔ", "吃", "尺", "ㄔˇ", "📏", "舌尖捲起，送出一口氣（捲舌）"],
      ["ㄕ", "詩", "書", "ㄕㄨ", "📖", "舌尖捲起、不碰上面，吹氣（捲舌）"],
      ["ㄖ", "日", "熱", "ㄖㄜˋ", "🥵", "舌尖捲起，喉嚨要震動（捲舌）"],
      ["ㄗ", "資", "字", "ㄗˋ", "🔤", "舌尖平平頂在上排牙齒後面（不捲舌）"],
      ["ㄘ", "疵", "草", "ㄘㄠˇ", "🌿", "舌尖平放，送出一口氣（不捲舌）"],
      ["ㄙ", "思", "四", "ㄙˋ", "4️⃣", "舌尖平放靠近牙齒，吹氣（不捲舌）"],
      ["ㄧ", "衣", "一", "ㄧ", "1️⃣", "嘴角往兩邊拉"],
      ["ㄨ", "烏", "五", "ㄨˇ", "5️⃣", "嘴唇嘟圓往前"],
      ["ㄩ", "迂", "魚", "ㄩˊ", "🐟", "嘴唇嘟圓，舌頭的位置和ㄧ一樣"],
      ["ㄚ", "啊", "八", "ㄅㄚ", "8️⃣", "嘴巴張大"],
      ["ㄛ", "喔", "婆", "ㄆㄛˊ", "👵", "嘴巴圓圓的"],
      ["ㄜ", "鵝", "鵝", "ㄜˊ", "🦢", "嘴巴半開，嘴唇不要圓"],
      ["ㄝ", "ㄝ", "葉", "ㄧㄝˋ", "🍃", "嘴巴半開、嘴角稍微拉開"],
      ["ㄞ", "哀", "愛", "ㄞˋ", "❤️", "從ㄚ滑到ㄧ"],
      ["ㄟ", "欸", "黑", "ㄏㄟ", "⚫", "從ㄝ滑到ㄧ"],
      ["ㄠ", "凹", "好", "ㄏㄠˇ", "👍", "從ㄚ滑到ㄨ"],
      ["ㄡ", "歐", "手", "ㄕㄡˇ", "✋", "從ㄛ滑到ㄨ"],
      ["ㄢ", "安", "山", "ㄕㄢ", "⛰️", "收尾時舌尖頂上排牙齦（前鼻音）"],
      ["ㄣ", "恩", "人", "ㄖㄣˊ", "🧑", "收尾時舌尖頂上排牙齦（前鼻音）"],
      ["ㄤ", "骯", "糖", "ㄊㄤˊ", "🍬", "收尾時舌根往後收（後鼻音）"],
      ["ㄥ", "ㄥ", "風", "ㄈㄥ", "🌬️", "收尾時舌根往後收，用鼻子出聲（後鼻音）"],
      ["ㄦ", "兒", "耳", "ㄦˇ", "👂", "舌頭往後捲"]
    ],
    "ladders": {
      "ㄅㄚ": ["八", "拔", "把", "爸"], "ㄇㄚ": ["媽", "麻", "馬", "罵"], "ㄉㄚ": ["搭", "達", "打", "大"],
      "ㄊㄤ": ["湯", "糖", "躺", "燙"], "ㄈㄟ": ["飛", "肥", "匪", "費"], "ㄇㄠ": ["貓", "毛", null, "帽"],
      "ㄒㄧ": ["西", "席", "洗", "細"], "ㄍㄜ": ["哥", "格", null, "個"],
      "ㄏㄨㄢ": ["歡", "環", "緩", "換"], "ㄏㄨㄚ": ["花", "滑", null, "話"], "ㄐㄧㄚ": ["家", null, "甲", "價"],
      "ㄒㄧㄠ": ["消", null, "小", "笑"], "ㄉㄨㄛ": ["多", "奪", "朵", "剁"], "ㄊㄧㄢ": ["天", "田", "舔", null],
      "ㄐㄧㄠ": ["交", null, "腳", "叫"], "ㄏㄨㄛ": [null, "活", "火", "貨"]
    },
    "neutral": [["媽媽", "ㄇㄚ ˙ㄇㄚ"], ["桌子", "ㄓㄨㄛ ˙ㄗ"], ["椅子", "ㄧˇ ˙ㄗ"], ["哥哥", "ㄍㄜ ˙ㄍㄜ"]],
    "pairs": {
      "zh": [["詩人", "ㄕ ㄖㄣˊ", "私人", "ㄙ ㄖㄣˊ"], ["主力", "ㄓㄨˇ ㄌㄧˋ", "阻力", "ㄗㄨˇ ㄌㄧˋ"], ["支援", "ㄓ ㄩㄢˊ", "資源", "ㄗ ㄩㄢˊ"],
        ["推遲", "ㄊㄨㄟ ㄔˊ", "推辭", "ㄊㄨㄟ ㄘˊ"], ["商業", "ㄕㄤ ㄧㄝˋ", "桑葉", "ㄙㄤ ㄧㄝˋ"], ["山腳", "ㄕㄢ ㄐㄧㄠˇ", "三角", "ㄙㄢ ㄐㄧㄠˇ"],
        ["摘花", "ㄓㄞ ㄏㄨㄚ", "栽花", "ㄗㄞ ㄏㄨㄚ"], ["初步", "ㄔㄨ ㄅㄨˋ", "粗布", "ㄘㄨ ㄅㄨˋ"]],
      "en": [["金魚", "ㄐㄧㄣ ㄩˊ", "鯨魚", "ㄐㄧㄥ ㄩˊ"], ["人參", "ㄖㄣˊ ㄕㄣ", "人生", "ㄖㄣˊ ㄕㄥ", "人深"], ["陳舊", "ㄔㄣˊ ㄐㄧㄡˋ", "成就", "ㄔㄥˊ ㄐㄧㄡˋ"],
        ["親生", "ㄑㄧㄣ ㄕㄥ", "輕生", "ㄑㄧㄥ ㄕㄥ"], ["不信", "ㄅㄨˋ ㄒㄧㄣˋ", "不幸", "ㄅㄨˋ ㄒㄧㄥˋ"], ["頻繁", "ㄆㄧㄣˊ ㄈㄢˊ", "平凡", "ㄆㄧㄥˊ ㄈㄢˊ"]],
      "fh": [["發生", "ㄈㄚ ㄕㄥ", "花生", "ㄏㄨㄚ ㄕㄥ"], ["幅度", "ㄈㄨˊ ㄉㄨˋ", "弧度", "ㄏㄨˊ ㄉㄨˋ"], ["防空", "ㄈㄤˊ ㄎㄨㄥ", "航空", "ㄏㄤˊ ㄎㄨㄥ"],
        ["南部", "ㄋㄢˊ ㄅㄨˋ", "藍布", "ㄌㄢˊ ㄅㄨˋ"], ["無奈", "ㄨˊ ㄋㄞˋ", "無賴", "ㄨˊ ㄌㄞˋ"], ["女客", "ㄋㄩˇ ㄎㄜˋ", "旅客", "ㄌㄩˇ ㄎㄜˋ"],
        ["年代", "ㄋㄧㄢˊ ㄉㄞˋ", "連帶", "ㄌㄧㄢˊ ㄉㄞˋ"]]
    },
    "tricky": [
      ["暫時", "ㄓㄢˋ ㄕˊ", "ㄗㄢˋ ㄕˊ", "站時", "暫念ㄓㄢˋ，要捲舌"],
      ["星期", "ㄒㄧㄥ ㄑㄧˊ", "ㄒㄧㄥ ㄑㄧ", "星奇", "期念第二聲ㄑㄧˊ"],
      ["期待", "ㄑㄧˊ ㄉㄞˋ", "ㄑㄧ ㄉㄞˋ", "奇待", "期念第二聲ㄑㄧˊ"],
      ["企鵝", "ㄑㄧˋ ㄜˊ", "ㄑㄧˇ ㄜˊ", "氣鵝", "企念第四聲ㄑㄧˋ"],
      ["微笑", "ㄨㄟˊ ㄒㄧㄠˋ", "ㄨㄟ ㄒㄧㄠˋ", "圍笑", "微念第二聲ㄨㄟˊ"],
      ["曝光", "ㄆㄨˋ ㄍㄨㄤ", "ㄅㄠˋ ㄍㄨㄤ", "瀑光", "曝念ㄆㄨˋ"],
      ["休息", "ㄒㄧㄡ ㄒㄧˊ", "ㄒㄧㄡ ㄒㄧ", "休席", "息念第二聲ㄒㄧˊ"],
      ["綜合", "ㄗㄨㄥˋ ㄏㄜˊ", "ㄗㄨㄥ ㄏㄜˊ", "縱合", "綜念第四聲ㄗㄨㄥˋ"],
      ["寧願", "ㄋㄧㄥˊ ㄩㄢˋ", "ㄋㄧㄥˋ ㄩㄢˋ", "凝願", "寧願的「寧」念ㄋㄧㄥˊ，第二聲（ㄋㄧㄥˋ 只用在姓）"],
      ["垃圾", "ㄌㄜˋ ㄙㄜˋ", "ㄌㄚ ㄐㄧ", "樂色", "垃圾念ㄌㄜˋ ㄙㄜˋ（教育部辭典）"],
      ["法國", "ㄈㄚˇ ㄍㄨㄛˊ", "ㄈㄚˋ ㄍㄨㄛˊ", "法國", "法念第三聲ㄈㄚˇ"]
    ],
    "twisters": [
      ["紙上有字，字在紙上；早上找紙，紙上找字。", "練ㄓ和ㄗ"],
      ["三十三棵桑樹，山上四十四隻松鼠。", "練ㄕ和ㄙ"],
      ["陳先生請林先生，林先生請陳先生。", "練ㄣ和ㄥ"],
      ["黃花紅花粉紅花，飛到花房放好花。", "練ㄈ和ㄏ"],
      ["奶奶拿籃子，籃子裝牛奶；牛奶流下來，奶奶好無奈。", "練ㄋ和ㄌ"]
    ],
    "lessons": [
      {"id": "s1", "seg": "a", "title": "ㄅㄆㄇㄈ ㄉㄊㄋㄌ", "kind": "sym", "syms": "ㄅㄆㄇㄈㄉㄊㄋㄌ"},
      {"id": "s2", "seg": "a", "title": "ㄍㄎㄏ ㄐㄑㄒ", "kind": "sym", "syms": "ㄍㄎㄏㄐㄑㄒ"},
      {"id": "s3", "seg": "a", "title": "ㄓㄔㄕㄖ ㄗㄘㄙ", "kind": "sym", "syms": "ㄓㄔㄕㄖㄗㄘㄙ"},
      {"id": "s4", "seg": "a", "title": "ㄧㄨㄩ ㄚㄛㄜㄝ", "kind": "sym", "syms": "ㄧㄨㄩㄚㄛㄜㄝ"},
      {"id": "s5", "seg": "a", "title": "ㄞㄟㄠㄡ ㄢㄣㄤㄥㄦ", "kind": "sym", "syms": "ㄞㄟㄠㄡㄢㄣㄤㄥㄦ"},
      {"id": "t1", "seg": "b", "title": "四個聲調＋輕聲", "kind": "tone"},
      {"id": "b2", "seg": "b", "title": "拼音：兩拼", "kind": "blend", "sy": ["ㄅㄚ", "ㄇㄚ", "ㄉㄚ", "ㄊㄤ", "ㄈㄟ", "ㄇㄠ", "ㄒㄧ", "ㄍㄜ"]},
      {"id": "b3", "seg": "b", "title": "拼音：三拼", "kind": "blend", "sy": ["ㄏㄨㄢ", "ㄏㄨㄚ", "ㄐㄧㄚ", "ㄒㄧㄠ", "ㄉㄨㄛ", "ㄊㄧㄢ", "ㄐㄧㄠ", "ㄏㄨㄛ"]},
      {"id": "p1", "seg": "c", "title": "捲舌和不捲舌", "kind": "pair", "set": "zh", "hint": "ㄓㄔㄕㄖ 舌尖要往上捲；ㄗㄘㄙ 舌尖平平的。念錯意思就不一樣！"},
      {"id": "p2", "seg": "c", "title": "ㄣ 和 ㄥ", "kind": "pair", "set": "en", "hint": "ㄣ 收尾舌尖頂上排牙齦（前鼻音）；ㄥ 收尾舌根往後收（後鼻音）。"},
      {"id": "p3", "seg": "c", "title": "ㄈ和ㄏ、ㄋ和ㄌ", "kind": "pair", "set": "fh", "hint": "ㄈ 要牙齒碰下唇，ㄏ 是從喉嚨吐氣；ㄋ 從鼻子出聲，ㄌ 從舌頭兩邊出聲（可以捏住鼻子試試看）。"},
      {"id": "w1", "seg": "d", "title": "常念錯的字", "kind": "tricky", "hint": "這些字很多人念錯。讀音依教育部《重編國語辭典修訂本》。"},
      {"id": "r1", "seg": "d", "title": "繞口令", "kind": "twist", "hint": "先慢慢念清楚，再越念越快。念不清楚的地方，回去前面那一課再聽一次。練習會複習前面的對比詞。"}
    ]
  };
  /*END*/

  /* ================= 資料整理 ================= */
  var TONE_MARK = ['', 'ˊ', 'ˇ', 'ˋ'];
  var TONE_NAME = ['一聲', '二聲', '三聲', '四聲', '輕聲'];
  var SYM = {}; DATA.syms.forEach(function (s) { SYM[s[0]] = { sym: s[0], say: s[1], w: s[2], zy: s[3], em: s[4], tip: s[5] }; });
  var GROUPS = ['ㄅㄆㄇㄈ', 'ㄉㄊㄋㄌ', 'ㄍㄎㄏ', 'ㄐㄑㄒ', 'ㄓㄔㄕㄖ', 'ㄗㄘㄙ', 'ㄧㄨㄩ', 'ㄚㄛㄜㄝ', 'ㄞㄟㄠㄡ', 'ㄢㄣㄤㄥㄦ'];
  var CROSS = { 'ㄓ': 'ㄗ', 'ㄗ': 'ㄓ', 'ㄔ': 'ㄘ', 'ㄘ': 'ㄔ', 'ㄕ': 'ㄙ', 'ㄙ': 'ㄕ', 'ㄈ': 'ㄏ', 'ㄏ': 'ㄈ', 'ㄋ': 'ㄌ', 'ㄌ': 'ㄋ', 'ㄣ': 'ㄥ', 'ㄥ': 'ㄣ', 'ㄢ': 'ㄤ', 'ㄤ': 'ㄢ' };
  function confOf(s) {
    var g = GROUPS.filter(function (x) { return x.indexOf(s) >= 0; })[0] || '';
    var o = g.split('').filter(function (x) { return x !== s; });
    if (CROSS[s]) o.unshift(CROSS[s]);
    return uniq(o);
  }
  var SEGS = [
    { id: 'a', name: '注音符號', icon: 'ㄅ', desc: '37 個注音符號：嘴巴、舌頭怎麼擺' },
    { id: 'b', name: '聲調與拼音', icon: '🎵', desc: '四聲、輕聲，兩拼和三拼' },
    { id: 'c', name: '正音對比', icon: '👂', desc: '捲舌、ㄣㄥ、ㄈㄏ、ㄋㄌ，念錯意思就不同' },
    { id: 'd', name: '生活正音', icon: '🗣️', desc: '常念錯的字、繞口令' }
  ];
  var LESSONS = DATA.lessons, LBYID = {};
  LESSONS.forEach(function (l, i) { l.idx = i; l.no = i + 1; LBYID[l.id] = l; });

  /* ================= 小工具 ================= */
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function uniq(a) { var o = [], s = {}; a.forEach(function (x) { if (!s[x]) { s[x] = 1; o.push(x); } }); return o; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
  // 音檔檔名：z_ + 每個字的 Unicode 16 進位（和 make_zhengyin_audio.py 一樣）
  function akey(t) { var o = []; for (var i = 0; i < t.length; i++) o.push(t.charCodeAt(i).toString(16)); return 'z_' + o.join('_'); }
  function toneOf(syl) { if (syl.charAt(0) === '˙') return 4; var m = 'ˊˇˋ'.indexOf(syl.slice(-1)); return m < 0 ? 0 : m + 1; }
  function baseOf(syl) { return syl.replace(/^˙/, '').replace(/[ˊˇˋ]$/, ''); }
  function withTone(base, t) { return t === 4 ? '˙' + base : base + TONE_MARK[t]; }
  function validSyl(s) { return /^˙?[ㄅ-ㄙ]?[ㄧㄨㄩ]?[ㄚ-ㄦ]?[ˊˇˋ]?$/.test(s) && baseOf(s).length > 0 && !(s.charAt(0) === '˙' && /[ˊˇˋ]$/.test(s)); }
  // 一個拼音的組成：聲母、介音、韻母
  function parts(base) { var m = base.match(/^([ㄅ-ㄙ]?)([ㄧㄨㄩ]?)([ㄚ-ㄦ]?)$/); return m ? [m[1], m[2], m[3]].filter(Boolean) : [base]; }
  function zyHtml(zy) { return '<span class="zy">' + esc(zy) + '</span>'; }

  /* ================= 出題 ================= */
  function opt(v, label, cls) { return { v: v, label: label, cls: cls || '' }; }
  function qSym(l, s) { // 聽音選注音
    var pool = confOf(s).concat(l.syms.split('')).filter(function (x) { return x !== s; });
    return { type: 'sym', tag: '聽音選注音', prompt: '聽一聽，這是哪一個注音？', play: SYM[s].say, ans: s,
      opts: shuffle([s].concat(shuffle(uniq(pool)).slice(0, 3))).map(function (x) { return opt(x, x, 'zy big'); }) };
  }
  function fakeZy(zy, s) { // 把注音裡的某個符號換成容易混的
    var out = [];
    confOf(s).forEach(function (c) { var f = zy.replace(s, c); if (f !== zy && out.indexOf(f) < 0 && f.split(' ').every(validSyl)) out.push(f); });
    return out;
  }
  function qSymWord(l, s, listen) { // 看（聽）例字選注音
    var x = SYM[s], fk = shuffle(fakeZy(x.zy, s)).slice(0, 3);
    return { type: listen ? 'hearzy' : 'wordzy', tag: listen ? '聽字選注音' : '看字選注音', prompt: listen ? '聽一聽，這個字的注音是哪一個？' : '這個字的注音是哪一個？',
      word: listen ? '' : x.w, em: x.em, play: listen ? x.w : '', after: x.w, ans: x.zy,
      opts: shuffle([x.zy].concat(fk)).map(function (z) { return opt(z, z, 'zy'); }) };
  }
  function ladderItems(sys) {
    var o = [];
    sys.forEach(function (b) { (DATA.ladders[b] || []).forEach(function (c, t) { if (c) o.push({ c: c, base: b, t: t }); }); });
    return o;
  }
  function qTone(it) { // 聽字選聲調
    return { type: 'tone', tag: '聽字選聲調', prompt: '聽一聽，這個字是第幾聲？', play: it.c, after: it.c, ans: String(it.t), show: it.c,
      opts: [0, 1, 2, 3].map(function (t) { return opt(String(t), TONE_NAME[t] + ' ' + withTone(it.base, t), 'zy'); }) };
  }
  function qZyChar(it) { // 看注音選字
    var lad = DATA.ladders[it.base], others = lad.filter(function (c, t) { return c && t !== it.t; });
    return { type: 'zychar', tag: '看注音選字', prompt: '這個注音是哪一個字？', zy: withTone(it.base, it.t), after: it.c, ans: it.c,
      opts: shuffle([it.c].concat(others)).map(function (c) { return opt(c, c, 'han'); }) };
  }
  function qPair(p, which) { // 聽音選詞
    var w = which ? p[2] : p[0];
    return { type: 'pair', tag: '聽音選詞', prompt: '聽一聽，老師念的是哪一個？', play: which ? (p[5] || p[2]) : (p[4] || p[0]), after: which ? (p[5] || p[2]) : (p[4] || p[0]), ans: w,
      opts: shuffle([opt(p[0], p[0], 'han', p[1]), opt(p[2], p[2], 'han', p[3])].map(function (o, i) { o.zy = i ? p[3] : p[1]; return o; })) };
  }
  function qTricky(t) { // 看詞選正確讀音
    return { type: 'tricky', tag: '選正確讀音', prompt: '上面這個詞的正確讀音是哪一個？', word: t[0], after: t[3], ans: t[1], note: t[4],
      opts: shuffle([opt(t[1], t[1], 'zy'), opt(t[2], t[2], 'zy')]) };
  }
  function buildQuiz(l) {
    var qs = [], i;
    if (l.kind === 'sym') {
      var ss = shuffle(l.syms.split(''));
      for (i = 0; i < 4; i++) qs.push(qSym(l, ss[i % ss.length]));
      var ws = ss.filter(function (s) { return fakeZy(SYM[s].zy, s).length >= 2; });
      for (i = 0; i < 6; i++) qs.push(qSymWord(l, ws[(i + 4) % ws.length], i >= 3));
    } else if (l.kind === 'tone') {
      shuffle(ladderItems(Object.keys(DATA.ladders))).slice(0, 10).forEach(function (it) { qs.push(qTone(it)); });
    } else if (l.kind === 'blend') {
      var its = shuffle(ladderItems(l.sy));
      for (i = 0; i < 5; i++) qs.push(qZyChar(its[i]));
      for (i = 5; i < 10; i++) qs.push(qTone(its[i]));
    } else if (l.kind === 'pair' || l.kind === 'twist') {
      var ps = l.kind === 'pair' ? DATA.pairs[l.set] : DATA.pairs.zh.concat(DATA.pairs.en, DATA.pairs.fh);
      var all = [];
      ps.forEach(function (p) { all.push([p, 0]); all.push([p, 1]); });
      shuffle(all).slice(0, 10).forEach(function (x) { qs.push(qPair(x[0], x[1])); });
    } else if (l.kind === 'tricky') {
      shuffle(DATA.tricky).slice(0, 10).forEach(function (t) { qs.push(qTricky(t)); });
    }
    return shuffle(qs);
  }

  // 這課所有要念的文字（音檔清單／自我檢查用）
  function allSay() {
    var o = [];
    DATA.syms.forEach(function (s) { o.push(s[1], s[2]); });
    Object.keys(DATA.ladders).forEach(function (b) { DATA.ladders[b].forEach(function (c) { if (c) o.push(c); }); });
    DATA.neutral.forEach(function (n) { o.push(n[0]); });
    Object.keys(DATA.pairs).forEach(function (k) { DATA.pairs[k].forEach(function (p) { o.push(p[4] || p[0], p[5] || p[2]); }); });
    DATA.tricky.forEach(function (t) { o.push(t[3]); });
    DATA.twisters.forEach(function (t) { o.push(t[0]); });
    return uniq(o);
  }

  /* ================= 自我檢查（測試頁用） ================= */
  function selfCheck(rounds) {
    var err = [];
    DATA.syms.forEach(function (s) {
      s[3].split(' ').forEach(function (y) { if (!validSyl(y)) err.push('注音格式不對：' + s[2] + ' ' + s[3]); });
      if (s[3].indexOf(s[0]) < 0) err.push('例字注音沒有這個符號：' + s[0] + ' ' + s[2]);
      if (s[2].length !== s[3].split(' ').length) err.push('字數和注音數不同：' + s[2]);
    });
    if (DATA.syms.length !== 37) err.push('注音符號不是 37 個：' + DATA.syms.length);
    LESSONS.forEach(function (l) { if (l.syms) l.syms.split('').forEach(function (s) { if (!SYM[s]) err.push(l.id + ' 沒有這個符號 ' + s); }); });
    var sc = {}; LESSONS.forEach(function (l) { if (l.syms) l.syms.split('').forEach(function (s) { sc[s] = (sc[s] || 0) + 1; }); });
    DATA.syms.forEach(function (s) { if (sc[s[0]] !== 1) err.push('符號沒有剛好出現在一課：' + s[0]); });
    Object.keys(DATA.ladders).forEach(function (b) {
      if (!validSyl(b)) err.push('拼音格式不對：' + b);
      if (DATA.ladders[b].filter(Boolean).length < 3) err.push('四聲字太少：' + b);
    });
    LESSONS.forEach(function (l) { (l.sy || []).forEach(function (b) { if (!DATA.ladders[b]) err.push(l.id + ' 沒有四聲字 ' + b); var n = parts(b).length; if ((l.id === 'b2' && n !== 2) || (l.id === 'b3' && n !== 3)) err.push(l.id + ' 拼數不對 ' + b); }); });
    Object.keys(DATA.pairs).forEach(function (k) {
      DATA.pairs[k].forEach(function (p) {
        [p[1], p[3]].forEach(function (z) { z.split(' ').forEach(function (y) { if (!validSyl(y)) err.push('對比注音格式：' + p[0] + ' ' + z); }); });
        if (p[1] === p[3]) err.push('對比兩個詞注音一樣：' + p[0]);
        if (p[0].length !== p[1].split(' ').length || p[2].length !== p[3].split(' ').length) err.push('對比字數和注音數不同：' + p[0]);
      });
    });
    DATA.tricky.forEach(function (t) {
      [t[1], t[2]].forEach(function (z) { z.split(' ').forEach(function (y) { if (!validSyl(y)) err.push('常錯字注音格式：' + t[0] + ' ' + z); }); });
      if (t[1] === t[2]) err.push('常錯字對錯一樣：' + t[0]);
      if (t[3].length !== t[0].length) err.push('常錯字的同音字長度不同：' + t[0]);
    });
    LESSONS.forEach(function (l) {
      for (var r = 0; r < rounds; r++) {
        var qs = buildQuiz(l);
        if (qs.length !== 10) err.push(l.id + ' 題數 ' + qs.length);
        qs.forEach(function (q) {
          var vs = q.opts.map(function (o) { return o.v; });
          if (uniq(vs).length !== vs.length) err.push(l.id + ' ' + q.type + ' 選項重複 ' + vs.join(','));
          if (vs.indexOf(q.ans) < 0) err.push(l.id + ' ' + q.type + ' 正解不在選項');
          if (vs.length < 2 || (q.type !== 'pair' && q.type !== 'tricky' && vs.length < 3)) err.push(l.id + ' ' + q.type + ' 選項太少 ' + vs.join(','));
        });
      }
    });
    return { errors: uniq(err), lessons: LESSONS.length, audio: allSay().length };
  }

  /* ================= 樣式 ================= */
  var CSS = '' +
    '.cfx-zy{--zy-hot:#D2553F;--zy-sea:#1A86A8;--zy-sun:#FFB703;--zy-good:#2E9E5B;--zy-bad:#D9483B;max-width:960px;margin:0 auto;color:var(--ink);overflow-wrap:break-word;-webkit-tap-highlight-color:transparent}' +
    '.cfx-zy *{box-sizing:border-box}' +
    '.cfx-zy .zy{font-family:"Microsoft JhengHei","Noto Sans TC","PingFang TC",sans-serif;letter-spacing:1px}' +
    '.cfx-zy .zy-card{background:var(--paper,#fff);border:2px solid var(--line);border-radius:var(--r-l,22px);padding:14px;box-shadow:var(--shadow,0 4px 14px rgba(0,0,0,.08));margin-bottom:14px}' +
    '.cfx-zy .zy-sub{color:var(--muted);font-size:14px;font-weight:700;margin:0 0 8px;line-height:1.55}' +
    '.cfx-zy .btn{min-height:46px;touch-action:manipulation}' +
    '.cfx-zy .zy-sum{display:flex;gap:12px;align-items:center;flex-wrap:wrap}.cfx-zy .zy-sum .t{flex:1;min-width:180px;font-weight:900;font-size:17px}' +
    '.cfx-zy .zy-sum small{display:block;color:var(--muted);font-size:13px;font-weight:700}' +
    '.cfx-zy .zy-bar{height:12px;border-radius:999px;background:var(--line);overflow:hidden;margin-top:6px}.cfx-zy .zy-bar i{display:block;height:100%;background:linear-gradient(90deg,#F2A38F,var(--zy-hot));border-radius:999px}' +
    '.cfx-zy .zy-seg h4{margin:0;font-size:18px;font-weight:900;display:flex;gap:8px;align-items:center}.cfx-zy .zy-seg h4 .n{margin-left:auto;font-size:13px;color:var(--muted)}' +
    '.cfx-zy .zy-seg p{margin:2px 0 10px;color:var(--muted);font-size:13.5px;font-weight:700}' +
    '.cfx-zy .zy-lessons{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px}' +
    '@media (max-width:380px){.cfx-zy .zy-lessons{grid-template-columns:1fr 1fr;gap:8px}}' +
    '.cfx-zy .zy-ls{position:relative;min-height:84px;border-radius:16px;border:2px solid var(--line);background:var(--paper2,#f6fbf9);font:inherit;color:var(--ink);cursor:pointer;padding:10px 8px 8px;text-align:center;box-shadow:0 3px 0 var(--line);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;touch-action:manipulation}' +
    '.cfx-zy .zy-ls b{font-size:17px;font-weight:900;line-height:1.3}.cfx-zy .zy-ls small{font-size:12px;font-weight:700;color:var(--muted)}' +
    '.cfx-zy .zy-ls.done{border-color:var(--zy-good)}.cfx-zy .zy-ls.next{border-color:var(--zy-hot);box-shadow:0 3px 0 var(--zy-hot)}' +
    '.cfx-zy .zy-ls .tag{position:absolute;top:-9px;right:6px;font-size:11px;font-weight:900;padding:1px 8px;border-radius:999px;background:var(--zy-hot);color:#fff}.cfx-zy .zy-ls.done .tag{background:var(--zy-good)}' +
    '.cfx-zy .zy-ls .st{color:var(--zy-sun);font-size:13px;letter-spacing:1px}' +
    '.cfx-zy .zy-head{display:flex;gap:8px;align-items:center;margin-bottom:10px;flex-wrap:wrap}.cfx-zy .zy-head .nm{flex:1;min-width:150px;font-weight:900;font-size:17px}' +
    '.cfx-zy .zy-head .nm small{display:block;color:var(--muted);font-size:12.5px;font-weight:700}' +
    '.cfx-zy .zy-tabs{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-bottom:12px}' +
    '.cfx-zy .zy-tabs button{min-height:48px;border-radius:14px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;font-weight:900;font-size:15.5px;color:var(--ink);cursor:pointer;touch-action:manipulation}' +
    '.cfx-zy .zy-tabs button[aria-selected="true"]{background:var(--ink);color:var(--bg,#fff);border-color:var(--ink)}' +
    '.cfx-zy .zy-hw{background:#FFF3C4;border:2px solid var(--zy-sun);border-radius:14px;padding:8px 12px;font-weight:800;margin-bottom:10px}' +
    '.cfx-zy .zy-syms{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}' +
    '.cfx-zy .zy-sym{border:2px solid var(--line);border-radius:18px;padding:10px;background:var(--paper2,#f6fbf9);display:flex;flex-direction:column;gap:8px}' +
    '.cfx-zy .zy-sym .top{display:flex;align-items:center;gap:10px}' +
    '.cfx-zy .zy-sym .S{font-size:46px;font-weight:900;line-height:1;color:var(--zy-hot);min-width:76px;min-height:72px}' +
    '.cfx-zy .zy-sym .tip{flex:1;font-size:13.5px;font-weight:700;color:var(--muted);line-height:1.5}' +
    '.cfx-zy .zy-w{display:flex;align-items:center;gap:8px;min-height:52px;border-radius:12px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;color:var(--ink);cursor:pointer;padding:4px 10px;text-align:left;touch-action:manipulation;width:100%}' +
    '.cfx-zy .zy-w .em{font-size:24px;width:30px;text-align:center;flex:none}.cfx-zy .zy-w .hz{font-size:22px;font-weight:900}' +
    '.cfx-zy .zy-w .zy{font-size:18px;color:var(--zy-sea);font-weight:800}.cfx-zy .zy-w .sp{margin-left:auto;font-size:13px;font-weight:800;color:var(--muted);white-space:nowrap}' +
    '.cfx-zy .zy-list{display:flex;flex-direction:column;gap:8px}' +
    '.cfx-zy .zy-pr{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center}.cfx-zy .zy-pr .vs{font-weight:900;color:var(--muted)}' +
    '.cfx-zy .zy-note{font-size:13px;color:var(--muted);font-weight:700;margin:10px 0 0;line-height:1.55}' +
    '.cfx-zy .zy-row{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin-top:12px}.cfx-zy .zy-row .btn{flex:1;min-width:130px}' +
    '.cfx-zy .zy-pick{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px}' +
    '.cfx-zy .zy-pick button{min-height:46px;min-width:56px;padding:4px 12px;border-radius:999px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;font-weight:900;font-size:19px;color:var(--ink);cursor:pointer;touch-action:manipulation}' +
    '.cfx-zy .zy-pick button[aria-pressed="true"]{border-color:var(--zy-sea);background:color-mix(in srgb,var(--zy-sea) 14%,var(--paper,#fff))}' +
    '.cfx-zy .zy-stage{min-height:200px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;border:3px dashed var(--line);border-radius:22px;padding:14px 6px;background:var(--paper2,#f6fbf9)}' +
    '.cfx-zy .zy-cap{min-height:26px;font-weight:900;font-size:17px;color:var(--zy-sea);text-align:center}' +
    '.cfx-zy .zy-tiles{display:flex;gap:8px;justify-content:center;align-items:center;flex-wrap:wrap}' +
    '.cfx-zy .zy-tile{min-width:60px;height:70px;padding:0 8px;border-radius:14px;border:3px solid var(--line);background:var(--paper,#fff);display:flex;align-items:center;justify-content:center;font-size:40px;font-weight:900;color:var(--muted);transition:transform .2s,background .2s,color .2s}' +
    '.cfx-zy .zy-tile.on{background:var(--zy-hot);border-color:var(--zy-hot);color:#fff;transform:translateY(-6px)}.cfx-zy .zy-tile.lit{color:var(--ink);border-color:var(--zy-sun);background:#FFF6DA}' +
    '.cfx-zy .zy-plus{font-size:26px;font-weight:900;color:var(--muted)}' +
    '.cfx-zy .zy-lad{display:flex;gap:8px;justify-content:center;flex-wrap:wrap}' +
    '.cfx-zy .zy-lad span{min-width:64px;padding:6px 8px;border-radius:14px;border:2px solid var(--line);background:var(--paper,#fff);text-align:center;font-weight:900;font-size:26px;line-height:1.15;transition:background .2s}' +
    '.cfx-zy .zy-lad span small{display:block;font-size:14px;color:var(--zy-sea)}.cfx-zy .zy-lad span.on{background:#FFF6DA;border-color:var(--zy-sun)}.cfx-zy .zy-lad span.no{opacity:.35}' +
    '.cfx-zy.rm .zy-tile{transition:none}.cfx-zy.rm .zy-tile.on{transform:none}' +
    '.cfx-zy .zy-tw{font-size:22px;font-weight:900;line-height:1.7}' +
    '.cfx-zy .zy-prog{display:flex;align-items:center;gap:8px;margin-bottom:10px;font-weight:900}' +
    '.cfx-zy .zy-dots{display:flex;gap:4px;flex:1;flex-wrap:wrap}.cfx-zy .zy-dots i{width:14px;height:14px;border-radius:50%;background:var(--line)}' +
    '.cfx-zy .zy-dots i.ok{background:var(--zy-good)}.cfx-zy .zy-dots i.bad{background:var(--zy-bad)}.cfx-zy .zy-dots i.cur{outline:3px solid var(--zy-sea);outline-offset:1px}' +
    '.cfx-zy .zy-q{text-align:center}' +
    '.cfx-zy .zy-q .tg{display:inline-block;font-size:12.5px;font-weight:900;padding:2px 10px;border-radius:999px;background:color-mix(in srgb,var(--zy-hot) 14%,var(--paper,#fff));color:var(--zy-hot)}' +
    '.cfx-zy .zy-q .pr{font-size:18px;font-weight:900;margin:6px 0 10px}' +
    '.cfx-zy .zy-q .vis{display:flex;align-items:center;justify-content:center;gap:12px;min-height:84px;margin-bottom:10px;flex-wrap:wrap}' +
    '.cfx-zy .zy-q .emo{font-size:56px;line-height:1}.cfx-zy .zy-q .qw{font-size:clamp(40px,12vw,60px);font-weight:900}' +
    '.cfx-zy .zy-q .qz{font-size:clamp(38px,11vw,54px);font-weight:900;color:var(--zy-sea);padding:2px 16px;border:3px solid var(--zy-sea);border-radius:18px;background:var(--paper,#fff)}' +
    '.cfx-zy .zy-say{width:72px;height:72px;border-radius:50%;border:3px solid var(--zy-sea);background:var(--paper,#fff);font-size:32px;cursor:pointer;box-shadow:0 4px 0 var(--zy-sea);touch-action:manipulation}' +
    '.cfx-zy .zy-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px;max-width:560px;margin:0 auto}' +
    '.cfx-zy .zy-opt{min-height:64px;border-radius:16px;border:2px solid var(--line);background:var(--paper,#fff);font:inherit;font-weight:900;font-size:22px;color:var(--ink);cursor:pointer;box-shadow:0 4px 0 var(--line);touch-action:manipulation;padding:6px;line-height:1.25}' +
    '.cfx-zy .zy-opt.big{font-size:34px}.cfx-zy .zy-opt.han{font-size:28px}.cfx-zy .zy-opt small{display:block;font-size:15px;color:var(--zy-sea)}' +
    '.cfx-zy .zy-opt.ok{background:var(--zy-good);border-color:var(--zy-good);color:#fff}.cfx-zy .zy-opt.bad{background:var(--zy-bad);border-color:var(--zy-bad);color:#fff}' +
    '.cfx-zy .zy-opt.ok small,.cfx-zy .zy-opt.bad small{color:#fff}' +
    '.cfx-zy .zy-fb{min-height:30px;font-weight:900;font-size:17px;margin:12px 0 0;text-align:center}.cfx-zy .zy-fb.ok{color:var(--zy-good)}.cfx-zy .zy-fb.bad{color:var(--zy-bad)}' +
    '.cfx-zy .zy-res{text-align:center}.cfx-zy .zy-res .big{font-size:52px;font-weight:900;line-height:1.1}' +
    '.cfx-zy .zy-res .stars{font-size:38px;letter-spacing:4px;color:var(--zy-sun)}.cfx-zy .zy-res .stars .off{color:var(--line)}.cfx-zy .zy-res .msg{font-weight:800;margin:6px 0}' +
    '.cfx-zy .zy-miss{text-align:left;max-width:520px;margin:10px auto 0;padding-left:20px}.cfx-zy .zy-miss li{margin:4px 0;font-weight:700}';

  /* ================= 介面 ================= */
  var AUDIO_BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + 'zhengyin_audio/';

  function render(el, api) {
    api = api || {};
    var rm = !!api.reducedMotion;
    var store = function (k) { try { return api.store ? api.store(k) : null; } catch (e) { return null; } };
    var storeSet = function (k, v) { try { if (api.storeSet) api.storeSet(k, v); } catch (e) {} };
    var beep = function (ok) { try { if (api.beep) api.beep(ok); } catch (e) {} };
    // 一、二年級開注音時，說明文字加注音（題目裡的答案字詞一律用 esc，不加注音，免得看到答案）
    var Z = function (t) { try { return api.Z ? api.Z(t) : esc(t); } catch (e) { return esc(t); } };
    var style = document.createElement('style'); style.textContent = CSS;
    var root = document.createElement('div'); root.className = 'cfx-zy' + (rm ? ' rm' : '');
    el.appendChild(style); el.appendChild(root);

    var timers = [], runId = 0, CLIPS = {}, playing = null;
    function later(fn, ms) { var t = setTimeout(fn, ms); timers.push(t); return t; }
    function wait(ms) { return new Promise(function (ok) { later(ok, ms); }); }
    function stopAll() { runId++; timers.forEach(clearTimeout); timers = []; stopClip(); try { if (api.stopSpeak) api.stopSpeak(); } catch (e) {} }
    function clip(t) { var n = akey(t); if (!CLIPS[n]) { var a = new Audio(AUDIO_BASE + n + '.mp3'); a.preload = 'auto'; CLIPS[n] = a; } return CLIPS[n]; }
    function stopClip() { if (playing) playing.end('stop'); }
    // 播一段（文字 → 音檔）；播不出來才用瀏覽器語音
    function sayT(t) {
      return new Promise(function (ok) {
        if (!t || !root.isConnected) return ok('stop');
        stopClip();
        var a = clip(t), done = false, tm;
        function end(r) {
          if (done) return; done = true; clearTimeout(tm); a.onended = a.onerror = null;
          if (playing && playing.a === a) playing = null;
          if (r === 'stop') { try { a.pause(); } catch (e) {} }
          if (r === 'err') { try { if (api.speak) api.speak(t, 'zh'); } catch (e) {} }
          ok(r);
        }
        playing = { a: a, end: end };
        a.onended = function () { end(true); }; a.onerror = function () { end('err'); };
        tm = setTimeout(function () { end(true); }, 9000);
        try { a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () { end('err'); }); } catch (e) { end('err'); }
      });
    }

    function prog() { var p = store('prog'); return (p && typeof p === 'object') ? p : {}; }
    function nextLesson() { var p = prog(); for (var i = 0; i < LESSONS.length; i++) if (!(p[LESSONS[i].id] && p[LESSONS[i].id].done)) return LESSONS[i]; return null; }
    function starStr(n) { var s = ''; for (var i = 0; i < 3; i++) s += i < n ? '★' : '<span class="off">★</span>'; return s; }
    function starsOf(sc, tot) { var r = sc / tot; return r >= 0.9 ? 3 : r >= 0.7 ? 2 : r >= 0.5 ? 1 : 0; }
    function segOf(l) { return SEGS.filter(function (s) { return s.id === l.seg; })[0]; }

    /* ---------- 首頁 ---------- */
    function home() {
      stopAll();
      var p = prog(), nx = nextLesson(), done = LESSONS.filter(function (l) { return p[l.id] && p[l.id].done; }).length;
      var h = '<div class="zy-card"><div class="zy-sum"><div class="t">' + Z('已完成 ' + done + ' / ' + LESSONS.length + ' 課') +
        '<small>' + Z('像上正音班一樣，一課一課學：先把注音念標準，再練聲調、拼音，最後分清楚容易念錯的音。每課先聽老師示範，跟著念，再做練習。') + '</small>' +
        '<div class="zy-bar"><i style="width:' + Math.round(done / LESSONS.length * 100) + '%"></i></div></div>';
      if (nx) h += '<button class="btn primary" data-open="' + nx.id + '">▶ ' + Z((done ? '繼續：' : '從第一課開始：') + nx.title) + '</button>';
      else h += '<b>🏆 ' + Z('全部完成，太厲害了！') + '</b>';
      h += '</div></div>';
      SEGS.forEach(function (s, si) {
        var ls = LESSONS.filter(function (l) { return l.seg === s.id; }), dn = ls.filter(function (l) { return p[l.id] && p[l.id].done; }).length;
        h += '<div class="zy-card zy-seg"><h4><span aria-hidden="true">' + s.icon + '</span>' + Z('第' + '一二三四'[si] + '段　' + s.name) + '<span class="n">' + dn + ' / ' + ls.length + '</span></h4><p>' + Z(s.desc) + '</p><div class="zy-lessons">';
        ls.forEach(function (l) {
          var pr = p[l.id], cls = pr && pr.done ? ' done' : (nx === l ? ' next' : ''), tag = pr && pr.done ? '完成' : (nx === l ? '建議' : '');
          h += '<button class="zy-ls' + cls + '" data-open="' + l.id + '">' + (tag ? '<span class="tag">' + tag + '</span>' : '') +
            '<small>#' + l.no + '</small><b class="zy">' + esc(l.title) + '</b>' + (pr ? '<span class="st">' + starStr(starsOf(pr.best, pr.total || 10)) + '</span>' : '') + '</button>';
        });
        h += '</div></div>';
      });
      root.innerHTML = h;
      root.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openLesson(b.dataset.open); }; });
    }

    /* ---------- 課程頁 ---------- */
    var cur = null, tab = 'learn';
    function openLesson(id, t) { stopAll(); cur = LBYID[id] || LESSONS[0]; storeSet('last', cur.id); tab = t || 'learn'; drawLesson(); }
    function drawLesson() {
      stopAll();
      var l = cur, s = segOf(l);
      var h = '<div class="zy-head"><button class="btn" data-home>← ' + Z('課程') + '</button><div class="nm"><small>' + esc(s.icon) + ' ' + Z(s.name + '・#' + l.no) + '</small><span class="zy">' + esc(l.title) + '</span></div></div>';
      if (hwLesson === l) h += '<div class="zy-hw">📒 ' + Z('作業：聽完老師示範後，到「練習」做完 10 題就完成囉！') + '</div>';
      h += '<div class="zy-tabs" role="tablist"><button role="tab" data-tab="learn" aria-selected="' + (tab === 'learn') + '">' + Z('① 跟老師念') + '</button><button role="tab" data-tab="practice" aria-selected="' + (tab === 'practice') + '">' + Z('② 練習') + '</button></div><div data-body></div>';
      root.innerHTML = h;
      root.querySelector('[data-home]').onclick = home;
      root.querySelectorAll('[data-tab]').forEach(function (b) { b.onclick = function () { tab = b.dataset.tab; drawLesson(); }; });
      var body = root.querySelector('[data-body]');
      if (tab === 'learn') learn(body); else practice(body);
    }
    function wBtn(text, zy, em, say) {
      return '<button class="zy-w" data-say="' + esc(say || text) + '">' + (em ? '<span class="em" aria-hidden="true">' + em + '</span>' : '') +
        '<span class="hz">' + esc(text) + '</span>' + zyHtml(zy) + '<span class="sp">🔊</span></button>';
    }
    function bindSay(body) { body.querySelectorAll('[data-say]').forEach(function (b) { b.onclick = function () { stopAll(); sayT(b.dataset.say); }; }); }
    function goPractice(body) { body.querySelector('[data-go]').onclick = function () { tab = 'practice'; drawLesson(); }; }
    var GO = '<div class="zy-row"><button class="btn primary" data-go>' + Z('我會了，去練習 →') + '</button></div>';

    function learn(body) {
      var l = cur, h = '';
      if (l.kind === 'sym') {
        h += '<div class="zy-card"><p class="zy-sub">' + Z('按大大的注音聽老師念，看口訣把嘴巴、舌頭擺好，跟著念三次；再按例字聽聽看。') + '</p><div class="zy-syms">';
        l.syms.split('').forEach(function (c) {
          var x = SYM[c];
          h += '<div class="zy-sym"><div class="top"><button class="btn S zy" data-say="' + esc(x.say) + '" aria-label="聽 ' + c + '">' + c + '</button><div class="tip">' + Z(x.tip) + '</div></div>' + wBtn(x.w, x.zy, x.em) + '</div>';
        });
        h += '</div></div>' + GO;
        body.innerHTML = h; bindSay(body); goPractice(body); return;
      }
      if (l.kind === 'tone') {
        h += '<div class="zy-card"><p class="zy-sub">' + Z('同一個音，聲調不同就是不同的字。一聲平平的、二聲往上揚、三聲先降再升、四聲往下降。') + '</p>';
        h += '<div class="zy-lad" data-lad>' + DATA.ladders['ㄇㄚ'].map(function (c, t) { return '<span data-say="' + esc(c) + '">' + esc(c) + '<small class="zy">' + withTone('ㄇㄚ', t) + '</small></span>'; }).join('') + '</div>';
        h += '<div class="zy-row"><button class="btn primary" data-four>▶ ' + Z('聽四聲：媽、麻、馬、罵') + '</button></div></div>';
        h += '<div class="zy-card"><p class="zy-sub">' + Z('輕聲：念得又輕又短，注音前面加一個「˙」。') + '</p><div class="zy-list">';
        DATA.neutral.forEach(function (n) { h += wBtn(n[0], n[1]); });
        h += '</div></div>' + GO;
        body.innerHTML = h; bindSay(body); goPractice(body);
        var lad = body.querySelectorAll('[data-lad] span');
        lad.forEach(function (sp) { sp.onclick = function () { stopAll(); sayT(sp.dataset.say); }; });
        body.querySelector('[data-four]').onclick = function () {
          stopAll(); var tok = runId, i = 0;
          (function go() {
            if (tok !== runId || i >= 4) { lad.forEach(function (x) { x.classList.remove('on'); }); return; }
            lad.forEach(function (x, j) { x.classList.toggle('on', j === i); });
            sayT(DATA.ladders['ㄇㄚ'][i++]).then(function (r) { if (r !== 'stop') later(go, 350); });
          })();
        };
        return;
      }
      if (l.kind === 'blend') { blend(body); return; }
      if (l.kind === 'pair') {
        h += '<div class="zy-card"><p class="zy-sub">' + Z(l.hint) + '</p><div class="zy-list">';
        DATA.pairs[l.set].forEach(function (p) { h += '<div class="zy-pr">' + wBtn(p[0], p[1], '', p[4]) + '<span class="vs">vs</span>' + wBtn(p[2], p[3], '', p[5]) + '</div>'; });
        h += '</div></div>' + GO;
      } else if (l.kind === 'tricky') {
        h += '<div class="zy-card"><p class="zy-sub">' + Z(l.hint) + '</p><div class="zy-list">';
        DATA.tricky.forEach(function (t) { h += wBtn(t[0], t[1], '', t[3]) + '<div class="zy-note" style="margin:-4px 0 4px 12px">💡 ' + Z(t[4]) + '</div>'; });
        h += '</div></div>' + GO;
      } else if (l.kind === 'twist') {
        h += '<div class="zy-card"><p class="zy-sub">' + Z(l.hint) + '</p><div class="zy-list">';
        DATA.twisters.forEach(function (t) { h += '<button class="zy-w" data-say="' + esc(t[0]) + '"><span class="tw zy-tw">' + Z(t[0]) + '<br><small class="zy-note" style="margin:0">' + Z(t[1]) + '</small></span><span class="sp">🔊</span></button>'; });
        h += '</div></div>' + GO;
      }
      body.innerHTML = h; bindSay(body); goPractice(body);
    }

    // 拼音示範：聲母 → (介音) → 韻母 → 拼出來 → 四聲
    function blend(body) {
      var l = cur, sel = l.sy[0];
      var h = '<div class="zy-card"><p class="zy-sub">' + Z('選一個拼音，按「示範拼音」：先一個一個念注音，再拼起來，最後念四聲。') + '</p><div class="zy-pick" role="group" aria-label="選拼音">';
      l.sy.forEach(function (b) { h += '<button class="zy" data-b="' + esc(b) + '">' + esc(b) + '</button>'; });
      h += '</div><div class="zy-stage"><div class="zy-cap" data-cap aria-live="polite"></div><div class="zy-tiles" data-tiles></div><div class="zy-lad" data-lad></div></div>';
      h += '<div class="zy-row"><button class="btn primary" data-play>▶ ' + Z('示範拼音') + '</button><button class="btn" data-nextb>' + Z('下一個') + ' →</button></div>';
      h += '<p class="zy-note">' + Z('點注音可以單獨聽，點下面的字可以聽那個聲調。灰色表示這個聲調沒有常用的字。') + '</p></div>' + GO;
      body.innerHTML = h; goPractice(body);
      var tilesEl = body.querySelector('[data-tiles]'), ladEl = body.querySelector('[data-lad]'), capEl = body.querySelector('[data-cap]');
      function setup() {
        stopAll();
        body.querySelectorAll('[data-b]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.b === sel); });
        var ps = parts(sel);
        tilesEl.innerHTML = ps.map(function (c, i) { return (i ? '<span class="zy-plus">＋</span>' : '') + '<span class="zy-tile zy" data-say="' + esc(SYM[c].say) + '">' + c + '</span>'; }).join('') +
          '<span class="zy-plus">→</span><span class="zy-tile zy" data-whole>' + esc(sel) + '</span>';
        ladEl.innerHTML = DATA.ladders[sel].map(function (c, t) { return '<span class="' + (c ? '' : 'no') + '"' + (c ? ' data-say="' + esc(c) + '"' : '') + '>' + (c ? esc(c) : '—') + '<small class="zy">' + withTone(sel, t) + '</small></span>'; }).join('');
        capEl.innerHTML = '&nbsp;';
        ps.forEach(function (c) { clip(SYM[c].say); }); DATA.ladders[sel].forEach(function (c) { if (c) clip(c); });
        tilesEl.querySelectorAll('[data-say]').forEach(function (t) { t.onclick = function () { stopAll(); sayT(t.dataset.say); }; });
        ladEl.querySelectorAll('[data-say]').forEach(function (t) { t.onclick = function () { stopAll(); sayT(t.dataset.say); }; });
      }
      function play() {
        setup();
        var tok = runId, ts = [].slice.call(tilesEl.querySelectorAll('.zy-tile')), ps = parts(sel), lad = [].slice.call(ladEl.children), i = 0;
        function alive() { return tok === runId && root.isConnected; }
        capEl.textContent = '① 一個一個念';
        (function step() {
          if (!alive()) return;
          if (i < ps.length) {
            ts.forEach(function (t, j) { t.classList.toggle('on', j === i); t.classList.toggle('lit', j < i); });
            sayT(SYM[ps[i++]].say).then(function (r) { if (alive() && r !== 'stop') later(step, 450); });
            return;
          }
          // ② 拼起來：念一聲（沒有一聲字就念第一個有的字）
          var first = DATA.ladders[sel].findIndex(function (c) { return c; });
          capEl.textContent = '② 拼起來';
          ts.forEach(function (t) { t.classList.remove('on'); t.classList.add('lit'); }); ts[ts.length - 1].classList.add('on');
          sayT(DATA.ladders[sel][first]).then(function (r) {
            if (!alive() || r === 'stop') return;
            capEl.textContent = '③ 念四聲';
            var t = 0;
            (function tone() {
              if (!alive()) return;
              if (t >= 4) { lad.forEach(function (x) { x.classList.remove('on'); }); capEl.textContent = '換你念念看！👆'; return; }
              var c = DATA.ladders[sel][t]; lad.forEach(function (x, j) { x.classList.toggle('on', j === t); }); t++;
              if (!c) { later(tone, 300); return; }
              sayT(c).then(function (r2) { if (alive() && r2 !== 'stop') later(tone, 350); });
            })();
          });
        })();
      }
      body.querySelectorAll('[data-b]').forEach(function (b) { b.onclick = function () { sel = b.dataset.b; play(); }; });
      body.querySelector('[data-play]').onclick = play;
      body.querySelector('[data-nextb]').onclick = function () { sel = l.sy[(l.sy.indexOf(sel) + 1) % l.sy.length]; play(); };
      setup();
    }

    /* ---------- 練習 ---------- */
    function practice(body) {
      var l = cur, qs = buildQuiz(l), qi = 0, res = [], locked = false;
      function drawQ() {
        stopAll(); locked = false;
        var q = qs[qi];
        var h = '<div class="zy-card"><div class="zy-prog"><span>' + (qi + 1) + ' / ' + qs.length + '</span><div class="zy-dots">';
        qs.forEach(function (x, i) { h += '<i class="' + (i < res.length ? (res[i] ? 'ok' : 'bad') : (i === qi ? 'cur' : '')) + '"></i>'; });
        h += '</div></div><div class="zy-q"><span class="tg">' + Z(q.tag) + '</span><div class="pr">' + Z(q.prompt) + '</div><div class="vis">';
        if (q.type === 'wordzy') h += (q.em ? '<span class="emo" aria-hidden="true">' + q.em + '</span>' : '') + '<span class="qw">' + esc(q.word) + '</span>';
        else if (q.type === 'zychar') h += '<span class="qz zy">' + esc(q.zy) + '</span>';
        else if (q.type === 'tricky') h += '<span class="qw">' + esc(q.word) + '</span>';
        else h += (q.em ? '<span class="emo" aria-hidden="true">' + q.em + '</span>' : '') + '<button class="zy-say" data-replay aria-label="再聽一次">🔊</button>';
        h += '</div><div class="zy-opts">';
        q.opts.forEach(function (o) { h += '<button class="zy-opt ' + o.cls + '" data-v="' + esc(o.v) + '">' + esc(o.label) + (o.zy ? '<small class="zy">' + esc(o.zy) + '</small>' : '') + '</button>'; });
        h += '</div><div class="zy-fb" data-fb aria-live="polite"></div><div class="zy-row" data-nextrow hidden><button class="btn primary" data-next>' + Z(qi < qs.length - 1 ? '下一題 →' : '看成績') + '</button></div></div></div>';
        body.innerHTML = h;
        var rp = body.querySelector('[data-replay]'); if (rp) rp.onclick = function () { stopAll(); sayT(q.play); };
        body.querySelectorAll('[data-v]').forEach(function (b) { b.onclick = function () { answer(b.dataset.v); }; });
        body.querySelector('[data-next]').onclick = function () { qi++; if (qi < qs.length) drawQ(); else result(); };
        if (q.play) later(function () { sayT(q.play); }, 300);
      }
      function answer(v) {
        if (locked) return; locked = true;
        var q = qs[qi], ok = v === q.ans; res.push(ok); beep(ok);
        body.querySelectorAll('[data-v]').forEach(function (b) { b.disabled = true; if (b.dataset.v === q.ans) b.classList.add('ok'); else if (b.dataset.v === v) b.classList.add('bad'); });
        var fb = body.querySelector('[data-fb]'), ansLabel = q.opts.filter(function (o) { return o.v === q.ans; })[0].label;
        fb.className = 'zy-fb ' + (ok ? 'ok' : 'bad');
        fb.innerHTML = (ok ? '⭕ ' + Z('答對了！') : '❌ ' + Z('正確答案：') + '<span class="zy">' + esc(ansLabel) + '</span>') +
          (q.type === 'sym' ? '　' + Z(SYM[q.ans].tip) : q.note ? '　' + Z(q.note) : '');
        body.querySelector('[data-nextrow]').hidden = false;
        later(function () { sayT(q.type === 'sym' ? SYM[q.ans].say : q.after); }, 350);
      }
      function result() {
        stopAll();
        var score = res.filter(Boolean).length, total = qs.length, st = starsOf(score, total);
        var p = prog(), old = p[l.id];
        p[l.id] = { best: Math.max(score, old ? old.best : 0), total: total, done: !!(old && old.done) || score >= Math.ceil(total * 0.7) };
        storeSet('prog', p);
        var rd = store('rewardDay') || {}, msg = '', give = 0;
        if (st > 0) {
          if (rd[l.id] !== today()) { rd[l.id] = today(); storeSet('rewardDay', rd); give = st; msg = '得到 ' + st + ' 顆星星！'; if (st === 3 && !rm) try { if (api.confetti) api.confetti(); } catch (e) {} }
          else msg = '這課今天已經拿過星星了，明天再來拿；也可以換下一課。';
        } else msg = '答對 5 題以上就有星星，再試一次吧！';
        var isHw = !!(hwLesson && hwLesson === l);
        if (give > 0 || isHw) {
          try { if (api.reward) api.reward({ stars: give, xp: score, reason: '國語正音 #' + l.no + '：' + l.title + ' 答對 ' + score + ' / ' + total + ' 題' }); } catch (e) {}
          if (isHw) msg += ' 📒 作業完成！';
        }
        var h = '<div class="zy-card zy-res"><div class="big">' + score + ' / ' + total + '</div><div class="stars">' + starStr(st) + '</div><div class="msg">' + Z(msg) + '</div>';
        var miss = qs.filter(function (q, i) { return !res[i]; });
        if (miss.length) {
          h += '<ul class="zy-miss">';
          miss.forEach(function (q) {
            var lab = q.opts.filter(function (o) { return o.v === q.ans; })[0].label, s = q.type === 'sym' ? SYM[q.ans].say : q.after;
            h += '<li>' + Z(q.tag + '：') + '<span class="zy">' + esc((q.word ? q.word + ' ' : '') + lab) + '</span> <button class="btn" style="min-height:44px;padding:4px 10px" data-s="' + esc(s) + '">🔊</button></li>';
          });
          h += '</ul>';
        }
        var nx = LESSONS[l.idx + 1];
        h += '<div class="zy-row"><button class="btn" data-retry>↻ ' + Z('再練一次') + '</button>' + (nx ? '<button class="btn primary" data-nxt>' + Z('下一課') + ' →</button>' : '') + '<button class="btn" data-home2>' + Z('回課程') + '</button></div></div>';
        body.innerHTML = h;
        body.querySelectorAll('[data-s]').forEach(function (b) { b.onclick = function () { stopAll(); sayT(b.dataset.s); }; });
        body.querySelector('[data-retry]').onclick = function () { practice(body); };
        body.querySelector('[data-home2]').onclick = home;
        var n2 = body.querySelector('[data-nxt]'); if (n2) n2.onclick = function () { openLesson(nx.id); };
      }
      drawQ();
      body.__zy = { qs: qs, answer: answer, result: result, res: res };
    }

    root.__nav = { home: home, open: openLesson, body: function () { return root.querySelector('[data-body]'); } };
    var hwLevel = (api.hw && +api.hw.level > 0) ? +api.hw.level : 0;
    var hwLesson = hwLevel ? LESSONS[hwLevel - 1] : null;
    if (hwLesson) openLesson(hwLesson.id);
    else { home(); if (hwLevel) try { if (api.toast) api.toast('找不到第 ' + hwLevel + ' 課，請選一課練習'); } catch (e) {} }
    return function cleanup() { stopAll(); root.remove(); style.remove(); };
  }

  (window.CFX = window.CFX || []).push({
    id: 'zhengyin',
    title: '國語正音',
    icon: '🗣️',
    grades: [1, 2, 3, 4, 5, 6],
    subject: '國語',
    desc: '注音、聲調、捲舌與ㄣㄥ，念得標準又清楚',
    render: render,
    selfCheck: selfCheck,
    _lessons: LESSONS,
    _allSay: allSay,
    _akey: akey
  });
})();
