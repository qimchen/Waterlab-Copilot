// 核心类型定义

export type AssetCategory = "device" | "component" | "reagent" | "environment";
export type DeviceType =
  | "workstation"
  | "autosampler"
  | "analyzer"
  | "detector"
  | "spectrophotometer";

export interface Parameter {
  key: string;
  label: string;
  value: string | number;
  unit?: string;
}

export interface Anchor {
  id: string;
  name: string;
  type: "input" | "output" | "control";
  // 相对于设备中心的偏移位置
  position: [number, number, number];
}

export interface Asset {
  id: string;
  name: string;
  manufacturer: string;
  model: string;
  category: AssetCategory;
  deviceType?: DeviceType;
  proceduralModel: string; // 程序化模型标识
  color?: string;
  parameters: Parameter[];
  anchors: Anchor[];
  compatibleWith: string[];
  gbReferences: string[];
  description: string;
}

export interface StepTemplate {
  id: string;
  order: number;
  operation: string;
  duration: number; // 秒
  assetId?: string;
  parameters: Record<string, string | number>;
}

export interface QCRequirement {
  label: string;
  metric: string;
  threshold: string;
}

export interface MethodTemplate {
  id: string;
  standardCode: string;
  indicator: string;
  methodType: string;
  description: string;
  requiredAssets: string[];
  requiredReagents: string[];
  stepTemplates: StepTemplate[];
  qcRequirements: QCRequirement[];
}

export interface Anomaly {
  id: string;
  type: string;
  label: string;
  description: string;
  severity: "low" | "medium" | "high";
  triggerStep?: string;
}

export interface Step {
  id: string;
  order: number;
  duration: number;
  instanceId?: string;
  operation: string;
  parameters: Record<string, string | number>;
  parallelTrack: number;
  anomalies: Anomaly[];
  color: string;
}

export interface DeviceInstance {
  id: string;
  assetId: string;
  position: [number, number, number];
  rotation: [number, number, number];
}

export type ConnectionType = "sample" | "reagent" | "waste" | "data";

export interface Connection {
  id: string;
  fromInstanceId: string;
  toInstanceId: string;
  fromAnchorId: string;
  toAnchorId: string;
  type: ConnectionType;
}

export interface Project {
  id: string;
  name: string;
  methodId?: string;
  methodLabel?: string;
  gbTag?: string;
  description: string;
  status: "draft" | "ready" | "completed";
  updatedAt: string;
  deviceCount: number;
  stepCount: number;
  thumbColor: string;
}

export interface PTTest {
  id: string;
  title: string;
  indicator: string;
  gbTag: string;
  difficulty: "easy" | "medium" | "hard";
  status: "not_started" | "in_progress" | "completed";
  lastScore?: number;
  lastResult?: "satisfactory" | "unsatisfactory";
  description: string;
}

export interface DataPoint {
  time: number;
  value: number;
  label: string;
}

export interface Score {
  total: number;
  compliance: number;
  qualityControl: number;
  efficiency: number;
  grade: "A" | "B" | "C" | "D";
}
