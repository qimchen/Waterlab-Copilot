import { useMemo, useCallback } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  addEdge,
  type Node,
  type Edge,
  type Connection as RFConnection,
  Position,
  Handle,
  applyNodeChanges,
  applyEdgeChanges,
  useNodesState,
  useEdgesState,
  MarkerType,
} from "reactflow";
import "reactflow/dist/style.css";
import { useProjectStore } from "@/stores/projectStore";
import { assetById } from "@/data/assets";

// 自定义节点
function DeviceNode({ data, id }: { data: any; id: string }) {
  const asset = assetById(data.assetId);
  if (!asset) return null;
  const selectInstance = useProjectStore.getState().selectInstance;
  const isSelected = data.selected;

  return (
    <div
      onClick={() => selectInstance(id)}
      className="relative rounded-md border bg-ink-900/95 backdrop-blur p-2 min-w-[160px] cursor-pointer transition-all"
      style={{
        borderColor: isSelected ? "#00D4FF" : `${asset.color}66`,
        boxShadow: isSelected ? "0 0 16px rgba(0,212,255,0.4)" : "0 4px 12px rgba(0,0,0,0.4)",
      }}
    >
      <Handle
        type="target"
        position={Position.Left}
        id="in"
        style={{ background: "#00C896" }}
      />
      <Handle
        type="source"
        position={Position.Right}
        id="out"
        style={{ background: "#FF8800" }}
      />

      <div className="flex items-center gap-2">
        <div
          className="w-2 h-2 rounded-full"
          style={{ background: asset.color, boxShadow: `0 0 8px ${asset.color}` }}
        />
        <div className="flex-1 min-w-0">
          <div className="text-xs font-medium text-text-primary truncate">{asset.name}</div>
          <div className="text-[9px] text-text-tertiary font-mono truncate">{asset.model}</div>
        </div>
      </div>

      {asset.parameters[0] && (
        <div className="mt-1.5 pt-1.5 border-t border-ink-700/50">
          <div className="text-[9px] font-mono text-cyan-glow">
            {asset.parameters[0].value} {asset.parameters[0].unit}
          </div>
        </div>
      )}
    </div>
  );
}

const nodeTypes = { device: DeviceNode };

export default function FlowViewport() {
  const instances = useProjectStore((s) => s.instances);
  const connections = useProjectStore((s) => s.connections);
  const selectedInstanceId = useProjectStore((s) => s.selectedInstanceId);
  const addConnection = useProjectStore((s) => s.addConnection);

  const initialNodes: Node[] = useMemo(
    () =>
      instances.map((inst, i) => {
        const asset = assetById(inst.assetId);
        const cols = Math.min(3, instances.length);
        const col = i % cols;
        const row = Math.floor(i / cols);
        return {
          id: inst.id,
          type: "device",
          position: { x: 100 + col * 280, y: 80 + row * 140 },
          data: { assetId: inst.assetId, selected: inst.id === selectedInstanceId },
          style: { background: "transparent", border: "none" },
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [instances],
  );

  const initialEdges: Edge[] = useMemo(
    () =>
      connections.map((c, i) => ({
        id: c.id,
        source: c.fromInstanceId,
        target: c.toInstanceId,
        sourceHandle: "out",
        targetHandle: "in",
        animated: true,
        type: "bezier",
        style: {
          stroke:
            c.type === "sample" ? "#00D4FF" : c.type === "reagent" ? "#00C896" : "#FF8800",
          strokeWidth: 2,
        },
        markerEnd: { type: MarkerType.ArrowClosed, color: "#00D4FF" },
      })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [connections],
  );

  const [nodes, setNodes] = useNodesState(initialNodes);
  const [edges, setEdges] = useEdgesState(initialEdges);

  // 选中状态同步
  useMemo(() => {
    setNodes((nds) =>
      nds.map((n) => ({
        ...n,
        data: { ...n.data, selected: n.id === selectedInstanceId },
      })),
    );
  }, [selectedInstanceId, setNodes]);

  const onConnect = useCallback(
    (params: RFConnection) => {
      const newEdge: Edge = {
        ...params,
        animated: true,
        id: `e-${params.source}-${params.target}-${Date.now()}`,
      } as Edge;
      setEdges((eds: Edge[]) => addEdge(newEdge, eds) as Edge[]);
      if (params.source && params.target) {
        addConnection({
          fromInstanceId: params.source,
          toInstanceId: params.target,
          fromAnchorId: params.sourceHandle ?? "out",
          toAnchorId: params.targetHandle ?? "in",
          type: "sample",
        });
      }
    },
    [addConnection, setEdges],
  );

  if (instances.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center bg-ink-950 text-text-tertiary text-sm">
        <div className="text-center">
          <div>流程图为空</div>
          <div className="text-xs mt-1 font-mono">添加设备后将显示节点</div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 h-full relative">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={(changes) => setNodes((nds) => applyNodeChanges(changes, nds))}
        onEdgesChange={(changes) => setEdges((eds) => applyEdgeChanges(changes, eds))}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.3}
        maxZoom={2}
        defaultEdgeOptions={{
          type: "bezier",
          animated: true,
        }}
      >
        <Background color="#1F2740" gap={32} size={1} />
        <Controls position="bottom-left" showInteractive={false} />
        <MiniMap
          position="bottom-right"
          nodeColor={(n) => {
            const asset = assetById(n.data?.assetId);
            return asset?.color ?? "#1E40AF";
          }}
          maskColor="rgba(10,14,26,0.7)"
          style={{ background: "#0A0E1A", border: "1px solid #1F2740" }}
        />
      </ReactFlow>
    </div>
  );
}
