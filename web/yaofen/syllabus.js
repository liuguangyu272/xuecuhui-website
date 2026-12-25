// 教学要求数据 · 摘自《药物分析》教学日历（2024 级 2026-2027 学年第一学期 · 杭太俊 第 9 版）
// 原日历按周次列「内容 / 要求 / 学时」，这里按周次逐行录入：lv = master 掌握 / familiar 熟悉 / know 了解
// 只订正原日历的个别笔误（酰本胺→酰苯胺、苯丙二氮杂䓬→苯二氮杂䓬、化学鉴别鉴别试验→化学鉴别试验），未增删要求条目
const SYLLABUS = {
  source: "《药物分析》教学日历（2024 级 2026-2027-1 · 杭太俊 第 9 版）",
  rows: [
    { wk: "1", date: "9.1", chapters: [ { id: "c1", no: 1, name: "药物分析概要" }, { id: "c2", no: 2, name: "药品标准与药典" } ],
      items: [
        { lv: "familiar", text: "熟悉药物分析的性质、任务、药品质量管理规范" },
        { lv: "master", text: "掌握药品质量研究内容" },
        { lv: "master", text: "掌握中国药典内容及其进展" },
        { lv: "familiar", text: "熟悉主要国外药典" } ] },
    { wk: "2", date: "9.8", chapters: [ { id: "c2", no: 2, name: "药品标准与药典" }, { id: "c3", no: 3, name: "药物的鉴别试验" } ],
      items: [
        { lv: "master", text: "掌握药品检验工作的基本程序" },
        { lv: "familiar", text: "熟悉鉴别试验的目的、意义" },
        { lv: "master", text: "掌握鉴别试验的方法选择" },
        { lv: "familiar", text: "熟悉鉴别试验的影响因素与注意事项" } ] },
    { wk: "2", date: "9.15", chapters: [ { id: "c4", no: 4, name: "药物质量控制的检查项目" } ],
      items: [
        { lv: "familiar", text: "熟悉检查项目的目的、意义" },
        { lv: "master", text: "掌握药物杂质的来源、分类和限度制定" } ] },
    { wk: "4", date: "9.22", chapters: [ { id: "c4", no: 4, name: "药物质量控制的检查项目" } ],
      items: [
        { lv: "master", text: "掌握药物中杂质的检查方法与结果计算" },
        { lv: "familiar", text: "熟悉检查实验条件与注意事项" },
        { lv: "know", text: "了解有关物质鉴定和毒性杂质控制" } ] },
    { wk: "5", date: "9.29", chapters: [ { id: "c5", no: 5, name: "原料药的重点分析项目" } ],
      items: [
        { lv: "master", text: "掌握原料药的重点分析项目" },
        { lv: "familiar", text: "熟悉药物结构鉴定的基本方法" },
        { lv: "know", text: "了解原料药的晶型和粒度控制" } ] },
    { wk: "6", date: "10.6", chapters: [ { id: "c6", no: 6, name: "药物制剂的重点分析项目" } ],
      items: [
        { lv: "master", text: "掌握药物制剂分析的特点" },
        { lv: "master", text: "掌握典型药物制剂的重点分析项目" },
        { lv: "familiar", text: "熟悉药物制剂质量标准的特点" } ] },
    { wk: "7", date: "10.13", chapters: [ { id: "c7", no: 7, name: "药物的稳定性试验与分析" } ],
      items: [
        { lv: "master", text: "掌握药物稳定性试验的目的和内容" },
        { lv: "master", text: "掌握药物稳定性试验的结果评价" },
        { lv: "familiar", text: "熟悉原料药和制剂的稳定性重点考察项目" } ] },
    { wk: "8", date: "10.20", chapters: [ { id: "c8", no: 8, name: "药物的分析方法与验证" }, { id: "c9", no: 9, name: "体内药物的分析评价" } ],
      items: [
        { lv: "familiar", text: "熟悉定量分析方法的特点" },
        { lv: "master", text: "掌握常用定量分析方法原理与结果计算" },
        { lv: "master", text: "掌握分析方法验证内容与要求" },
        { lv: "know", text: "了解体内样品的种类、特点" },
        { lv: "master", text: "掌握体内样品前处理" },
        { lv: "familiar", text: "熟悉体内分析方法验证要求" } ] },
    { wk: "9", date: "10.27", chapters: [ { id: "c10", no: 10, name: "芳酸类非甾体抗炎药物的分析" } ],
      items: [
        { lv: "master", text: "掌握芳酸类和青蒿素类药物结构特点与理化性质" },
        { lv: "master", text: "掌握芳酸类药物与三氯化铁反应等鉴别试验、有关物质检查及酸碱滴定法等含量测定方法" } ] },
    { wk: "10", date: "11.3", chapters: [ { id: "c11", no: 11, name: "青蒿素类抗疟药的分析" }, { id: "c12", no: 12, name: "苯乙胺类拟肾上腺素类药物的分析" } ],
      items: [
        { lv: "master", text: "掌握青蒿素类药物结构特点与理化性质" },
        { lv: "master", text: "掌握青蒿素类药物氧化反应等鉴别试验、有关物质检查及含量测定方法" },
        { lv: "know", text: "了解本类药物体内分析方法" },
        { lv: "master", text: "掌握苯乙胺类药物和对氨基苯甲酸酯和酰苯胺类结构特点与理化性质" } ] },
    { wk: "11", date: "11.10", chapters: [ { id: "c12", no: 12, name: "苯乙胺类拟肾上腺素类药物的分析" }, { id: "c13", no: 13, name: "对氨基苯甲酸酯和酰苯胺类局麻药物的分析" } ],
      items: [
        { lv: "master", text: "掌握苯乙胺类药物与铁盐反应等鉴别试验、特殊杂质检查及非水滴定法等含量测定方法" },
        { lv: "know", text: "了解苯乙胺类药物体内分析方法" },
        { lv: "master", text: "掌握对氨基苯甲酸酯和酰苯胺类药物重氮化-偶合反应等鉴别试验、特殊杂质检查及亚硝酸钠滴定法等含量测定方法" } ] },
    { wk: "12", date: "11.17", chapters: [ { id: "c14", no: 14, name: "二氢吡啶类钙通道阻滞药物的分析" }, { id: "c15", no: 15, name: "苯二氮杂䓬类镇静催眠药物的分析" } ],
      items: [
        { lv: "master", text: "掌握二氢吡啶类和苯二氮杂䓬类药物结构特点与理化性质" },
        { lv: "master", text: "掌握化学鉴别试验、有关物质检查及铈量法等含量测定方法" },
        { lv: "know", text: "了解本类药物体内分析方法" } ] },
    { wk: "13", date: "11.24", chapters: [ { id: "c16", no: 16, name: "维生素类药物的分析" }, { id: "c17", no: 17, name: "甾体激素类药物的分析" } ],
      items: [
        { lv: "master", text: "掌握维生素 A、E、B₁、C 和甾体激素类药物结构特点与理化性质" },
        { lv: "master", text: "掌握维生素类鉴别试验、特殊杂质检查及气相色谱法等含量测定方法" },
        { lv: "master", text: "掌握甾体激素类色谱鉴别试验、有关物质检查及液相色谱法等含量测定方法" },
        { lv: "know", text: "了解本类药物体内分析方法" } ] },
    { wk: "14", date: "12.1", chapters: [ { id: "c18", no: 18, name: "抗生素类药物的分析" }, { id: "c19", no: 19, name: "替尼类抗肿瘤药物的分析" } ],
      items: [
        { lv: "master", text: "掌握β-内酰胺类、氨基糖苷类、四环素类抗生素和替尼类药物结构特点与理化性质" },
        { lv: "master", text: "掌握各类抗生素鉴别试验、有关物质与高分子聚合物检查及液相色谱法等含量测定方法" },
        { lv: "master", text: "掌握替尼类药物鉴别试验、有关物质检查及含量测定方法" },
        { lv: "know", text: "了解替尼类药物体内分析方法" } ] },
    { wk: "15", date: "12.8", chapters: [ { id: "c20", no: 20, name: "核苷类抗病毒药物的分析" }, { id: "c21", no: 21, name: "吩噻嗪类抗精神病药物的分析" } ],
      items: [
        { lv: "master", text: "掌握核苷类和吩噻嗪类药物结构特点与理化性质" },
        { lv: "master", text: "掌握核苷类药物鉴别试验、有关物质检查及含量测定方法" },
        { lv: "master", text: "掌握吩噻嗪类药物氧化反应等鉴别试验、特殊杂质检查及液相色谱法等含量测定方法" },
        { lv: "know", text: "了解本类药物体内分析方法" } ] },
    { wk: "16", date: "12.15", chapters: [ { id: "c22", no: 22, name: "莨菪烷类抗胆碱药物的分析" }, { id: "c25", no: 25, name: "药学研究的通用格式资料与要求" } ],
      items: [
        { lv: "master", text: "掌握莨菪烷类药物结构特点与理化性质" },
        { lv: "master", text: "掌握托烷生物碱鉴别试验等、特殊杂质检查及分光光度法等含量测定方法" },
        { lv: "know", text: "了解本类药物体内分析方法" },
        { lv: "familiar", text: "熟悉通用技术文档的格式内容和质量标准建立流程" } ] },
    { wk: "17", date: "12.22", chapters: [ { id: "c26", no: 26, name: "药物分析新技术概述" } ],
      items: [
        { lv: "familiar", text: "熟悉药物分析主要新技术的类型与应用" },
        { lv: "know", text: "了解药物分析新技术的发展" } ] },
  ]
};
