import type { MethodTemplate } from "@/types";

// GB/T 5750 国标方法模板
export const methods: MethodTemplate[] = [
  {
    id: "m-cyanide-fia",
    standardCode: "GB/T 5750.5—2023",
    indicator: "氰化物",
    methodType: "流动注射法",
    description:
      "流动注射分析法测定生活饮用水中氰化物，配套FIA-9000与自动进样器，检出限0.001 mg/L。",
    requiredAssets: ["dev-fia-9000", "dev-asp-100", "comp-rack-96"],
    requiredReagents: ["rg-nessler"],
    stepTemplates: [
      { id: "s1", order: 1, operation: "开机预热", duration: 1800, assetId: "dev-fia-9000", parameters: { temp: 30 } },
      { id: "s2", order: 2, operation: "标曲配制", duration: 600, assetId: "dev-asp-100", parameters: { points: 6, range: "0-0.5 mg/L" } },
      { id: "s3", order: 3, operation: "样品上架", duration: 300, assetId: "comp-rack-96", parameters: { count: 96 } },
      { id: "s4", order: 4, operation: "系统平衡", duration: 900, assetId: "dev-fia-9000", parameters: { baseline: "稳定" } },
      { id: "s5", order: 5, operation: "标样测定", duration: 1200, assetId: "dev-fia-9000", parameters: { rate: "60/h" } },
      { id: "s6", order: 6, operation: "样品测定", duration: 3600, assetId: "dev-fia-9000", parameters: { rate: "60/h" } },
      { id: "s7", order: 7, operation: "质控样验证", duration: 600, assetId: "dev-fia-9000", parameters: { type: "已知浓度" } },
      { id: "s8", order: 8, operation: "清洗关机", duration: 900, assetId: "dev-fia-9000", parameters: { solution: "去离子水" } },
    ],
    qcRequirements: [
      { label: "校准曲线", metric: "相关系数 r", threshold: "≥ 0.999" },
      { label: "平行样", metric: "RSD", threshold: "≤ 5%" },
      { label: "加标回收率", metric: "Recovery", threshold: "85%—115%" },
    ],
  },
  {
    id: "m-ammonia-nessler",
    standardCode: "GB/T 5750.5—2023",
    indicator: "氨氮",
    methodType: "纳氏试剂分光光度法",
    description:
      "纳氏试剂分光光度法测定水质氨氮，420nm波长，配合分光光度计与SUPEC 8000自动化前处理。",
    requiredAssets: ["dev-supec-8000", "dev-spectro", "comp-rack-96"],
    requiredReagents: ["rg-nessler"],
    stepTemplates: [
      { id: "s1", order: 1, operation: "样品前处理", duration: 600, assetId: "dev-supec-8000", parameters: { filter: "0.45μm" } },
      { id: "s2", order: 2, operation: "加纳氏试剂", duration: 300, assetId: "dev-supec-8000", parameters: { volume: "1.0 mL" } },
      { id: "s3", order: 3, operation: "显色反应", duration: 600, parameters: { temp: 25, time: "10 min" } },
      { id: "s4", order: 4, operation: "比色测定", duration: 60, assetId: "dev-spectro", parameters: { wavelength: "420nm" } },
      { id: "s5", order: 5, operation: "数据计算", duration: 60, parameters: { formula: "y=kx+b" } },
      { id: "s6", order: 6, operation: "质控验证", duration: 300, assetId: "dev-spectro", parameters: { type: "标准物质" } },
    ],
    qcRequirements: [
      { label: "校准曲线", metric: "r", threshold: "≥ 0.999" },
      { label: "检出限", metric: "MDL", threshold: "≤ 0.025 mg/L" },
      { label: "回收率", metric: "Recovery", threshold: "90%—110%" },
    ],
  },
  {
    id: "m-totalphosphorus",
    standardCode: "GB/T 5750.7—2023",
    indicator: "总磷",
    methodType: "钼酸铵分光光度法",
    description:
      "过硫酸钾消解-钼酸铵分光光度法测定水质总磷，700nm波长，需消解前处理。",
    requiredAssets: ["dev-supec-8000", "dev-spectro", "comp-digestion"],
    requiredReagents: ["rg-molybdate", "rg-ascorbic"],
    stepTemplates: [
      { id: "s1", order: 1, operation: "样品消解", duration: 1800, assetId: "dev-supec-8000", parameters: { temp: 120, pressure: "1.1 bar" } },
      { id: "s2", order: 2, operation: "冷却", duration: 600, parameters: { temp: 25 } },
      { id: "s3", order: 3, operation: "加抗坏血酸", duration: 60, assetId: "dev-supec-8000", parameters: { volume: "1 mL" } },
      { id: "s4", order: 4, operation: "加钼酸铵", duration: 60, assetId: "dev-supec-8000", parameters: { volume: "2 mL" } },
      { id: "s5", order: 5, operation: "显色反应", duration: 900, parameters: { time: "15 min" } },
      { id: "s6", order: 6, operation: "比色测定", duration: 60, assetId: "dev-spectro", parameters: { wavelength: "700nm" } },
      { id: "s7", order: 7, operation: "数据计算", duration: 60, parameters: { formula: "y=kx+b" } },
    ],
    qcRequirements: [
      { label: "消解效率", metric: "Efficiency", threshold: "≥ 95%" },
      { label: "校准曲线", metric: "r", threshold: "≥ 0.999" },
      { label: "回收率", metric: "Recovery", threshold: "85%—115%" },
    ],
  },
  {
    id: "m-cod",
    standardCode: "GB/T 5750.7—2023",
    indicator: "化学需氧量(COD)",
    methodType: "重铬酸钾回流消解法",
    description: "重铬酸钾回流消解法测定COD，需消解仪与分光光度计，回流2小时。",
    requiredAssets: ["dev-supec-8000", "dev-spectro", "comp-digestion"],
    requiredReagents: [],
    stepTemplates: [
      { id: "s1", order: 1, operation: "加消解液", duration: 120, assetId: "dev-supec-8000", parameters: { volume: "3 mL" } },
      { id: "s2", order: 2, operation: "加催化剂", duration: 60, assetId: "dev-supec-8000", parameters: { volume: "1 mL" } },
      { id: "s3", order: 3, operation: "回流消解", duration: 7200, assetId: "dev-supec-8000", parameters: { temp: 150, time: "2 h" } },
      { id: "s4", order: 4, operation: "冷却", duration: 1800, parameters: { temp: 25 } },
      { id: "s5", order: 5, operation: "滴定/比色", duration: 300, assetId: "dev-spectro", parameters: { wavelength: "610nm" } },
      { id: "s6", order: 6, operation: "数据计算", duration: 60, parameters: { formula: "COD = (V0-V1)×C×8×1000/V" } },
    ],
    qcRequirements: [
      { label: "消解时间", metric: "Time", threshold: "≥ 2 h" },
      { label: "回收率", metric: "Recovery", threshold: "90%—110%" },
    ],
  },
  {
    id: "m-heavymetals",
    standardCode: "GB/T 5750.6—2023",
    indicator: "重金属(铅/镉)",
    methodType: "ICP-MS法",
    description:
      "电感耦合等离子体质谱法同时测定水中铅镉等多种重金属，检出限达ppt级。",
    requiredAssets: ["dev-icp-ms", "dev-supec-8000", "comp-vial"],
    requiredReagents: [],
    stepTemplates: [
      { id: "s1", order: 1, operation: "样品过滤", duration: 300, assetId: "dev-supec-8000", parameters: { filter: "0.45μm" } },
      { id: "s2", order: 2, operation: "酸化处理", duration: 120, assetId: "dev-supec-8000", parameters: { acid: "HNO3 1%" } },
      { id: "s3", order: 3, operation: "内标加入", duration: 60, assetId: "dev-supec-8000", parameters: { internal: "Ge/Rh/Re" } },
      { id: "s4", order: 4, operation: "ICP-MS测定", duration: 1800, assetId: "dev-icp-ms", parameters: { elements: "Pb/Cd/As/Hg" } },
      { id: "s5", order: 5, operation: "数据计算", duration: 120, parameters: { formula: "C = I×k×稀释倍数" } },
      { id: "s6", order: 6, operation: "质控验证", duration: 300, assetId: "dev-icp-ms", parameters: { type: "标准物质" } },
    ],
    qcRequirements: [
      { label: "内标回收", metric: "Recovery", threshold: "80%—120%" },
      { label: "检出限", metric: "MDL", threshold: "≤ 0.1 μg/L" },
      { label: "RSD", metric: "RSD", threshold: "≤ 5%" },
    ],
  },
];

export const methodById = (id: string) => methods.find((m) => m.id === id);
