"use client";

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";

/* ─────────────────────────────────────────────────────
   A real distributed system, laid out like an
   architecture diagram floating in 3D space.

   Flow (left → right):
   Users / CDN → API Gateway → Services (Auth, Orders,
   AI Engine) → Redis / Message Queue / PostgreSQL,
   with Monitoring observing the system.

   Service cards are drawn to canvas textures (crisp
   typography, rounded corners, borders) — no font
   fetching, no workers, no external assets.
   ──────────────────────────────────────────────────── */

type NodeDef = {
  id: string;
  label: string;
  sub: string;
  pos: [number, number, number];
  w: number;
};

const NODES: NodeDef[] = [
  { id: "users",   label: "Users",         sub: "Web · Mobile",           pos: [-4.7,  1.25,  0.0],  w: 1.4 },
  { id: "cdn",     label: "CDN",           sub: "Edge cache",             pos: [-4.7, -1.15, -0.3],  w: 1.4 },
  { id: "gateway", label: "API Gateway",   sub: "Auth · Rate limit",      pos: [-2.45,  0.05,  0.2], w: 1.8 },
  { id: "auth",    label: "Auth Service",  sub: "Sessions · JWT",         pos: [-0.1,  1.45, -0.2],  w: 1.75 },
  { id: "orders",  label: "Order Service", sub: "REST · gRPC",            pos: [ 0.0,  0.0,   0.35], w: 1.8 },
  { id: "ai",      label: "AI Engine",     sub: "Inference · Embeddings", pos: [-0.05, -1.5, -0.1],  w: 1.85 },
  { id: "queue",   label: "Message Queue", sub: "Pub / Sub",              pos: [ 2.35, -1.45,  0.15], w: 1.9 },
  { id: "redis",   label: "Redis",         sub: "Cache · Sessions",       pos: [ 2.4,  1.4,  -0.25], w: 1.55 },
  { id: "db",      label: "PostgreSQL",    sub: "Primary · Replica",      pos: [ 4.65,  0.3,   0.0], w: 1.75 },
  { id: "mon",     label: "Monitoring",    sub: "Metrics · Traces",       pos: [ 4.6, -1.7,  -0.45], w: 1.7 },
];

type EdgeDef = { a: number; b: number; kind: "flow" | "observe" };

const EDGES: EdgeDef[] = [
  { a: 0, b: 1, kind: "flow" },
  { a: 0, b: 2, kind: "flow" },
  { a: 1, b: 2, kind: "flow" },
  { a: 2, b: 3, kind: "flow" },
  { a: 2, b: 4, kind: "flow" },
  { a: 2, b: 5, kind: "flow" },
  { a: 3, b: 7, kind: "flow" },
  { a: 3, b: 8, kind: "flow" },
  { a: 4, b: 7, kind: "flow" },
  { a: 4, b: 8, kind: "flow" },
  { a: 4, b: 6, kind: "flow" },
  { a: 6, b: 5, kind: "flow" },
  { a: 5, b: 8, kind: "flow" },
  { a: 9, b: 2, kind: "observe" },
  { a: 9, b: 4, kind: "observe" },
  { a: 9, b: 8, kind: "observe" },
];

/** node index → indices of directly connected nodes */
const NEIGHBORS: number[][] = NODES.map((_, i) =>
  EDGES.filter((e) => e.a === i || e.b === i).map((e) =>
    e.a === i ? e.b : e.a
  )
);

const FLOW_EDGES = EDGES.filter((e) => e.kind === "flow");

const ACCENT = "#818cf8";
const ACCENT_BRIGHT = "#c7d2fe";
const CARD_H = 0.64;
const FONT_STACK =
  "'Segoe UI', 'Inter', system-ui, -apple-system, 'Helvetica Neue', sans-serif";

const _va = new THREE.Vector3();
const _vb = new THREE.Vector3();

/** Per-frame node position: layout + barely-there drift. */
function nodePos(i: number, t: number, out: THREE.Vector3) {
  const [x, y, z] = NODES[i]!.pos;
  out.set(
    x + Math.sin(t * 0.32 + i * 2.1) * 0.05,
    y + Math.cos(t * 0.42 + i * 1.3) * 0.06,
    z + Math.sin(t * 0.24 + i) * 0.04
  );
}

/** Draw a service card (rounded rect, border, dot, typography) to a texture. */
function drawCardTexture(n: NodeDef, active: boolean): THREE.CanvasTexture {
  const S = 256; // pixels per world unit
  const W = Math.round(n.w * S);
  const H = Math.round(CARD_H * S);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  const r = 22;

  // card background
  ctx.beginPath();
  ctx.roundRect(1.5, 1.5, W - 3, H - 3, r);
  ctx.fillStyle = active ? "#1b1b2a" : "#15151f";
  ctx.fill();

  // border
  ctx.lineWidth = active ? 3 : 2;
  ctx.strokeStyle = active
    ? "rgba(199, 210, 254, 0.9)"
    : "rgba(129, 140, 248, 0.28)";
  ctx.stroke();

  // status dot
  ctx.beginPath();
  ctx.arc(34, 34, 7, 0, Math.PI * 2);
  ctx.fillStyle = active ? ACCENT_BRIGHT : ACCENT;
  ctx.fill();

  // label
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#f4f4f6";
  ctx.font = `600 ${Math.round(S * 0.15)}px ${FONT_STACK}`;
  ctx.fillText(n.label, W / 2, H / 2 - 16);

  // sublabel
  ctx.fillStyle = "#9c9cb0";
  ctx.font = `400 ${Math.round(S * 0.09)}px ${FONT_STACK}`;
  ctx.fillText(n.sub, W / 2, H / 2 + 28);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

/** Soft radial glow texture for halos. */
function drawGlowTexture(): THREE.CanvasTexture {
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(129,140,248,0.8)");
  g.addColorStop(0.45, "rgba(99,102,241,0.28)");
  g.addColorStop(1, "rgba(99,102,241,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

type NodeState = "idle" | "active" | "dim";

function ServiceNode({
  i,
  state,
  onHover,
  textures,
  glowTex,
  groupRef,
}: {
  i: number;
  state: NodeState;
  onHover: (i: number | null) => void;
  textures: { idle: THREE.Texture; active: THREE.Texture };
  glowTex: THREE.Texture;
  groupRef: (el: THREE.Group | null) => void;
}) {
  const n = NODES[i]!;
  const active = state === "active";
  const dim = state === "dim";

  return (
    <group ref={groupRef} position={n.pos}>
      {/* soft halo behind the card */}
      <sprite scale={[n.w * 2.1, 1.7, 1]} position={[0, 0, -0.15]}>
        <spriteMaterial
          map={glowTex}
          transparent
          opacity={active ? 0.5 : dim ? 0.05 : 0.16}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </sprite>

      {/* the card itself — a textured plane */}
      <mesh
        onPointerOver={(e) => {
          e.stopPropagation();
          onHover(i);
        }}
        onPointerOut={() => onHover(null)}
      >
        <planeGeometry args={[n.w, CARD_H]} />
        <meshBasicMaterial
          map={active ? textures.active : textures.idle}
          transparent
          opacity={dim ? 0.35 : 1}
          toneMapped={false}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function Edge({
  def,
  k,
  highlight,
  dimmed,
}: {
  def: EdgeDef;
  k: number;
  highlight: boolean;
  dimmed: boolean;
}) {
  const geoRef = React.useRef<THREE.BufferGeometry>(null);
  const matRef = React.useRef<THREE.LineBasicMaterial>(null);
  const positions = React.useMemo(() => new Float32Array(6), []);
  const base = def.kind === "observe" ? 0.07 : 0.16;

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    nodePos(def.a, t, _va);
    nodePos(def.b, t, _vb);
    positions[0] = _va.x;
    positions[1] = _va.y;
    positions[2] = _va.z;
    positions[3] = _vb.x;
    positions[4] = _vb.y;
    positions[5] = _vb.z;
    if (geoRef.current) {
      geoRef.current.getAttribute("position").needsUpdate = true;
    }
    if (matRef.current) {
      // slow breathing pulse; eased transitions on hover focus
      const pulse = base + Math.sin(t * 0.7 + k * 1.4) * 0.05;
      const target = highlight ? 0.9 : dimmed ? 0.03 : Math.max(pulse, 0.05);
      matRef.current.opacity += (target - matRef.current.opacity) * 0.12;
    }
  });

  return (
    <lineSegments>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <lineBasicMaterial
        ref={matRef}
        color={highlight ? ACCENT_BRIGHT : ACCENT}
        transparent
        opacity={base}
        depthWrite={false}
      />
    </lineSegments>
  );
}

/** One request packet per flow edge, eased along its path. */
function Packets() {
  const geoRef = React.useRef<THREE.BufferGeometry>(null);
  const positions = React.useMemo(
    () => new Float32Array(FLOW_EDGES.length * 3),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (let k = 0; k < FLOW_EDGES.length; k++) {
      const e = FLOW_EDGES[k]!;
      nodePos(e.a, t, _va);
      nodePos(e.b, t, _vb);
      const p = (t * (0.055 + (k % 3) * 0.02) + k * 0.31) % 1;
      const q = p * p * (3 - 2 * p); // smoothstep easing
      positions[k * 3] = _va.x + (_vb.x - _va.x) * q;
      positions[k * 3 + 1] = _va.y + (_vb.y - _va.y) * q;
      positions[k * 3 + 2] = _va.z + (_vb.z - _va.z) * q + 0.02;
    }
    if (geoRef.current) {
      geoRef.current.getAttribute("position").needsUpdate = true;
    }
  });

  return (
    <points>
      <bufferGeometry ref={geoRef}>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={ACCENT_BRIGHT}
        size={0.07}
        sizeAttenuation
        transparent
        opacity={0.95}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

/** Sparse, slow dust in the background — depth, not spectacle. */
function Dust() {
  const ref = React.useRef<THREE.Points>(null);
  const positions = React.useMemo(() => {
    const arr = new Float32Array(140 * 3);
    for (let i = 0; i < 140; i++) {
      arr[i * 3] = (Math.random() - 0.5) * 14;
      arr[i * 3 + 1] = (Math.random() - 0.5) * 6;
      arr[i * 3 + 2] = -1.5 - Math.random() * 3;
    }
    return arr;
  }, []);

  useFrame(({ clock }) => {
    if (ref.current) ref.current.rotation.z = clock.getElapsedTime() * 0.004;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        color={ACCENT}
        size={0.03}
        sizeAttenuation
        transparent
        opacity={0.3}
        depthWrite={false}
      />
    </points>
  );
}

function Diagram({ animated }: { animated: boolean }) {
  const [hovered, setHovered] = React.useState<number | null>(null);
  const root = React.useRef<THREE.Group>(null);
  const nodeRefs = React.useRef<(THREE.Group | null)[]>([]);
  const mouse = React.useRef({ x: 0, y: 0 });
  const { viewport } = useThree();

  // All card textures, drawn once
  const textures = React.useMemo(
    () =>
      NODES.map((n) => ({
        idle: drawCardTexture(n, false),
        active: drawCardTexture(n, true),
      })),
    []
  );
  const glowTex = React.useMemo(() => drawGlowTexture(), []);

  // Fit the diagram on narrow viewports
  const scale = Math.min(1, viewport.width / 11.8);

  React.useEffect(() => {
    if (!animated) return;
    const onMove = (e: PointerEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, [animated]);

  React.useEffect(() => {
    document.body.style.cursor = hovered !== null ? "pointer" : "";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    for (let i = 0; i < NODES.length; i++) {
      const g = nodeRefs.current[i];
      if (g) {
        nodePos(i, t, _va);
        g.position.copy(_va);
      }
    }
    if (root.current) {
      // slight rotation toward the mouse, heavily eased
      const ty = mouse.current.x * 0.1 - 0.04;
      const tx = -mouse.current.y * 0.05 + 0.02;
      root.current.rotation.y += (ty - root.current.rotation.y) * 0.04;
      root.current.rotation.x += (tx - root.current.rotation.x) * 0.04;
    }
  });

  const stateOf = (i: number): NodeState => {
    if (hovered === null) return "idle";
    if (i === hovered || NEIGHBORS[hovered]!.includes(i)) return "active";
    return "dim";
  };

  return (
    <group ref={root} scale={scale}>
      {EDGES.map((e, k) => (
        <Edge
          key={k}
          def={e}
          k={k}
          highlight={hovered !== null && (e.a === hovered || e.b === hovered)}
          dimmed={hovered !== null && e.a !== hovered && e.b !== hovered}
        />
      ))}
      <Packets />
      {NODES.map((n, i) => (
        <ServiceNode
          key={n.id}
          i={i}
          state={stateOf(i)}
          onHover={setHovered}
          textures={textures[i]!}
          glowTex={glowTex}
          groupRef={(el) => {
            nodeRefs.current[i] = el;
          }}
        />
      ))}
      <Dust />
    </group>
  );
}

function supportsWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function HeroScene() {
  // Reduced motion → static single-frame render, still visible
  const [reducedMotion] = React.useState(
    () =>
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
  const [webgl] = React.useState(
    () => typeof window !== "undefined" && supportsWebGL()
  );
  if (!webgl) return null;

  return (
    <Canvas
      camera={{ position: [0, 0, 8], fov: 40 }}
      dpr={[1, 1.5]}
      frameloop={reducedMotion ? "demand" : "always"}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
    >
      <Diagram animated={!reducedMotion} />
    </Canvas>
  );
}
