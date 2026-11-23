/* 啟賦小學堂 小工具：跟讀口說（speak）
 * 先聽示範 → 換我說 → 看說得像不像。英語（單字＋句子）、國語（朗讀短句）。
 * 隱私：聲音只在這台裝置上處理，絕不上傳。
 *  - 瀏覽器支援「裝置上的語音辨識」（SpeechRecognition + processLocally）時，自動比對說得對不對、給星星。
 *  - 不支援時改成「錄音對照」：用 MediaRecorder 在裝置上錄音，播放自己的聲音和示範比一比，自己打分數。
 *    （不使用會把聲音送到雲端的辨識服務。）
 * 依 modules/MODULE_SPEC.md：只使用 api 提供的功能，不連外部服務。
 */
(function () {
  'use strict';

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  var AUDIO_BASE = ((document.currentScript && document.currentScript.src) || '').replace(/[?#].*$/, '').replace(/[^\/]*$/, '') + 'phonics_audio/';
  var SR = window.SpeechRecognition || window.webkitSpeechRecognition || null;
  var ROUND = 8;

  /* 國語朗讀短句（原創）：低、中、高年級各一組 */
  var ZH = {
    low: { name: '低年級短句', items: ['我會自己穿鞋子。', '小狗在草地上跑。', '媽媽帶我去公園。', '今天的天空好藍。', '我喜歡吃紅蘋果。', '老師說早安。', '小鳥在樹上唱歌。', '我們一起排隊。', '爸爸幫我綁頭髮。', '下雨了，帶雨傘。', '兔子的耳朵長長的。', '我把玩具收好了。'] },
    mid: { name: '中年級短句', items: ['放學後，我先寫功課再看書。', '颱風來了，大家要待在家裡。', '弟弟把積木堆得比桌子還高。', '我們用掃把把教室掃乾淨。', '夏天的西瓜又甜又多汁。', '圖書館裡要輕聲細語。', '樹葉被風吹得沙沙作響。', '爺爺每天早上去公園散步。', '這座橋連接了河的兩岸。', '我把零用錢存進撲滿裡。', '同學生病了，我幫他抄聯絡簿。', '月亮躲進了厚厚的雲裡。'] },
    high: { name: '高年級短句', items: ['只要持續練習，困難的事也會變簡單。', '保護環境要從生活中的小事做起。', '他仔細觀察實驗的結果，並做成紀錄。', '這本書讓我認識了不同國家的文化。', '遇到挫折時，不要輕易放棄。', '臺灣四面環海，海洋資源十分豐富。', '我們分組討論，最後整理出結論。', '閱讀可以帶我們到從沒去過的地方。', '節約用電可以減少能源的浪費。', '面對問題，先冷靜想一想再行動。', '春天到了，山坡上開滿了野花。', '感謝的話要說出口，對方才會知道。'] }
  };

  var CSS = '' +
    '.cfx-sp{max-width:820px;margin:0 auto;color:var(--ink);-webkit-tap-highlight-color:transparent}.cfx-sp *{box-sizing:border-box}' +
    '.cfx-sp .sp-tabs{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}.cfx-sp .sp-tabs button{min-height:46px;padding:0 16px;border-radius:14px;border:2px solid var(--line);background:#fff;font-weight:900;font-size:15px;color:var(--ink)}' +
    '.cfx-sp .sp-tabs button[aria-pressed="true"]{background:#FFF1C7;border-color:#F2B705}' +
    '.cfx-sp .sp-sets{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px;margin:8px 0}' +
    '.cfx-sp .sp-sets button{min-height:56px;border-radius:14px;border:2px solid var(--line);background:#fff;font-weight:800;font-size:15px;color:var(--ink);display:flex;align-items:center;gap:8px;padding:6px 10px;text-align:left}' +
    '.cfx-sp .sp-sets button small{display:block;font-weight:700;color:var(--muted);font-size:12px}' +
    '.cfx-sp .sp-card{background:#fff;border-radius:22px;box-shadow:0 4px 0 rgba(22,50,74,.08),0 10px 24px rgba(22,50,74,.06);padding:18px;text-align:center;margin:8px 0}' +
    '.cfx-sp .sp-emo{font-size:56px;line-height:1.1}.cfx-sp .sp-txt{font-size:30px;font-weight:900;line-height:1.45;margin:6px 0;word-break:break-word}' +
    '.cfx-sp .sp-txt.zh{font-size:26px}.cfx-sp .sp-sub{color:var(--muted);font-weight:700;font-size:15px}' +
    '.cfx-sp .sp-btns{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:14px 0 4px}' +
    '.cfx-sp .sp-btns button{min-height:56px;padding:0 20px;border-radius:16px;font-weight:900;font-size:17px;border:0;color:var(--ink);background:#EAF6F1;box-shadow:0 3px 0 rgba(22,50,74,.12)}' +
    '.cfx-sp .sp-btns .mic{background:#F25C4B;color:#fff;box-shadow:0 4px 0 #A8352A;min-width:170px}.cfx-sp .sp-btns .mic.on{animation:spPulse 1s infinite}' +
    '@keyframes spPulse{50%{box-shadow:0 0 0 10px rgba(242,92,75,.25),0 4px 0 #A8352A}}' +
    '.cfx-sp .sp-res{min-height:64px;margin-top:8px;font-size:17px;line-height:1.7}.cfx-sp .sp-res .w{display:inline-block;margin:0 3px;padding:0 4px;border-radius:6px}' +
    '.cfx-sp .sp-res .w.ok{background:#DDF3E3;color:#1E6B39}.cfx-sp .sp-res .w.no{background:#F3F4F6;color:#8A97A3;text-decoration:underline dotted}' +
    '.cfx-sp .sp-stars{font-size:30px;color:#F2B705;letter-spacing:2px}.cfx-sp .sp-heard{color:var(--muted);font-size:14px}' +
    '.cfx-sp .sp-self{display:flex;gap:8px;justify-content:center;flex-wrap:wrap;margin-top:8px}.cfx-sp .sp-self button{min-height:52px;padding:0 14px;border-radius:14px;border:2px solid var(--line);background:#fff;font-weight:800;font-size:15px}' +
    '.cfx-sp .sp-note{font-size:13.5px;color:var(--muted);background:#F2F8F5;border-radius:12px;padding:8px 12px;margin:10px 0;line-height:1.6}' +
    '.cfx-sp .sp-top{display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;font-weight:800;color:var(--muted)}' +
    '.cfx-sp .sp-top button{min-height:44px;padding:0 14px;border-radius:12px;border:2px solid var(--line);background:#fff;font-weight:800}' +
    '.cfx-sp .sp-end{font-size:20px;font-weight:900;margin:8px 0}';

  /* 比對：英文用單字、中文用字，算「目標裡有幾個在對的順序被說出來」（最長共同子序列） */
  function toks(s, en) {
    s = String(s).toLowerCase();
    if (en) return s.replace(/[^a-z0-9' ]+/g, ' ').split(/\s+/).filter(Boolean);
    return s.replace(/[^一-鿿0-9a-z]/g, '').split('');
  }
  function lcsMask(a, b) {
    var n = a.length, m = b.length, d = [], i, j;
    for (i = 0; i <= n; i++) { d.push(new Array(m + 1).fill(0)); }
    for (i = n - 1; i >= 0; i--) for (j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
    var mask = new Array(n).fill(false); i = 0; j = 0;
    while (i < n && j < m) { if (a[i] === b[j]) { mask[i] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
    return mask;
  }
  function score(target, heard, en) {
    var t = toks(target, en), best = { r: 0, mask: t.map(function () { return false; }), heard: '' };
    (heard || []).forEach(function (h) {
      var mask = lcsMask(t, toks(h, en)), r = t.length ? mask.filter(Boolean).length / t.length : 0;
      if (r > best.r) best = { r: r, mask: mask, heard: h };
    });
    best.toks = t; return best;
  }

  function render(el, api) {
    var st = { lang: 'en', set: null, items: [], i: 0, scores: [], mode: null, rec: null, mr: null, blob: null, audio: null, dead: false };
    var style = document.createElement('style'); style.textContent = CSS; el.appendChild(style);
    var root = document.createElement('div'); root.className = 'cfx-sp'; el.appendChild(root);
    var THEMES = (typeof EN_THEMES !== 'undefined' && EN_THEMES) || [];

    /* 判斷能不能用「裝置上的辨識」 */
    function detect(lang) {
      var code = lang === 'en' ? 'en-US' : 'zh-TW';
      if (!SR) return Promise.resolve('rec');
      if (typeof SR.available !== 'function') return Promise.resolve('rec');   // 舊版只有雲端辨識：不用
      return SR.available({ langs: [code], processLocally: true }).then(function (s) {
        return s === 'available' ? 'sr' : (s === 'downloadable' || s === 'downloading') ? 'dl' : 'rec';
      }, function () { return 'rec'; });
    }
    function canRecord() { return !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia && window.MediaRecorder); }

    function home() {
      stopAll();
      var en = st.lang === 'en', g = api.grade;
      var sets = en ? THEMES.map(function (t) { return { id: t.id, name: t.zh, sub: t.en + '・單字＋句子', ic: t.icon }; })
        : [{ id: 'low', name: ZH.low.name, sub: '一、二年級', ic: '🐣' }, { id: 'mid', name: ZH.mid.name, sub: '三、四年級', ic: '🌿' }, { id: 'high', name: ZH.high.name, sub: '五、六年級', ic: '🌳' }];
      var rec = en ? (g <= 2 ? '先從單字開始' : '單字和句子都練') : (g <= 2 ? '建議：低年級短句' : g <= 4 ? '建議：中年級短句' : '建議：高年級短句');
      root.innerHTML = '<div class="sp-tabs" role="group" aria-label="語言"><button data-l="en" aria-pressed="' + en + '">🔤 英語</button><button data-l="zh" aria-pressed="' + !en + '">📖 國語朗讀</button></div>' +
        '<p class="sp-sub" style="margin:0">選一組來練：先按 🔊 聽示範，再按 🎤 換你說。' + esc(rec) + '</p>' +
        '<div class="sp-sets">' + sets.map(function (s) { return '<button data-s="' + esc(s.id) + '"><span style="font-size:26px">' + esc(s.ic) + '</span><span>' + esc(s.name) + '<small>' + esc(s.sub) + '</small></span></button>'; }).join('') + '</div>' +
        '<div class="sp-note">🔒 聲音只在這台裝置上處理，<b>不會上傳</b>。如果瀏覽器支援「裝置上的語音辨識」，會自動告訴你哪裡說得對；不支援時會改成錄音，播放自己的聲音和示範比一比。第一次使用時，瀏覽器會詢問能不能使用麥克風，請按「允許」。</div>';
      root.querySelectorAll('.sp-tabs button').forEach(function (b) { b.onclick = function () { st.lang = b.dataset.l; home(); }; });
      root.querySelectorAll('.sp-sets button').forEach(function (b) { b.onclick = function () { start(b.dataset.s); }; });
    }

    function start(id) {
      var en = st.lang === 'en', items;
      if (en) {
        var t = THEMES.find(function (x) { return x.id === id; }); if (!t) return;
        var ws = shuffle(t.words).slice(0, ROUND);
        items = ws.map(function (w, k) {
          var sent = api.grade >= 3 && k % 2 === 1 && w[4];
          return sent ? { t: w[4], sub: w[5], emo: w[3], en: true } : { t: w[0], sub: w[2] + (w[1] ? '　/' + w[1] + '/' : ''), emo: w[3], en: true, word: w[0] };
        });
      } else {
        items = shuffle(ZH[id].items).slice(0, ROUND).map(function (s) { return { t: s, sub: '', emo: '', en: false }; });
      }
      st.items = items; st.i = 0; st.scores = []; st.mode = null;
      detect(st.lang).then(function (m) { if (st.dead) return; st.mode = m; card(); });
    }

    function playModel(slow) {
      var it = st.items[st.i]; stopAudio();
      if (it.word && !slow) {
        var a = new Audio(AUDIO_BASE + 'w_' + it.word.toLowerCase().replace(/[^a-z]/g, '') + '.mp3');
        st.audio = a; a.onerror = function () { api.speak(it.t, it.en ? 'en' : 'zh'); }; a.play().catch(function () { api.speak(it.t, it.en ? 'en' : 'zh'); });
        return;
      }
      api.speak(it.t, it.en ? 'en' : 'zh');
    }
    function stopAudio() { if (st.audio) { try { st.audio.pause(); } catch (e) {} st.audio = null; } api.stopSpeak(); }
    function stopAll() {
      stopAudio();
      if (st.rec) { try { st.rec.abort(); } catch (e) {} st.rec = null; }
      if (st.mr && st.mr.state === 'recording') { try { st.mr.stop(); } catch (e) {} }
      st.mr = null;
    }

    function card() {
      stopAll();
      var it = st.items[st.i], n = st.items.length;
      var modeTxt = st.mode === 'sr' ? '🤖 自動比對（裝置上辨識）' : st.mode === 'dl' ? '⬇️ 可以下載裝置上的語音辨識' : canRecord() ? '🎙️ 錄音對照模式' : '🔊 聽讀模式';
      root.innerHTML = '<div class="sp-top"><button data-a="home">← 換一組</button><span>第 ' + (st.i + 1) + ' / ' + n + ' 題・' + modeTxt + '</span></div>' +
        '<div class="sp-card"><div class="sp-emo" aria-hidden="true">' + esc(it.emo) + '</div><div class="sp-txt' + (it.en ? '' : ' zh') + '" lang="' + (it.en ? 'en' : 'zh-Hant-TW') + '">' + (it.en ? esc(it.t) : api.Z(it.t)) + '</div>' +
        (it.sub ? '<div class="sp-sub">' + esc(it.sub) + '</div>' : '') +
        '<div class="sp-btns"><button data-a="play">🔊 聽示範</button>' + (it.word ? '<button data-a="slow">🐢 慢慢念</button>' : '') +
        (st.mode === 'dl' ? '<button data-a="install">⬇️ 下載語音辨識</button>' : '') +
        (st.mode === 'sr' || (st.mode !== 'dl' && canRecord()) ? '<button class="mic" data-a="mic">🎤 換我說</button>' : '') + '</div>' +
        '<div class="sp-res" aria-live="polite"></div></div>' +
        (st.mode === 'dl' ? '<div class="sp-note">這台裝置可以下載「裝置上的語音辨識」（只要下載一次，之後離線也能用，聲音不會上傳）。不想下載的話，按「下一題」旁邊的錄音也可以練。</div>' : '') +
        '<div class="sp-btns"><button data-a="prev"' + (st.i ? '' : ' disabled') + '>← 上一題</button><button data-a="next">' + (st.i + 1 < n ? '下一題 →' : '看結果 →') + '</button>' + (st.mode === 'dl' && canRecord() ? '<button data-a="userec">🎙️ 先用錄音練</button>' : '') + '</div>';
      root.querySelectorAll('[data-a]').forEach(function (b) {
        b.onclick = function () {
          var a = b.dataset.a;
          if (a === 'home') home(); else if (a === 'play') playModel(false); else if (a === 'slow') playModel(true);
          else if (a === 'prev') { st.i--; card(); } else if (a === 'next') next();
          else if (a === 'mic') mic(b); else if (a === 'install') install(b);
          else if (a === 'userec') { st.mode = 'rec'; card(); }
        };
      });
      setTimeout(function () { if (!st.dead) playModel(false); }, 250);
    }

    function install(b) {
      b.disabled = true; b.textContent = '⏳ 下載中…';
      var code = st.lang === 'en' ? 'en-US' : 'zh-TW';
      Promise.resolve(SR.install ? SR.install({ langs: [code], processLocally: true }) : false).then(function (ok) {
        if (st.dead) return; st.mode = ok ? 'sr' : 'rec'; api.toast(ok ? '✅ 下載好了，可以開始說了！' : '這台裝置不能下載，改用錄音模式'); card();
      }, function () { if (!st.dead) { st.mode = 'rec'; card(); } });
    }

    function res(html) { var r = root.querySelector('.sp-res'); if (r) r.innerHTML = html; }

    function mic(b) {
      stopAudio();
      var it = st.items[st.i];
      if (st.mode === 'sr') {
        if (st.rec) { try { st.rec.stop(); } catch (e) {} return; }
        var rec = new SR(); st.rec = rec;
        rec.lang = it.en ? 'en-US' : 'zh-TW'; rec.interimResults = false; rec.maxAlternatives = 5; rec.continuous = false;
        try { rec.processLocally = true; } catch (e) {}
        b.classList.add('on'); b.textContent = '🎤 我在聽…'; res('<span class="sp-heard">請大聲、清楚地說出來</span>');
        var got = false;
        rec.onresult = function (e) {
          got = true; var alts = []; for (var k = 0; k < e.results[0].length; k++) alts.push(e.results[0][k].transcript);
          judge(it, alts);
        };
        rec.onerror = function (e) {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') res('🎤 沒有麥克風權限。請在瀏覽器網址列旁邊允許使用麥克風，再試一次。');
          else if (e.error === 'no-speech') res('沒有聽到聲音，靠近麥克風再說一次。');
          else if (e.error === 'language-not-supported') { st.mode = canRecord() ? 'rec' : null; res('這台裝置不支援這個語言的辨識，改用錄音模式。'); setTimeout(card, 1200); }
          else res('沒有聽清楚，再試一次。');
        };
        rec.onend = function () { st.rec = null; b.classList.remove('on'); b.textContent = '🎤 再說一次'; var rr = root.querySelector('.sp-res'); if (!got && rr && !rr.textContent) res('沒有聽到聲音，再試一次。'); };
        try { rec.start(); } catch (e) { st.rec = null; b.classList.remove('on'); res('麥克風啟動失敗，再按一次試試。'); }
        return;
      }
      // 錄音對照模式
      if (st.mr && st.mr.state === 'recording') { st.mr.stop(); return; }
      navigator.mediaDevices.getUserMedia({ audio: true }).then(function (stream) {
        if (st.dead) { stream.getTracks().forEach(function (t) { t.stop(); }); return; }
        var chunks = [], mr = new MediaRecorder(stream); st.mr = mr;
        mr.ondataavailable = function (e) { if (e.data && e.data.size) chunks.push(e.data); };
        mr.onstop = function () {
          stream.getTracks().forEach(function (t) { t.stop(); });
          b.classList.remove('on'); b.textContent = '🎤 再錄一次';
          if (st.dead || !chunks.length) return;
          if (st.blob) URL.revokeObjectURL(st.blob);
          st.blob = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' }));
          res('<div class="sp-btns" style="margin:4px 0"><button data-r="me">▶️ 聽我說的</button><button data-r="model">🔊 再聽示範</button></div>' +
            '<div>跟示範比一比，你覺得說得怎麼樣？</div><div class="sp-self"><button data-v="3">😀 很像！</button><button data-v="2">🙂 差一點</button><button data-v="1">🤔 再練練</button></div>');
          var r = root.querySelector('.sp-res');
          r.querySelector('[data-r="me"]').onclick = function () { stopAudio(); var a = new Audio(st.blob); st.audio = a; a.play().catch(function () {}); };
          r.querySelector('[data-r="model"]').onclick = function () { playModel(false); };
          r.querySelectorAll('[data-v]').forEach(function (x) { x.onclick = function () { st.scores[st.i] = +x.dataset.v; api.beep(true); res('<div class="sp-stars">' + '★'.repeat(+x.dataset.v) + '</div>記下來了！按「下一題」繼續。'); }; });
          setTimeout(function () { if (!st.dead && st.blob) { var a = new Audio(st.blob); st.audio = a; a.play().catch(function () {}); } }, 150);
        };
        mr.start(); b.classList.add('on'); b.textContent = '⏹️ 說完按這裡'; res('<span class="sp-heard">錄音中…說完按「說完按這裡」（最多 10 秒）</span>');
        setTimeout(function () { if (mr.state === 'recording') mr.stop(); }, 10000);
      }, function () { res('🎤 沒有麥克風權限。請在瀏覽器網址列旁邊允許使用麥克風，再試一次。'); });
    }

    function judge(it, alts) {
      var r = score(it.t, alts, it.en), stars = r.r >= 0.9 ? 3 : r.r >= 0.7 ? 2 : r.r >= 0.5 ? 1 : 0;
      st.scores[st.i] = Math.max(st.scores[st.i] || 0, stars);
      api.beep(stars >= 2);
      var words = it.en ? it.t.split(/\s+/) : null, html;
      if (it.en) {
        var ti = 0;
        html = words.map(function (w) { var has = toks(w, true).length > 0, ok = has ? r.mask[ti] : true; if (has) ti++; return '<span class="w ' + (ok ? 'ok' : 'no') + '">' + esc(w) + '</span>'; }).join(' ');
      } else {
        var ci = 0;
        html = it.t.split('').map(function (c) { if (!/[一-鿿0-9]/.test(c)) return esc(c); var ok = r.mask[ci++]; return '<span class="w ' + (ok ? 'ok' : 'no') + '" style="margin:0 1px;padding:0 2px">' + esc(c) + '</span>'; }).join('');
      }
      res('<div class="sp-stars">' + (stars ? '★'.repeat(stars) + '<span style="color:#E5E7EB">' + '★'.repeat(3 - stars) + '</span>' : '') + '</div>' +
        '<div>' + (stars === 3 ? '說得非常好！' : stars === 2 ? '很棒！灰色的部分再說清楚一點。' : stars === 1 ? '有說到一部分，再聽一次示範，跟著說。' : '再聽一次示範，慢慢地、大聲地說。') + '</div>' +
        '<div style="margin-top:4px">' + html + '</div><div class="sp-heard">裝置聽到：「' + esc(r.heard || alts[0] || '') + '」</div>');
    }

    function next() {
      if (st.i + 1 < st.items.length) { st.i++; card(); return; }
      stopAll();
      var done = st.scores.filter(function (x) { return x != null; }), avg = done.length ? done.reduce(function (a, b) { return a + b; }, 0) / done.length : 0;
      var stars = done.length >= Math.ceil(st.items.length / 2) ? (avg >= 2.6 ? 3 : avg >= 1.8 ? 2 : 1) : 0;
      var got = stars ? api.reward({ stars: stars, xp: 10 * done.length, reason: '跟讀口說' }) : null;
      if (stars === 3) api.confetti();
      var best = api.store('best') || 0; if (stars > best) api.storeSet('best', stars);
      root.innerHTML = '<div class="sp-card"><div class="sp-emo">' + (stars === 3 ? '🏆' : stars ? '🎉' : '💪') + '</div><div class="sp-end">' +
        (stars ? '練完一組了！' : '多練幾題再來看結果喔！') + '</div><div class="sp-stars">' + '★'.repeat(stars) + '<span style="color:#E5E7EB">' + '★'.repeat(3 - stars) + '</span></div>' +
        '<p class="sp-sub">說了 ' + done.length + ' / ' + st.items.length + ' 題' + (got && got.capped ? '・今天的獎勵拿滿了' : '') + '</p>' +
        '<div class="sp-btns"><button data-a="again">再練一次</button><button data-a="home">換一組</button></div></div>';
      root.querySelector('[data-a="again"]').onclick = function () { st.i = 0; st.scores = []; st.items = shuffle(st.items); card(); };
      root.querySelector('[data-a="home"]').onclick = home;
    }

    home();
    return function () { st.dead = true; stopAll(); if (st.blob) URL.revokeObjectURL(st.blob); };
  }

  (window.CFX = window.CFX || []).push({
    id: 'speak',
    title: '跟讀口說',
    icon: '🎤',
    grades: [1, 2, 3, 4, 5, 6],
    subject: '英語',
    desc: '聽示範、跟著說，看看說得像不像',
    render: render,
    _score: score
  });
})();
