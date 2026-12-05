// 關卡流程工具的「範例資料」。第一次打開、或按「重設為範例」時會載入這份。
// 你的實際資料存在瀏覽器（和你選的 JSON 存檔檔案）裡，不會寫回這個檔；這個檔可以不用動。
window.LEVEL_DATA = {
  "title": "我的遊戲（範例）",
  "version": "0.1",
  "playFactor": 1.2,
  "screen": { "w": 1920, "h": 1080, "grid": 16 },
  "timeNote": "標準時長＝熟手照節拍表打完的時間（各段時長加總）。玩家實玩＝標準 × 實玩係數（涵蓋跑圖、學操作、陣亡重來、看劇情、找收集品）。係數在標題列可以改。",
  "threatNote": "威脅點來自「敵人庫」：每種敵人給一個點數，段落會自動加總。建議的同畫面預算：教學 3～4、一般 5～7、高潮 7～9；超過就分波，每一波各自守預算。具名 Boss 可以留空不計點。",
  "checkpointNote": "重生點（死亡後從這裡重來）手動規劃，通常幾段才給一個。★ 劇情節點＝重要劇情處，一定存檔。",
  "storyCurveNote": "劇情強度可以照三幕結構排：一連串愈來愈強的危機，每次危機後短暫回落，最後衝到高潮。章的劇情強度＝本章最高的一段。",
  "sizeNote": "關卡尺寸單位：1 個畫面＝1 單位。寬 3＝玩家會經過 3 個畫面寬；高同理（高 2＝上下兩層畫面）。",
  "acts": [
    { "id": "A1", "name": "第一幕", "sub": "出發", "region": "村莊、森林與礦坑" }
  ],
  "chapters": [
    {
      "id": "C1", "act": "A1", "code": "CH.01", "title": "森林入口", "tag": "教學關", "place": "村外森林",
      "kind": "combat", "m": true, "bossType": "mini", "boss": "大野豬（直線衝撞，考跳躍時機）",
      "min": 6, "max": 10, "intensity": 3, "story": 4, "beat": "催化事件", "greybox": "第 1～2 段",
      "outline": "主角離開村子進入森林，學會移動、跳躍和攻擊，最後擊退堵在路口的大野豬。",
      "newEls": ["基本操作：移動、跳、攻擊", "史萊姆、蝙蝠登場", "第一次上下兩層地形"],
      "notes": "這章的範例資料都可以直接改掉或刪掉。",
      "player": {},
      "segments": [
        {
          "name": "開場＋教學", "time": 2, "w": 3, "h": 1, "intensity": "", "story": "", "newEl": "移動、跳、攻擊",
          "foes": [{ "e": "slime", "n": 2 }], "items": [], "itemNote": "", "waves": "", "foeNote": "史萊姆站在平地，打不還手",
          "mech": "平地→小台階→矮牆，畫面角落提示按鍵", "cp": "✓ 開頭", "storyNode": true, "outline": "離開村子",
          "scene": "村莊", "cast": ["主角", "村長"], "castNote": "村長只在開頭對話",
          "script": "村長：森林最近不太平靜，路上小心。\n主角：交給我吧。"
        },
        {
          "name": "林間小路", "time": 3, "w": 5, "h": 2, "intensity": "", "story": "", "newEl": "上下兩層地形",
          "foes": [{ "e": "slime", "n": 3 }, { "e": "bat", "n": 2 }], "items": [{ "k": "回復藥", "n": 1 }], "itemNote": "上層樹枝的盡頭",
          "waves": "分兩波", "foeNote": "蝙蝠從上層飛下來", "mech": "樹枝平台分上下兩層，上層比較快但有蝙蝠",
          "cp": "", "outline": "", "scene": "森林", "castNote": "", "script": ""
        },
        {
          "name": "小 Boss：大野豬", "time": 2, "w": 1.5, "h": 1, "intensity": "", "story": "", "newEl": "",
          "foes": [{ "e": "boar", "n": 1 }], "items": [{ "k": "礦坑鑰匙", "n": 1 }], "itemNote": "打倒後掉落",
          "waves": "", "foeNote": "", "mech": "空地兩側有樹樁可以踩，閃過衝撞再反擊", "cp": "✓ Boss 前", "storyNode": true,
          "outline": "擊退大野豬", "scene": "", "castNote": "", "script": "主角：……牠是被什麼東西嚇出來的？"
        }
      ]
    },
    {
      "id": "C2", "act": "A1", "code": "CH.02", "title": "廢棄礦坑", "tag": "", "place": "森林深處的礦坑",
      "kind": "combat", "m": true, "bossType": "boss", "boss": "礦坑守衛（石像，弱點在背後）",
      "min": 10, "max": 14, "intensity": 5, "story": 6, "beat": "劇情點一", "greybox": "",
      "outline": "主角用鑰匙打開礦坑，發現森林異狀的源頭。夥伴在這章加入。",
      "newEls": ["弓箭手、持盾兵登場", "二段跳"],
      "notes": "",
      "player": { "weapon": "鐵劍", "ability": "二段跳" },
      "segments": [
        {
          "name": "礦坑入口", "time": 2, "w": 3, "h": 1, "intensity": "", "story": "", "newEl": "弓箭手",
          "foes": [{ "e": "archer", "n": 2 }, { "e": "slime", "n": 2 }], "items": [], "itemNote": "",
          "waves": "", "foeNote": "弓箭手站在高處", "mech": "礦車軌道，入口有木箱可以當掩體", "cp": "✓ 開頭", "storyNode": true,
          "outline": "進入礦坑", "scene": "礦坑", "cast": ["主角", "夥伴"], "castNote": "夥伴在這段加入",
          "script": "夥伴：你也是來找源頭的？一起走吧。\n主角：好，跟緊我。"
        },
        {
          "name": "垂直礦井", "time": 3, "w": 2, "h": 3, "intensity": "", "story": "", "newEl": "二段跳",
          "foes": [{ "e": "bat", "n": 3 }, { "e": "shield", "n": 1 }], "items": [{ "k": "二段跳靴", "n": 1 }, { "k": "回復藥", "n": 2 }], "itemNote": "二段跳靴在井底，拿到才上得去",
          "waves": "", "foeNote": "持盾兵守在出口", "mech": "往上爬的井道，平台間距只有二段跳才過得去", "cp": "✓ 尾部",
          "outline": "", "scene": "", "castNote": "", "script": ""
        },
        {
          "name": "Boss：礦坑守衛", "time": 3, "w": 1.5, "h": 1, "intensity": "", "story": "", "newEl": "",
          "foes": [{ "e": "golem", "n": 1 }], "items": [], "itemNote": "",
          "waves": "", "foeNote": "", "mech": "兩段式：第二段地板崩落，改在礦車上打", "cp": "✓ Boss 階段間", "storyNode": true,
          "outline": "打倒守衛，看到礦坑深處的異光", "scene": "", "castNote": "", "script": ""
        }
      ]
    }
  ],
  "elements": [
    { "id": "e1", "name": "史萊姆", "kind": "敵人", "cells": { "C1": "教", "C2": "混" } },
    { "id": "e2", "name": "弓箭手", "kind": "敵人", "cells": { "C2": "教測" } },
    { "id": "e3", "name": "上下兩層地形", "kind": "地形", "cells": { "C1": "教", "C2": "變" } }
  ],
  "questions": [
    { "id": "Q1", "status": "open", "chapters": ["C1"], "text": "教學關要不要放小 Boss？會不會太早？", "answer": "" },
    { "id": "Q2", "status": "done", "chapters": ["C2"], "text": "二段跳要在哪一章拿到？", "answer": "CH.02 垂直礦井的井底。" }
  ],
  "removed": [],
  "enemyLib": [
    { "id": "slime", "code": "ENM.001", "name": "史萊姆", "kind": "雜兵", "role": "慢慢靠近，碰到才扣血", "threat": 1 },
    { "id": "bat", "code": "ENM.002", "name": "蝙蝠", "kind": "雜兵", "role": "從上方俯衝", "threat": 1 },
    { "id": "archer", "code": "ENM.003", "name": "弓箭手", "kind": "雜兵", "role": "遠距離，站在高處", "threat": 1.5 },
    { "id": "shield", "code": "ENM.004", "name": "持盾兵", "kind": "菁英", "role": "正面擋攻擊，要繞背", "threat": 3 },
    { "id": "boar", "code": "ENM.101", "name": "大野豬", "kind": "小 Boss", "role": "直線衝撞", "threat": 5 },
    { "id": "golem", "code": "ENM.201", "name": "礦坑守衛", "kind": "Boss", "role": "兩段式 Boss", "threat": null }
  ],
  "itemLib": [
    { "name": "回復藥", "code": "ITM.001", "group": "補給", "unit": "個", "note": "回 1 格血" },
    { "name": "金幣袋", "code": "ITM.002", "group": "收集", "unit": "個", "note": "" },
    { "name": "礦坑鑰匙", "code": "ITM.101", "group": "關鍵道具", "unit": "", "note": "打開 CH.02 的礦坑" },
    { "name": "二段跳靴", "code": "ITM.201", "group": "能力升級", "unit": "", "note": "永久能力" }
  ],
  "castLib": [
    { "name": "主角", "code": "", "group": "玩家角色", "def": true, "note": "玩家角色" },
    { "name": "夥伴", "code": "", "group": "同伴", "def": false, "note": "CH.02 加入" },
    { "name": "村長", "code": "", "group": "村民", "def": false, "note": "" }
  ],
  "sceneLib": [
    { "name": "村莊", "group": "地上", "ch": "01", "note": "" },
    { "name": "森林", "group": "地上", "ch": "01", "note": "樹枝平台、上下兩層" },
    { "name": "礦坑", "group": "地下", "ch": "02", "note": "礦車軌道、垂直井道" }
  ],
  "playerFields": [
    { "key": "hp", "name": "血量上限", "def": "3", "opts": "3, 4, 5, 6", "unit": " 格" },
    { "key": "weapon", "name": "武器", "def": "木劍", "opts": "木劍, 鐵劍, 弓", "unit": "" },
    { "key": "potion", "name": "回復藥", "def": "1", "opts": "0, 1, 2, 3", "unit": " 個" },
    { "key": "ability", "name": "能力", "def": "無", "opts": "無, 二段跳, 衝刺", "unit": "" }
  ]
};
