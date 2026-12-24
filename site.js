/* ============================================================
   霂影像官網：所有作品與聯絡資料都在這一頁

   加一支 YouTube 長片 → 在 long 最上面加一行
     { id: "影片代碼", date: "2026-12-01", t: "短標題", c: "創作者" }
     cat: "reality" 是實境秀，"sponsored" 是業配；不填就歸在頻道合作
   加一支短影音 → 在 short 最上面加一行
     { id: "IG 網址 reel/ 後面那串代碼", t: "品牌或主題", c: "創作者" }

   封面：加完之後到 GitHub → Actions → build-assets → Run workflow，
   長片會自動抓影片裡的畫面當封面（想換張，改 tools/assets.json 的 1、2、3）。
   短影音的封面要自己放：img/t/代碼-540.webp，540×960
   ============================================================ */
const SITE = {
  email: "rick58460012@gmail.com",
  contact: "Rick",
  playlists: {
    long: "PL9GynfDuKgKEW5Cv2VxNSR-kYl_6Idnps",
    short: "PL9GynfDuKgKHpYu0XWvnu0m3t-rJQDIN-",
    event: "PL9GynfDuKgKHSZFjBSnfAhj-oyUez93Ij"
  },

  /* 首頁大畫面：one 是一整格，three 是分成三格 */
  hero: {
    wide: ["9Tt6s7NcrDQ", "X9dDEl4xtUE", "_5QKVF8Tz2I"],
    tall: ["DIJNve5Tn0r", "DGp6oJHPi1q", "De9TLt2Mv_z"],
    talls: [["DIJNve5Tn0r", "De9TLt2Mv_z", "DMXg1M7xHO8"], ["DIdig8Ixsh3", "DIlYXjwR-0J", "DGp6oJHPi1q"]],
    wides: [["_5QKVF8Tz2I", "9Tt6s7NcrDQ", "Nxvf0QETbqw"], ["X9dDEl4xtUE", "CLqnnZaq84A", "0HbNrKfoNvY"]]
  },

  /* 精選：每一排一支橫式、兩支直式 */
  picks: [
    ["edT553h7gwg", "DRCFnN9jyZg", "DXwVMv6pXvM"],
    ["DIbRtRzzTyZ", "DGfZbFsxCTG", "sVh3cxpeLMg"],
    ["5uPsjY-ThYI", "DQEVgBAD0ba", "DHnq-FkyCxb"]
  ],

  long: [
    { id: "UBe_mhVOEo8", date: "2026-10-04", t: "劍湖山親子兩天一夜", c: "佳娜祖雄 蒳家人" },
    { id: "FCWmnmIlKSk", date: "2026-10-02", t: "吃爆新竹南寮漁港", c: "那個女生 Kiki" },
    { id: "RlR-xkeiF0s", date: "2026-09-16", t: "太神秘了吧 #13　宜蘭隱藏美食", c: "那個女生 Kiki" },
    { id: "8OL0E_wDJkE", date: "2026-09-03", t: "三款 LG WashTower 開箱評比", c: "莫娜 Moana" },
    { id: "Nxvf0QETbqw", date: "2026-06-26", t: "看 1 分鐘棋譜，認出自己的比賽", c: "嘉嘉老師GO" },
    { id: "bxwgi3t623s", date: "2026-04-04", t: "設計師入住自己家 1.5 年的真心話", c: "小林美家" },
    { id: "Slr5yVvrzUw", date: "2026-03-27", t: "五人聯手，對決 AI 黑嘉嘉", c: "嘉嘉老師GO" },
    { id: "Xe5PwpBgGPg", date: "2026-03-06", t: "圍棋術語黑白猜", c: "嘉嘉老師GO" },
    { id: "_5QKVF8Tz2I", date: "2026-01-24", t: "客廳一定要有沙發？輝葉 AI 追夢椅", c: "小林美家" },
    { id: "pJUyIiYJdBE", date: "2026-01-21", t: "不做功課玩北海道 24 小時", c: "那個女生 Kiki" },
    { id: "fPBLWY1cJ_k", date: "2025-12-17", t: "偷偷跟爸媽去新竹玩", c: "那個女生 Kiki" },
    { id: "Z_QzWwQFdbY", date: "2025-11-28", t: "弈世界玩家 EP8　終局之戰", c: "嘉嘉老師GO", cat: "reality" },
    { id: "CLoWV3o5x0U", date: "2025-11-14", t: "弈世界玩家 EP7　盲棋還讓 6 子", c: "嘉嘉老師GO", cat: "reality" },
    { id: "Ke67iKp8TaM", date: "2025-11-07", t: "弈世界玩家 EP6　讀秒下棋像拆炸彈", c: "嘉嘉老師GO", cat: "reality" },
    { id: "5uPsjY-ThYI", date: "2025-10-31", t: "弈世界玩家 EP5　跟小朋友一起上課", c: "嘉嘉老師GO", cat: "reality" },
    { id: "j15H6JKFuxI", date: "2025-10-24", t: "弈世界玩家 EP4　隱藏攝影機測專注力", c: "嘉嘉老師GO", cat: "reality" },
    { id: "aVTcDL4HoQE", date: "2025-10-17", t: "弈世界玩家 EP3　1 分之差生死戰", c: "嘉嘉老師GO", cat: "reality" },
    { id: "WnIGgVe9xew", date: "2025-10-10", t: "弈世界玩家 EP2　第一堂課就開戰", c: "嘉嘉老師GO", cat: "reality" },
    { id: "Q4twdIxRMYc", date: "2025-10-03", t: "弈世界玩家 EP1　女偶像勇闖弈世界", c: "嘉嘉老師GO", cat: "reality" },
    { id: "edT553h7gwg", date: "2025-08-17", t: "龜兔賽跑，誰最先抵達高雄", c: "八三夭 831" },
    { id: "WxFwrpnC3fM", date: "2025-08-09", t: "搭不同交通工具去高雄直播", c: "八三夭 831" },
    { id: "SFvLtN1Lb5U", date: "2025-07-19", t: "29 坪法式中古奶油宅開箱", c: "小林美家" },
    { id: "23Wzoz2ea1g", date: "2025-05-29", t: "開放式露營 EP5　一對一？先不要", c: "寧呀寧呀" },
    { id: "MtgTfpKHm-g", date: "2025-01-22", t: "小口琴 水離子高速吹風機", c: "詹子晴丫頭", cat: "sponsored" },
    { id: "jD9kIYVjPt8", date: "2025-01-22", t: "CeraVe 適樂膚", c: "詹子晴丫頭", cat: "sponsored" },
    { id: "8uB86H-i_ZQ", date: "2024-07-24", t: "潮流媒體 3 對 3 籃球賽", c: "JUKSY 街星" },
    { id: "u9zo67Qb_h8", date: "2024-06-15", t: "Computex 2024　darkFlash 新品", c: "貝爾熊派" },
    { id: "DIFZnVpasRM", date: "2024-05-18", t: "最熱門的醫美項目前三名", c: "小晴人 BabyChing" },
    { id: "tuvZiq-ROTs", date: "2024-05-16", t: "HUAWEI WATCH FIT 3 開箱", c: "莫娜 Moana" },
    { id: "VfEjNQDO1x8", date: "2024-01-10", t: "Check2Check 淨顏溫感水秒機", c: "P.STAR", cat: "sponsored" },
    { id: "aVmXSoxfo84", date: "2023-12-14", t: "Bikniks 超電力野餐行旅車", c: "小晴人 BabyChing" },
    { id: "bQG-fm9lC4M", date: "2023-09-16", t: "〈給想要綻放的人〉MV 幕後花絮", c: "八三夭 831" },
    { id: "0HbNrKfoNvY", date: "2023-09-08", t: "FIAT Barchetta 老車開箱", c: "Hyper Monster 猛獸俱樂部" },
    { id: "k9MHY0veQEw", date: "2023-07-17", t: "挺夢特攻隊 EP1　堅持嘻哈夢", c: "Dcard 報報" },
    { id: "PQywJYIZFBU", date: "2023-06-28", t: "夏天的北海岸怎麼玩", c: "Dcard 報報" },
    { id: "qPtoWon-Bkc", date: "2023-05-10", t: "聖子＆Zona 假面閨蜜約會", c: "Dcard 報報" },
    { id: "mHGCGc1Wijo", date: "2023-01-29", t: "Alfa Romeo 159 全車大改造", c: "Hyper Monster 猛獸俱樂部" },
    { id: "uMX6lHI6Tbk", date: "2022-12-11", t: "喝酒遊戲大爆料", c: "佳娜祖雄 蒳家人" },
    { id: "bIUkws0E_ss", date: "2022-10-21", t: "Samsung QLED 4K", c: "小晴人 BabyChing" },
    { id: "BHUVNlmVt44", date: "2022-10-01", t: "Costco 高 CP 值好物推薦", c: "小晴人 BabyChing" },
    { id: "CLqnnZaq84A", date: "2022-07-11", t: "登高計畫　陽明山會師大縱走", c: "陽明交大 課外組" },
    { id: "KPDBbYE69h8", date: "2022-06-25", t: "脫單企劃 EP2", c: "佳娜祖雄 蒳家人" },
    { id: "llGozb02icA", date: "2022-05-24", t: "Samsung Galaxy Tab S8 Ultra", c: "小晴人 BabyChing" },
    { id: "sVh3cxpeLMg", date: "2021-09-02", t: "賓士 G500 開箱", c: "Vic 陳雋希" },
    { id: "4W8BlgHxoHQ", date: "2021-08-26", t: "施語庭《GREEN》MV 幕後花絮", c: "硬搞娛樂" },
    { id: "9Tt6s7NcrDQ", date: "2021-07-29", t: "男生長髮 6 種綁法", c: "Vic 陳雋希" },
    { id: "TRE61BG6-18", date: "2021-07-22", t: "現代輕工業風裝潢開箱", c: "Vic 陳雋希" },
    { id: "doZ44eqiifM", date: "2021-06-17", t: "男生留長髮，過渡期怎麼撐", c: "Vic 陳雋希" },
    { id: "T4FqLJwD22g", date: "2021-04-16", t: "夏日花襯衫 8 種穿搭", c: "Vic 陳雋希" }
  ],

  short: [
    { id: "DfhRyHtzKHz", t: "瑞丹絲", c: "佳娜祖雄 蒳家人" },
    { id: "DfZZIcJROp-", t: "爾聲空間 3.0 開幕", c: "小林美家" },
    { id: "DfCFmUHB47R", t: "Electrolux 安心管家 800", c: "小林美家" },
    { id: "De9TLt2Mv_z", t: "第 61 屆金鐘獎 星光大道", c: "夏和熙" },
    { id: "De1Sj8Vp5YR", t: "愷達生醫 洗顏慕絲", c: "佳娜祖雄 蒳家人" },
    { id: "DeI7VIMpTG7", t: "Dr. May 美博士 防曬", c: "陳小藍" },
    { id: "Dd83EhzsOVl", t: "SKINTIFIC 防曬", c: "詹子晴丫頭" },
    { id: "Db-q-a6Tlg_", t: "Durex 杜蕾斯", c: "DeerDeer米鹿" },
    { id: "Dbsqj7SvBmm", t: "SKINTIFIC PDRN", c: "詹子晴丫頭" },
    { id: "DZ7XhYIBAnV", t: "celimax", c: "詹子晴丫頭" },
    { id: "DZKkBObpRjX", t: "AGE20'S 爆水粉餅", c: "陳小藍" },
    { id: "DXwVMv6pXvM", t: "輝葉 COZY SEAT", c: "陳小藍" },
    { id: "DMXg1M7xHO8", t: "OSIM 天王工學椅", c: "張瀚元" },
    { id: "DIbRtRzzTyZ", t: "Zenyum 綻雅", c: "許斐棋" },
    { id: "DIJNve5Tn0r", t: "Zenyum 綻雅", c: "以芯 Hailey" },
    { id: "DHnq-FkyCxb", t: "Zenyum 綻雅", c: "張瀚元" }
  ],

  drama: [
    { name: "戀愛菜鳥請上車", c: "詹子晴丫頭", ep: ["DIdig8Ixsh3", "DIgIb5qxPp7", "DIi1O_YRzUV", "DIlYXjwR-0J", "DItJECaR5VP", "DQEVgBAD0ba", "DQG9VU0D3m-", "DQoaytzD37Q", "DQrHuSSD-_T", "DRCFnN9jyZg"], sub: ["報到", "意外", "偷竊", "動心", "爭取"] },
    { name: "愛上設計之我的設計師", c: "詹子晴丫頭", ep: ["DGc-FWTxU0T", "DGfZbFsxCTG", "DGiU9IPv4bx", "DGp6oJHPi1q", "DGsTo45Rt8E"], sub: ["驚喜", "試探", "騙子", "謊言", "真相"] }
  ],

  event: [
    { id: "tBcHb1ipQcE", date: "2025-04-30", t: "《candy》簽唱會", c: "邱勝翊＆邱宇辰" },
    { id: "X9dDEl4xtUE", date: "2025-01-22", t: "金鐘獎 Vlog", c: "夏和熙" },
    { id: "B779FV-KPnk", date: "2025-01-22", t: "宇宙星辰 music party", c: "邱宇辰" }
  ],

  /* 合作頻道（訂閱數為 2026 年 11 月資料） */
  channels: [
    { n: "那個女生 Kiki", s: "117 萬訂閱", u: "https://www.youtube.com/@minikiki_0529", i: "minikiki_0529" },
    { n: "詹子晴丫頭", s: "Instagram", u: "https://www.instagram.com/ava112411/", i: "ava112411" },
    { n: "DeerDeer米鹿", s: "23.1 萬訂閱", u: "https://www.youtube.com/@deerdeermilu", i: "deerdeermilu" },
    { n: "佳娜祖雄 蒳家人", s: "20.8 萬訂閱", u: "https://www.youtube.com/@_tatiana_lin", i: "_tatiana_lin" },
    { n: "陳小藍", s: "Instagram", u: "https://www.instagram.com/lannychenchu/", i: "lannychenchu" },
    { n: "Linda 零打", s: "7.46 萬訂閱", u: "https://www.youtube.com/@lindawuss", i: "lindawuss" },
    { n: "小林美家", s: "6,090 訂閱", u: "https://www.youtube.com/@linlin_miga", i: "linlin_miga" }
  ]
};
