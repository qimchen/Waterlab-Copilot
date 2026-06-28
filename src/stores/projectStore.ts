import { create } from "zustand";
import type {
  Connection,
  DeviceInstance,
  MethodTemplate,
  Project,
  Step,
} from "@/types";
import { methodById, methods } from "@/data/methods";
import { projects as mockProjects } from "@/data/projects";

interface ProjectState {
  projects: Project[];
  currentProject: Project | null;
  instances: DeviceInstance[];
  connections: Connection[];
  steps: Step[];

  loadProject: (id: string) => void;
  createProject: (name: string, methodId?: string) => string;
  loadMethodTemplate: (methodId: string) => void;
  addDeviceInstance: (assetId: string, position: [number, number, number]) => string;
  removeDeviceInstance: (id: string) => void;
  updateInstancePosition: (id: string, position: [number, number, number]) => void;
  selectInstance: (id: string | null) => void;
  selectedInstanceId: string | null;
  addConnection: (c: Omit<Connection, "id">) => void;
  removeConnection: (id: string) => void;
  updateStep: (id: string, patch: Partial<Step>) => void;
  reset: () => void;
}

const STEP_COLORS = ["#0066FF", "#00D4FF", "#00C896", "#FF8800", "#9333EA", "#DC2626", "#16A34A", "#0891B2"];

let counter = 1000;
const nextId = (prefix: string) => `${prefix}-${++counter}`;

export const useProjectStore = create<ProjectState>((set, get) => ({
  projects: mockProjects,
  currentProject: null,
  instances: [],
  connections: [],
  steps: [],
  selectedInstanceId: null,

  loadProject: (id) => {
    const project = get().projects.find((p) => p.id === id);
    if (!project) return;
    // 简单地基于方法模板生成示例 instances
    const method = project.methodId ? methodById(project.methodId) : undefined;
    const instances: DeviceInstance[] = [];
    const connections: Connection[] = [];
    const steps: Step[] = [];
    if (method) {
      const requiredAssets = method.requiredAssets;
      const positions: [number, number, number][] = [
        [-2.5, 0, 0],
        [0, 0, 0],
        [2.5, 0, 0],
        [-2.5, 0, -3],
      ];
      requiredAssets.forEach((assetId, idx) => {
        instances.push({
          id: nextId("inst"),
          assetId,
          position: positions[idx % positions.length],
          rotation: [0, 0, 0],
        });
      });
      // 建立简单串联连接
      for (let i = 0; i < instances.length - 1; i++) {
        connections.push({
          id: nextId("conn"),
          fromInstanceId: instances[i].id,
          toInstanceId: instances[i + 1].id,
          fromAnchorId: "out",
          toAnchorId: "in",
          type: "sample",
        });
      }
      method.stepTemplates.forEach((st, i) => {
        const inst = st.assetId
          ? instances.find((ins) => ins.assetId === st.assetId)
          : undefined;
        steps.push({
          id: st.id,
          order: st.order,
          duration: st.duration,
          instanceId: inst?.id,
          operation: st.operation,
          parameters: st.parameters,
          parallelTrack: 0,
          anomalies: [],
          color: STEP_COLORS[i % STEP_COLORS.length],
        });
      });
    }
    set({ currentProject: project, instances, connections, steps, selectedInstanceId: null });
  },

  createProject: (name, methodId) => {
    const id = nextId("p");
    const method = methodId ? methodById(methodId) : undefined;
    const newProject: Project = {
      id,
      name,
      methodId,
      methodLabel: method ? `${method.indicator}·${method.methodType}` : "自定义",
      gbTag: method?.standardCode,
      description: method?.description ?? "空白编排项目",
      status: "draft",
      updatedAt: "刚刚",
      deviceCount: 0,
      stepCount: 0,
      thumbColor: "#1E40AF",
    };
    set((s) => ({ projects: [newProject, ...s.projects], currentProject: newProject, instances: [], connections: [], steps: [], selectedInstanceId: null }));
    return id;
  },

  loadMethodTemplate: (methodId) => {
    const method = methodById(methodId);
    if (!method) return;
    // 直接生成实例 + 步骤
    const positions: [number, number, number][] = [
      [-2.5, 0, 0],
      [0, 0, 0],
      [2.5, 0, 0],
      [-2.5, 0, -3],
      [2.5, 0, -3],
    ];
    const instances: DeviceInstance[] = method.requiredAssets.map((assetId, i) => ({
      id: nextId("inst"),
      assetId,
      position: positions[i % positions.length],
      rotation: [0, 0, 0],
    }));
    const connections: Connection[] = [];
    for (let i = 0; i < instances.length - 1; i++) {
      connections.push({
        id: nextId("conn"),
        fromInstanceId: instances[i].id,
        toInstanceId: instances[i + 1].id,
        fromAnchorId: "out",
        toAnchorId: "in",
        type: "sample",
      });
    }
    const steps: Step[] = method.stepTemplates.map((st, i) => {
      const inst = st.assetId ? instances.find((ins) => ins.assetId === st.assetId) : undefined;
      return {
        id: st.id,
        order: st.order,
        duration: st.duration,
        instanceId: inst?.id,
        operation: st.operation,
        parameters: st.parameters,
        parallelTrack: 0,
        anomalies: [],
        color: STEP_COLORS[i % STEP_COLORS.length],
      };
    });

    const currentProject: Project = {
      id: nextId("p"),
      name: `${method.indicator}-${method.methodType}`,
      methodId,
      methodLabel: `${method.indicator}·${method.methodType}`,
      gbTag: method.standardCode,
      description: method.description,
      status: "ready",
      updatedAt: "刚刚",
      deviceCount: instances.length,
      stepCount: steps.length,
      thumbColor: "#1E40AF",
    };
    set({ currentProject, instances, connections, steps, selectedInstanceId: null });
  },

  addDeviceInstance: (assetId, position) => {
    const id = nextId("inst");
    set((s) => ({
      instances: [...s.instances, { id, assetId, position, rotation: [0, 0, 0] }],
    }));
    return id;
  },

  removeDeviceInstance: (id) => {
    set((s) => ({
      instances: s.instances.filter((i) => i.id !== id),
      connections: s.connections.filter((c) => c.fromInstanceId !== id && c.toInstanceId !== id),
      selectedInstanceId: s.selectedInstanceId === id ? null : s.selectedInstanceId,
    }));
  },

  updateInstancePosition: (id, position) => {
    set((s) => ({
      instances: s.instances.map((i) => (i.id === id ? { ...i, position } : i)),
    }));
  },

  selectInstance: (id) => set({ selectedInstanceId: id }),

  addConnection: (c) =>
    set((s) => ({ connections: [...s.connections, { ...c, id: nextId("conn") }] })),

  removeConnection: (id) =>
    set((s) => ({ connections: s.connections.filter((c) => c.id !== id) })),

  updateStep: (id, patch) =>
    set((s) => ({ steps: s.steps.map((st) => (st.id === id ? { ...st, ...patch } : st)) })),

  reset: () => set({ currentProject: null, instances: [], connections: [], steps: [], selectedInstanceId: null }),
}));

export const allMethods = methods;
