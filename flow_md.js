// 關卡流程工具：共用計算與「匯出 md」。level-flow.html 載入這個檔。
(function (root) {
  const BOSS = { none: '—', mini: '小 Boss', boss: '關底 Boss' };
  const cell = (s) => String(s == null ? '' : s).replace(/\|/g, '／').replace(/\r?\n+/g, '<br>');
  const stdOf = (c) => (c.segments && c.segments.length) ? c.segments.reduce((a, s) => a + (parseFloat(s.time) || 0), 0) : (+c.min || 0);
  const r1 = (n) => Math.round(n * 10) / 10;

  // ── 敵人：段的 foes（[{e: 敵人庫 id, n: 數量}]）＋ waves ＋ foeNote → 文字與威脅點 ──
  const libOf = (d, id) => (d.enemyLib || []).find((e) => e.id === id);
  function threatOf(d, s) { return (s.foes || []).reduce((a, f) => { const e = libOf(d, f.e); return a + (e && e.threat != null ? e.threat * (+f.n || 0) : 0); }, 0); }
  function foeText(d, s) {
    const list = (s.foes || []).map((f) => { const e = libOf(d, f.e); const nm = e ? e.name : f.e; return e && e.kind === 'Boss' ? nm : `${nm} ×${f.n}`; }).join('、');
    const t = threatOf(d, s), extra = [t ? r1(t) : '', s.waves || ''].filter(Boolean).join('，');
    const out = (list || (s.waves ? '' : '—')) + (extra ? `（${extra}）` : '');
    return s.foeNote ? `${out}｜${s.foeNote}` : out;
  }

  // ── 玩家狀態：欄位在「玩家狀態與拾取」分頁自己定義（D.playerFields）。每章記開場狀態，空白＝沿用上一章，第一章空白＝預設值 ──
  const fieldsOf = (d) => (d && Array.isArray(d.playerFields) ? d.playerFields : []);
  const optsOf = (f) => String(f.opts || '').split(/[,，、]/).map((x) => x.trim()).filter(Boolean);
  function showOf(d, k, v) { const f = fieldsOf(d).find((x) => x.key === k); return v === '' || v == null ? '未定' : v + ((f && f.unit) || ''); }
  function playerOf(d, c) { // 回傳 { st: 實際狀態, own: 本章自己設定的欄位, note }
    const idx = d.chapters.indexOf(c), st = {}, own = {};
    fieldsOf(d).forEach((f) => { st[f.key] = f.def == null ? '' : String(f.def); });
    for (let i = 0; i <= idx; i++) { const e = d.chapters[i].player || {}; fieldsOf(d).forEach((f) => { const v = e[f.key]; if (v !== '' && v != null) { st[f.key] = String(v); if (i === idx) own[f.key] = true; } }); }
    return { st, own, note: (c.player && c.player.note) || '' };
  }
  const playerText = (d, r) => fieldsOf(d).map((f) => `${f.name} ${showOf(d, f.key, r.st[f.key])}`).join('｜') + (r.note ? '｜' + r.note : '');

  // ── 道具、角色、場景庫 ──
  const itemsOf = (d) => (d && Array.isArray(d.itemLib) ? d.itemLib : []);
  const itemOf = (d, k) => itemsOf(d).find((x) => x.name === k);
  const itemOne = (d, x) => { const it = itemOf(d, x.k), u = it ? it.unit : ''; return !u ? (+x.n > 1 ? `${x.k} ×${x.n}` : x.k) : `${x.k} ${x.n} ${u}`; };
  const itemText = (s, d) => [(s.items || []).map((x) => itemOne(d, x)).join('、'), s.itemNote || ''].filter(Boolean).join('｜');
  function chItems(c, d) { const m = new Map(); (c.segments || []).forEach((s) => (s.items || []).forEach((x) => m.set(x.k, (m.get(x.k) || 0) + (+x.n || 1)))); return [...m].map(([k, n]) => itemOne(d, { k, n })).join('、'); }
  const castsOf = (d) => (d && Array.isArray(d.castLib) ? d.castLib : []);
  const castDef = (d) => castsOf(d).filter((x) => x.def).map((x) => x.name);
  const segCast = (s, d) => (Array.isArray(s.cast) ? s.cast : castDef(d));
  const castText = (s, d) => [segCast(s, d).join('、') + (Array.isArray(s.cast) ? '' : '（預設）'), s.castNote || ''].filter(Boolean).join('｜');
  const scenesOf = (d) => (d && Array.isArray(d.sceneLib) ? d.sceneLib : []);
  // 場景群組：空白＝同上一段（同一章內）
  const sceneOf = (c, i) => { const sg = c.segments || []; for (let k = i; k >= 0; k--) if (sg[k] && sg[k].scene) return sg[k].scene; return ''; };
  const sizeOf = (c) => { const sg = c.segments || []; return { w: r1(sg.reduce((a, s) => a + (+s.w || 0), 0)), h: Math.max(0, ...sg.map((s) => +s.h || 0)) }; };
  const actName = (d, id) => { const a = (d.acts || []).find((x) => x.id === id); return a ? a.name : id; };

  function toMd(d) {
    const ch = d.chapters, M = ch.filter((c) => c.m);
    const combat = ch.filter((c) => c.kind === 'combat'), mCombat = M.filter((c) => c.kind === 'combat');
    const sum = (list) => r1(list.reduce((a, c) => a + stdOf(c), 0));
    const sa = sum(ch), ma = sum(M), pf = +d.playFactor || 1;
    const L = [];
    L.push(`# ${d.title || '關卡流程'}｜關卡結構 v${d.version || '—'}`, '');
    L.push(`> 由「關卡流程工具」匯出（${new Date().toISOString().slice(0, 10)}）。要改內容請回工具裡改，再重新匯出。`, '');
    L.push('## 0. 總覽', '');
    L.push(`- 完整版：${ch.length} 章（戰鬥 ${combat.length}、劇情 ${ch.length - combat.length}）。標準 ${sa} 分（${(sa / 60).toFixed(1)} 小時）→ **玩家實玩 ×${pf} ≈ ${Math.round(sa * pf)} 分（${(sa * pf / 60).toFixed(1)} 小時）**。`);
    L.push(`- 精簡版（若要砍）：保留 ${M.length} 章（戰鬥 ${mCombat.length}），標準 ${ma} 分 → 實玩約 ${Math.round(ma * pf)} 分；砍掉 ${ch.filter((c) => !c.m).map((c) => c.code).join('、') || '—'}。`);
    ['timeNote', 'threatNote', 'checkpointNote', 'storyCurveNote', 'sizeNote'].forEach((k) => { if (d[k]) L.push(`- ${d[k]}`); });
    const gb = ch.filter((c) => c.greybox);
    if (gb.length) L.push(`- 原型（灰盒）範圍：${gb.map((c) => `**${c.code} ${c.title}：${c.greybox}**`).join('、')}。`);
    L.push('');
    d.acts.forEach((a) => {
      L.push(`## ${a.name}${a.sub ? '｜' + a.sub : ''}`, '', a.region ? `地區：${a.region}` : '', '');
      L.push('| 章 | 地點 | 本章新要素 | 標準→實玩 | 長×最高（畫面） | 遊戲強度 | 劇情強度 | Boss | 精簡版 |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- |');
      ch.filter((c) => c.act === a.id).forEach((c) => {
        const t = `**${c.code} ${c.title}**${c.tag ? `（${c.tag}）` : ''}${c.greybox ? ` ★原型：${c.greybox}` : ''}`;
        const els = c.kind === 'story' ? '非戰鬥' : (c.newEls || []).join('；');
        const boss = c.bossType === 'none' || !c.bossType ? '—' : `${BOSS[c.bossType] || c.bossType}：${c.boss}`;
        const st = stdOf(c);
        L.push(`| ${cell(t)} | ${cell(c.place)} | ${cell(els)} | ${r1(st)}→${Math.round(st * pf)} 分 | ${(c.segments || []).length ? sizeOf(c).w + '×' + sizeOf(c).h : '—'} | ${c.kind === 'story' ? '—' : c.intensity} | ${c.story == null ? '—' : c.story}${c.beat ? '（' + c.beat + '）' : ''} | ${cell(boss)} | ${c.m ? '保留' : '可砍'} |`);
      });
      L.push('');
      ch.filter((c) => c.act === a.id).forEach((c) => {
        L.push(`### ${c.code} ${c.title}${c.place ? '｜' + c.place : ''}`, '', `- 大綱：${c.outline || '—'}`);
        if (c.notes) L.push(`- 備註：${c.notes}`);
        if (c.kind !== 'story' && fieldsOf(d).length) L.push(`- 玩家開場狀態：${playerText(d, playerOf(d, c))}`);
        if (c.segments && c.segments.length) {
          L.push(`- 分段：${c.segments.length} 段，標準 ${r1(stdOf(c))} 分 → 實玩約 ${Math.round(stdOf(c) * pf)} 分；總長 ${sizeOf(c).w} 個畫面寬、最高 ${sizeOf(c).h} 個畫面高`);
          L.push('', '| 段 | 名稱 | 場景群組 | 分 | 寬×高 | 遊戲 | 劇情 | 新要素 | 敵人（威脅點） | 機關／演出 | 出場 | 重生點 | 拾取 | 對應大綱 |', '| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |');
          c.segments.forEach((s, i) => L.push(`| ${i + 1} | ${cell(s.name)} | ${s.scene ? cell(s.scene) : sceneOf(c, i) ? '〃' : '—'} | ${cell(s.time)} | ${s.w || '—'}×${s.h || '—'} | ${cell(s.intensity)} | ${cell(s.story)} | ${cell(s.newEl)} | ${cell(foeText(d, s))} | ${cell(s.mech)} | ${cell(castText(s, d))} | ${cell([s.cp, s.storyNode ? '★ 劇情節點' : ''].filter(Boolean).join('｜'))} | ${cell(itemText(s, d)) || '—'} | ${cell(s.outline)} |`));
          const sc = c.segments.map((s, i) => [s, i]).filter(([s]) => s.script && s.script.trim());
          if (sc.length) { L.push('', '#### 對戲腳本', ''); sc.forEach(([s, i]) => { L.push(`**${i + 1}. ${s.name || '（未命名）'}**`, ''); s.script.trim().split(/\r?\n/).forEach((ln) => L.push('> ' + ln)); L.push(''); }); }
        } else L.push('- 分段：還沒寫。');
        L.push('');
      });
    });
    if (d.enemyLib && d.enemyLib.length) {
      const used = {}; ch.forEach((c) => (c.segments || []).forEach((s) => (s.foes || []).forEach((f) => { (used[f.e] = used[f.e] || new Set()).add(c.code); })));
      L.push('## 敵人庫', '', '| 編號 | 敵人 | 類別 | 職能 | 威脅點 | 出現章節 |', '| --- | --- | --- | --- | --- | --- |');
      d.enemyLib.forEach((e) => L.push(`| ${e.code ? '`' + e.code + '`' : '—'} | ${cell(e.name)} | ${cell(e.kind)} | ${cell(e.role)} | ${e.threat == null ? '不計' : e.threat} | ${used[e.id] ? [...used[e.id]].join('、') : '—'} |`));
      L.push('');
    }
    if (fieldsOf(d).length) {
      L.push('## 玩家狀態與拾取', '', '> 各章空白＝沿用上一章（表裡寫〃）。', '', `| 章 | ${fieldsOf(d).map((f) => cell(f.name)).join(' | ')} | 本章拾取 | 備註 |`, `| --- | ${fieldsOf(d).map(() => '---').join(' | ')} | --- | --- |`);
      ch.filter((c) => c.kind !== 'story').forEach((c) => { const r = playerOf(d, c); L.push(`| ${c.code} | ${fieldsOf(d).map((f) => cell(showOf(d, f.key, r.st[f.key])) + (r.own[f.key] ? '' : '〃')).join(' | ')} | ${cell(chItems(c, d)) || '—'} | ${cell(r.note)} |`); });
      L.push('');
    }
    { const used = {}; ch.forEach((c) => (c.segments || []).forEach((s) => (s.items || []).forEach((x) => { (used[x.k] = used[x.k] || new Set()).add(c.code); })));
      L.push('## 道具庫', '', '| 編號 | 道具 | 類別 | 單位 | 說明 | 出現章節 |', '| --- | --- | --- | --- | --- | --- |');
      itemsOf(d).forEach((x) => L.push(`| ${x.code ? '`' + x.code + '`' : '—'} | ${cell(x.name)} | ${cell(x.group)} | ${cell(x.unit) || '—'} | ${cell(x.note) || '—'} | ${used[x.name] ? [...used[x.name]].join('、') : '—'} |`));
      L.push(''); }
    { const used = {}; ch.forEach((c) => (c.segments || []).forEach((s) => segCast(s, d).forEach((n) => { (used[n] = used[n] || new Set()).add(c.code); })));
      L.push('## 角色（Cast）庫', '', '> 段落沒另外設定出場的，就是「預設出場」打勾的角色（通常是主角）。', '', '| 編號 | 角色 | 類別 | 預設出場 | 說明 | 出現章節 |', '| --- | --- | --- | --- | --- | --- |');
      castsOf(d).forEach((x) => L.push(`| ${x.code ? '`' + x.code + '`' : '—'} | ${cell(x.name)} | ${cell(x.group)} | ${x.def ? '是' : '—'} | ${cell(x.note) || '—'} | ${used[x.name] ? [...used[x.name]].join('、') : '—'} |`));
      L.push(''); }
    { const used = {}; ch.forEach((c) => (c.segments || []).forEach((s, i) => { const v = sceneOf(c, i); if (v) (used[v] = used[v] || new Set()).add(c.code); }));
      L.push('## 場景庫', '', '> 節拍表的「場景群組」從這裡選；空白＝同上一段。', '', '| 場景 | 地區 | 預計章節 | 說明 | 實際用到 |', '| --- | --- | --- | --- | --- |');
      scenesOf(d).forEach((x) => L.push(`| ${cell(x.name)} | ${cell(x.group) || '—'} | ${cell(x.ch) || '—'} | ${cell(x.note) || '—'} | ${used[x.name] ? [...used[x.name]].join('、') : '—'} |`));
      L.push(''); }
    L.push('## 新要素教學曲線（教→測→混→變）', '');
    const cols = ch.filter((c) => c.kind === 'combat');
    L.push(`| 要素 | 類別 | ${cols.map((c) => cell(c.code)).join(' | ')} |`);
    L.push(`| --- | --- | ${cols.map(() => '---').join(' | ')} |`);
    (d.elements || []).forEach((e) => L.push(`| ${cell(e.name)} | ${cell(e.kind)} | ${cols.map((c) => (e.cells || {})[c.id] || '').join(' | ')} |`));
    L.push('');
    L.push('## 待決問題', '');
    (d.questions || []).forEach((q) => {
      const where = (q.chapters || []).map((id) => (ch.find((c) => c.id === id) || {}).code || id).join('、');
      L.push(`- **❓${q.id}**${q.status === 'done' ? '（已決）' : ''}［${where}］${q.text}${q.answer ? `\n  - 決定：${q.answer}` : ''}`);
    });
    if (d.removed && d.removed.length) {
      L.push('', '## 移除區（可在工具裡還原）', '');
      d.removed.forEach((c) => L.push(`- ${c.code} ${c.title}${c.place ? '（' + c.place + '）' : ''}`));
    }
    L.push('');
    return L.join('\n');
  }

  // ── 匯出一章給關卡編輯器（例如 LDtk、Tiled、自製編輯器）用的 JSON：段落由左往右排、底部對齊 ──
  function chapterJson(d, ch) {
    const scr = d.screen || {}, SW = +scr.w || 1920, SH = +scr.h || 1080, GRID = +scr.grid || 16;
    const snap = (v) => Math.round(v / GRID) * GRID;
    const enemy = (eid) => libOf(d, eid) || { id: eid, name: '（敵人庫找不到）', code: '', kind: '', threat: 0 };
    let x = 0, num = 0;
    const segments = (ch.segments || []).map((s) => {
      num += 1;
      const wU = +s.w || 1, hU = +s.h || 1, pw = snap(wU * SW), ph = snap(hU * SH);
      const foes = (s.foes || []).map((f) => { const e = enemy(f.e); return { name: e.name, code: e.code || '', kind: e.kind, threat: e.threat, count: +f.n || 0 }; });
      const seg = {
        no: num, levelId: `${String(ch.code || ch.id).replace(/[^\w-]+/g, '')}_${String(num).padStart(2, '0')}`, name: s.name,
        minutes: +s.time || 0, sizeScreens: { w: wU, h: hU }, sizePx: { w: pw, h: ph }, worldPx: { x, y: -ph },
        greybox: false, storyNode: !!s.storyNode, respawn: s.cp || '', scene: s.scene || '', cast: segCast(s, d),
        newElement: s.newEl || '', mechanics: s.mech || '', outline: s.outline || '', script: s.script || '',
        enemies: foes, threatTotal: foes.reduce((a, f) => a + (+f.threat || 0) * f.count, 0), waves: s.waves || '', enemyNote: s.foeNote || '',
        items: (s.items || []).map((i) => { const it = itemOf(d, i.k) || { name: i.k, code: '', group: '' }; return { name: it.name, code: it.code || '', group: it.group || '', count: +i.n || 0 }; }),
        itemNote: s.itemNote || ''
      };
      x += pw; return seg;
    });
    const m = /第?\s*(\d+)\s*[～~\-–]\s*(\d+)\s*段?/.exec(ch.greybox || '');
    if (m) for (const s of segments) s.greybox = s.no >= +m[1] && s.no <= +m[2];
    const top = segments.length ? Math.min(...segments.map((s) => s.worldPx.y)) : 0;
    for (const s of segments) s.worldPx.y -= top;
    const uniq = (list) => [...new Map(list.map((v) => [v.name, v])).values()];
    return {
      _note: '由關卡流程工具匯出。這份是匯出品，改這裡不會回寫工具；工具改了就重新匯出。',
      exportedAt: new Date().toISOString(),
      project: d.title || '', version: d.version || '',
      chapter: { id: ch.id, code: ch.code, title: ch.title, place: ch.place, act: actName(d, ch.act), gameIntensity: ch.intensity, storyIntensity: ch.story, minutesStandard: segments.reduce((a, s) => a + s.minutes, 0), greybox: ch.greybox || '', outline: ch.outline || '', newElements: ch.newEls || [], notes: ch.notes || '' },
      units: { note: '段落寬高以「畫面」為單位（1＝一個畫面）。下面的 px 已依「專案設定」的畫面尺寸換算並對齊格子。', screenPx: { w: SW, h: SH }, gridSize: GRID },
      segments,
      enemyTypes: uniq(segments.flatMap((s) => s.enemies)).map(({ name, code, kind, threat }) => ({ name, code, kind, threat })),
      itemTypes: uniq(segments.flatMap((s) => s.items)).map(({ name, code, group }) => ({ name, code, group }))
    };
  }

  toMd.foeText = foeText; toMd.threatOf = threatOf; toMd.sizeOf = sizeOf;
  const api = { toMd, chapterJson };
  if (typeof module !== 'undefined') module.exports = api;
  else {
    root.levelFlowToMd = toMd; root.levelFlowChapterJson = chapterJson;
    root.levelFlowFoe = { text: foeText, threat: threatOf, size: sizeOf };
    root.levelFlowPlayer = { of: playerOf, text: playerText, show: showOf, fields: fieldsOf, opts: optsOf, items: itemText, chItems, itemsOf, itemOf, castsOf, castDef, segCast, castText, sceneOf, scenesOf };
  }
})(typeof window !== 'undefined' ? window : globalThis);
