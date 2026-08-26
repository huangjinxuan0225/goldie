// ============================================================
// 中英文切换
// Goldie.Huang 与标题 GOLDIE 不参与翻译，始终不变。
// 正文与小标题通过 data-i18n 属性切换语言。
// ============================================================
(function initI18n() {
  // 翻译字典
  const translations = {
    zh: {
      navHome: '首页',
      navAbout: '关于我',
      navInsight: '洞察',
      navExpression: '表达',
      navCreativity: '创造',
      navContact: '联系',
      quoteMain1: '以自己喜欢的方式生活',
      quoteMain2: '并获取内心平静，',
      quoteMain3: '我认为是一件',
      quoteMain4: '非凡',
      quoteMain5: '的事情',
      quoteSub: '欢迎来到我的世界',
      overviewTitle: '浏览我的内容',
      viewDetail: '查看详情',
      overviewAboutDesc: '认识我，了解我的身份、方向与状态。',
      overviewInsightDesc: '我的田野调查等经历、观察与发现。',
      overviewExpressionDesc: '我创作的媒体作品，用影像与声音表达。',
      overviewCreativityDesc: '其他方向的创作，展现我的创造力。',
      overviewContactDesc: '有想法或想聊聊？随时联系我。',
      handwritingIntro: '你好<br />我是黄锦暄！',
      scrollExplore: '向下滚动探索',
      stickerLabel1: '关于我',
      stickerLabel2: '洞察',
      stickerLabel3: '表达',
      stickerLabel4: '创造',
      stickerLabel5: '联系我',
      aboutTitle: '关于我',
      aboutLead: '一名热爱探索与创造的学生。',
      aboutText: '我热衷于学习新事物，喜欢把想法变成可以看见、可以使用的作品。无论是编写代码、设计界面，还是创作内容，我都保持好奇与专注。这里记录了我正在做的事和已经完成的作品——欢迎慢慢浏览。',
      factIdentity: '身份',
      factStudent: '学生',
      factDirection: '方向',
      factWeb: 'Web / 设计与创作',
      factLocation: '坐标',
      factChina: '中国',
      factStatus: '状态',
      factLearning: '持续学习中',
      expressionEyebrow: 'STORY — 003 / 讲述故事',
      expressionTitle: '用文字、声音、画面讲故事',
      expSubtitle: '记录真实的人与事，讲述值得被听见的故事。<br>这里收录了我发表过的媒体作品，每一个彩色泡泡都是一扇门——点进去，就能看到原文链接。',
      expLeadItem1: '写下的文字',
      expLeadItem2: '录下的声音',
      expLeadItem3: '设计的画面',
      expCta: '点击任意泡泡 · 打开对应链接',
      expScrollHint: '往下滑动 · 探索我的作品',
      expGroupArticle: '文章',
      expGroupArticleSub: '在报刊与新闻平台上发表的文字',
      expGroupPod: '播客',
      expGroupPodSub: '我参与录制的声音节目',
      expGroupPoster: '海报',
      expGroupPosterSub: '我设计的视觉海报 · 点击即可放大查看',
      expOpenLink: '打开链接',
      expOpenPoster: '查看海报',
      webOpenInNew: '在新窗口打开',
      webLoading: '页面加载中…',
      webFail: '加载较慢？可点击右上角「在新窗口打开」',
      expRole1: '采访手记',
      expRole2: '学生记者',
      expRole3: '通讯员',
      expRole4: '实习生',
      expRole5: '实习生',
      expRole6: '实习生',
      expPod1: '主播',
      expPod2: '主播',
      expTypeArticle: '文章',
      expTypePod: '播客',
      expTypePoster: '海报',
      expRolePoster: '视觉设计',
      expPoster1: '妇女节圆桌活动',
      expPoster1Tip: '妇女节圆桌活动（Table Ronde）— 女性难民与参与女性圆桌海报（UNHCR）',
      expPoster2: '世界难民日',
      expPoster2Tip: '世界难民日（World Refugee Day）2026 — Until Everyone Is Safe（UNHCR 摩洛哥）',
      expMedia1: '浙江新闻',
      expMedia1Tip: '浙江新闻——浙江日报报业集团旗下移动新闻平台',
      expMedia2: '浙江日报',
      expMedia2Tip: '浙江日报——浙江省党委机关报',
      expMedia3: '钱江晚报',
      expMedia3Tip: '钱江晚报——浙江知名都市晚报',
      expMedia4: '澎湃新闻',
      expMedia4Tip: '澎湃新闻——中国领先的数字新闻平台',
      expMedia5: '实习生活',
      expMedia5Tip: '《实习生活》——讲述实习故事的播客',
      expTitle1: 'Z世代的年轻人怎么看网红？',
      expTitle2: '卢骁：急诊室里感受人间悲欢',
      expTitle3: '抱起橄榄球一起向前冲',
      expTitle4: '伦敦电价暴涨50倍？',
      expTitle5: '圆桌｜是数字藏品还是数字资产？',
      expTitle6: '碳访｜学丹麦荷兰骑车减碳？',
      expTitle7: '#44 桃子：社会学跨保到北大法学',
      expTitle8: '职场心理学教授钱婧：做一个因果自负的成年人',
      expPrevT1: '卢骁：急诊室里感受人间悲欢',
      expPrevD1: '对话浙大二院急诊科副主任医师卢骁，记录急诊医生在生死间的坚守与温度。',
      expPrevT2: '抱起橄榄球一起向前冲，场上的青春毕业了还照样',
      expPrevD2: '讲述浙大2018级校橄榄球队毕业队员的拼搏与传承。',
      expPrevT3: '碳访｜学丹麦荷兰骑车减碳？先看看全球自行车家底',
      expPrevD3: '基于全球自行车数据集，探讨骑行出行的碳减排潜力。',
      expPrevT4: '职场心理学教授钱婧：做一个因果自负的成年人',
      expPrevD4: '《实习生活》播客 · 与职场心理学教授对谈，聊聊如何对自己的人生负责。',
      expPrevT5: '妇女节圆桌活动',
      expPrevD5: '圆桌会议海报 · 女性难民与参与其中的女性（联合国难民署）',
      expPrevT6: '世界难民日 2026',
      expPrevD6: '直到所有人都安全 · 联合国难民署摩洛哥海报',
      workTagMedia: 'Media',
      workTitle1: '媒体作品占位 01',
      workTitle2: '媒体作品占位 02',
      workTitle3: '媒体作品占位 03',
      workTitle4: '媒体作品占位 04',
      workDesc: '在这里写一小段作品简介，描述它的亮点与用途。点击可查看详情。',
      insightTitle: '洞察',
      insightItem1: '田野调查经历',
      insightItem1Desc: '在这里记录你的田野调查经历、观察与发现',
      insightItem2: '研究项目',
      insightItem2Desc: '在这里描述一个研究或洞察项目',
      insightItem3: '新的探索',
      insightItem3Desc: '持续观察与学习，期待新的发现',
      insightItem3Date: '进行中',
      insightEyebrow: 'INSIGHT — 002 / 洞察现场',
      insightHeadTitle: '去实地，做观察，理解人',
      insightHeadSub: '我相信好内容始于真实。深入接触具体的人，是理解人最笨也最诚实的办法。',
      insightIntro: '在文创市集中感受手工艺者生态，在联合国难民署一线与难民交流——这些现场经历塑造了我对「内容如何被理解、如何被传播」的思考。坦诚地说，这些经历还很单薄。每一次走进现场，我都意识到自己看得太少、理解得太浅、缺乏经验。我仍在学习如何观察、如何倾听、如何真正理解一个人。',
      insightP1No: '01',
      insightP1Title: '摩洛哥 · 联合国难民署',
      insightP1Tag: '📍Rabat, Morocco · 2026.02–2026.06',
      insightP1Body: '我在联合国难民署驻摩洛哥办公室传播部实习，负责国际妇女节、使馆活动等活动的视觉物料，包括现场拍照、做海报、做社交媒体图和宣传册；也参与「世界难民日」这类大型活动的策划，平时写新闻月报。那是我第一次近距离接触难民群体，对传播工作也有了更具体的理解。',
      insightP2No: '02',
      insightP2Title: '景德镇与台北 · 文创市集田野',
      insightP2Tag: '📍Jingdezhen & Taipei · 2025.08–2025.12',
      insightP2Body: '我硕士期间赴台大做文学人类学交换，毕业论文以景德镇和台北两地的文创市集为对象，对比它们的传播方式，也观察两地手工艺者的生存状态。为此我做了不少实地走访，跟摊主和手工艺人聊天，收集案例和影像资料，也留意他们的经营方式和如何被更多人看见。',
      insightP3No: '03',
      insightP3Title: '浙江日报 · 急诊室人物报道',
      insightP3Tag: '📍杭州 · 2022.06–2022.08',
      insightP3Body: '在浙江日报「寻找正能量网红」项目担任实习记者，与导师共同完成人物报道《卢骁：急诊室里感受人间悲欢》——一个面向真实人物的人物特稿，全网阅读量 10 万+。这是我对「如何观察具体的人」的起点。',
      insightQuote: '好内容始于真实。深入接触具体的人，是理解人最笨也最诚实的办法。',
      insightCollage1: '📍摩洛哥 · 难民署',
      insightCollage2: '📍台大 · 森林疗愈课',
      insightCollage3: '📍台北 · 市集',
      insightCollage4: '📍景德镇',
      insightCollage5: '📍在路上',
      disk1: '摩洛哥 · 生活碎片',
      disk2: '摩洛哥 · 生活碎片',
      disk3: '摩洛哥 · 生活碎片',
      disk4: '摩洛哥 · 难民署',
      disk5: '摩洛哥 · 手工坊',
      disk6: '摩洛哥 · 难民署',
      disk7: '台南 · 海岸',
      disk8: '台北 · 书画展',
      disk9: '台湾大学',
      disk10: '台大 · 森林疗愈课',
      disk11: '景德镇 · 陶溪川',
      disk12: '景德镇 · 陶溪川',
      disk13: '景德镇 · 市集',
      semiDiskNote: '出于对他人隐私的尊重，这里只放不涉及个人私密信息的影像。',
      footprintTitle: '我的足迹',
      footprintSub: '去不同的地方，看不同的人，\n听他们的故事，也找到自己的方向。',
      footprintKeep: 'Keep exploring.',
      footprintHint: '← 拖动旋转 →',
      footprintUsage: '拖动或滚动滚轮旋转圆盘',
      creativityEyebrow: 'CREATIVITY — 004 / 创造作品',
      creativityTitle: '设计、制作、动手实现',
      creativityLead: '我相信好想法值得被实现。这里是我亲手做出来的一些东西。',
      creaItem1Desc: '我和队友一起努力发挥创意，制作服装道具和结构、一路打进世界决赛，最终站上了冠军领奖台。',
      creaItem2Desc: '毕业季，我亲手设计并制作了一顶融入苗族银饰元素的学士帽，把手艺和那段记忆一起留了下来。',
      creaItem3Desc: '我做了《走马》这个网页作品：以非遗走马灯为载体，融合三维交互与数字叙事，串联“初见、结契、同行、舍身、寄情、新生”六个章节，把人与马跨越千年的故事和马文化传播给更多人。',
      makeCap4: '莫迪利亚尼风格雕塑',
      creaItem4Desc: '这是我雕塑课上的习作：我模仿莫迪利亚尼拉长的面孔与纤细的脖颈来塑造轮廓，再亲手贴上金箔，希望能够在安静与神秘上多一层光泽。',
      creaOutroText: '更多作品敬请期待',
      viewOnXiaohongshu: '在小红书查看',
      xiaohongshuName: '小红书',
      workTagCreate: 'Creative',
      workTitle5: '创作占位 01',
      workTitle6: '创作占位 02',
      workTitle7: '创作占位 03',
      contactEyebrow: 'CONTACT — 005 / 联系我',
      contactTitle: '联系我',
      contactTel: '电话',
      contactEmail: '邮箱',
      contactLead: '有合作想法或想聊聊？随时给我发邮件。',
      contactCardBack: '我们聊聊吧！',
      sendMail: '发送邮件',
      githubPlaceholder: 'GitHub（占位）',
      introEyebrow: '关于这个家伙',
      introEyebrowEn: 'ABOUT THIS GUY',
      introTagline: '立志做一个有趣且自由的创作者',
      introAlias: '你也可以叫我 <em>Goldie</em>',
      introAgePrefix: '我今年',
      introAgeSuffix: '岁，',
      introTextRest: '是一名新闻学与文创产业管理专业的学生。在这里，我分享自己对世界的观察与思考，以及用文字、声音等多种形式表达内容的能力。我希望以跨文化的视野、持续的好奇心与创造力，讲述个人的成长与思考，并在这个世界上留下一些属于自己的痕迹。',
      introReadMore: '阅读更多',
      introPin1: 'ME ✦',
      featureTitle: '我在做的事',
      feature1Title: '洞察现场',
      feature1Sub: '去实地、做观察、理解人',
      feature1Desc: '我相信好内容始于真实。深入接触具体的人，是理解人最笨也最诚实的办法。<br />无论是在文创市集中近距离感受手工艺者生态，还是到摩洛哥联合国难民署一线与难民交流，我都喜欢面对面，用眼睛和耳朵收集真实的碎片。',
      feature1Humble: '当然，我也很清楚这些观察还很有限。比起声称自己已经理解了什么，我更愿意诚实地说：我还在学习的路上，还有很多没有看到、没有读懂的事。',
      feature2Title: '讲述故事',
      feature2Sub: '用文字、声音、画面讲故事',
      feature2Desc: '<span class="story-block__desc-line">文字是凝固的时间，声音是流动的时间，画面是定格的时间。</span><br />我没什么野心，只想留住一点是一点，让每一个真实瞬间被听见、被看见。',
      feature3Title: '动手创造',
      feature3Sub: '设计、制作、动手实现',
      feature3Desc: '我喜欢想法，但更在意让它发生。<br /><span class="make-block__desc-line">媒介只是工具——我愿意不断学习，也愿意真正动手，享受创造的过程。</span><br />因为比一个好点子更重要的，是把它变成真实存在的东西。',
      readMore: '阅读更多',
      featureContactLead: '有想法或想聊聊？随时联系我。',
      featureContactBtn: '联系我',
      collageTag1: '📍摩洛哥难民署',
      collageTag2: '📍摩洛哥难民署',
      collageTag3: '📍摩洛哥手工坊',
      collageTag4: '📍景德镇市集',
      collageTag5: '📍台大森林疗愈课',
      makeCap2: '国风苗银学士帽DIY',
      makeCap3: 'vibe coding 网页设计作品-走马',
      makeCap1: '世界头脑奥林匹克世界决赛·大学组结构赛道冠军团队',
      marquee1: '出发',
      marquee2: '看见',
      marquee3: '思索',
      marquee4: '讲述',
      marquee5: '创造',
      aboutIntroTitle: '我是黄锦暄',
      aboutIntroAlias: '(Goldie)',
      aboutIntroLead: '新闻与传播背景的创作者与内容实践者。',
      aboutIntroHumble: '坦诚地说，我还远未成熟。许多作品还很稚嫩，很多想法仍在打磨。比起声称自己已经做到了什么，我更希望诚实地说：我还在学习，还在练习，还有很多不懂的事。',
      aboutIntroP1: '本科就读于浙江大学新闻学专业，研究生阶段在上海交通大学学习文化创意产业管理。新闻训练让我习惯走进现场、观察人与社会，而文创领域的学习，则让我开始思考如何把内容、创意与新的媒介真正转化为作品。',
      aboutIntroP2: '过去几年，我在不同的文化与工作环境中不断拓展自己的经验：做过媒体实习生，参与过播客、影像与内容创作；也曾在摩洛哥的联合国难民署从事传播工作，在台北与景德镇开展文化创意市集的田野研究。这些经历让我有机会进入不同人的生活，也逐渐形成了跨文化的观察视角。',
      aboutIntroP3: '与此同时，我也越来越从一个内容的观察者和讲述者，走向一个主动的创造者。我开始学习设计、交互、AI与影像创作，尝试自己做网站、画插画、制作视觉作品，也在探索 AI 时代新的影像与叙事方式。坦诚地说，我还远未成熟。许多作品还很稚嫩，很多想法仍在打磨。比起声称自己已经做到了什么，我更希望诚实地说：我还在学习，还在练习，还有很多不懂的事。',
      aboutIntroP4: '我不太希望用某一种职业定义自己。相比成为单一领域的专家，我更希望成为一个能够观察、理解、表达，也能够把想法真正落地的创作者。',
      aboutTags: '<span>媒体实习生</span><span>播客</span><span>UNHCR · 摩洛哥</span><span>台北市集</span><span>景德镇田野</span><span>设计 · 交互</span><span>AI 影像</span>',
      aboutSign: '黄锦暄 · Goldie',
      aboutDlZh: '下载简历 · 中文',
      aboutDlEn: '下载简历 · 英文',
    },
    en: {
      navHome: 'Home',
      navAbout: 'About',
      navInsight: 'Insight',
      navExpression: 'Communication',
      navCreativity: 'Creativity',
      navContact: 'Contact',
      quoteMain1: 'Living the way I like',
      quoteMain2: 'and finding inner peace,',
      quoteMain3: 'I believe that is',
      quoteMain4: 'extraordinary',
      quoteMain5: '.',
      quoteSub: 'Welcome to my world',
      overviewTitle: 'Explore My Work',
      viewDetail: 'View Details',
      overviewAboutDesc: 'Get to know me, my identity, direction and status.',
      overviewInsightDesc: 'My field research, observations and findings.',
      overviewExpressionDesc: 'My media works, expressed through images and sound.',
      overviewCreativityDesc: 'Other creative works that show my imagination.',
      overviewContactDesc: 'Got an idea or want to chat? Feel free to reach out.',
      handwritingIntro: "Hi,<br />I'm Goldie~",
      scrollExplore: 'SCROLL TO EXPLORE',
      stickerLabel1: 'About',
      stickerLabel2: 'Insight',
      stickerLabel3: 'Communication',
      stickerLabel4: 'Creativity',
      stickerLabel5: 'Contact',
      aboutTitle: 'About Me',
      aboutLead: 'a student passionate about exploring and creating.',
      aboutText: 'I love learning new things and turning ideas into visible, usable works. Whether coding, designing, or creating content, I stay curious and focused. Here you can find what I have done and what I am exploring — feel free to look around.',
      factIdentity: 'Identity',
      factStudent: 'Student',
      factDirection: 'Direction',
      factWeb: 'Web / Design & Creation',
      factLocation: 'Location',
      factChina: 'China',
      factStatus: 'Status',
      factLearning: 'Always learning',
      expressionEyebrow: 'STORY — 003 / Communication',
      expressionTitle: 'Telling stories through words, sound, and imagery',
      expSubtitle: 'Capturing real people and moments, telling stories worth hearing.<br>This is where my published media works live — every colorful bubble is a door. Click it to open the original link.',
      expLeadItem1: 'Words I wrote',
      expLeadItem2: 'Voices I recorded',
      expLeadItem3: 'Images I designed',
      expCta: 'Click any bubble to open its link',
      expScrollHint: 'Scroll down to explore my work',
      expGroupArticle: 'Articles',
      expGroupArticleSub: 'Words published in newspapers & news platforms',
      expGroupPod: 'Podcasts',
      expGroupPodSub: 'Audio shows I worked on',
      expGroupPoster: 'Posters',
      expGroupPosterSub: 'Posters I designed · click to zoom in',
      expOpenLink: 'Open link',
      expOpenPoster: 'View poster',
      webOpenInNew: 'Open in new tab',
      webLoading: 'Loading…',
      webFail: 'Taking longer than expected? Open in a new tab',
      expRole1: "Reporter's Note",
      expRole2: 'Student Reporter',
      expRole3: 'Correspondent',
      expRole4: 'Intern',
      expRole5: 'Intern',
      expRole6: 'Intern',
      expPod1: 'Host',
      expPod2: 'Host',
      expTypeArticle: 'Article',
      expTypePod: 'Podcast',
      expTypePoster: 'Poster',
      expRolePoster: 'Visual Design',
      expPoster1: "Women's Day Round Table Event",
      expPoster1Tip: "Women's Day Round Table Event — poster for refugee & engaged women (UNHCR)",
      expPoster2: 'World Refugee Day',
      expPoster2Tip: 'World Refugee Day 2026 — Until Everyone Is Safe (UNHCR Morocco)',
      expMedia1: 'Zhejiang News',
      expMedia1Tip: 'Zhejiang News — mobile news platform of the Zhejiang Daily Press Group',
      expMedia2: 'Zhejiang Daily',
      expMedia2Tip: 'Zhejiang Daily — the flagship newspaper of Zhejiang province',
      expMedia3: 'Qianjiang Evening News',
      expMedia3Tip: 'Qianjiang Evening News — a major Zhejiang evening newspaper',
      expMedia4: 'The Paper',
      expMedia4Tip: 'The Paper — a leading Chinese digital news outlet',
      expMedia5: 'Interns of Life',
      expMedia5Tip: 'Interns of Life — a podcast about internship stories',
      expTitle1: 'How Do Gen Z See Influencers?',
      expTitle2: 'Lu Xiao: Feeling Life and Death in the ER',
      expTitle3: 'Carrying the Rugby Ball Forward',
      expTitle4: "London's Electricity Prices Surge 50-Fold?",
      expTitle5: 'Roundtable: Digital Collectibles or Digital Assets?',
      expTitle6: 'Carbon Trip: Cycling Lessons from Denmark & the Netherlands',
      expTitle7: '#44 Taozi: From Sociology to Law at PKU',
      expTitle8: 'Career Psychologist Prof. Qian Jing: Owning Your Choices as an Adult',
      expPrevT1: 'Lu Xiao: Feeling Life and Death in the ER',
      expPrevD1: 'A conversation with Dr. Lu Xiao, deputy chief physician of the ER, capturing a doctor\'s steadiness and warmth between life and death.',
      expPrevT2: 'Carrying the Rugby Ball Forward — Graduation Never Stops the Game',
      expPrevD2: 'The grit and legacy of Zhejiang University\'s 2018 rugby team as members graduate.',
      expPrevT3: 'Carbon Trip: Could We Cycle Our Way to Less Carbon Like the Dutch?',
      expPrevD3: 'Exploring the carbon-cutting potential of cycling through a global bicycle dataset.',
      expPrevT4: 'Career Psychologist Prof. Qian Jing: Being an Adult Who Owns Their Choices',
      expPrevD4: 'Interns of Life podcast · A conversation with a career psychologist about owning your life.',
      expPrevT5: "Women's Day Round Table Event",
      expPrevD5: 'Table Ronde poster · refugee & engaged women round table (UNHCR).',
      expPrevT6: 'World Refugee Day 2026',
      expPrevD6: 'Until Everyone Is Safe · UNHCR Morocco poster.',
      workTagMedia: 'Media',
      workTitle1: 'Media Project 01',
      workTitle2: 'Media Project 02',
      workTitle3: 'Media Project 03',
      workTitle4: 'Media Project 04',
      workDesc: 'A short description of this project, highlighting its highlights and purpose. Click to view details.',
      insightTitle: 'Insight',
      insightItem1: 'Field Research',
      insightItem1Desc: 'Record your field research, observations and findings here',
      insightItem2: 'Research Project',
      insightItem2Desc: 'Describe a research or insight project here',
      insightItem3: 'New Exploration',
      insightItem3Desc: 'Keep observing and learning, looking forward to new discoveries',
      insightItem3Date: 'Ongoing',
      insightEyebrow: 'INSIGHT — 002 / On-Site Insight',
      insightHeadTitle: 'Go to the field, observe, understand people',
      insightHeadSub: 'I believe good content begins with truth.\nGetting close to specific people is the most honest — if slow — way to understand them.',
      insightIntro: 'Spending time with artisans at cultural and creative markets, and speaking with refugees at UNHCR in Morocco — these on-site experiences shape how I think about how content is understood and shared. Honestly, these experiences are still thin. Every time I step into the field, I realize how little I have seen and how shallow my understanding is — I lack experience. I am still learning how to observe, how to listen, and how to truly understand a person.',
      insightP1No: '01',
      insightP1Title: 'Morocco · UNHCR',
      insightP1Tag: '📍Rabat, Morocco · 2026.02–2026.06',
      insightP1Body: 'I interned in the communications unit at UNHCR in Morocco. I handled visual materials for events like International Women’s Day and embassy gatherings — on-site photography, posters, social media assets and pamphlets. I also helped plan major events like World Refugee Day and wrote the monthly newsletter. That was the first time I got this close to a refugee community, and it gave me a much more concrete sense of what communications work actually involves.',
      insightP2No: '02',
      insightP2Title: 'Jingdezhen & Taipei · Creative-Market Fieldwork',
      insightP2Tag: '📍Jingdezhen & Taipei · 2025.08–2025.12',
      insightP2Body: 'During my master’s, I did an exchange at National Taiwan University and studied the cultural and creative markets in Jingdezhen and Taipei, comparing how they spread their work and how artisans make a living there. I spent time on fieldwork, talking to stall owners and artisans, collecting case studies and visual material, and paying attention to how they do business and get seen.',
      insightP3No: '03',
      insightP3Title: 'Zhejiang Daily · Emergency-Room Profile',
      insightP3Tag: '📍Hangzhou · 2022.06–2022.08',
      insightP3Body: 'Intern reporter for Zhejiang Daily’s “Finding Positive-Energy Influencers” project. Co-wrote the profile “Lu Xiao: Feeling Life’s Ups and Downs in the ER” with my mentor — a real-people feature that reached 100k+ reads. This is where I first learned how to observe a specific person.',
      insightQuote: 'Good content begins with truth. Getting close to specific people is the most honest — if slow — way to understand them.',
      insightCollage1: '📍 Morocco · UNHCR',
      insightCollage2: '📍 NTU · Forest Therapy',
      insightCollage3: '📍 Taipei · Market',
      insightCollage4: '📍 Jingdezhen',
      insightCollage5: '📍 On the Road',
      disk1: 'Morocco · Daily Life',
      disk2: 'Morocco · Daily Life',
      disk3: 'Morocco · Daily Life',
      disk4: 'Morocco · UNHCR',
      disk5: 'Morocco · Workshop',
      disk6: 'Morocco · UNHCR',
      disk7: 'Tainan · Coast',
      disk8: 'Taipei · Art & Calligraphy',
      disk9: 'National Taiwan University',
      disk10: 'NTU · Forest Therapy',
      disk11: 'Jingdezhen · Taoxichuan',
      disk12: 'Jingdezhen · Taoxichuan',
      disk13: 'Jingdezhen · Market',
      semiDiskNote: 'Out of respect for others\' privacy, I only share images that don\'t reveal personal details.',
      footprintTitle: 'My Journey',
      footprintSub: 'Going to different places,\nmeeting different people,\nlistening to their stories,\nand finding my own direction.',
      footprintKeep: 'Keep exploring.',
      footprintHint: '← DRAG TO ROTATE →',
      footprintUsage: 'Drag or scroll to rotate the disc',
      creativityEyebrow: 'CREATIVITY — 004 / Creative Works',
      creativityTitle: 'Design, Make, Bring It to Life',
      creativityLead: 'Things I made with my own hands — from structure design and crafts to web pages, all built by me.',
      creaItem1Desc: 'My teammates and I put our creativity to work — building costumes, props and structures — and fought our way to the world finals, where we stood on the top of the podium.',
      creaItem2Desc: 'In my graduation season, I designed and handcrafted a cap with Miao silver elements, keeping both the craft and the memories alive.',
      creaItem3Desc: 'I built Zouma, a web piece: using the intangible cultural heritage revolving-horse lantern as a medium, blending 3D interaction and digital storytelling across six chapters — sharing the thousand-year bond between humans and horses and spreading horse culture to more people.',
      makeCap4: 'Modigliani-Style Sculpture',
      creaItem4Desc: 'This is my piece from sculpture class: I shaped the silhouette with Modigliani\'s elongated faces and slender necks, then applied gold leaf myself — giving that quiet mystery an extra layer of glow.',
      creaOutroText: 'More works coming soon',
      viewOnXiaohongshu: 'View on Xiaohongshu',
      xiaohongshuName: 'Xiaohongshu',
      workTagCreate: 'Creative',
      workTitle5: 'Creation 01',
      workTitle6: 'Creation 02',
      workTitle7: 'Creation 03',
      contactEyebrow: 'CONTACT — 005 / Contact Me',
      contactTitle: 'Contact Me',
      contactTel: 'Tel',
      contactEmail: 'Email',
      contactLead: 'Got an idea or want to chat? Feel free to email me.',
      contactCardBack: "Let's connect!",
      sendMail: 'Send Email',
      githubPlaceholder: 'GitHub (placeholder)',
      introEyebrow: 'About this guy',
      introEyebrowEn: 'ABOUT THIS GUY',
      introTagline: 'A creator chasing freedom and fun',
      introAlias: "You can also call me <em>Goldie</em>",
      introAgePrefix: "I'm ",
      introAgeSuffix: ' years old and currently ',
      introTextRest: 'a student majoring in Journalism and Cultural & Creative Industry Management. Here, I share my observations and reflections on the world, along with my ability to express ideas through writing, sound, and other forms of storytelling. With a cross-cultural perspective, lasting curiosity, and creativity, I hope to document my personal growth and thoughts—and leave a few traces of my own in this world.',
      introReadMore: 'read more',
      introPin1: 'ME ✦',
      featureTitle: 'What I Do',
      feature1Title: 'On-Site Insight',
      feature1Sub: 'Go to the field, observe, understand people',
      feature1Desc: "I believe great content begins with truth. Getting close to real people is the clumsiest yet most honest way to understand them.<br />Whether I'm observing artisan communities at a cultural and creative market, or talking with refugees at the front line of UNHCR in Morocco, I love face-to-face encounters — collecting real fragments with my eyes and ears.",
      feature1Humble: "Of course, I also know these observations are still limited. Rather than claiming I already understand things, I'd rather honestly say: I'm still on the learning path, and there is still much I haven't seen or understood.",
      feature2Title: 'Communication',
      feature2Sub: 'Tell stories through words, sound, and image',
      feature2Desc: '<span class="story-block__desc-line">Words are frozen time, sound is flowing time, and images are stilled time.</span><br />I have no grand ambition—just to hold onto a little, bit by bit, so every true moment gets heard and seen.',
      feature3Title: 'Creativity',
      feature3Sub: 'Design, craft, bring ideas to life',
      feature3Desc: "I love ideas, but I care more about making them happen.<br /><span class=\"make-block__desc-line\">Mediums are just tools—I keep learning and I'm willing to truly make things, savoring the process of creating.</span><br /><span class=\"make-block__desc-line\">Because more important than a good idea is turning it into something real.</span>",
      readMore: 'Read more',
      featureContactLead: 'Got an idea or want to chat? Feel free to reach out.',
      featureContactBtn: 'Say hello',
      collageTag1: '📍UNHCR Morocco',
      collageTag2: '📍UNHCR Morocco',
      collageTag3: '📍Morocco Artisan Workshop',
      collageTag4: '📍Jingdezhen Market',
      collageTag5: '📍NTU Forest Therapy',
      makeCap2: 'Miao Silver Graduation Cap DIY',
      makeCap3: 'vibe coding web design — "Zouma"',
      makeCap1: 'OM World Finals — University Structure Champion Team',
      marquee1: 'Go',
      marquee2: 'See',
      marquee3: 'Think',
      marquee4: 'Tell',
      marquee5: 'Make',
      aboutIntroTitle: 'I\'m Huang Jinxuan',
      aboutIntroAlias: '(Goldie)',
      aboutIntroLead: 'A creator and content practitioner with a background in journalism and communication.',
      aboutIntroHumble: 'Honestly, I am far from mature. Many of my works are still raw, and many ideas are still being refined. Rather than claiming I have already achieved something, I would rather say honestly: I am still learning, still practicing, and there is still a lot I do not understand.',
      aboutIntroP1: 'I completed my undergraduate studies in Journalism at Zhejiang University and went on to study Cultural and Creative Industry Management at Shanghai Jiao Tong University for my master\'s degree. Journalism taught me to step into the field and observe people and society, while my studies in cultural and creative industries pushed me to think about how content, ideas, and new media can truly become works.',
      aboutIntroP2: 'Over the past few years, I have been expanding my experience across different cultural and working environments: I interned at media outlets, took part in podcast, video, and content creation; worked in communications at UNHCR in Morocco; and carried out ethnographic field research on creative markets in Taipei and Jingdezhen. These experiences let me step into different people\'s lives and gradually shaped a cross-cultural perspective.',
      aboutIntroP3: 'At the same time, I have been moving from an observer and storyteller of content toward an active creator. I began learning design, interaction, AI, and visual creation — making my own websites, illustrations, and visual works — and exploring new ways of image-making and storytelling in the age of AI. Honestly, I am far from mature. Many of my works are still raw, and many ideas are still being refined. Rather than claiming I have already achieved something, I would rather say honestly: I am still learning, still practicing, and there is still a lot I do not understand.',
      aboutIntroP4: 'I prefer not to define myself by a single job title. Rather than becoming an expert in one narrow field, I hope to become a creator who can observe, understand, and express — and who can also turn ideas into reality.',
      aboutTags: '<span>Media Intern</span><span>Podcast</span><span>UNHCR · Morocco</span><span>Taipei Market</span><span>Jingdezhen Fieldwork</span><span>Design · Interaction</span><span>AI Visual</span>',
      aboutSign: 'Huang Jinxuan · Goldie',
      aboutDlZh: 'Download Resume · Chinese',
      aboutDlEn: 'Download · English',
    },
  };

  // 语言切换按钮由 layout.js 注入导航后存在，可能晚于本脚本执行，因此延迟获取
  function getToggleBtn() {
    return document.getElementById('langToggle');
  }
  let currentLang = 'zh'; // 默认中文

  function applyLang(lang) {
    const dict = translations[lang];
    if (!dict) return;
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) {
        // 若翻译包含任何 HTML 标签，用 innerHTML；否则用 textContent
        if (/<[a-z][^>]*>/i.test(dict[key])) {
          el.innerHTML = dict[key];
        } else {
          el.textContent = dict[key];
        }
      }
    });
    // 处理 title 提示（data-i18n-tip）——用于机构说明等悬停提示
    document.querySelectorAll('[data-i18n-tip]').forEach((el) => {
      const key = el.getAttribute('data-i18n-tip');
      if (dict[key] !== undefined) {
        el.setAttribute('title', dict[key]);
      }
    });
    // 英文状态下给手写文字、滚动提示和小标题加 lang-en（切换英文字体）
    const handwriting = document.querySelector('.hero-handwriting');
    if (handwriting) {
      handwriting.classList.toggle('lang-en', lang === 'en');
    }
    document.querySelectorAll('.sticker-label').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.scroll-hint__text').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.quote-section__line, .quote-section__sub').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.intro-card__eyebrow-cn, .intro-card__eyebrow-en, .intro-card__alias, .intro-card__more, .intro-card__age').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.feature-section .section__title, .feature-card__title, .feature-card__sub, .feature-card__desc, .feature-card__more, .feature-contact__lead, .feature-contact__cta').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.marquee__item').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.field-notes__title, .field-notes__sub, .field-notes__more').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.story-block__title, .story-block__sub, .story-block__more, .make-block__title, .make-block__sub, .make-block__more').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.make-card__cap, .crea-archive__title').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.bubble__role').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    document.querySelectorAll('.story-orb__role, .com-orb__role, .com-orb__name, .com-orb__title').forEach((el) => {
      el.classList.toggle('lang-en', lang === 'en');
    });
    // 统一切换各页面的舞台语言类（ab-stage-zh/en），驱动标题/引导词按语言换手写字体
    // 由 applyLang 统一管理，替代各页面脆弱的轮询脚本（insight/communication/creativity/contact/about）
    document.querySelectorAll('.ab-stage-zh, .ab-stage-en').forEach((el) => {
      el.classList.toggle('ab-stage-zh', lang === 'zh');
      el.classList.toggle('ab-stage-en', lang === 'en');
    });
    // 更新分页指示器圆点的章节名 tooltip
    document.querySelectorAll('.page-dot').forEach((el) => {
      const key = el.getAttribute('data-label-key');
      if (key && dict[key] !== undefined) {
        const tip = el.querySelector('.page-dot__tip');
        if (tip) tip.textContent = dict[key];
      }
    });
    // 给当前语言对应的"中"或"EN"加 active 类（下方显示黑底小圈）
    const btn = getToggleBtn();
    if (btn) {
      btn.querySelectorAll('.lang-item').forEach((item) => {
        item.classList.toggle('active', item.dataset.lang === lang);
      });
    }
    currentLang = lang;
    // 保存选择
    try {
      localStorage.setItem('portfolio-lang', lang);
    } catch (e) {}
  }

  // 绑定语言切换（幂等：header 注入后可能被多次调用）
  let toggleBound = false;
  function bindToggle() {
    const btn = getToggleBtn();
    if (!btn || toggleBound) return;
    toggleBound = true;
    btn.addEventListener('click', () => {
      const next = currentLang === 'zh' ? 'en' : 'zh';
      applyLang(next);
    });
  }

  // 恢复保存的语言
  let saved = 'zh';
  try {
    saved = localStorage.getItem('portfolio-lang') || 'zh';
  } catch (e) {}
  applyLang(saved);
  // header 注入完成后补绑定切换（layout.js 注入导航晚于本脚本执行时）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', bindToggle);
  } else {
    bindToggle();
  }

  // 持续补译动态注入的内容（layout.js 注入导航/页脚等），
  // 保证在 <head> 中提前执行后，后续解析到的 data-i18n 元素也能立即翻译，
  // 从而做到目标语言用户"首帧即英文"。
  if (window.MutationObserver) {
    function hasI18nNode(n) {
      if (n.nodeType !== 1) return false;
      if (n.getAttribute) {
        if (n.getAttribute('data-i18n') !== null || n.getAttribute('data-i18n-tip') !== null) return true;
      }
      if (n.querySelector) return !!n.querySelector('[data-i18n],[data-i18n-tip]');
      return false;
    }
    const mo = new MutationObserver((mutations) => {
      if (!mutations.some((m) => Array.prototype.some.call(m.addedNodes, hasI18nNode))) return;
      if (mo._t) clearTimeout(mo._t);
      mo._t = setTimeout(() => {
        applyLang(currentLang);
        bindToggle();
      }, 20);
    });
    mo.observe(document.documentElement, { childList: true, subtree: true });
  }

  // 暴露给预览等脚本：获取当前语言 / 翻译 / 重新渲染
  window.__i18n = {
    lang: () => currentLang,
    get: (key) => (translations[currentLang] && translations[currentLang][key]) || '',
    // 供 layout.js 在导航/页脚注入完成后补译新加入 DOM 的 data-i18n 元素
    apply: () => applyLang(currentLang),
  };

  // 字体加载诊断：强制加载手写字体，并输出加载状态
  if (document.fonts && document.fonts.load) {
    Promise.all([
      document.fonts.load('30px "ChineseHandwriting"', '你好我是黄锦暄'),
      document.fonts.load('30px "EnglishHandwriting"', 'Hi Goldie'),
    ]).then(() => {
      try {
        const cjkOk = document.fonts.check('30px "ChineseHandwriting"', '你好我是黄锦暄');
        const enOk = document.fonts.check('30px "EnglishHandwriting"', 'Hi Goldie');
        console.log('[Font] Chinese 加载:', cjkOk, ' English 加载:', enOk);
      } catch (e) {}
    }).catch((err) => {
      console.warn('[Font] 字体加载失败:', err);
    });
  }

  // 手写文字定位：固定位于视口 left:50% / top:25%（由 CSS 控制），
  // 不再依赖 JS 动态计算位置。
})();
