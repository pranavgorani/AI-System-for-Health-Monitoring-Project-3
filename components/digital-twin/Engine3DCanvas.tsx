'use client';

import React, { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, Html, Line } from '@react-three/drei';
import * as THREE from 'three';
import { EngineTelemetry, SubsystemHealth } from '@/lib/types';
import { TwinPartId, getHealthHex, getThermalHex } from './engineParts';

export type CameraPreset = 'isometric' | 'front' | 'side' | 'reset';

export interface Engine3DCanvasProps {
  telemetry: EngineTelemetry;
  health: SubsystemHealth;
  selectedPart: TwinPartId | null;
  onSelectPart?: (part: TwinPartId) => void;
  explodeFactor?: number; // 0 to 1
  transparentShell?: boolean;
  showLabels?: boolean;
  overlayMode?: 'health' | 'thermal' | 'titanium';
  showSensors?: boolean;
  showDataLinks?: boolean;
  cameraPreset?: CameraPreset;
  presetTrigger?: number;
  heroMode?: boolean;
  scrollProgress?: number; // 0 to 1 for hero scroll transition
  autoRotate?: boolean;
  reducedMotion?: boolean;
  onWebGLError?: () => void;
}

const CAMERA_POSITIONS: Record<CameraPreset, [number, number, number]> = {
  isometric: [4.4, 2.7, 4.6],
  reset: [4.4, 2.7, 4.6],
  front: [0.2, 0.9, 5.8],
  side: [5.8, 1.3, 0.4],
};

function CameraController({
  preset,
  trigger,
  heroMode,
  scrollProgress = 0,
  pointerOffset,
}: {
  preset: CameraPreset;
  trigger: number;
  heroMode: boolean;
  scrollProgress: number;
  pointerOffset: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const { camera } = useThree();
  const targetPos = useRef(new THREE.Vector3(...CAMERA_POSITIONS[preset]));

  useEffect(() => {
    targetPos.current.set(...CAMERA_POSITIONS[preset]);
  }, [preset, trigger]);

  useFrame((_, delta) => {
    if (heroMode) {
      const baseX = 4.2 - scrollProgress * 1.4 + pointerOffset.current.x * 0.65;
      const baseY = 2.4 + scrollProgress * 0.9 - pointerOffset.current.y * 0.4;
      const baseZ = 4.6 - scrollProgress * 0.6;
      camera.position.lerp(new THREE.Vector3(baseX, baseY, baseZ), Math.min(1, delta * 3.5));
      camera.lookAt(0, 0, 0);
    } else if (trigger > 0) {
      camera.position.lerp(targetPos.current, Math.min(1, delta * 5));
      camera.lookAt(0, 0, 0);
    }
  });

  return null;
}

function TechnicalParticles({ reducedMotion }: { reducedMotion: boolean }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const count = 90;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 * 3;
      const r = 2.4 + (i % 5) * 0.35;
      arr[i * 3] = Math.cos(angle) * r;
      arr[i * 3 + 1] = ((i % 7) - 3) * 0.42;
      arr[i * 3 + 2] = Math.sin(angle) * r;
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current && !reducedMotion) {
      ref.current.rotation.y += delta * 0.08;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial size={0.045} color="#0D9488" transparent opacity={0.45} sizeAttenuation />
    </points>
  );
}

function TechnicalRings({ reducedMotion }: { reducedMotion: boolean }) {
  const outerRef = useRef<THREE.Mesh>(null);
  const innerRef = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (reducedMotion) return;
    if (outerRef.current) outerRef.current.rotation.z += delta * 0.12;
    if (innerRef.current) innerRef.current.rotation.z -= delta * 0.18;
  });

  return (
    <group position={[0, -1.05, 0]} rotation={[-Math.PI / 2, 0, 0]}>
      <mesh ref={outerRef}>
        <ringGeometry args={[2.35, 2.42, 64]} />
        <meshBasicMaterial color="#0D9488" transparent opacity={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={innerRef}>
        <ringGeometry args={[1.75, 1.8, 48]} />
        <meshBasicMaterial color="#7865DB" transparent opacity={0.22} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function ProceduralAeroEngine({
  telemetry,
  health,
  selectedPart,
  onSelectPart,
  explodeFactor = 0,
  transparentShell = false,
  showLabels = false,
  overlayMode = 'health',
  showSensors = true,
  showDataLinks = true,
  heroMode = false,
  autoRotate = true,
  reducedMotion = false,
}: Engine3DCanvasProps) {
  const rootRef = useRef<THREE.Group>(null);
  const propRef = useRef<THREE.Group>(null);
  const crankRef = useRef<THREE.Mesh>(null);
  const pistonRefs = useRef<(THREE.Mesh | null)[]>([null, null, null, null]);
  const [hoveredPart, setHoveredPart] = useState<TwinPartId | null>(null);

  const spread = explodeFactor * 0.95;

  const colorForPart = (part: TwinPartId, defaultColor: string) => {
    if (overlayMode === 'thermal') {
      if (part === 'combustion') return getThermalHex(telemetry.cht_avg, 'cht');
      if (part === 'exhaust') return getThermalHex(telemetry.egt_avg, 'egt');
      if (part === 'cooling') return getThermalHex(telemetry.cht_3, 'cht');
      if (part === 'lubrication') return telemetry.oil_temperature > 115 ? '#E9A23B' : '#0D9488';
      return defaultColor;
    }
    if (overlayMode === 'health') {
      const score = health[part] ?? health.overall;
      return getHealthHex(score);
    }
    return defaultColor;
  };

  const highlightEmissive = (part: TwinPartId) => {
    if (selectedPart === part) return '#0D9488';
    if (hoveredPart === part) return '#7865DB';
    return '#000000';
  };

  const highlightIntensity = (part: TwinPartId) => {
    if (selectedPart === part) return 0.38;
    if (hoveredPart === part) return 0.22;
    return 0;
  };

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    if (!reducedMotion) {
      // Propeller & crankshaft rotation proportional to synthetic RPM
      const rpmSpeed = Math.max(0.3, (telemetry.rpm / 4650) * 8.5);
      if (propRef.current && telemetry.rpm > 100) {
        propRef.current.rotation.z += delta * rpmSpeed;
      }
      if (crankRef.current && telemetry.rpm > 100) {
        crankRef.current.rotation.z += delta * rpmSpeed;
      }
      // Reciprocating pistons along opposed X axis
      pistonRefs.current.forEach((p, idx) => {
        if (!p || telemetry.rpm <= 100) return;
        const phase = idx % 2 === 0 ? 0 : Math.PI;
        const dir = idx < 2 ? 1 : -1;
        p.position.x = dir * (0.58 + spread * 0.4 + Math.sin(t * rpmSpeed + phase) * 0.08);
      });
      if (rootRef.current && heroMode && autoRotate) {
        rootRef.current.rotation.y += delta * 0.22;
      }
    }
  });

  const makeHandlers = (part: TwinPartId) => ({
    onClick: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      onSelectPart?.(part);
    },
    onPointerOver: (e: { stopPropagation: () => void }) => {
      e.stopPropagation();
      setHoveredPart(part);
      if (typeof document !== 'undefined') document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => {
      setHoveredPart(null);
      if (typeof document !== 'undefined') document.body.style.cursor = 'auto';
    },
  });

  const cylinderConfigs: {
    idx: number;
    x: number;
    z: number;
    cht: number;
    egt: number;
    label: string;
  }[] = [
    { idx: 0, x: 0.72, z: 0.45, cht: telemetry.cht_1, egt: telemetry.egt_1, label: 'CYL 1' },
    { idx: 1, x: 0.72, z: -0.45, cht: telemetry.cht_2, egt: telemetry.egt_2, label: 'CYL 2' },
    { idx: 2, x: -0.72, z: 0.45, cht: telemetry.cht_3, egt: telemetry.egt_3, label: 'CYL 3' },
    { idx: 3, x: -0.72, z: -0.45, cht: telemetry.cht_4, egt: telemetry.egt_4, label: 'CYL 4' },
  ];

  const sensorNodes: { pos: [number, number, number]; label: string; color: string }[] = [
    { pos: [1.05 + spread, 0.25, 0.45], label: 'CHT-1', color: '#0D9488' },
    { pos: [-1.05 - spread, 0.25, 0.45], label: 'EGT-3', color: telemetry.egt_3 > 840 ? '#DC525D' : '#7865DB' },
    { pos: [0, -0.58 - spread * 0.5, 0.25], label: 'OIL-P', color: telemetry.oil_pressure < 2.2 ? '#DC525D' : '#0D9488' },
    { pos: [0.35, 0.55 + spread * 0.6, 0], label: 'FUEL', color: '#0D9488' },
    { pos: [0, 0.2, -1.25 - spread * 0.8], label: 'MAP', color: '#7865DB' },
  ];

  return (
    <group ref={rootRef}>
      {/* Central Crankcase & Crankshaft Assembly */}
      <group {...makeHandlers('crankshaft')}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.86, 1.55]} />
          <meshStandardMaterial
            color="#CBD5E1"
            metalness={0.45}
            roughness={0.35}
            transparent={transparentShell}
            opacity={transparentShell ? 0.3 : 1}
            emissive={highlightEmissive('crankshaft')}
            emissiveIntensity={highlightIntensity('crankshaft')}
          />
        </mesh>

        {/* Internal Crankshaft Rotor */}
        <mesh ref={crankRef} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 1.95, 20]} />
          <meshStandardMaterial color={colorForPart('crankshaft', '#142F36')} metalness={0.65} roughness={0.25} />
        </mesh>
      </group>

      {/* 4 Opposed Cylinders with Cooling Fins & Animated Pistons */}
      {cylinderConfigs.map((cyl) => {
        const dir = cyl.x > 0 ? 1 : -1;
        const cylX = cyl.x + dir * spread;
        const cylTint =
          overlayMode === 'thermal'
            ? getThermalHex(cyl.egt, 'egt')
            : overlayMode === 'health'
            ? cyl.idx === 2 && Math.abs(cyl.egt - telemetry.egt_avg) > 35
              ? '#E9A23B'
              : getHealthHex(health.combustion)
            : '#64748B';

        return (
          <group key={cyl.label} {...makeHandlers('combustion')}>
            {/* Cylinder Barrel */}
            <mesh position={[cylX, 0, cyl.z]} rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[0.28, 0.28, 0.68, 24]} />
              <meshStandardMaterial
                color={cylTint}
                metalness={0.4}
                roughness={0.4}
                transparent={transparentShell}
                opacity={transparentShell ? 0.55 : 1}
                emissive={highlightEmissive('combustion')}
                emissiveIntensity={highlightIntensity('combustion')}
              />
            </mesh>

            {/* Cooling Fin Collar */}
            <mesh position={[cylX + dir * 0.12, 0, cyl.z]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.34, 0.34, 0.32, 24]} />
              <meshStandardMaterial color="#94A3B8" metalness={0.5} roughness={0.35} />
            </mesh>

            {/* Cylinder Head Cap */}
            <mesh position={[cylX + dir * 0.38, 0, cyl.z]}>
              <boxGeometry args={[0.16, 0.44, 0.44]} />
              <meshStandardMaterial color="#475569" metalness={0.5} roughness={0.35} />
            </mesh>

            {/* Moving Internal Piston (Visible in Transparent / Exploded Mode) */}
            <mesh
              ref={(el) => {
                pistonRefs.current[cyl.idx] = el;
              }}
              position={[dir * 0.58, 0, cyl.z]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.18, 0.18, 0.22, 16]} />
              <meshStandardMaterial color="#0D9488" metalness={0.6} roughness={0.2} />
            </mesh>

            {showLabels && (
              <Html position={[cylX + dir * 0.55, 0.36, cyl.z]} center distanceFactor={8}>
                <div className="px-2 py-0.5 rounded-md bg-white/95 border border-[#DCE5E3] shadow-sm text-[10px] font-mono text-[#142F36] whitespace-nowrap pointer-events-none">
                  <strong>{cyl.label}</strong> · {cyl.egt}°C
                </div>
              </Html>
            )}
          </group>
        );
      })}

      {/* Fuel Rail & Injector Assembly (Top) */}
      <group position={[0, 0.54 + spread * 0.7, 0]} {...makeHandlers('fuel_system')}>
        <mesh>
          <boxGeometry args={[0.78, 0.16, 1.15]} />
          <meshStandardMaterial
            color={colorForPart('fuel_system', '#0D9488')}
            metalness={0.45}
            roughness={0.3}
            emissive={highlightEmissive('fuel_system')}
            emissiveIntensity={highlightIntensity('fuel_system')}
          />
        </mesh>
        {/* Injector #3 Highlight Nozzle */}
        <mesh position={[-0.25, -0.14, 0.38]}>
          <cylinderGeometry args={[0.06, 0.04, 0.22, 12]} />
          <meshStandardMaterial
            color={Math.abs(telemetry.egt_3 - telemetry.egt_avg) > 35 ? '#DC525D' : '#7865DB'}
            metalness={0.5}
            roughness={0.25}
          />
        </mesh>
        {showLabels && (
          <Html position={[0, 0.25, 0]} center distanceFactor={8}>
            <div className="px-2 py-0.5 rounded-md bg-white/95 border border-[#DCE5E3] shadow-sm text-[10px] font-mono text-[#0F766E] whitespace-nowrap pointer-events-none">
              Fuel Rail · {telemetry.fuel_flow} L/h
            </div>
          </Html>
        )}
      </group>

      {/* Lubrication Sump (Bottom) */}
      <group position={[0, -0.58 - spread * 0.6, 0]} {...makeHandlers('lubrication')}>
        <mesh>
          <boxGeometry args={[0.88, 0.26, 1.25]} />
          <meshStandardMaterial
            color={colorForPart('lubrication', '#334155')}
            metalness={0.45}
            roughness={0.4}
            emissive={highlightEmissive('lubrication')}
            emissiveIntensity={highlightIntensity('lubrication')}
          />
        </mesh>
        {showLabels && (
          <Html position={[0, -0.25, 0]} center distanceFactor={8}>
            <div className="px-2 py-0.5 rounded-md bg-white/95 border border-[#DCE5E3] shadow-sm text-[10px] font-mono text-[#142F36] whitespace-nowrap pointer-events-none">
              Oil Sump · {telemetry.oil_pressure} bar
            </div>
          </Html>
        )}
      </group>

      {/* Thermal Cooling Radiator (Bottom Front) */}
      <group position={[0, -0.35 - spread * 0.4, 1.05 + spread * 0.6]} {...makeHandlers('cooling')}>
        <mesh>
          <boxGeometry args={[0.92, 0.35, 0.16]} />
          <meshStandardMaterial
            color={colorForPart('cooling', '#0D9488')}
            metalness={0.35}
            roughness={0.45}
            emissive={highlightEmissive('cooling')}
            emissiveIntensity={highlightIntensity('cooling')}
          />
        </mesh>
      </group>

      {/* Propeller Reduction Drive & Rotor Hub (Front +Z) */}
      <group position={[0, 0.1, 1.08 + spread]} {...makeHandlers('propeller')}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.24, 0.3, 0.42, 20]} />
          <meshStandardMaterial
            color={colorForPart('propeller', '#142F36')}
            metalness={0.6}
            roughness={0.3}
            emissive={highlightEmissive('propeller')}
            emissiveIntensity={highlightIntensity('propeller')}
          />
        </mesh>

        {/* Rotating 2-Blade Rotor Proxy */}
        <group ref={propRef} position={[0, 0, 0.28]}>
          <mesh>
            <boxGeometry args={[2.15, 0.12, 0.04]} />
            <meshStandardMaterial color="#142F36" metalness={0.5} roughness={0.3} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <coneGeometry args={[0.14, 0.28, 20]} />
            <meshStandardMaterial color="#0D9488" metalness={0.5} roughness={0.25} />
          </mesh>
        </group>
      </group>

      {/* Exhaust & Turbocharger Volute (Rear -Z) */}
      <group position={[0, 0.05, -1.12 - spread]} {...makeHandlers('exhaust')}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <torusGeometry args={[0.24, 0.11, 14, 28]} />
          <meshStandardMaterial
            color={colorForPart('exhaust', '#64748B')}
            metalness={0.55}
            roughness={0.35}
            emissive={highlightEmissive('exhaust')}
            emissiveIntensity={highlightIntensity('exhaust')}
          />
        </mesh>
        {/* Exhaust Collector Pipes */}
        <mesh position={[0.45, -0.1, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.85, 12]} />
          <meshStandardMaterial color={colorForPart('exhaust', '#64748B')} metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[-0.45, -0.1, 0.45]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.07, 0.85, 12]} />
          <meshStandardMaterial color={colorForPart('exhaust', '#64748B')} metalness={0.5} roughness={0.35} />
        </mesh>
        {showLabels && (
          <Html position={[0, 0.42, 0]} center distanceFactor={8}>
            <div className="px-2 py-0.5 rounded-md bg-white/95 border border-[#DCE5E3] shadow-sm text-[10px] font-mono text-[#142F36] whitespace-nowrap pointer-events-none">
              Turbo · {telemetry.manifold_pressure} hPa
            </div>
          </Html>
        )}
      </group>

      {/* Alternator & 28V Electrical Bus (Rear Top) */}
      <group position={[0.38 + spread * 0.4, 0.42 + spread * 0.4, -0.78 - spread * 0.4]} {...makeHandlers('electrical')}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.17, 0.17, 0.34, 18]} />
          <meshStandardMaterial
            color={colorForPart('electrical', '#7865DB')}
            metalness={0.45}
            roughness={0.35}
            emissive={highlightEmissive('electrical')}
            emissiveIntensity={highlightIntensity('electrical')}
          />
        </mesh>
      </group>

      {/* Sensor Harness & CAN Nodes */}
      {showSensors &&
        sensorNodes.map((node) => (
          <group key={node.label} {...makeHandlers('sensors')}>
            <mesh position={node.pos}>
              <sphereGeometry args={[0.075, 16, 16]} />
              <meshStandardMaterial
                color={node.color}
                emissive={node.color}
                emissiveIntensity={0.45}
              />
            </mesh>
            {showDataLinks && (
              <Line
                points={[node.pos, [0, 0.54 + spread * 0.7, 0]]}
                color={node.color}
                lineWidth={1.25}
                dashed
                dashSize={0.1}
                gapSize={0.07}
                transparent
                opacity={0.65}
              />
            )}
          </group>
        ))}

      {/* Hero Mode Floating Telemetry Labels */}
      {heroMode && (
        <>
          <Html position={[1.45, 0.75, 0.35]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-white/92 backdrop-blur border border-[#DCE5E3] shadow-ceramic text-[10px] font-mono text-[#142F36] whitespace-nowrap pointer-events-none">
              <span className="text-[#0D9488] font-bold">HEALTH</span> {health.overall}% · {telemetry.rpm} RPM
            </div>
          </Html>
          <Html position={[-1.45, -0.45, 0.45]} center distanceFactor={8}>
            <div className="px-2.5 py-1 rounded-lg bg-white/92 backdrop-blur border border-[#DCE5E3] shadow-ceramic text-[10px] font-mono text-[#142F36] whitespace-nowrap pointer-events-none">
              <span className="text-[#7865DB] font-bold">EGT3</span> {telemetry.egt_3}°C · OIL {telemetry.oil_pressure} bar
            </div>
          </Html>
        </>
      )}
    </group>
  );
}

export const Engine3DCanvas: React.FC<Engine3DCanvasProps> = (props) => {
  const pointerOffset = useRef({ x: 0, y: 0 });
  const preset = props.cameraPreset ?? 'isometric';
  const trigger = props.presetTrigger ?? 0;

  return (
    <div
      className="w-full h-full relative"
      onPointerMove={(e) => {
        if (!props.heroMode) return;
        const rect = e.currentTarget.getBoundingClientRect();
        pointerOffset.current = {
          x: ((e.clientX - rect.left) / rect.width - 0.5) * 2,
          y: ((e.clientY - rect.top) / rect.height - 0.5) * 2,
        };
      }}
    >
      <Canvas
        dpr={[1, 2]}
        style={{ width: '100%', height: '100%', display: 'block' }}
        camera={{ position: CAMERA_POSITIONS[preset], fov: 42, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'default' }}
        onCreated={({ gl }) => {
          const canvas = gl.domElement;
          canvas.addEventListener('webglcontextlost', (e) => {
            e.preventDefault();
            props.onWebGLError?.();
          });
        }}
        onError={() => props.onWebGLError?.()}
      >
        <ambientLight intensity={0.75} />
        <hemisphereLight args={['#FFFFFF', '#DCE5E3', 0.85]} />
        <directionalLight position={[6, 8, 6]} intensity={1.15} color="#FFFFFF" />
        <directionalLight position={[-5, 3, -5]} intensity={0.45} color="#DDF5EC" />

        <CameraController
          preset={preset}
          trigger={trigger}
          heroMode={Boolean(props.heroMode)}
          scrollProgress={props.scrollProgress ?? 0}
          pointerOffset={pointerOffset}
        />

        <TechnicalRings reducedMotion={Boolean(props.reducedMotion)} />
        <TechnicalParticles reducedMotion={Boolean(props.reducedMotion)} />
        <ProceduralAeroEngine {...props} />

        <OrbitControls
          enablePan={!props.heroMode}
          enableZoom={!props.heroMode}
          enableDamping
          dampingFactor={0.08}
          minDistance={2.6}
          maxDistance={9.5}
          autoRotate={!props.heroMode && Boolean(props.autoRotate) && !props.reducedMotion}
          autoRotateSpeed={0.8}
        />
      </Canvas>
    </div>
  );
};
