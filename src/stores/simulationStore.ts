import { create } from "zustand";
import type { Anomaly, DataPoint, Score } from "@/types";

type SimStatus = "idle" | "running" | "paused" | "completed" | "failed";

interface SimulationState {
  status: SimStatus;
  speed: 1 | 10 | 100;
  currentStepIndex: number;
  totalSteps: number;
  elapsedTime: number; // 秒
  dataPoints: DataPoint[];
  anomalies: Anomaly[];
  score: Score | null;

  start: (totalSteps: number) => void;
  pause: () => void;
  resume: () => void;
  reset: () => void;
  setSpeed: (s: 1 | 10 | 100) => void;
  advanceStep: () => void;
  tick: (delta: number) => void;
  injectAnomaly: (a: Anomaly) => void;
  generateReport: () => void;
  pushData: (d: DataPoint) => void;
}

export const useSimulationStore = create<SimulationState>((set, get) => ({
  status: "idle",
  speed: 10,
  currentStepIndex: 0,
  totalSteps: 0,
  elapsedTime: 0,
  dataPoints: [],
  anomalies: [],
  score: null,

  start: (totalSteps) =>
    set({
      status: "running",
      currentStepIndex: 0,
      totalSteps,
      elapsedTime: 0,
      dataPoints: [],
      anomalies: [],
      score: null,
    }),

  pause: () => set({ status: "paused" }),
  resume: () => set({ status: "running" }),
  reset: () =>
    set({
      status: "idle",
      currentStepIndex: 0,
      totalSteps: 0,
      elapsedTime: 0,
      dataPoints: [],
      anomalies: [],
      score: null,
    }),
  setSpeed: (s) => set({ speed: s }),

  advanceStep: () =>
    set((s) => {
      const next = s.currentStepIndex + 1;
      if (next >= s.totalSteps) {
        return { currentStepIndex: s.totalSteps - 1, status: "completed" };
      }
      return { currentStepIndex: next };
    }),

  tick: (delta) =>
    set((s) => {
      if (s.status !== "running") return {};
      return { elapsedTime: s.elapsedTime + delta * s.speed };
    }),

  injectAnomaly: (a) => set((s) => ({ anomalies: [...s.anomalies, a] })),
  pushData: (d) => set((s) => ({ dataPoints: [...s.dataPoints, d].slice(-50) })),

  generateReport: () => {
    const anomalies = get().anomalies.length;
    const baseCompliance = 95 - anomalies * 8;
    const compliance = Math.max(60, baseCompliance);
    const qualityControl = Math.max(70, 92 - anomalies * 5);
    const efficiency = 85 + Math.floor(Math.random() * 10);
    const total = Math.round(compliance * 0.4 + qualityControl * 0.4 + efficiency * 0.2);
    const grade: Score["grade"] =
      total >= 90 ? "A" : total >= 80 ? "B" : total >= 70 ? "C" : "D";
    set({ score: { total, compliance, qualityControl, efficiency, grade } });
  },
}));
