import { typeMeta, tianGan, diZhi, wuXing, colors, guaNames } from "./data.js";

// 命理规则计算 —— 从原页面无损抽取
  function hashText(text) {
    let hash = 2166136261;
    for (let i = 0; i < text.length; i++) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return Math.abs(hash);
  }

  function seededRandom(seed) {
    let state = seed % 2147483647;
    if (state <= 0) state += 2147483646;
    return function () {
      state = (state * 16807) % 2147483647;
      return (state - 1) / 2147483646;
    };
  }

  function getSunSign(date) {
    const boundaries = [
      [1, 20, "水瓶座"], [2, 19, "双鱼座"], [3, 21, "白羊座"],
      [4, 20, "金牛座"], [5, 21, "双子座"], [6, 22, "巨蟹座"],
      [7, 23, "狮子座"], [8, 23, "处女座"], [9, 23, "天秤座"],
      [10, 24, "天蝎座"], [11, 23, "射手座"], [12, 22, "摩羯座"]
    ];
    const month = date.getMonth() + 1;
    const day = date.getDate();
    let current = "摩羯座";
    for (const [m, d, sign] of boundaries) {
      if (month > m || (month === m && day >= d)) current = sign;
    }
    return current;
  }

  function getChineseZodiac(year) {
    const animals = ["鼠", "牛", "虎", "兔", "龙", "蛇", "马", "羊", "猴", "鸡", "狗", "猪"];
    return animals[((year - 4) % 12 + 12) % 12];
  }

  function generateResult(data) {
    const seed = hashText([
      data.name, data.gender, data.birthDate, data.birthTime, data.type, data.question
    ].join("|"));

    const rand = seededRandom(seed);
    const pick = (arr) => arr[Math.floor(rand() * arr.length)];
    const num = (min, max) => Math.floor(rand() * (max - min + 1)) + min;

    const birth = new Date(data.birthDate + "T" + data.birthTime + ":00");
    const sunSign = getSunSign(birth);
    const zodiac = getChineseZodiac(birth.getFullYear());
    const meta = typeMeta[data.type];

    let metrics = [];
    let summary = "";
    let points = [];

    if (data.type === "bazi") {
      const pillars = Array.from({ length: 4 }, () => pick(tianGan) + pick(diZhi));
      const dayMaster = pick(tianGan) + pick(wuXing);
      const mainElement = pick(wuXing);

      metrics = [
        { label: "年柱", value: pillars[0] },
        { label: "月柱", value: pillars[1] },
        { label: "日柱", value: pillars[2] },
        { label: "时柱", value: pillars[3] }
      ];

      summary = `以${mainElement}气为线索，日主落在“${dayMaster}”。整体是外柔内刚、重秩序也求成长的结构。`;
      points = [
        `生肖参考：${zodiac}。`,
        `优势：善于在变化里找结构，耐得住需要判断力的事。`,
        `留意：容易在求稳和求变之间来回，重要决定给自己设个期限。`,
        `小提示：今天用蓝色或金色的小物件做视觉提醒，帮自己聚焦。`
      ];
    }

    if (data.type === "ziwei") {
      const stars = ["紫微", "天府", "太阳", "太阴", "武曲", "天同", "天机", "天梁"];
      metrics = [
        { label: "命宫", value: pick(diZhi) + "宫" },
        { label: "主星", value: pick(stars) },
        { label: "身宫", value: pick(diZhi) + "宫" },
        { label: "四化", value: pick(["化禄", "化权", "化科", "化忌"]) }
      ];
      summary = `命宫与${metrics[1].value}同看，重点在人际和自我表达之间找平衡。`;
      points = [
        `主星气质：${metrics[1].value}常被联想为有主见、重承诺。`,
        `宫位对照：${metrics[0].value}和${metrics[2].value}可以一起看“外在角色”和“内在需求”的差异。`,
        `四化：${metrics[3].value}是个文化符号，别直接当吉凶。`,
        `小提示：把近期目标拆成一个七天内能完成的小步骤。`
      ];
    }

    if (data.type === "xingpan") {
      metrics = [
        { label: "太阳星座", value: sunSign },
        { label: "月亮星座", value: pick(["白羊座", "金牛座", "双子座", "巨蟹座", "狮子座", "处女座", "天秤座", "天蝎座", "射手座", "摩羯座", "水瓶座", "双鱼座"]) },
        { label: "上升星座", value: pick(["白羊座", "金牛座", "双子座", "巨蟹座", "狮子座", "处女座", "天秤座", "天蝎座", "射手座", "摩羯座", "水瓶座", "双鱼座"]) },
        { label: "中天", value: pick(["事业导向", "关系导向", "创造导向", "学习导向", "服务导向"]) }
      ];
      summary = `太阳落在${metrics[0].value}，大众文化里常把它读成重视${pick(["表达", "稳定", "探索", "连接", "秩序"])}的那一面。月亮和上升这里只是参考值。`;
      points = [
        `太阳星座：${metrics[0].value}，关键词可以取“${pick(["热情", "审慎", "好奇", "敏感", "果敢", "细致"])}”。`,
        `月亮星座：${metrics[1].value}，可以联想成情绪恢复方式和安全感来源。`,
        `上升星座：${metrics[2].value}，常被用来描述第一印象和社交外壳。`,
        `中天：${metrics[3].value}，当个职业观察的标签就好。`
      ];
    }

    if (data.type === "liuyao") {
      metrics = [
        { label: "本卦", value: pick(guaNames) },
        { label: "变卦", value: pick(guaNames) },
        { label: "动爻", value: "第" + num(1, 6) + "爻" },
        { label: "用神", value: pick(["父母", "兄弟", "子孙", "妻财", "官鬼"]) }
      ];
      summary = `本卦“${metrics[0].value}”变到“${metrics[1].value}”，以${metrics[3].value}为用神来看，事情还在动。`;
      points = [
        `本卦：先看眼前局势，不用急着一次做完全部决定。`,
        `变卦：变化后的方向更接近“${metrics[1].value}”的主题。`,
        `动爻：${metrics[2].value}，重点在变化发生在哪一层。`,
        `小提示：把问题写成一句可以验证的小问题，再决定下一步。`
      ];
    }

    if (data.type === "meihua") {
      metrics = [
        { label: "体卦", value: pick(guaNames) },
        { label: "用卦", value: pick(guaNames) },
        { label: "互卦", value: pick(guaNames) },
        { label: "变卦", value: pick(guaNames) }
      ];
      summary = `梅花看取象。体卦“${metrics[0].value}”为主，用卦“${metrics[1].value}”为辅，内外关系是重点。`;
      points = [
        `体卦：自己的立场和资源。`,
        `用卦：外部环境或者所问的事。`,
        `互卦：过程中容易被忽略的因素。`,
        `变卦：可能的发展方向。`
      ];
    }

    if (data.type === "constellation") {
      metrics = [
        { label: "太阳星座", value: sunSign },
        { label: "生肖参考", value: zodiac },
        { label: "幸运色", value: pick(colors) },
        { label: "关键词", value: pick(["平衡", "探索", "专注", "连接", "更新"]) }
      ];
      summary = `你的太阳星座是${sunSign}。大众星座文化常拿它来描述核心性格和表达方式。`;
      points = [
        `关键词：${metrics[3].value}。`,
        `幸运色：${metrics[2].value}，穿搭或桌面配色可以拿来当个乐子。`,
        `生肖参考：${zodiac}，属于中国传统纪年的符号。`,
        `提醒：星座速读只用出生日期，信息量有限。`
      ];
    }

    return { meta, metrics, summary, points };
  }

export { generateResult };
