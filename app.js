// アンケート C（介入実験）の Web 版。設計: docs/アンケートC_設計_ja.md、変更の記録: docs/预登记草案.md（2026-12-18）
// 見た目と送信のしくみはアンケート B（survey_b_web）を流用する。
(function () {
  "use strict";
  var C = window.CONFIG, CATS = window.CATS, F = window.FIELDS;

  var AGREE = { ja: ["まったくそう思わない", "あまりそう思わない", "どちらともいえない", "ややそう思う", "とてもそう思う"],
                zh: ["完全不同意", "不太同意", "说不清", "比较同意", "非常同意"] };
  var FIT = { ja: ["まったくあてはまらない", "あまりあてはまらない", "どちらともいえない", "ややあてはまる", "とてもよくあてはまる"],
              zh: ["完全不符合", "不太符合", "说不清", "比较符合", "非常符合"] };
  var INTEREST = { ja: ["まったく興味がない", "あまり興味がない", "どちらともいえない", "少し興味がある", "とても興味がある"],
                   zh: ["完全没有兴趣", "不太有兴趣", "说不清", "有点兴趣", "非常有兴趣"] };
  // アンケート A と同じ 5 段階
  var KNOW = { ja: ["名前を聞いたことがない", "名前は聞いたことがある", "入門的な説明なら読んだことがある", "授業や本でまとまって学んだ", "人に説明できる"],
               zh: ["没听说过这个名称", "听说过名称", "读过入门性的介绍", "在课程或书中系统地学过", "能给别人讲解"] };

  var T = {
    ja: {
      title: "学問分野の記事の推薦についてのアンケート",
      intro: ["大学生に学問分野の記事を推薦するしくみを研究しています。このアンケートでは、あなたに 6 つの分野の短い記事を、1 つずつ推薦します。",
        "推薦された記事を読むかどうかは、自由に決めてください。読みたくなければ、読まずに次へ進んで構いません。読んだかどうかや、読んだ時間も研究のデータになります。",
        "所要時間は約 15〜20 分です。",
        "回答は匿名です。名前やメールアドレスは集めません。このページの中で記事を開いたか、どのくらいの時間表示していたか、どこまでスクロールしたかを記録します。回答は研究の分析にだけ使い、個人が分かる形では公表しません。途中でやめても構いません。"],
      contact: "わからないことがあれば、次へお願いします: ",
      agree: "上記を理解し、回答に同意します", agreeOpt: "同意します", start: "始める", next: "次へ", submit: "送信する", back: "戻る",
      about: "あなたについて", grade: "学年",
      grades: ["学部 1 年", "学部 2 年", "学部 3 年", "学部 4 年", "修士 1 年", "修士 2 年", "博士", "その他"],
      cat: "あなたの専攻に最も近いものを 1 つ選んでください",
      major: "あなたの専攻を、学科と専門の方向まで書いてください（例: 建築学で建築構造、情報工学で機械学習、経済学で地域経済）",
      selfT: "あなた自身について", selfLead: "それぞれの文が、今のあなたにどのくらいあてはまりますか。",
      st: ["新しい事に挑戦することは好きだ", "誰もやった事のない物事にとても興味がある", "どこに行っても，新しい物事や経験を探す",
           "今日は、ふだん読まない分野の話題にも触れてみたい気分だ", "今は、よく知っている分野の話をじっくり深めたい気分だ", "今日は、これまで知らなかった分野を探索してみたい"],
      preT: "6 つの学問分野について", preLead: "これから推薦する 6 つの分野について、今のあなたの知識と興味を教えてください。",
      know: "この分野をどのくらい知っていますか", interest: "この分野に、どのくらい興味がありますか",
      recT: function (n) { return "推薦 " + n + " / 6"; },
      recLead: "あなたへの推薦です。記事を読むかどうかは、自由に決めてください。",
      field: "分野", read: "記事を読む", skip: "読まずに評価へ進む", close: "記事を閉じる",
      postT: "この推薦について", postLead: "記事を読んだ場合も読まなかった場合も答えてください。",
      post: { interest: "今、この分野にどのくらい興味がありますか", more: "この分野について、さらに調べてみたい",
              link: "自分の専門との新しいつながりを感じた", fit: "この推薦は、今の自分に合っていた" },
      choiceT: "続きの記事", choiceLead: "6 つの分野には、それぞれ続きの記事があります。読んでみたいものをすべて選んでください（選ばなくても構いません）。続きの記事の本文は、このアンケートでは表示しません。",
      none: "どれも読みたくない",
      sending: "送信しています…", thanks: "ご協力ありがとうございました。回答を受け付けました。",
      failed: "送信できませんでした（通信の状態によっては送れないことがあります）。お手数ですが、下の「回答をコピー」を押して、このアンケートを案内した人に Slack の DM やメールで貼り付けて送ってください。", save: "ファイルで保存（パソコン向け）", copy: "回答をコピー", copied: "コピーしました。アンケートを案内した人に貼り付けて送ってください。", retry: "もう一度送る", manual: "コピーできないときは、下の枠の文字を長押しして全部選び、コピーしてください。",
      need: "すべての設問に答えてください。"
    },
    zh: {
      title: "关于学术领域文章推荐的问卷",
      intro: ["我们在研究一种向大学生推荐学术领域文章的机制。在这份问卷中，我们会向你逐一推荐 6 个领域的短文。",
        "是否阅读推荐的文章，由你自由决定。不想读的话，可以不读直接进入下一步。是否阅读以及阅读的时间，也会作为研究数据。",
        "用时约 15〜20 分钟。",
        "问卷匿名，不收集姓名和邮箱。我们会记录你在本页面中是否打开了文章、显示了多长时间、滚动到了哪里。回答仅用于研究分析，不会以可识别个人的形式公开。可以随时中途退出。"],
      contact: "如有疑问，请联系：",
      agree: "我已理解以上内容，同意作答", agreeOpt: "同意", start: "开始", next: "下一步", submit: "提交", back: "返回",
      about: "关于你", grade: "年级",
      grades: ["本科 1 年级", "本科 2 年级", "本科 3 年级", "本科 4 年级", "研究生 1 年级", "研究生 2 年级", "研究生 3 年级", "博士", "其他"],
      cat: "请选择与你的专业最接近的一项",
      major: "请写下你的专业，尽量写到具体方向（例：建筑学中的建筑结构、信息工程中的机器学习、经济学中的区域经济）",
      selfT: "关于你自己", selfLead: "下面每句话，在多大程度上符合现在的你？",
      st: ["我喜欢挑战新的事物", "我对没有人做过的事情非常感兴趣", "无论去哪里，我都会寻找新的事物和体验",
           "今天，我想接触一些平时不读的领域的话题", "现在，我想深入钻研自己熟悉的领域", "今天，我想探索一些以前不了解的领域"],
      preT: "关于 6 个学术领域", preLead: "关于接下来要推荐的 6 个领域，请告诉我们你现在的了解程度和兴趣。",
      know: "你对这个领域了解多少", interest: "你对这个领域有多大兴趣",
      recT: function (n) { return "推荐 " + n + " / 6"; },
      recLead: "这是给你的推荐。是否阅读文章，由你自由决定。",
      field: "领域", read: "阅读文章", skip: "不读，直接评价", close: "收起文章",
      postT: "关于这条推荐", postLead: "无论是否阅读了文章，都请回答。",
      post: { interest: "现在，你对这个领域有多大兴趣", more: "我想进一步了解这个领域",
              link: "我感到这个领域和自己的专业有新的联系", fit: "这条推荐适合现在的我" },
      choiceT: "后续文章", choiceLead: "6 个领域各有一篇后续文章。请选出所有你想读的（也可以一个都不选）。后续文章的正文不会在本问卷中显示。",
      none: "都不想读",
      sending: "正在提交…", thanks: "感谢你的协助，回答已收到。",
      failed: "提交失败（网络状况不好时可能无法提交）。麻烦点击下面的“复制回答”，通过 Slack 私信或邮件粘贴发送给邀请你填写问卷的人。", save: "保存为文件（电脑）", copy: "复制回答", copied: "已复制。请粘贴发送给邀请你填写问卷的人。", retry: "再提交一次", manual: "无法复制时，请长按下面框中的文字，全选后复制。",
      need: "请回答所有问题。"
    }
  };

  function rid() {
    var s = "", c = "abcdefghjkmnpqrstuvwxyz23456789";
    for (var i = 0; i < 8; i++) s += c[Math.floor(Math.random() * c.length)];
    return s;
  }
  function shuffle(x) {
    var a = x.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  var R = { id: rid(), version: "c-20261219d", lang: "ja", started_at: new Date().toISOString(),
            ua_mobile: /Mobi|Android|iPhone/i.test(navigator.userAgent) ? 1 : 0,
            about: {}, self: {}, pre: {}, trials: [], choice: {} };
  var lang = "ja", pageIdx = 0, pages = [];
  var $page = document.getElementById("page"), $next = document.getElementById("next"), $back = document.getElementById("back");
  function L() { return T[lang]; }

  function el(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k]; else if (k === "onclick") e.addEventListener("click", attrs[k]); else e.setAttribute(k, attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(c); });
    return e;
  }
  // 選択肢（obj[key] に 1 始まりの番号を入れる）
  function choice(label, opts, obj, key, onchange, cls) {
    var wrap = el("div", { "class": cls || "" });
    var name = "q" + Math.random().toString(36).slice(2);
    opts.forEach(function (o, i) {
      var inp = el("input", { type: "radio", name: name });
      if (obj[key] === i + 1) inp.checked = true;
      var lab = el("label", { "class": "opt" + (obj[key] === i + 1 ? " on" : "") }, [inp, el("span", { text: o })]);
      inp.addEventListener("change", function () {
        obj[key] = i + 1;
        Array.prototype.forEach.call(wrap.children, function (c) { c.classList.remove("on"); });
        lab.classList.add("on");
        if (onchange) onchange();
      });
      wrap.appendChild(lab);
    });
    return el("div", { "class": "q" }, [el("div", { "class": "label", text: label }), wrap]);
  }
  function check() { var ok = pages[pageIdx].ready(); $next.disabled = !ok; }
  function name(f) { return F[f].label[lang]; }

  // 割り付け: 分類が決まったら、近い 5 から 3、遠い 10 から 3 を無作為に選び、6 件の順序を無作為にする
  function assign() {
    var c = CATS[R.about.cat - 1];
    if (R.assign && R.assign.cat === c.key) return;
    var near = shuffle(c.near).slice(0, 3), far = shuffle(c.far).slice(0, 3);
    var items = shuffle(near.map(function (f) { return { field: f, cond: "near" }; }).concat(far.map(function (f) { return { field: f, cond: "far" }; })));
    R.assign = { cat: c.key, order: items.map(function (x) { return x.field; }) };
    R.trials = items.map(function (x, i) { return { pos: i + 1, field: x.field, cond: x.cond, d: c.d[x.field], opened: 0, read_ms: 0, read_ms_total: 0, scroll: 0, n_open: 0 }; });
    R.pre_order = shuffle(items.map(function (x) { return x.field; }));
    R.pre = {}; R.choice = {};
    R.choice_order = shuffle(items.map(function (x) { return x.field; }));
  }

  // ---- 各ページ ----
  function pIntro() {
    $page.appendChild(el("div", { "class": "lang" }, [
      el("button", { "class": lang === "ja" ? "on" : "", text: "日本語", onclick: function () { lang = "ja"; R.lang = "ja"; render(); } }),
      el("button", { "class": lang === "zh" ? "on" : "", text: "中文", onclick: function () { lang = "zh"; R.lang = "zh"; render(); } })]));
    $page.appendChild(el("h1", { text: L().title }));
    $page.appendChild(el("ul", {}, L().intro.map(function (x) { return el("li", { text: x }); })));
    if (C.CONTACT) $page.appendChild(el("p", { "class": "small", text: L().contact + C.CONTACT }));
    $page.appendChild(choice(L().agree, [L().agreeOpt], R, "consent", check));
  }
  function pAbout() {
    var A = R.about;
    $page.appendChild(el("h2", { text: L().about }));
    $page.appendChild(choice(L().grade, L().grades, A, "grade", check));
    $page.appendChild(choice(L().cat, CATS.map(function (c) { return c.title[lang]; }), A, "cat", check));
    var inp = el("input", { type: "text", "class": "text", maxlength: "80" });
    inp.value = A.major || "";
    inp.addEventListener("input", function () { A.major = inp.value; check(); });
    $page.appendChild(el("div", { "class": "q" }, [el("div", { "class": "label", text: L().major }), inp]));
  }
  function pSelf() {
    $page.appendChild(el("h2", { text: L().selfT }));
    $page.appendChild(el("p", { "class": "small", text: L().selfLead }));
    // 項目の順序は固定（アンケート A と同じ順。好奇心 3 → 探索意図 3）
    L().st.forEach(function (s, i) { $page.appendChild(choice((i + 1) + ". " + s, FIT[lang], R.self, "s" + (i + 1), check, "scale")); });
  }
  function pPre() {
    $page.appendChild(el("h2", { text: L().preT }));
    $page.appendChild(el("p", { "class": "small", text: L().preLead }));
    R.pre_order.forEach(function (f) {
      var o = R.pre[f] = R.pre[f] || {};
      var box = el("div", { "class": "fieldbox" }, [el("div", { "class": "fieldname", text: name(f) })]);
      box.appendChild(choice(L().know, KNOW[lang], o, "know", check, "scale"));
      box.appendChild(choice(L().interest, INTEREST[lang], o, "interest", check, "scale"));
      $page.appendChild(box);
    });
  }

  // 推薦のページ。記事を開いている間の表示時間（ページが見えている間だけ）とスクロールの到達率を記録する
  var timer = null;
  // read_ms: 評価に最初に答えるまでの表示時間（主に使う）。read_ms_total: ページを離れるまでの表示時間
  function add(tr, ms) { tr.read_ms_total += ms; if (!tr.rated) tr.read_ms += ms; }
  function cut(tr) {   // 最初の評価の時点で read_ms を締める
    if (timer && timer.tr === tr && timer.t0 !== null) { var now = Date.now(); add(tr, now - timer.t0); timer.t0 = now; }
    tr.rated = 1;
  }
  function stopTimer() {
    if (!timer) return;
    var tr = timer.tr;
    if (timer.t0 !== null) { add(tr, Date.now() - timer.t0); timer.t0 = null; }
    window.removeEventListener("scroll", timer.onScroll);
    document.removeEventListener("visibilitychange", timer.onVis);
    timer = null;
  }
  function startTimer(tr, art) {
    stopTimer();
    var tm = { tr: tr, t0: document.hidden ? null : Date.now() };
    tm.onScroll = function () {
      var r = art.getBoundingClientRect();
      if (r.height <= 0) return;
      var seen = Math.min(1, Math.max(0, (window.innerHeight - r.top) / r.height));
      if (seen > tr.scroll) tr.scroll = Math.round(seen * 100) / 100;
    };
    tm.onVis = function () {
      if (document.hidden) { if (tm.t0 !== null) { add(tr, Date.now() - tm.t0); tm.t0 = null; } }
      else if (tm.t0 === null) tm.t0 = Date.now();
    };
    window.addEventListener("scroll", tm.onScroll, { passive: true });
    document.addEventListener("visibilitychange", tm.onVis);
    timer = tm;
    setTimeout(tm.onScroll, 50);
  }
  function pRec(i) {
    var tr = R.trials[i], a = F[tr.field][lang];
    if (!tr.shown_at) tr.shown_at = Date.now();
    $page.appendChild(el("div", { "class": "remind", text: L().recT(i + 1) }));
    $page.appendChild(el("p", { "class": "small", text: L().recLead }));
    var card = el("div", { "class": "rec" }, [
      el("div", { "class": "rec-field", text: L().field + "：" + name(tr.field) }),
      el("div", { "class": "rec-title", text: a.title }),
      el("p", { "class": "rec-sum", text: a.summary })]);
    var art = el("div", { "class": "article", style: "display:none" }, a.body.split(/\n\n+/).map(function (p) { return el("p", { text: p }); }));
    var post = el("div", { "class": "post", style: (tr.decided ? "" : "display:none") });
    var bRead = el("button", { "class": "primary", text: L().read });
    var bSkip = el("button", { "class": "ghost", text: L().skip });
    var bClose = el("button", { "class": "ghost", text: L().close, style: "display:none" });
    var showPost = function () { tr.decided = 1; post.style.display = ""; check(); };
    bRead.addEventListener("click", function () {
      tr.opened = 1; tr.n_open += 1; if (!tr.first_open_ms) tr.first_open_ms = Date.now() - tr.shown_at;
      art.style.display = ""; bRead.style.display = "none"; bSkip.style.display = "none"; bClose.style.display = "";
      startTimer(tr, art); showPost();
    });
    bSkip.addEventListener("click", function () { tr.skipped = tr.opened ? 0 : 1; bSkip.style.display = "none"; showPost(); });
    bClose.addEventListener("click", function () {
      stopTimer(); art.style.display = "none"; bClose.style.display = "none"; bRead.style.display = ""; bRead.textContent = L().read;
    });
    card.appendChild(el("div", { "class": "row" }, [bRead, bSkip]));
    $page.appendChild(card);
    $page.appendChild(art);
    $page.appendChild(bClose);
    post.appendChild(el("h2", { text: L().postT }));
    post.appendChild(el("p", { "class": "small", text: L().postLead }));
    var P = tr.post = tr.post || {};
    var firstAnswer = function () { if (!tr.first_rating_ms) { tr.first_rating_ms = Date.now() - tr.shown_at; cut(tr); } check(); };
    post.appendChild(choice(L().post.interest, INTEREST[lang], P, "interest", firstAnswer, "scale"));
    ["more", "link", "fit"].forEach(function (k) { post.appendChild(choice(L().post[k], AGREE[lang], P, k, firstAnswer, "scale")); });
    $page.appendChild(post);
  }
  function pChoice() {
    $page.appendChild(el("h2", { text: L().choiceT }));
    $page.appendChild(el("p", { "class": "small", text: L().choiceLead }));
    var boxes = [];
    var noneInp = el("input", { type: "checkbox" });
    R.choice_order.forEach(function (f) {
      var inp = el("input", { type: "checkbox" });
      inp.checked = R.choice[f] === 1;
      var lab = el("label", { "class": "opt" + (inp.checked ? " on" : "") }, [inp,
        el("span", {}, [el("span", { "class": "small", text: name(f) + "　" }), el("br"), el("span", { text: F[f][lang].extra_title })])]);
      inp.addEventListener("change", function () {
        R.choice[f] = inp.checked ? 1 : 0; lab.classList.toggle("on", inp.checked);
        if (inp.checked) { noneInp.checked = false; R.choice_none = 0; noneLab.classList.remove("on"); }
        check();
      });
      boxes.push(inp);
      $page.appendChild(lab);
    });
    noneInp.checked = R.choice_none === 1;
    var noneLab = el("label", { "class": "opt" + (noneInp.checked ? " on" : "") }, [noneInp, el("span", { text: L().none })]);
    noneInp.addEventListener("change", function () {
      R.choice_none = noneInp.checked ? 1 : 0; noneLab.classList.toggle("on", noneInp.checked);
      if (noneInp.checked) boxes.forEach(function (b, j) { b.checked = false; b.parentNode.classList.remove("on"); R.choice[R.choice_order[j]] = 0; });
      check();
    });
    $page.appendChild(noneLab);
  }

  function buildPages() {
    pages = [
      { draw: pIntro, ready: function () { return R.consent === 1; }, btn: "start" },
      { draw: pAbout, ready: function () { return R.about.grade && R.about.cat && (R.about.major || "").trim().length >= 2; }, leave: assign },
      { draw: pSelf, ready: function () { for (var i = 1; i <= 6; i++) if (!R.self["s" + i]) return false; return true; } },
      { draw: pPre, ready: function () { return R.pre_order.every(function (f) { return R.pre[f] && R.pre[f].know && R.pre[f].interest; }); } }];
    for (var i = 0; i < 6; i++) (function (i) {
      pages.push({ draw: function () { pRec(i); }, noBack: true, leave: stopTimer,
        ready: function () { var t = R.trials[i], p = t.post || {}; return t.decided && p.interest && p.more && p.link && p.fit; } });
    })(i);
    pages.push({ draw: pChoice, noBack: true, btn: "submit",
      ready: function () { return R.choice_none === 1 || R.choice_order.some(function (f) { return R.choice[f] === 1; }); } });
  }

  function render() {
    $page.innerHTML = "";
    var p = pages[pageIdx];
    p.draw();
    document.getElementById("bar-fill").style.width = Math.round(100 * pageIdx / pages.length) + "%";
    document.getElementById("prog-text").textContent = (pageIdx + 1) + " / " + pages.length;
    $next.textContent = L()[p.btn || "next"];
    $back.textContent = L().back;
    // 推薦のページに入ったら前のページへは戻れない（推薦前の回答を見直させないため）
    $back.style.display = pageIdx > 0 && !p.noBack && !(pages[pageIdx - 1] || {}).noBack && pageIdx < 4 ? "" : "none";
    document.title = L().title;
    check();
    window.scrollTo(0, 0);
  }
  $next.addEventListener("click", function () {
    var p = pages[pageIdx];
    if (!p.ready()) return;
    if (p.leave) p.leave();
    if (pageIdx === pages.length - 1) { submit(); return; }
    pageIdx++; render();
  });
  $back.addEventListener("click", function () { if (pageIdx > 0) { pageIdx--; render(); } });

  // ---- 送信（アンケート B と同じしくみ） ----
  function done() {
    $page.innerHTML = "";
    $page.appendChild(el("h2", { text: L().thanks }));
    document.querySelector(".foot").style.display = "none";
    document.getElementById("bar-fill").style.width = "100%";
  }
  function submit() {
    R.finished_at = new Date().toISOString();
    $page.innerHTML = ""; $page.appendChild(el("p", { text: L().sending }));
    $next.disabled = true;
    var fail = function () {
      try { localStorage.setItem("survey_c_pending", JSON.stringify(R)); } catch (e) {}
      $page.innerHTML = "";
      $page.appendChild(el("p", { "class": "err", text: L().failed }));
      if (C.CONTACT) $page.appendChild(el("p", { text: L().contact + C.CONTACT }));
      var text = JSON.stringify(R);
      var ta = el("textarea", { readonly: "", "class": "dump" }); ta.value = text;
      var msg = el("p", { "class": "small", text: "" });
      $page.appendChild(el("button", { "class": "primary", text: L().copy, onclick: function () {
        var ok = function () { msg.textContent = L().copied; };
        var fallback = function () { ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
          try { if (document.execCommand("copy")) { ok(); return; } } catch (e) {} msg.textContent = L().manual; };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, fallback); else fallback();
      } }));
      $page.appendChild(msg);
      $page.appendChild(el("p", { "class": "small", text: L().manual }));
      $page.appendChild(ta);
      $page.appendChild(el("div", { "class": "row" }, [
        el("button", { "class": "ghost", text: L().retry, onclick: function () { submit(); } }),
        el("button", { "class": "ghost", text: L().save, onclick: function () {
          var a = el("a", { href: URL.createObjectURL(new Blob([JSON.stringify(R, null, 1)], { type: "application/json" })), download: "survey_c_" + R.id + ".json" });
          document.body.appendChild(a); a.click(); a.remove();
        } })]));
      document.querySelector(".foot").style.display = "none";
    };
    if (!C.ENDPOINT) { fail(); return; }
    send(R).then(function (ok) {
      if (ok) { try { localStorage.removeItem("survey_c_pending"); } catch (e) {} done(); } else fail();
    });
  }
  function send(obj) {
    var once = function () {
      var ctl = window.AbortController ? new AbortController() : null;
      var tm = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
      return fetch(C.ENDPOINT, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(obj), signal: ctl ? ctl.signal : undefined })
        .then(function (r) { return r.json(); })
        .then(function (j) { clearTimeout(tm); return !!(j && j.ok); })
        .catch(function () { clearTimeout(tm); return false; });
    };
    return once().then(function (ok) { return ok ? true : once(); });
  }
  (function resend() {
    try {
      var p = localStorage.getItem("survey_c_pending");
      if (p && C.ENDPOINT) send(JSON.parse(p)).then(function (ok) { if (ok) localStorage.removeItem("survey_c_pending"); });
    } catch (e) {}
  })();

  window.__R = R;
  buildPages();
  render();
})();
