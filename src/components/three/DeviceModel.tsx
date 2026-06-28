import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface DeviceModelProps {
  proceduralModel: string;
  color: string;
  selected?: boolean;
  animating?: boolean;
}

// 通用设备材质
function useDeviceMaterial(color: string, selected: boolean) {
  return new THREE.MeshStandardMaterial({
    color: new THREE.Color(color),
    metalness: 0.7,
    roughness: 0.3,
    emissive: new THREE.Color(color),
    emissiveIntensity: selected ? 0.4 : 0.08,
  });
}

function ScreenMaterial({ color = "#00D4FF", animating = false }: { color?: string; animating?: boolean }) {
  const ref = useRef<THREE.MeshBasicMaterial>(null);
  useFrame((state) => {
    if (ref.current && animating) {
      ref.current.opacity = 0.5 + Math.sin(state.clock.elapsedTime * 3) * 0.3;
    }
  });
  return (
    <meshBasicMaterial
      ref={ref}
      color={color}
      transparent
      opacity={0.85}
      toneMapped={false}
    />
  );
}

function Supec8000({ color, selected, animating }: DeviceModelProps) {
  const armRef = useRef<THREE.Group>(null);
  const diskRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (armRef.current && animating) {
      armRef.current.position.x = Math.sin(state.clock.elapsedTime * 2) * 0.3;
    }
    if (diskRef.current && animating) {
      diskRef.current.rotation.y = state.clock.elapsedTime * 0.5;
    }
  });
  const mat = useDeviceMaterial(color, selected);

  return (
    <group>
      {/* 主机箱 */}
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[2, 1, 1.2]} />
      </mesh>
      {/* 顶部面板 */}
      <mesh position={[0, 0.55, 0]} material={mat}>
        <boxGeometry args={[1.9, 0.1, 1.1]} />
      </mesh>
      {/* 显示屏 */}
      <mesh position={[0, 0.3, 0.62]}>
        <planeGeometry args={[0.8, 0.3]} />
        <ScreenMaterial animating={animating} />
      </mesh>
      {/* 转盘 */}
      <mesh ref={diskRef} position={[0.7, 0.65, 0]}>
        <cylinderGeometry args={[0.35, 0.35, 0.08, 24]} />
        <meshStandardMaterial color="#2A3556" metalness={0.8} roughness={0.2} />
      </mesh>
      {/* 机械臂 */}
      <group ref={armRef} position={[-0.4, 0.65, 0]}>
        <mesh>
          <cylinderGeometry args={[0.05, 0.05, 0.5, 12]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, -0.3, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 12]} />
          <meshStandardMaterial color="#00D4FF" emissive="#00D4FF" emissiveIntensity={0.5} />
        </mesh>
      </group>
      {/* 进样口 */}
      <mesh position={[-0.8, 0, 0.62]}>
        <cylinderGeometry args={[0.12, 0.12, 0.1, 16]} />
        <meshStandardMaterial color="#1F2740" emissive="#00C896" emissiveIntensity={0.3} />
      </mesh>
      {/* 边缘灯条 */}
      <mesh position={[0, 0, 0.61]}>
        <boxGeometry args={[2, 0.02, 0.001]} />
        <meshBasicMaterial color="#00D4FF" toneMapped={false} />
      </mesh>
    </group>
  );
}

function Asp100({ color, selected, animating }: DeviceModelProps) {
  const sampleRef = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (sampleRef.current && animating) {
      sampleRef.current.rotation.y = state.clock.elapsedTime * 0.3;
    }
  });
  const mat = useDeviceMaterial(color, selected);

  return (
    <group>
      {/* 机箱 */}
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[1.5, 1, 1.2]} />
      </mesh>
      {/* 顶部进样盘 */}
      <group ref={sampleRef} position={[0, 0.7, 0]}>
        <mesh>
          <cylinderGeometry args={[0.55, 0.55, 0.08, 24]} />
          <meshStandardMaterial color="#1F2740" metalness={0.7} roughness={0.4} />
        </mesh>
        {/* 样品瓶阵列 */}
        {Array.from({ length: 12 }).map((_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const r = 0.35;
          return (
            <mesh key={i} position={[Math.cos(angle) * r, 0.08, Math.sin(angle) * r]}>
              <cylinderGeometry args={[0.04, 0.04, 0.15, 8]} />
              <meshStandardMaterial color="#00D4FF" emissive="#00D4FF" emissiveIntensity={0.4} transparent opacity={0.7} />
            </mesh>
          );
        })}
      </group>
      {/* 触控屏 */}
      <mesh position={[-0.5, 0.3, 0.62]} rotation={[0, 0, -0.2]}>
        <planeGeometry args={[0.5, 0.35]} />
        <ScreenMaterial color="#0066FF" animating={animating} />
      </mesh>
      {/* 探针 */}
      <mesh position={[0.4, 0.4, 0.4]} rotation={[0.3, 0, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.6, 8]} />
        <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.1} />
      </mesh>
      <mesh position={[0.4, 0.15, 0.55]}>
        <sphereGeometry args={[0.04, 12, 12]} />
        <meshStandardMaterial color="#FF8800" emissive="#FF8800" emissiveIntensity={0.5} />
      </mesh>
    </group>
  );
}

function Fia9000({ color, selected, animating }: DeviceModelProps) {
  const flowRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (flowRef.current && animating) {
      const m = flowRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.5 + Math.sin(state.clock.elapsedTime * 4) * 0.4;
    }
  });
  const mat = useDeviceMaterial(color, selected);

  return (
    <group>
      {/* 主机 */}
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[2.5, 0.9, 0.8]} />
      </mesh>
      {/* 顶部管路 */}
      <mesh position={[0, 0.5, 0]}>
        <boxGeometry args={[2.3, 0.15, 0.6]} />
        <meshStandardMaterial color="#0A0E1A" metalness={0.5} roughness={0.6} />
      </mesh>
      {/* 管路 */}
      {[-0.8, -0.3, 0.2, 0.7].map((x, i) => (
        <mesh key={i} position={[x, 0.55, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.1, 8]} />
          <meshStandardMaterial color={i % 2 ? "#00C896" : "#00D4FF"} emissive={i % 2 ? "#00C896" : "#00D4FF"} emissiveIntensity={0.5} />
        </mesh>
      ))}
      {/* 检测器窗口 */}
      <mesh ref={flowRef} position={[0.8, 0, 0.42]}>
        <planeGeometry args={[0.3, 0.3]} />
        <meshBasicMaterial color="#00C896" transparent opacity={0.7} toneMapped={false} />
      </mesh>
      {/* 显示屏 */}
      <mesh position={[-0.5, 0.15, 0.42]}>
        <planeGeometry args={[0.4, 0.2]} />
        <ScreenMaterial color="#9333EA" animating={animating} />
      </mesh>
      {/* 边缘条 */}
      <mesh position={[0, -0.45, 0.41]}>
        <boxGeometry args={[2.5, 0.04, 0.001]} />
        <meshBasicMaterial color="#9333EA" toneMapped={false} />
      </mesh>
    </group>
  );
}

function IcpMs({ color, selected, animating }: DeviceModelProps) {
  const flameRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (flameRef.current && animating) {
      const s = 1 + Math.sin(state.clock.elapsedTime * 8) * 0.2;
      flameRef.current.scale.set(s, s, s);
    }
  });
  const mat = useDeviceMaterial(color, selected);

  return (
    <group>
      {/* 主机 */}
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[1.8, 1.6, 1.2]} />
      </mesh>
      {/* 顶部 */}
      <mesh position={[0, 0.85, 0]} material={mat}>
        <boxGeometry args={[1.7, 0.1, 1.1]} />
      </mesh>
      {/* 等离子体腔 */}
      <mesh position={[0.3, 0.4, 0]}>
        <cylinderGeometry args={[0.2, 0.25, 0.5, 16]} />
        <meshStandardMaterial color="#1F2740" metalness={0.8} roughness={0.3} />
      </mesh>
      {/* 火焰效果 */}
      <mesh ref={flameRef} position={[0.3, 0.7, 0]}>
        <coneGeometry args={[0.15, 0.3, 8]} />
        <meshBasicMaterial color="#FF8800" transparent opacity={0.8} toneMapped={false} />
      </mesh>
      {/* 显示屏 */}
      <mesh position={[-0.4, 0.4, 0.62]}>
        <planeGeometry args={[0.6, 0.4]} />
        <ScreenMaterial color="#DC2626" animating={animating} />
      </mesh>
      {/* 进样口 */}
      <mesh position={[-0.7, -0.2, 0.62]}>
        <cylinderGeometry args={[0.1, 0.1, 0.1, 16]} />
        <meshStandardMaterial color="#1F2740" emissive="#00C896" emissiveIntensity={0.3} />
      </mesh>
    </group>
  );
}

function Spectrophotometer({ color, selected, animating }: DeviceModelProps) {
  const beamRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (beamRef.current && animating) {
      const m = beamRef.current.material as THREE.MeshBasicMaterial;
      m.opacity = 0.5 + Math.sin(state.clock.elapsedTime * 6) * 0.4;
    }
  });
  const mat = useDeviceMaterial(color, selected);

  return (
    <group>
      {/* 主机 */}
      <mesh material={mat} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.7, 0.9]} />
      </mesh>
      {/* 比色皿舱 */}
      <mesh position={[0.2, 0.1, 0.46]}>
        <boxGeometry args={[0.4, 0.15, 0.04]} />
        <meshStandardMaterial color="#0A0E1A" metalness={0.3} roughness={0.7} />
      </mesh>
      {/* 光束 */}
      <mesh ref={beamRef} position={[0.2, 0.1, 0.5]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.3, 8]} />
        <meshBasicMaterial color="#00C896" transparent opacity={0.6} toneMapped={false} />
      </mesh>
      {/* 显示屏 */}
      <mesh position={[-0.4, 0.15, 0.46]}>
        <planeGeometry args={[0.5, 0.25]} />
        <ScreenMaterial color="#00C896" animating={animating} />
      </mesh>
      {/* 按键 */}
      {[-0.3, -0.1, 0.1].map((x, i) => (
        <mesh key={i} position={[x, -0.2, 0.46]}>
          <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
          <meshStandardMaterial color="#1F2740" metalness={0.5} roughness={0.5} />
        </mesh>
      ))}
    </group>
  );
}

function Rack({ color, selected }: DeviceModelProps) {
  const mat = useDeviceMaterial(color, selected);
  return (
    <group>
      <mesh material={mat}>
        <boxGeometry args={[1.2, 0.1, 0.8]} />
      </mesh>
      {/* 8x12 孔位 */}
      {Array.from({ length: 96 }).map((_, i) => {
        const row = Math.floor(i / 12);
        const col = i % 12;
        return (
          <mesh
            key={i}
            position={[(col - 5.5) * 0.09, 0.08, (row - 3.5) * 0.09]}
          >
            <cylinderGeometry args={[0.025, 0.025, 0.06, 8]} />
            <meshStandardMaterial color="#0A0E1A" metalness={0.4} roughness={0.6} />
          </mesh>
        );
      })}
    </group>
  );
}

function Pipette({ color, selected, animating }: DeviceModelProps) {
  const tipRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (tipRef.current && animating) {
      const m = tipRef.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 0.3 + Math.abs(Math.sin(state.clock.elapsedTime * 4)) * 0.5;
    }
  });
  const mat = useDeviceMaterial(color, selected);
  return (
    <group>
      {/* 主体 */}
      <mesh material={mat}>
        <boxGeometry args={[0.6, 0.15, 0.15]} />
      </mesh>
      {/* 8 通道 */}
      {Array.from({ length: 8 }).map((_, i) => (
        <mesh key={i} position={[-0.24 + i * 0.069, -0.15, 0]}>
          <cylinderGeometry args={[0.012, 0.008, 0.15, 8]} />
          <meshStandardMaterial color="#94A3B8" metalness={0.9} roughness={0.1} />
        </mesh>
      ))}
      {/* 按键 */}
      <mesh position={[0.25, 0.1, 0]}>
        <cylinderGeometry args={[0.04, 0.04, 0.04, 12]} />
        <meshStandardMaterial color="#00D4FF" emissive="#00D4FF" emissiveIntensity={0.5} />
      </mesh>
      <mesh ref={tipRef} position={[-0.2, 0.1, 0]}>
        <cylinderGeometry args={[0.03, 0.03, 0.04, 12]} />
        <meshStandardMaterial color="#00C896" emissive="#00C896" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function Reagent({ color, selected, animating }: DeviceModelProps) {
  const liquidRef = useRef<THREE.Mesh>(null);
  useFrame((state) => {
    if (liquidRef.current && animating) {
      const m = liquidRef.current.material as THREE.MeshStandardMaterial;
      m.emissiveIntensity = 0.3 + Math.sin(state.clock.elapsedTime * 2) * 0.2;
    }
  });
  const mat = useDeviceMaterial(color, selected);
  return (
    <group>
      {/* 瓶身 */}
      <mesh material={mat}>
        <cylinderGeometry args={[0.15, 0.15, 0.4, 16]} />
      </mesh>
      {/* 瓶颈 */}
      <mesh position={[0, 0.25, 0]} material={mat}>
        <cylinderGeometry args={[0.05, 0.08, 0.1, 16]} />
      </mesh>
      {/* 瓶盖 */}
      <mesh position={[0, 0.32, 0]}>
        <cylinderGeometry args={[0.055, 0.055, 0.05, 16]} />
        <meshStandardMaterial color="#1F2740" metalness={0.7} roughness={0.3} />
      </mesh>
      {/* 液体 */}
      <mesh ref={liquidRef} position={[0, -0.05, 0]}>
        <cylinderGeometry args={[0.14, 0.14, 0.25, 16]} />
        <meshStandardMaterial
          color={color}
          emissive={color}
          emissiveIntensity={0.3}
          transparent
          opacity={0.85}
        />
      </mesh>
      {/* 标签 */}
      <mesh position={[0, 0, 0.151]}>
        <planeGeometry args={[0.18, 0.15]} />
        <meshBasicMaterial color="#0A0E1A" />
      </mesh>
    </group>
  );
}

const modelMap: Record<string, React.FC<DeviceModelProps>> = {
  supec8000: Supec8000,
  asp100: Asp100,
  fia9000: Fia9000,
  icpms: IcpMs,
  spectro: Spectrophotometer,
  rack: Rack,
  pipette: Pipette,
  reagent: Reagent,
  digestion: Reagent,
  flask: Reagent,
  vial: Reagent,
  fumehood: Supec8000, // 简化复用
};

export default function DeviceModel({
  proceduralModel,
  color,
  selected,
  animating,
}: DeviceModelProps) {
  const Model = modelMap[proceduralModel] ?? Supec8000;
  return (
    <Model
      proceduralModel={proceduralModel}
      color={color}
      selected={selected}
      animating={animating}
    />
  );
}
