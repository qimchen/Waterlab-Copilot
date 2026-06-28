## 1. 架构设计

本项目为**纯前端 SPA**，所有 3D 渲染、编排逻辑、仿真执行均在浏览器端完成。MVP 阶段不引入后端服务，所有数据以本地 Mock 数据 + Zustand 内存状态管理的方式提供。

```mermaid
graph TB
    subgraph "前端 SPA (React + TS + Vite)"
        A["路由层<br/>React Router"]
        A --> B["页面层<br/>Pages"]
        A --> C["全局布局<br/>Layout + Sidebar + Topbar"]

        B --> B1["HomePage 工作台"]
        B --> B2["AssetLibraryPage 资产库"]
        B --> B3["CanvasPage 编排画布"]
        B --> B4["SandboxPage 仿真沙箱"]
        B --> B5["PTCenterPage 能力验证"]
        B --> B6["AcademyPage 培训中心"]

        subgraph "3D 渲染层 (React Three Fiber)"
            D1["Scene 实验室场景"]
            D2["DeviceModel 设备3D模型"]
            D3["ParticleFlow 连线粒子流"]
            D4["OrbitControls 相机控制"]
            D5["PostProcessing 后处理"]
        end

        subgraph "编排引擎层"
            E1["React Flow 流程图"]
            E2["DragDropController 拖拽控制器"]
            E3["StepTimeAxis 步骤时间轴"]
            E4["StateSync 状态同步 (3D <-> Flow)"]
        end

        subgraph "状态管理层 (Zustand)"
            F1["projectStore 项目/步骤/设备"]
            F2["assetStore 资产库"]
            F3["simulationStore 仿真状态/数据"]
            F4["uiStore 视图模式/选中/面板"]
        end

        subgraph "数据层 (Mock)"
            G1["assets 资产数据"]
            G2["methods 国标方法模板"]
            G3["ptTests 能力验证题库"]
        end

        B3 --> D1 & E1
        B4 --> D1
        B3 & B4 --> F1 & F3
        D1 --> D2 & D3 & D4 & D5
        E1 --> E2 & E3 & E4
        F1 <--> E4
    end
```

## 2. 技术说明

- **前端框架**：React 18 + TypeScript + Vite 5
- **初始化工具**：`vite-init`（react-ts 模板，含 react-router-dom、tailwindcss、zustand）
- **3D 渲染**：`three` + `@react-three/fiber`（React 声明式 3D）+ `@react-three/drei`（辅助组件）+ `@react-three/postprocessing`（Bloom/AO 后处理）
- **流程图**：`reactflow`（编排画布的流程图视图）
- **状态管理**：`zustand`（轻量级全局状态，已在模板内）
- **UI 组件**：`antd`（部分复杂组件）+ `tailwindcss`（基础样式与布局）
- **图标**：`lucide-react`
- **动画**：`@react-spring/three`（3D 物理动画）+ `framer-motion`（UI 过渡）
- **图表**：`@nivo/line` + `@nivo/scatterplot`（数据看板曲线与散点）
- **后端**：MVP 阶段无后端，所有数据 Mock
- **数据库**：无（v2.0+ 接入 PostgreSQL + Neo4j）

## 3. 路由定义

| 路由 | 用途 |
|------|------|
| `/` | 重定向到 `/workspace` |
| `/workspace` | 首页（工作台） |
| `/assets` | 3D 资产库 |
| `/assets/:id` | 资产详情（抽屉式） |
| `/canvas` | 编排画布（空白新建） |
| `/canvas/:projectId` | 编排画布（编辑现有项目） |
| `/sandbox/:runId` | 仿真沙箱运行页 |
| `/pt` | 能力验证中心 |
| `/pt/:testId` | 能力验证任务详情 |
| `/academy` | 培训中心 |

## 4. 状态管理设计

### 4.1 projectStore（项目与编排）

```typescript
interface ProjectState {
  currentProject: Project | null
  projects: Project[]
  steps: Step[]                // 当前项目步骤
  instances: DeviceInstance[] // 3D 场景中的设备实例
  connections: Connection[]   // 设备间连线
  // actions
  loadProject: (id: string) => void
  addStep: (step: Step) => void
  updateStep: (id: string, patch: Partial<Step>) => void
  removeStep: (id: string) => void
  addDeviceInstance: (assetId: string, position: Vec3) => void
  connectDevices: (from: string, to: string, type: ConnectionType) => void
}
```

### 4.2 simulationStore（仿真运行）

```typescript
interface SimulationState {
  status: 'idle' | 'running' | 'paused' | 'completed' | 'failed'
  speed: 1 | 10 | 100
  currentStepIndex: number
  elapsedTime: number
  dataPoints: DataPoint[]      // 实时数据流
  anomalies: Anomaly[]         // 已注入异常
  score: Score | null
  // actions
  start: () => void
  pause: () => void
  setSpeed: (s: number) => void
  injectAnomaly: (a: Anomaly) => void
  generateReport: () => Report
}
```

### 4.3 uiStore（视图与交互）

```typescript
interface UIState {
  sidebarCollapsed: boolean
  canvasViewMode: '3d' | 'flow' | 'split'
  selectedInstanceId: string | null
  selectedStepId: string | null
  assetDrawerOpen: boolean
  selectedAssetId: string | null
}
```

## 5. 数据模型

### 5.1 核心实体定义

```mermaid
erDiagram
    Project ||--o{ Step : contains
    Project ||--o{ DeviceInstance : places
    Project }o--|| MethodTemplate : uses
    DeviceInstance }o--|| Asset : instantiates
    Step }o--|| Asset : executes
    Step ||--o{ Anomaly : injects
    MethodTemplate ||--o{ StepTemplate : defines
    MethodTemplate }o--o{ Asset : requires
    Asset ||--o{ Anchor : exposes
```

### 5.2 TypeScript 类型定义

```typescript
type AssetCategory = 'device' | 'component' | 'reagent' | 'environment'
type DeviceType = 'autosampler' | 'analyzer' | 'workstation' | 'detector'

interface Asset {
  id: string
  name: string
  manufacturer: string
  model: string
  category: AssetCategory
  deviceType?: DeviceType
  thumbnail: string           // 缩略图 URL
  glbUrl?: string             // 3D 模型 URL（如有）
  proceduralModel?: string    // 程序化模型标识
  parameters: Parameter[]
  anchors: Anchor[]
  compatibleWith: string[]    // 兼容资产 ID 列表
  gbReferences: string[]      // GB/T 5750 引用
}

interface Anchor {
  id: string
  name: string                // "进样口"/"试剂口"/"启动按钮"
  type: 'input' | 'output' | 'control'
  position: [number, number, number]
}

interface MethodTemplate {
  id: string
  standardCode: string        // "GB/T 5750.5—2023"
  indicator: string           // "氰化物"
  methodType: string           // "流动注射法"
  requiredAssets: string[]
  requiredReagents: string[]
  stepTemplates: StepTemplate[]
  qcRequirements: QCRequirement[]
}

interface Step {
  id: string
  order: number
  duration: number             // 秒
  instanceId?: string          // 执行设备
  operation: string            // "消解"/"测定"
  parameters: Record<string, any>
  parallelTrack?: number        // 并行轨道
  anomalies: Anomaly[]
}

interface DeviceInstance {
  id: string
  assetId: string
  position: [number, number, number]
  rotation: [number, number, number]
  connections: Connection[]
}

interface Connection {
  id: string
  fromInstanceId: string
  toInstanceId: string
  fromAnchorId: string
  toAnchorId: string
  type: 'sample' | 'reagent' | 'waste' | 'data'
}
```

## 6. 3D 场景架构

### 6.1 场景层级

```
<Canvas>
  <SceneLights />              // 环境光 + 主光 + 边缘光
  <Environment preset="city" /> // HDRI
  <OrbitControls />
  <Floor />                     // 网格地面
  <LabWalls />                  // 实验室墙体
  <DeviceInstances>             // 设备实例组
    {instances.map(i => (
      <DeviceModel key={i.id} instance={i} onSelect={...} />
    ))}
  </DeviceInstances>
  <Connections>                 // 连线粒子流
    {connections.map(c => <ParticleFlow key={c.id} {...c} />)}
  </Connections>
  <PostProcessing>
    <Bloom intensity={0.3} />
    <SSAO />
  </PostProcessing>
</Canvas>
```

### 6.2 设备 3D 模型策略

由于无法获取真实设备 glTF 模型，MVP 采用**程序化几何建模**方式，用 Three.js 基础几何体组合还原设备外观：

- **SUPEC 8000**：方体主机 + 圆柱机械臂 + 转盘 + 移液模块
- **ASP 100**：方体机箱 + 顶部进样盘（圆柱阵列）+ 触控屏
- **FIA-9000**：长方体 + 多通道管路 + 检测器
- **ICP-MS**：方体主机 + 矩形显示屏 + 样品台
- **分光光度计**：方体 + 比色皿插槽 + 数字屏

每个设备模型组件接受 `instance`、`selected`、`animating` props，内部用 `useFrame` 实现机械臂旋转、转盘转动、屏幕闪烁等动画。

### 6.3 性能优化

- **Instanced Mesh**：相同零部件（如试管、试剂瓶）用 InstancedMesh 复用
- **LOD**：远景使用简化几何
- **Frustum Culling**：Three.js 默认开启
- **按需渲染**：`frameloop="demand"` 在无动画时降低 CPU 占用
- **Draco 压缩**：若 v2.0 引入真实 glTF 模型，启用 DracoCompression

## 7. 项目目录结构

```
src/
├── components/
│   ├── layout/
│   │   ├── AppLayout.tsx
│   │   ├── Sidebar.tsx
│   │   └── Topbar.tsx
│   ├── common/
│   │   ├── StatusBadge.tsx
│   │   ├── GBTag.tsx
│   │   └── EmptyState.tsx
│   ├── three/
│   │   ├── DeviceModel.tsx        // 设备3D模型
│   │   ├── LabScene.tsx           // 实验室场景
│   │   ├── ParticleFlow.tsx       // 连线粒子流
│   │   ├── DeviceModels/
│   │   │   ├── Supec8000.tsx
│   │   │   ├── Asp100.tsx
│   │   │   ├── Fia9000.tsx
│   │   │   ├── IcpMs.tsx
│   │   │   └── Spectrophotometer.tsx
│   │   └── materials/
│   │       └── glassMaterial.ts
│   ├── canvas/
│   │   ├── CanvasPage.tsx         // 编排画布主页
│   │   ├── AssetPanel.tsx         // 左侧资产库面板
│   │   ├── PropertyPanel.tsx      // 右侧属性面板
│   │   ├── StepTimeline.tsx       // 底部步骤时间轴
│   │   ├── SceneViewport.tsx      // 3D视口
│   │   ├── FlowViewport.tsx       // 流程图视口
│   │   └── ViewToggle.tsx
│   ├── sandbox/
│   │   ├── SandboxPage.tsx
│   │   ├── ExecutionViewport.tsx
│   │   ├── DataDashboard.tsx
│   │   ├── AnomalyConsole.tsx
│   │   └── ScoreReport.tsx
│   └── home/
│       ├── HeroBanner.tsx
│       ├── QuickActions.tsx
│       └── ProjectCard.tsx
├── pages/
│   ├── HomePage.tsx
│   ├── AssetLibraryPage.tsx
│   ├── CanvasPage.tsx
│   ├── SandboxPage.tsx
│   ├── PTCenterPage.tsx
│   └── AcademyPage.tsx
├── stores/
│   ├── projectStore.ts
│   ├── simulationStore.ts
│   ├── assetStore.ts
│   └── uiStore.ts
├── data/
│   ├── assets.ts                  // Mock 资产数据
│   ├── methods.ts                 // GB/T 5750 方法模板
│   ├── projects.ts                // 示例项目
│   └── ptTests.ts                 // 能力验证题库
├── types/
│   └── index.ts
├── hooks/
│   ├── useDragAsset.ts
│   └── useSimulation.ts
├── utils/
│   ├── color.ts
│   └── format.ts
├── App.tsx
├── main.tsx
└── index.css
```

## 8. 关键技术约束

- 所有 3D 模型用 React Three Fiber 声明式写法
- 编排画布的 3D 视图与流程图视图共享 `projectStore`，状态变更自动同步
- 拖拽资产到 3D 场景使用 `@react-three/drei` 的 `Html` 组件作为拖拽视觉反馈，落点用 raycaster 计算
- 仿真引擎用 `useFrame` + 自定义时间步进实现，可暂停/加速
- 所有数据 Mock 化，便于后期对接后端 API
- 编排画布最低分辨率 1366×768，3D Canvas 与流程图分屏在 1280px 以下切换为单视图

## 9. 部署与预览

- 开发模式：`pnpm dev`，访问 `http://localhost:5173`
- 生产构建：`pnpm build`，输出至 `dist/`
- 预览构建：`pnpm preview`，访问 `http://localhost:4173`
