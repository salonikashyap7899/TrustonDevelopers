import React, { Component, Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Html, Environment } from "@react-three/drei";
import * as THREE from "three";
import { Sun, Sunset, Moon, RotateCw, Pause, Home, Compass, Eye, Sparkles } from "lucide-react";
import type { PlotRecord, PlotStatus } from "@/data/kasmandi";
import { formatINR } from "@/lib/pricing";

export type LightingMood = "day" | "golden" | "night";
export type CameraPreset = "aerial" | "gate" | "park" | "top";

const STATUS_3D: Record<PlotStatus, { top: string; side: string; glow: string; label: string }> = {
  available: { top: "#22c55e", side: "#15803d", glow: "#4ade80", label: "Available" },
  hold: { top: "#f59e0b", side: "#b45309", glow: "#fbbf24", label: "On Hold" },
  booked: { top: "#3b82f6", side: "#1d4ed8", glow: "#60a5fa", label: "Booked" },
  sold: { top: "#ef4444", side: "#b91c1c", glow: "#f87171", label: "Sold" },
};

const CAMERA_PRESETS: Record<CameraPreset, { pos: [number, number, number]; target: [number, number, number]; label: string }> = {
  aerial: { pos: [14, 13.5, 19], target: [0, 0, 0.5], label: "Aerial View" },
  gate: { pos: [2.2, 4.4, 16.5], target: [0, 0.8, 3.5], label: "Grand Gate" },
  park: { pos: [-9.5, 5.2, 4.5], target: [-4.5, 0.3, 0.3], label: "Central Park" },
  top: { pos: [0, 27, 0.01], target: [0, 0, 0], label: "Top Plan" },
};

// Convert SVG master-plan coords (0..1120, 0..710) -> centered 3D world coords
function mapToWorld(x: number, y: number, w: number, h: number) {
  const scale = 0.025;
  const cx = (x + w / 2 - 560) * scale;
  const cz = (y + h / 2 - 355) * scale;
  return { x: cx, z: cz, w: w * scale, d: h * scale };
}

class WebGLErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode; fallback: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

function Tree({ position, scale = 1, mood }: { position: [number, number, number]; scale?: number; mood: LightingMood }) {
  const foliageColor = mood === "night" ? "#1e4b3c" : mood === "golden" ? "#2f6b3a" : "#227846";
  const crownColor = mood === "night" ? "#25614a" : mood === "golden" ? "#458547" : "#2f9458";
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.24, 0]} castShadow>
        <cylinderGeometry args={[0.045, 0.065, 0.48, 8]} />
        <meshStandardMaterial color="#5c4033" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.56, 0]} castShadow>
        <dodecahedronGeometry args={[0.28, 1]} />
        <meshStandardMaterial color={foliageColor} roughness={0.85} />
      </mesh>
      <mesh position={[0.1, 0.72, 0.06]} castShadow>
        <dodecahedronGeometry args={[0.19, 1]} />
        <meshStandardMaterial color={crownColor} roughness={0.82} />
      </mesh>
    </group>
  );
}

function StreetLamp({ position, mood }: { position: [number, number, number]; mood: LightingMood }) {
  const isLit = mood === "night" || mood === "golden";
  return (
    <group position={position}>
      <mesh position={[0, 0.5, 0]}>
        <cylinderGeometry args={[0.02, 0.03, 1.0, 6]} />
        <meshStandardMaterial color="#1f2937" metalness={0.7} roughness={0.3} />
      </mesh>
      <mesh position={[0, 1.02, 0]}>
        <sphereGeometry args={[0.07, 10, 10]} />
        <meshStandardMaterial
          color={isLit ? "#fff4cc" : "#cbd5e1"}
          emissive={isLit ? "#ffd166" : "#000000"}
          emissiveIntensity={mood === "night" ? 2.4 : mood === "golden" ? 1.0 : 0}
        />
      </mesh>
    </group>
  );
}

function EntranceGate({ mood }: { mood: LightingMood }) {
  const isLit = mood === "night" || mood === "golden";
  return (
    <group position={[-0.12, 0, 7.22]}>
      {/* Left & Right Limestone Pillars */}
      {[-1.5, 1.5].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.55, 1.5, 0.65]} />
            <meshStandardMaterial color="#e6dfd3" roughness={0.55} />
          </mesh>
          <mesh position={[0, 0.1, 0]}>
            <boxGeometry args={[0.68, 0.2, 0.78]} />
            <meshStandardMaterial color="#0f1f38" metalness={0.4} roughness={0.5} />
          </mesh>
        </group>
      ))}
      {/* Cantilevered Grand Canopy */}
      <mesh position={[0, 1.56, 0]} castShadow>
        <boxGeometry args={[4.4, 0.22, 1.0]} />
        <meshStandardMaterial color="#0b1c36" metalness={0.55} roughness={0.3} />
      </mesh>
      {/* Champagne Gold Fascia Accent */}
      <mesh position={[0, 1.46, 0.51]}>
        <boxGeometry args={[4.0, 0.08, 0.04]} />
        <meshStandardMaterial
          color="#d4af6a"
          metalness={0.85}
          roughness={0.22}
          emissive={isLit ? "#d4af6a" : "#000000"}
          emissiveIntensity={mood === "night" ? 1.1 : 0.2}
        />
      </mesh>
      {/* Guard Cabin */}
      <mesh position={[2.25, 0.42, -0.35]} castShadow>
        <boxGeometry args={[0.85, 0.84, 0.7]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
      </mesh>
    </group>
  );
}

function ClubhousePavilion({ mood }: { mood: LightingMood }) {
  const isLit = mood === "night" || mood === "golden";
  return (
    <group position={[6.15, 0, 0.28]}>
      {/* Elevated Marble Deck */}
      <mesh position={[0, 0.08, 0]} receiveShadow>
        <boxGeometry args={[4.8, 0.16, 1.65]} />
        <meshStandardMaterial color={mood === "night" ? "#334155" : "#d8dee8"} roughness={0.5} />
      </mesh>
      {/* Main Glass Pavilion */}
      <mesh position={[-0.7, 0.58, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.3, 0.85, 1.1]} />
        <meshStandardMaterial
          color={isLit ? "#ffdf9e" : "#8ecae6"}
          metalness={0.3}
          roughness={0.18}
          emissive={isLit ? "#f5b841" : "#004aad"}
          emissiveIntensity={mood === "night" ? 0.9 : mood === "golden" ? 0.35 : 0.06}
        />
      </mesh>
      {/* Cantilevered Roof */}
      <mesh position={[-0.65, 1.04, 0]} castShadow>
        <boxGeometry args={[3.1, 0.12, 1.45]} />
        <meshStandardMaterial color="#0b1c36" metalness={0.55} roughness={0.35} />
      </mesh>
      {/* Gold Trim */}
      <mesh position={[-0.65, 1.0, 0.73]}>
        <boxGeometry args={[2.9, 0.04, 0.03]} />
        <meshStandardMaterial color="#d4af6a" metalness={0.85} roughness={0.2} />
      </mesh>
      {/* Azure Reflection Pool */}
      <mesh position={[1.35, 0.17, 0]}>
        <boxGeometry args={[1.45, 0.04, 1.0]} />
        <meshStandardMaterial
          color="#0ea5e9"
          metalness={0.4}
          roughness={0.12}
          emissive="#0284c7"
          emissiveIntensity={mood === "night" ? 0.55 : 0.1}
        />
      </mesh>
    </group>
  );
}

function CentralPark({ mood }: { mood: LightingMood }) {
  return (
    <group position={[-6.45, 0, 0.28]}>
      {/* Lush Lawn Slab */}
      <mesh position={[0, 0.045, 0]} receiveShadow>
        <boxGeometry args={[10.8, 0.09, 1.68]} />
        <meshStandardMaterial color={mood === "night" ? "#1d4a36" : "#4ade80"} roughness={0.95} />
      </mesh>
      {/* Jogging Track Oval */}
      <mesh position={[0, 0.095, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.52, 0.68, 32]} />
        <meshStandardMaterial color="#d6ccc2" roughness={0.85} />
      </mesh>
      {/* Fountain Basin */}
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.42, 0.45, 0.14, 24]} />
        <meshStandardMaterial color="#38bdf8" metalness={0.35} roughness={0.12} />
      </mesh>
      {/* Orchard Trees */}
      {[-4.4, -3.2, -1.9, 1.9, 3.2, 4.4].map((tx, idx) => (
        <Tree
          key={tx}
          position={[tx, 0.08, idx % 2 === 0 ? -0.45 : 0.45]}
          scale={idx % 2 === 0 ? 0.95 : 1.08}
          mood={mood}
        />
      ))}
    </group>
  );
}

function Plot3DBlock({
  plot,
  matched,
  selected,
  hovered,
  showVillaModel,
  mood,
  onSelect,
  onHover,
}: {
  plot: PlotRecord;
  matched: boolean;
  selected: boolean;
  hovered: boolean;
  showVillaModel: boolean;
  mood: LightingMood;
  onSelect: (p: PlotRecord) => void;
  onHover: (p: PlotRecord | null) => void;
}) {
  const ref = useRef<THREE.Group>(null);
  const { x, z, w, d } = useMemo(
    () => mapToWorld(plot.mapX, plot.mapY, plot.mapW, plot.mapH),
    [plot.mapX, plot.mapY, plot.mapW, plot.mapH],
  );
  const palette = STATUS_3D[plot.status];
  const baseHeight = plot.category === "commercial" ? 0.42 : plot.category === "corner" ? 0.28 : 0.22;
  const targetY = selected ? 0.28 : hovered ? 0.16 : 0;

  useFrame(() => {
    if (!ref.current) return;
    ref.current.position.y = THREE.MathUtils.lerp(ref.current.position.y, targetY, 0.16);
  });

  const isOpacityDim = !matched;

  return (
    <group
      ref={ref}
      position={[x, 0, z]}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(plot);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(plot);
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        onHover(null);
        document.body.style.cursor = "auto";
      }}
    >
      {/* Extruded Parcel Slab */}
      <mesh position={[0, baseHeight / 2 + 0.04, 0]} castShadow receiveShadow>
        <boxGeometry args={[w - 0.06, baseHeight, d - 0.06]} />
        <meshStandardMaterial
          color={selected ? "#00bfff" : palette.top}
          roughness={0.38}
          metalness={selected ? 0.35 : 0.12}
          transparent={isOpacityDim}
          opacity={isOpacityDim ? 0.18 : 1}
          emissive={selected ? "#00bfff" : hovered ? palette.glow : mood === "night" ? palette.side : "#000000"}
          emissiveIntensity={selected ? 0.55 : hovered ? 0.35 : mood === "night" ? 0.22 : 0}
        />
      </mesh>

      {/* Subtle architectural plinth border */}
      <mesh position={[0, 0.045, 0]}>
        <boxGeometry args={[w + 0.01, 0.03, d + 0.01]} />
        <meshStandardMaterial
          color={selected ? "#ffffff" : "#e2e8f0"}
          transparent={isOpacityDim}
          opacity={isOpacityDim ? 0.15 : 0.85}
        />
      </mesh>

      {/* Optional Architectural Villa / Retail Concept Volume */}
      {showVillaModel && matched && (plot.category === "commercial" || plot.status === "booked" || plot.status === "sold") && (
        <group position={[0, baseHeight + 0.04, 0]}>
          <mesh position={[0, plot.category === "commercial" ? 0.32 : 0.2, 0]} castShadow>
            <boxGeometry
              args={[
                w * 0.58,
                plot.category === "commercial" ? 0.64 : 0.4,
                d * 0.56,
              ]}
            />
            <meshStandardMaterial
              color={plot.category === "commercial" ? "#cbd5e1" : "#f8fafc"}
              roughness={0.4}
              metalness={0.15}
              emissive={mood === "night" ? "#ffd166" : "#000000"}
              emissiveIntensity={mood === "night" ? 0.35 : 0}
            />
          </mesh>
          <mesh position={[0, plot.category === "commercial" ? 0.66 : 0.42, 0]}>
            <boxGeometry args={[w * 0.66, 0.05, d * 0.64]} />
            <meshStandardMaterial color="#0b1c36" metalness={0.4} roughness={0.4} />
          </mesh>
        </group>
      )}

      {/* Golden corner marker pin on corner plots */}
      {plot.category === "corner" && matched && (
        <mesh position={[w * 0.38, baseHeight + 0.1, -d * 0.32]}>
          <cylinderGeometry args={[0.04, 0.04, 0.14, 8]} />
          <meshStandardMaterial color="#d4af6a" metalness={0.9} roughness={0.2} />
        </mesh>
      )}

      {/* Floating Label only when selected or hovered */}
      {(selected || hovered) && (
        <Html position={[0, baseHeight + 0.95, 0]} center distanceFactor={14} style={{ pointerEvents: "none" }}>
          <div className="px-3 py-1.5 rounded-lg bg-[#071120]/95 text-white border border-[#00bfff]/50 shadow-2xl whitespace-nowrap text-center backdrop-blur-md">
            <div className="text-[11px] font-bold text-[#00bfff] tracking-wider">{plot.plotCode}</div>
            <div className="text-[10px] text-white/90">{plot.sizeSqft} sqft · {formatINR(plot.totalPrice, true)}</div>
            <div className="text-[9px] uppercase tracking-wider text-white/60">{palette.label}</div>
          </div>
        </Html>
      )}
    </group>
  );
}

function CameraController({
  preset,
  controlsRef,
  autoRotate,
}: {
  preset: CameraPreset;
  controlsRef: React.RefObject<any>;
  autoRotate: boolean;
}) {
  const { camera } = useThree();
  const desiredPos = useMemo(() => new THREE.Vector3(...CAMERA_PRESETS[preset].pos), [preset]);
  const desiredTarget = useMemo(() => new THREE.Vector3(...CAMERA_PRESETS[preset].target), [preset]);
  const transitioning = useRef(true);

  useEffect(() => {
    transitioning.current = true;
  }, [preset]);

  useFrame(() => {
    if (!controlsRef.current) return;
    if (transitioning.current && !autoRotate) {
      camera.position.lerp(desiredPos, 0.08);
      controlsRef.current.target.lerp(desiredTarget, 0.08);
      if (camera.position.distanceTo(desiredPos) < 0.08) {
        transitioning.current = false;
      }
      controlsRef.current.update();
    }
  });

  return null;
}

function TownshipWorld({
  plots,
  matchedIds,
  selectedPlot,
  hoveredPlot,
  mood,
  preset,
  autoRotate,
  showVillaModel,
  onSelectPlot,
  onHoverPlot,
}: {
  plots: PlotRecord[];
  matchedIds: Set<string>;
  selectedPlot: PlotRecord | null;
  hoveredPlot: PlotRecord | null;
  mood: LightingMood;
  preset: CameraPreset;
  autoRotate: boolean;
  showVillaModel: boolean;
  onSelectPlot: (p: PlotRecord) => void;
  onHoverPlot: (p: PlotRecord | null) => void;
}) {
  const controlsRef = useRef<any>(null);

  const bg = mood === "night" ? "#050c18" : mood === "golden" ? "#211d2f" : "#dce8f6";
  const groundColor = mood === "night" ? "#0f1c2e" : mood === "golden" ? "#546348" : "#dce5d5";

  return (
    <>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 26, 62]} />

      <ambientLight intensity={mood === "night" ? 0.28 : mood === "golden" ? 0.5 : 0.72} />
      <directionalLight
        position={mood === "golden" ? [-14, 10, 12] : [14, 22, 16]}
        intensity={mood === "night" ? 0.55 : mood === "golden" ? 1.5 : 1.35}
        color={mood === "night" ? "#93c5fd" : mood === "golden" ? "#ffd29d" : "#ffffff"}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <Environment preset={mood === "night" ? "night" : mood === "golden" ? "sunset" : "city"} />

      {/* Outer Ground Landscape */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.04, 0]} receiveShadow>
        <planeGeometry args={[90, 70]} />
        <meshStandardMaterial color={groundColor} roughness={0.95} />
      </mesh>

      {/* Township Base Plinth */}
      <mesh position={[0, 0, -0.15]} receiveShadow>
        <boxGeometry args={[26.8, 0.08, 15.8]} />
        <meshStandardMaterial color={mood === "night" ? "#16243a" : "#eef2ea"} roughness={0.9} />
      </mesh>

      {/* 40 ft Spine Boulevard */}
      <mesh position={[-0.12, 0.045, 0.2]} receiveShadow>
        <boxGeometry args={[1.0, 0.02, 15.0]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </mesh>
      {/* Dashed Centerline */}
      {Array.from({ length: 12 }).map((_, i) => (
        <mesh key={i} position={[-0.12, 0.06, -6.2 + i * 1.15]}>
          <boxGeometry args={[0.06, 0.008, 0.55]} />
          <meshStandardMaterial color="#f8fafc" />
        </mesh>
      ))}

      {/* Street Lamps along Main Boulevard */}
      {[-5.5, -2.5, 0.5, 3.5, 5.8].map((lz) => (
        <React.Fragment key={lz}>
          <StreetLamp position={[-0.74, 0, lz]} mood={mood} />
          <StreetLamp position={[0.5, 0, lz]} mood={mood} />
        </React.Fragment>
      ))}

      {/* Southern Hardoi Road (NH-731) */}
      <mesh position={[0, 0.03, 8.2]} receiveShadow>
        <boxGeometry args={[34, 0.05, 1.5]} />
        <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {Array.from({ length: 16 }).map((_, i) => (
        <mesh key={i} position={[-15 + i * 2, 0.06, 8.2]}>
          <boxGeometry args={[1.0, 0.008, 0.08]} />
          <meshStandardMaterial color="#facc15" />
        </mesh>
      ))}

      {/* Compound Perimeter Wall (North / East / West) */}
      <mesh position={[0, 0.25, -8.0]} castShadow>
        <boxGeometry args={[26.8, 0.5, 0.16]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      <mesh position={[-13.4, 0.25, -0.15]} castShadow>
        <boxGeometry args={[0.16, 0.5, 15.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>
      <mesh position={[13.4, 0.25, -0.15]} castShadow>
        <boxGeometry args={[0.16, 0.5, 15.8]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.7} />
      </mesh>

      {/* Architectural Landmarks */}
      <EntranceGate mood={mood} />
      <CentralPark mood={mood} />
      <ClubhousePavilion mood={mood} />

      {/* Outer Orchard Trees */}
      {[-12.2, -9.5, -5.0, 5.0, 9.5, 12.2].map((tx) => (
        <Tree key={`n-${tx}`} position={[tx, 0, -7.25]} scale={0.9} mood={mood} />
      ))}

      {/* All Real 3D Plots */}
      {plots.map((plot) => (
        <Plot3DBlock
          key={plot.id}
          plot={plot}
          matched={matchedIds.has(plot.id)}
          selected={selectedPlot?.id === plot.id}
          hovered={hoveredPlot?.id === plot.id}
          showVillaModel={showVillaModel}
          mood={mood}
          onSelect={onSelectPlot}
          onHover={onHoverPlot}
        />
      ))}

      <ContactShadows position={[0, -0.02, 0]} opacity={mood === "night" ? 0.5 : 0.35} scale={38} blur={2.4} far={12} />

      <OrbitControls
        ref={controlsRef}
        enableDamping
        dampingFactor={0.06}
        autoRotate={autoRotate}
        autoRotateSpeed={0.55}
        minDistance={6}
        maxDistance={38}
        maxPolarAngle={Math.PI / 2.18}
      />
      <CameraController preset={preset} controlsRef={controlsRef} autoRotate={autoRotate} />
    </>
  );
}

interface Township3DSceneProps {
  plots: PlotRecord[];
  matchedIds: Set<string>;
  selectedPlot: PlotRecord | null;
  onSelectPlot: (plot: PlotRecord) => void;
  heightClass?: string;
}

export function Township3DScene({
  plots,
  matchedIds,
  selectedPlot,
  onSelectPlot,
  heightClass = "h-[540px] sm:h-[600px]",
}: Township3DSceneProps) {
  const [mounted, setMounted] = useState(false);
  const [mood, setMood] = useState<LightingMood>("golden");
  const [preset, setPreset] = useState<CameraPreset>("aerial");
  const [autoRotate, setAutoRotate] = useState(true);
  const [showVillaModel, setShowVillaModel] = useState(true);
  const [hoveredPlot, setHoveredPlot] = useState<PlotRecord | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div className={`${heightClass} rounded-2xl bg-[#071120] border border-white/10 flex flex-col items-center justify-center text-white/75 gap-3`}>
        <Sparkles className="w-6 h-6 text-[#00bfff] animate-pulse" />
        <p className="text-xs uppercase tracking-[0.25em]">Initializing 3D Township Model…</p>
      </div>
    );
  }

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden border border-white/15 bg-[#071120] shadow-2xl`}>
      {/* Top Floating Luxury HUD */}
      <div className="absolute top-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex items-center gap-1 rounded-full bg-[#071120]/80 backdrop-blur-md border border-white/15 p-1">
          {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => {
                setAutoRotate(false);
                setPreset(p);
              }}
              className={`px-3 py-1.5 rounded-full text-[11px] font-semibold transition ${
                preset === p && !autoRotate
                  ? "bg-[#00bfff] text-[#04090f]"
                  : "text-white/80 hover:text-white hover:bg-white/10"
              }`}
            >
              {CAMERA_PRESETS[p].label}
            </button>
          ))}
        </div>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="inline-flex items-center rounded-full bg-[#071120]/80 backdrop-blur-md border border-white/15 p-1">
            {(
              [
                { id: "day", icon: Sun, title: "Daylight" },
                { id: "golden", icon: Sunset, title: "Golden Hour" },
                { id: "night", icon: Moon, title: "Night Illumination" },
              ] as const
            ).map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  type="button"
                  title={item.title}
                  onClick={() => setMood(item.id)}
                  className={`p-1.5 rounded-full transition ${
                    mood === item.id ? "bg-[#00bfff] text-[#04090f]" : "text-white/75 hover:text-white"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowVillaModel((v) => !v)}
            title="Toggle 3D Villa & Commercial Concept Massing"
            className={`px-3 py-1.5 rounded-full text-[11px] font-semibold backdrop-blur-md border transition inline-flex items-center gap-1.5 ${
              showVillaModel
                ? "bg-[#004aad]/85 border-[#00bfff]/50 text-white"
                : "bg-[#071120]/80 border-white/15 text-white/75 hover:text-white"
            }`}
          >
            <Home className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">3D Structures</span>
          </button>

          <button
            type="button"
            onClick={() => setAutoRotate((r) => !r)}
            className="p-2 rounded-full bg-[#071120]/80 backdrop-blur-md border border-white/15 text-white/85 hover:text-[#00bfff] transition"
            title={autoRotate ? "Pause Orbit" : "Auto Orbit"}
          >
            {autoRotate ? <Pause className="w-3.5 h-3.5" /> : <RotateCw className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* WebGL Canvas */}
      <WebGLErrorBoundary
        fallback={
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center text-white/80 gap-2">
            <Compass className="w-8 h-8 text-[#00bfff]" />
            <p className="text-sm font-semibold">3D WebGL view unavailable on this device.</p>
            <p className="text-xs text-white/60">Please switch to the 2D Master Plan view for full interactive plot selection.</p>
          </div>
        }
      >
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center text-white/75 text-xs uppercase tracking-widest">
              Loading 3D Township Geometry…
            </div>
          }
        >
          <Canvas shadows dpr={[1, 2]} camera={{ position: CAMERA_PRESETS.aerial.pos, fov: 42 }}>
            <TownshipWorld
              plots={plots}
              matchedIds={matchedIds}
              selectedPlot={selectedPlot}
              hoveredPlot={hoveredPlot}
              mood={mood}
              preset={preset}
              autoRotate={autoRotate}
              showVillaModel={showVillaModel}
              onSelectPlot={onSelectPlot}
              onHoverPlot={setHoveredPlot}
            />
          </Canvas>
        </Suspense>
      </WebGLErrorBoundary>

      {/* Bottom Floating Legend & Hint */}
      <div className="absolute bottom-3 left-3 right-3 z-10 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="pointer-events-auto inline-flex flex-wrap items-center gap-3 rounded-full bg-[#071120]/82 backdrop-blur-md border border-white/15 px-4 py-1.5 text-[11px] font-medium text-white">
          {(["available", "hold", "booked", "sold"] as PlotStatus[]).map((st) => (
            <span key={st} className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm" style={{ background: STATUS_3D[st].top }} />
              {STATUS_3D[st].label}
            </span>
          ))}
        </div>

        <div className="hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#071120]/80 backdrop-blur-md border border-white/15 px-3.5 py-1.5 text-[10px] uppercase tracking-wider text-white/75">
          <Eye className="w-3 h-3 text-[#00bfff]" /> Drag to orbit · Scroll to zoom · Click any 3D plot for price
        </div>
      </div>
    </div>
  );
}
