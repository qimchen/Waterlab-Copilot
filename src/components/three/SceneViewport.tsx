import { useMemo, useRef, useState } from "react";
import { Canvas, useFrame, ThreeEvent } from "@react-three/fiber";
import { OrbitControls, Grid, Environment, ContactShadows, Html } from "@react-three/drei";
import * as THREE from "three";
import { useProjectStore } from "@/stores/projectStore";
import { assetById } from "@/data/assets";
import DeviceModel from "./DeviceModel";

interface SceneViewportProps {
  animating?: boolean;
}

function DeviceInstanceMesh({
  instanceId,
  assetId,
  position,
  rotation,
  selected,
  animating,
  onSelect,
  onMove,
}: {
  instanceId: string;
  assetId: string;
  position: [number, number, number];
  rotation: [number, number, number];
  selected: boolean;
  animating?: boolean;
  onSelect: () => void;
  onMove: (pos: [number, number, number]) => void;
}) {
  const asset = assetById(assetId);
  const [dragging, setDragging] = useState(false);
  const groupRef = useRef<THREE.Group>(null);

  const color = asset?.color ?? "#1E40AF";
  const proceduralModel = asset?.proceduralModel ?? "supec8000";

  // 选中时的轮廓
  useFrame(() => {
    if (groupRef.current) {
      const mesh = groupRef.current;
      mesh.scale.lerp(new THREE.Vector3(selected ? 1.04 : 1, selected ? 1.04 : 1, selected ? 1.04 : 1), 0.15);
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onClick={(e: ThreeEvent<MouseEvent>) => {
        e.stopPropagation();
        onSelect();
      }}
      onPointerDown={(e: ThreeEvent<PointerEvent>) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        setDragging(true);
        onSelect();
      }}
      onPointerUp={() => setDragging(false)}
      onPointerOut={() => setDragging(false)}
      onPointerMove={(e: ThreeEvent<PointerEvent>) => {
        if (!dragging) return;
        // 简化：仅在水平面拖拽
        const x = e.point.x;
        const z = e.point.z;
        onMove([Math.max(-6, Math.min(6, x)), 0, Math.max(-4, Math.min(4, z))]);
      }}
    >
      <DeviceModel
        proceduralModel={proceduralModel}
        color={color}
        selected={selected}
        animating={animating}
      />
      {/* 锚点可视化 */}
      {selected &&
        asset?.anchors.map((a) => (
          <mesh key={a.id} position={a.position}>
            <sphereGeometry args={[0.05, 12, 12]} />
            <meshBasicMaterial
              color={a.type === "input" ? "#00C896" : a.type === "output" ? "#FF8800" : "#00D4FF"}
              toneMapped={false}
            />
          </mesh>
        ))}
      {/* 选中标签 */}
      {selected && (
        <Html position={[0, 1.6, 0]} center distanceFactor={8} occlude={false}>
          <div className="px-2 py-1 rounded bg-ink-900/90 backdrop-blur border border-brand-500/60 shadow-glow text-xs text-text-primary font-medium whitespace-nowrap pointer-events-none">
            <div className="text-cyan-glow font-mono text-[10px] leading-tight">{asset?.model}</div>
            <div className="text-text-primary leading-tight">{asset?.name}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

function ConnectionLine({
  from,
  to,
  type,
  animating,
}: {
  from: [number, number, number];
  to: [number, number, number];
  type: "sample" | "reagent" | "waste" | "data";
  animating?: boolean;
}) {
  const ref = useRef<THREE.Mesh>(null);
  const colorMap: Record<string, string> = {
    sample: "#00D4FF",
    reagent: "#00C896",
    waste: "#FF4D4F",
    data: "#FF8800",
  };
  const color = colorMap[type];

  useFrame((state) => {
    if (ref.current && animating) {
      const m = ref.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.4 + Math.abs(Math.sin(state.clock.elapsedTime * 3 + from[0])) * 0.5;
    }
  });

  // 用 TubeGeometry 沿弧线连接
  const curve = useMemo(() => {
    const start = new THREE.Vector3(...from);
    const end = new THREE.Vector3(...to);
    const mid = new THREE.Vector3(
      (start.x + end.x) / 2,
      Math.max(start.y, end.y) + 0.8,
      (start.z + end.z) / 2,
    );
    return new THREE.QuadraticBezierCurve3(start, mid, end);
  }, [from, to]);

  const tubeGeo = useMemo(() => new THREE.TubeGeometry(curve, 30, 0.025, 8, false), [curve]);

  return (
    <mesh ref={ref} geometry={tubeGeo}>
      <meshBasicMaterial color={color} transparent opacity={0.7} toneMapped={false} />
    </mesh>
  );
}

export default function SceneViewport({ animating = false }: SceneViewportProps) {
  const instances = useProjectStore((s) => s.instances);
  const connections = useProjectStore((s) => s.connections);
  const selectedInstanceId = useProjectStore((s) => s.selectedInstanceId);
  const selectInstance = useProjectStore((s) => s.selectInstance);
  const updateInstancePosition = useProjectStore((s) => s.updateInstancePosition);

  // 找锚点位置
  const getAnchorPos = (instanceId: string, anchorId: string): [number, number, number] => {
    const inst = instances.find((i) => i.id === instanceId);
    if (!inst) return [0, 0, 0];
    const asset = assetById(inst.assetId);
    const anchor = asset?.anchors.find((a) => a.id === anchorId);
    if (!anchor) return [inst.position[0], inst.position[1] + 0.5, inst.position[2]];
    return [
      inst.position[0] + anchor.position[0],
      inst.position[1] + anchor.position[1],
      inst.position[2] + anchor.position[2],
    ];
  };

  return (
    <Canvas
      shadows
      camera={{ position: [5, 5, 7], fov: 50 }}
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: false }}
      style={{ background: "linear-gradient(180deg, #0A0E1A 0%, #13182A 100%)" }}
    >
      <color attach="background" args={["#0A0E1A"]} />
      <fog attach="fog" args={["#0A0E1A", 12, 25]} />

      {/* 灯光 */}
      <ambientLight intensity={0.4} />
      <directionalLight
        position={[5, 8, 5]}
        intensity={0.8}
        color="#E6EAF2"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight position={[-5, 5, -5]} intensity={0.5} color="#00D4FF" />
      <pointLight position={[5, 3, -3]} intensity={0.3} color="#0066FF" />

      <Environment preset="city" />

      {/* 网格地面 */}
      <Grid
        args={[20, 20]}
        cellSize={0.5}
        cellThickness={0.5}
        cellColor="#1F2740"
        sectionSize={2.5}
        sectionThickness={1}
        sectionColor="#0066FF"
        fadeDistance={25}
        fadeStrength={1}
        infiniteGrid
      />

      {/* 实验台 */}
      <mesh position={[0, -0.05, 0]} receiveShadow>
        <boxGeometry args={[12, 0.1, 6]} />
        <meshStandardMaterial color="#0E1424" metalness={0.4} roughness={0.7} />
      </mesh>

      {/* 设备实例 */}
      {instances.map((inst) => (
        <DeviceInstanceMesh
          key={inst.id}
          instanceId={inst.id}
          assetId={inst.assetId}
          position={inst.position}
          rotation={inst.rotation}
          selected={selectedInstanceId === inst.id}
          animating={animating}
          onSelect={() => selectInstance(inst.id)}
          onMove={(pos) => updateInstancePosition(inst.id, pos)}
        />
      ))}

      {/* 连线 */}
      {connections.map((conn) => (
        <ConnectionLine
          key={conn.id}
          from={getAnchorPos(conn.fromInstanceId, conn.fromAnchorId)}
          to={getAnchorPos(conn.toInstanceId, conn.toAnchorId)}
          type={conn.type}
          animating={animating}
        />
      ))}

      {/* 接触阴影 */}
      <ContactShadows position={[0, 0, 0]} opacity={0.4} scale={20} blur={2} far={5} />

      {/* 控制器 */}
      <OrbitControls
        enablePan
        enableZoom
        enableRotate
        minDistance={3}
        maxDistance={20}
        maxPolarAngle={Math.PI / 2 - 0.05}
        target={[0, 0.5, 0]}
      />

      {/* 空状态提示 */}
      {instances.length === 0 && (
        <Html position={[0, 1, 0]} center>
          <div className="text-center pointer-events-none">
            <div className="text-text-secondary text-sm">从左侧资产库拖入设备，或加载国标方法模板</div>
            <div className="text-text-tertiary text-xs mt-1 font-mono">Click + Drag to orbit</div>
          </div>
        </Html>
      )}
    </Canvas>
  );
}
