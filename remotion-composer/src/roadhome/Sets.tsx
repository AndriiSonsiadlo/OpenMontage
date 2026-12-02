// Procedural sets for "The Road Home". Soft rounded shapes, few meaningful props.
import React, { useLayoutEffect, useMemo } from "react";
import * as THREE from "three";
import { useThree } from "@react-three/fiber";

export type V3 = [number, number, number];

// ---------------------------------------------------------------------------
// Camera + atmosphere
// ---------------------------------------------------------------------------
export const Cam: React.FC<{ pos: V3; look: V3; fov?: number; up?: V3; fog?: [string, number, number] | null; bg?: string }> = ({
  pos,
  look,
  fov = 35,
  up = [0, 1, 0],
  fog = null,
  bg,
}) => {
  const { camera, scene } = useThree();
  useLayoutEffect(() => {
    const cam = camera as THREE.PerspectiveCamera;
    cam.up.set(...up);
    cam.position.set(...pos);
    cam.fov = fov;
    cam.near = 0.05;
    cam.far = 400;
    cam.lookAt(...look);
    cam.updateProjectionMatrix();
    scene.fog = fog ? new THREE.Fog(fog[0], fog[1], fog[2]) : null;
    scene.background = bg ? new THREE.Color(bg) : null;
  });
  return null;
};

// Three-stop vertical gradient sky dome
export const Sky: React.FC<{ top: string; mid: string; horizon: string; radius?: number }> = ({
  top,
  mid,
  horizon,
  radius = 180,
}) => {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        fog: false,
        uniforms: { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() } },
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
        fragmentShader: `uniform vec3 top; uniform vec3 mid; uniform vec3 hor; varying vec3 vP;
          void main(){ float h = clamp(vP.y, -0.2, 1.0);
            vec3 c = h < 0.12 ? mix(hor, mid, smoothstep(-0.05, 0.12, h)) : mix(mid, top, smoothstep(0.12, 0.6, h));
            gl_FragColor = vec4(c, 1.0); }`,
      }),
    [],
  );
  mat.uniforms.top.value.set(top);
  mat.uniforms.mid.value.set(mid);
  mat.uniforms.hor.value.set(horizon);
  return (
    <mesh material={mat} renderOrder={-10}>
      <sphereGeometry args={[radius, 32, 16]} />
    </mesh>
  );
};

// Radial glow sprite (sun, lamps, light pools)
const glowTex = (() => {
  let t: THREE.Texture | null = null;
  return () => {
    if (t) return t;
    const c = document.createElement("canvas");
    c.width = c.height = 128;
    const g = c.getContext("2d")!;
    const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,0.55)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 128, 128);
    t = new THREE.CanvasTexture(c);
    return t;
  };
})();
export const Glow: React.FC<{ position: V3; size: number; color: string; opacity?: number }> = ({
  position,
  size,
  color,
  opacity = 1,
}) => (
  <sprite position={position} scale={[size, size, 1]}>
    <spriteMaterial map={glowTex()} color={color} transparent opacity={opacity} depthWrite={false} blending={THREE.AdditiveBlending} fog={false} toneMapped={false} />
  </sprite>
);

// Soft contact shadow
export const Blob: React.FC<{ position: V3; size?: number; opacity?: number }> = ({ position, size = 1.4, opacity = 0.35 }) => (
  <mesh position={position} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
    <planeGeometry args={[size, size]} />
    <meshBasicMaterial map={glowTex()} color="#000000" transparent opacity={opacity} depthWrite={false} />
  </mesh>
);

export const Lights: React.FC<{ mode: "warm" | "cold" | "night" | "golden" | "club"; keyPos?: V3; intensity?: number }> = ({
  mode,
  keyPos = [4, 7, 5],
  intensity = 1,
}) => {
  const L = {
    warm: { sky: "#ffd9ad", ground: "#6b4a2f", hemi: 0.95, key: "#ffc58c", k: 1.7, amb: 0.2 },
    golden: { sky: "#ffd08a", ground: "#7a5230", hemi: 1.0, key: "#ffb562", k: 2.1, amb: 0.15 },
    cold: { sky: "#a9d0d6", ground: "#2b3538", hemi: 0.85, key: "#cfeef2", k: 1.25, amb: 0.2 },
    night: { sky: "#5f7f9c", ground: "#141b24", hemi: 0.55, key: "#8fb4d4", k: 0.7, amb: 0.12 },
    club: { sky: "#3b4a73", ground: "#120f1c", hemi: 0.45, key: "#7fd6d0", k: 0.6, amb: 0.1 },
  }[mode];
  return (
    <>
      <hemisphereLight args={[L.sky, L.ground, L.hemi * intensity]} />
      <directionalLight position={keyPos} intensity={L.k * intensity} color={L.key} />
      <ambientLight intensity={L.amb} />
    </>
  );
};

const Mat: React.FC<{ c: string; r?: number; m?: number; e?: string; ei?: number }> = ({ c, r = 0.85, m = 0, e, ei = 1 }) => (
  <meshStandardMaterial color={c} roughness={r} metalness={m} emissive={e ?? "#000000"} emissiveIntensity={e ? ei : 0} />
);

// Rounded box (soft-edged furniture): box with capsule-ish bevel via scaled sphere corners is costly;
// use RoundedBoxGeometry-lite: extrude a rounded rectangle.
export const RBox: React.FC<{ size: V3; position?: V3; rotation?: V3; color: string; r?: number; rough?: number; metal?: number; e?: string; ei?: number }> = ({
  size,
  position,
  rotation,
  color,
  r = 0.06,
  rough,
  metal,
  e,
  ei,
}) => {
  const geo = useMemo(() => {
    const [w, h, d] = size;
    const rr = Math.min(r, w / 2 - 0.001, h / 2 - 0.001);
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + rr, -h / 2);
    s.lineTo(w / 2 - rr, -h / 2);
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + rr);
    s.lineTo(w / 2, h / 2 - rr);
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - rr, h / 2);
    s.lineTo(-w / 2 + rr, h / 2);
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - rr);
    s.lineTo(-w / 2, -h / 2 + rr);
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + rr, -h / 2);
    const bev = Math.min(rr, d / 2 - 0.001);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(0.001, d - bev * 2), bevelEnabled: true, bevelSize: bev, bevelThickness: bev, bevelSegments: 3, curveSegments: 6 });
    g.translate(0, 0, -(d - bev * 2) / 2);
    return g;
  }, [size[0], size[1], size[2], r]);
  return (
    <mesh geometry={geo} position={position} rotation={rotation}>
      <Mat c={color} r={rough} m={metal} e={e} ei={ei} />
    </mesh>
  );
};

// ---------------------------------------------------------------------------
// Exterior pieces
// ---------------------------------------------------------------------------
export const Ground: React.FC<{ color: string; size?: number }> = ({ color, size = 400 }) => (
  <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
    <planeGeometry args={[size, size]} />
    <Mat c={color} r={1} />
  </mesh>
);

// Gentle rolling hills ring for horizon depth
export const Hills: React.FC<{ color: string; color2: string }> = ({ color, color2 }) => (
  <group>
    {[
      [-60, -90, 40, 9, color2],
      [10, -110, 55, 12, color2],
      [70, -95, 45, 10, color2],
      [-35, -60, 28, 5, color],
      [40, -65, 30, 6, color],
      [-90, -40, 35, 7, color],
      [95, -35, 35, 7, color],
    ].map(([x, z, r, h, c], i) => (
      <mesh key={i} position={[x as number, -1, z as number]} scale={[1, (h as number) / (r as number), 1]}>
        <sphereGeometry args={[r as number, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <Mat c={c as string} r={1} />
      </mesh>
    ))}
  </group>
);

// Road as a ribbon following control points on the ground
export const Road: React.FC<{ points: [number, number][]; width?: number; color?: string }> = ({
  points,
  width = 2.4,
  color = "#b59a72",
}) => {
  const geo = useMemo(() => {
    const curve = new THREE.CatmullRomCurve3(points.map(([x, z]) => new THREE.Vector3(x, 0, z)));
    const n = 120;
    const pos: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const p = curve.getPoint(t);
      const tan = curve.getTangent(t);
      const nrm = new THREE.Vector3(-tan.z, 0, tan.x).normalize().multiplyScalar(width / 2);
      pos.push(p.x + nrm.x, 0.02, p.z + nrm.z, p.x - nrm.x, 0.02, p.z - nrm.z);
      if (i < n) {
        const a = i * 2;
        idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }, [JSON.stringify(points), width]);
  return (
    <mesh geometry={geo}>
      <meshStandardMaterial color={color} roughness={1} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const Tree: React.FC<{ position: V3; s?: number; leaf?: string }> = ({ position, s = 1, leaf = "#6f8a3c" }) => (
  <group position={position} scale={s}>
    <mesh position={[0, 0.9, 0]}>
      <cylinderGeometry args={[0.14, 0.2, 1.8, 8]} />
      <Mat c="#6b4a30" />
    </mesh>
    <mesh position={[0, 2.4, 0]} scale={[1, 1.15, 1]}>
      <sphereGeometry args={[1.1, 16, 12]} />
      <Mat c={leaf} r={1} />
    </mesh>
    <mesh position={[0.6, 2.0, 0.2]}>
      <sphereGeometry args={[0.7, 14, 10]} />
      <Mat c={leaf} r={1} />
    </mesh>
  </group>
);

export const Fence: React.FC<{ from: [number, number]; to: [number, number]; n: number }> = ({ from, to, n }) => (
  <group>
    {Array.from({ length: n }).map((_, i) => {
      const t = i / (n - 1);
      const x = from[0] + (to[0] - from[0]) * t;
      const z = from[1] + (to[1] - from[1]) * t;
      return (
        <group key={i} position={[x, 0, z]}>
          <RBox size={[0.14, 1.1, 0.14]} position={[0, 0.55, 0]} color="#7a5638" r={0.04} />
        </group>
      );
    })}
    {[0.45, 0.85].map((y) => {
      const dx = to[0] - from[0];
      const dz = to[1] - from[1];
      const len = Math.hypot(dx, dz);
      return (
        <mesh key={y} position={[(from[0] + to[0]) / 2, y, (from[1] + to[1]) / 2]} rotation={[0, -Math.atan2(dz, dx), 0]}>
          <boxGeometry args={[len, 0.07, 0.05]} />
          <Mat c="#86603f" />
        </mesh>
      );
    })}
  </group>
);

// Farmhouse with glowing windows (home: always screen-left)
export const House: React.FC<{ position: V3; rotation?: V3; s?: number; glow?: number }> = ({ position, rotation, s = 1, glow = 1 }) => (
  <group position={position} rotation={rotation} scale={s}>
    <RBox size={[6, 3.4, 4.5]} position={[0, 1.7, 0]} color="#e8d2ac" r={0.15} />
    {/* roof */}
    <mesh position={[0, 4.4, 0]} rotation={[0, Math.PI / 4, 0]} scale={[1, 0.62, 1]}>
      <coneGeometry args={[4.9, 3.2, 4, 1]} />
      <Mat c="#9a4b32" />
    </mesh>
    <RBox size={[0.6, 1.6, 0.6]} position={[1.6, 5.0, 0]} color="#8a4630" r={0.08} />
    {/* windows + door on the front (+z); glow 0 = interior cutaway camera */}
    {glow > 0 && [-1.7, 1.7].map((x) => (
      <group key={x}>
        <RBox size={[1.1, 1.1, 0.1]} position={[x, 2.2, 2.27]} color="#ffcf7a" e="#ffb347" ei={1.6 * glow} r={0.05} />
        <Glow position={[x, 2.2, 2.6]} size={3.2} color="#ffb04a" opacity={0.55 * glow} />
      </group>
    ))}
    {glow > 0 && <RBox size={[1.0, 2.0, 0.1]} position={[0, 1.0, 2.27]} color="#7b4a2c" r={0.05} />}
    {/* porch */}
    <RBox size={[6.6, 0.25, 2.0]} position={[0, 0.12, 3.2]} color="#9b7149" r={0.05} />
    {[-3.1, 3.1].map((x) => (
      <RBox key={x} size={[0.18, 2.9, 0.18]} position={[x, 1.6, 4.05]} color="#f1e3c6" r={0.05} />
    ))}
    <RBox size={[6.8, 0.2, 2.2]} position={[0, 3.1, 3.2]} color="#9a4b32" r={0.05} />
  </group>
);

// Kitchen table + room (home, warm)
export const KitchenSet: React.FC<{ dim?: number; noLamp?: boolean }> = ({ dim = 1, noLamp }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <Mat c="#b98a5e" r={0.9} />
    </mesh>
    {/* walls */}
    <mesh position={[0, 3, -3]}>
      <planeGeometry args={[20, 8]} />
      <Mat c="#efd9b6" />
    </mesh>
    <mesh position={[-4.5, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[20, 8]} />
      <Mat c="#e9cfa6" />
    </mesh>
    <mesh position={[5, 3, 0]} rotation={[0, -Math.PI / 2, 0]}>
      <planeGeometry args={[20, 8]} />
      <Mat c="#e3c9a0" />
    </mesh>
    {/* dusk window on back wall */}
    <RBox size={[2.2, 1.6, 0.12]} position={[-1.2, 2.9, -2.95]} color="#ffb169" e="#ff9a4a" ei={1.1 * dim} r={0.06} />
    <RBox size={[0.08, 1.6, 0.16]} position={[-1.2, 2.9, -2.9]} color="#f6e6c8" r={0.02} />
    <RBox size={[2.2, 0.08, 0.16]} position={[-1.2, 2.9, -2.9]} color="#f6e6c8" r={0.02} />
    {/* table */}
    <RBox size={[2.6, 0.14, 1.6]} position={[0, 1.0, 0]} color="#8f5d36" r={0.06} rough={0.7} />
    {[
      [-1.1, -0.6],
      [1.1, -0.6],
      [-1.1, 0.6],
      [1.1, 0.6],
    ].map(([x, z], i) => (
      <RBox key={i} size={[0.12, 1.0, 0.12]} position={[x, 0.5, z]} color="#7a4d2c" r={0.04} />
    ))}
    {/* chairs */}
    {[-1.65, 1.65].map((x) => (
      <group key={x}>
        <RBox size={[0.7, 0.1, 0.7]} position={[x, 0.62, 0]} color="#7a4d2c" r={0.04} />
        <RBox size={[0.1, 1.0, 0.7]} position={[x + Math.sign(x) * 0.33, 1.1, 0]} color="#7a4d2c" r={0.04} />
      </group>
    ))}
    {/* props: two mugs, bread plate */}
    <mesh position={[-0.55, 1.15, -0.35]}>
      <cylinderGeometry args={[0.1, 0.09, 0.18, 16]} />
      <Mat c="#3d6a8a" />
    </mesh>
    <mesh position={[0.6, 1.15, -0.45]}>
      <cylinderGeometry args={[0.1, 0.09, 0.18, 16]} />
      <Mat c="#c9573b" />
    </mesh>
    {/* pendant lamp */}
    {!noLamp && (<>
    <mesh position={[0, 3.4, 0]}>
      <cylinderGeometry args={[0.01, 0.01, 2.0, 4]} />
      <Mat c="#333" />
    </mesh>
    <mesh position={[0, 2.45, 0]}>
      <sphereGeometry args={[0.32, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#e5c38a" side={THREE.DoubleSide} />
    </mesh>
    <mesh position={[0, 2.42, 0]}>
      <sphereGeometry args={[0.12, 12, 8]} />
      <meshBasicMaterial color="#fff2c8" toneMapped={false} />
    </mesh>
    <Glow position={[0, 2.35, 0]} size={2.2} color="#ffcc80" opacity={0.6 * dim} />
    </>)}
    <pointLight position={[0, 2.2, 0]} intensity={6 * dim} distance={9} decay={1.6} color="#ffc27a" />
  </group>
);

// Envelope prop
export const Envelope: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <RBox size={[0.55, 0.05, 0.36]} color="#efe1c1" r={0.02} />
    <mesh position={[0, 0.027, -0.06]} rotation={[-Math.PI / 2, 0, Math.PI]}>
      <circleGeometry args={[0.27, 3, Math.PI / 2 - 0.0, Math.PI * 2]} />
      <meshStandardMaterial color="#e2cfa6" side={THREE.DoubleSide} />
    </mesh>
  </group>
);

// Nightclub booth (city, cold teal + violet)
export const ClubSet: React.FC<{ frame: number; empty?: boolean }> = ({ frame, empty }) => {
  const f = frame / 30;
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[30, 30]} />
        <Mat c="#17141f" r={0.6} />
      </mesh>
      <mesh position={[0, 4, -2.2]}>
        <planeGeometry args={[30, 10]} />
        <Mat c="#1d1a2c" />
      </mesh>
      {/* curved booth back */}
      <RBox size={[4.4, 1.7, 0.45]} position={[0, 1.15, -0.85]} color="#1f5f64" r={0.2} rough={0.55} />
      <RBox size={[4.2, 0.5, 1.2]} position={[0, 0.45, -0.1]} color="#1c5257" r={0.2} rough={0.6} />
      {/* table */}
      <mesh position={[0, 1.0, 1.1]}>
        <cylinderGeometry args={[0.85, 0.85, 0.1, 32]} />
        <Mat c="#2c2a3a" r={0.3} m={0.3} />
      </mesh>
      <mesh position={[0, 0.5, 1.1]}>
        <cylinderGeometry args={[0.08, 0.2, 1.0, 12]} />
        <Mat c="#2c2a3a" />
      </mesh>
      {/* glasses */}
      {[
        [-0.4, 0.95],
        [0.35, 1.25],
        [0.05, 1.45],
        [-0.15, 0.8],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, empty ? 1.1 : 1.17, z]} rotation={empty && i % 2 === 0 ? [0, 0, Math.PI / 2] : [0, 0, 0]}>
          <cylinderGeometry args={[0.07, 0.055, 0.22, 14]} />
          <meshStandardMaterial color="#bde8f0" transparent opacity={0.55} roughness={0.1} />
        </mesh>
      ))}
      {/* wall dot lights */}
      {Array.from({ length: 18 }).map((_, i) => {
        const x = -6 + (i % 6) * 2.4 + (i > 5 ? 1.2 : 0);
        const y = 2.4 + Math.floor(i / 6) * 1.3;
        const on = empty ? 0.25 : 0.5 + 0.5 * Math.sin(f * 4 + i * 1.7);
        const c = i % 2 ? "#3ee0d0" : "#9b6bff";
        return <Glow key={i} position={[x, y, -2.1]} size={0.9} color={c} opacity={on * 0.7} />;
      })}
      {/* sweeping beams */}
      {!empty &&
        [
          ["#3ee0d0", -2.5, 0],
          ["#9b6bff", 2.5, 1.3],
        ].map(([c, x, ph], i) => (
          <mesh key={i} position={[x as number, 5.5, -1]} rotation={[0.25, 0, Math.sin(f * 1.4 + (ph as number)) * 0.55 + (i ? -0.25 : 0.25)]}>
            <coneGeometry args={[1.3, 7, 24, 1, true]} />
            <meshBasicMaterial color={c as string} transparent opacity={0.13} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>
        ))}
      <pointLight position={[-2, 3, 2]} intensity={empty ? 2 : 6} distance={10} color="#3ee0d0" />
      <pointLight position={[2.5, 3, 2]} intensity={empty ? 0.6 : 5 + 2 * Math.sin(f * 5)} distance={10} color="#9b6bff" />
    </group>
  );
};

// Tile wall texture (back kitchen / bathroom)
const tileTex = (base: string, line: string) => {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = base;
  g.fillRect(0, 0, 256, 256);
  g.strokeStyle = line;
  g.lineWidth = 6;
  for (let i = 0; i <= 4; i++) {
    g.beginPath();
    g.moveTo(i * 64, 0);
    g.lineTo(i * 64, 256);
    g.stroke();
    g.beginPath();
    g.moveTo(0, i * 64);
    g.lineTo(256, i * 64);
    g.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 3);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
};
export const TileWall: React.FC<{ position: V3; rotation?: V3; size: [number, number]; base: string; line: string }> = ({
  position,
  rotation,
  size,
  base,
  line,
}) => {
  const tex = useMemo(() => tileTex(base, line), [base, line]);
  return (
    <mesh position={position} rotation={rotation}>
      <planeGeometry args={size} />
      <meshStandardMaterial map={tex} roughness={0.5} />
    </mesh>
  );
};

// Restaurant back kitchen (cold, fluorescent)
export const BackKitchenSet: React.FC<{ frame: number }> = ({ frame }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[30, 30]} />
      <Mat c="#4a5458" r={0.5} />
    </mesh>
    <TileWall position={[0, 3, -1.6]} size={[16, 6]} base="#a9c0bf" line="#7f9897" />
    {/* steel counter + sink */}
    <RBox size={[3.4, 1.1, 1.2]} position={[1.2, 0.55, -0.7]} color="#8c989c" r={0.05} rough={0.35} metal={0.6} />
    <RBox size={[1.2, 0.08, 0.8]} position={[1.0, 1.12, -0.7]} color="#5e6a6e" r={0.03} rough={0.3} metal={0.5} />
    {/* faucet */}
    <mesh position={[1.0, 1.55, -1.15]}>
      <torusGeometry args={[0.25, 0.04, 8, 20, Math.PI]} />
      <Mat c="#b8c4c8" r={0.2} m={0.8} />
    </mesh>
    {/* stack of pans */}
    {[0, 1, 2, 3].map((i) => (
      <mesh key={i} position={[2.3, 1.2 + i * 0.13, -0.6]} rotation={[0, 0, (i % 2 ? 0.05 : -0.04)]}>
        <cylinderGeometry args={[0.42 - i * 0.03, 0.38 - i * 0.03, 0.12, 24]} />
        <Mat c={i % 2 ? "#5d6366" : "#6e7477"} r={0.35} m={0.6} />
      </mesh>
    ))}
    {/* shelf with plates */}
    <RBox size={[3.0, 0.08, 0.5]} position={[-1.6, 2.7, -1.3]} color="#7d878a" r={0.02} metal={0.5} rough={0.4} />
    {[-2.6, -2.2, -1.8, -1.4].map((x) => (
      <mesh key={x} position={[x, 2.98, -1.3]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.24, 0.24, 0.04, 20]} />
        <Mat c="#eef1ee" />
      </mesh>
    ))}
    {/* fluorescent tube */}
    <mesh position={[0.4, 4.2, 0]} rotation={[0, 0, Math.PI / 2]}>
      <capsuleGeometry args={[0.06, 2.6, 4, 8]} />
      <meshBasicMaterial color="#e8fbff" toneMapped={false} />
    </mesh>
    <Glow position={[0.4, 4.1, 0]} size={4} color="#bff3ff" opacity={0.35 + 0.04 * Math.sin(frame * 2.1)} />
    <pointLight position={[0.4, 3.9, 0.5]} intensity={5} distance={10} color="#d6f6ff" />
    {/* steam */}
    {Array.from({ length: 10 }).map((_, i) => {
      const t = ((frame / 30) * 0.35 + i / 10) % 1;
      return (
        <mesh key={i} position={[0.8 + Math.sin(i * 3 + t * 4) * 0.25, 1.2 + t * 1.6, -0.7 + Math.cos(i) * 0.15]} scale={0.12 + t * 0.25}>
          <sphereGeometry args={[1, 10, 8]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.16 * (1 - t)} depthWrite={false} />
        </mesh>
      );
    })}
  </group>
);

// Plate of leftovers
export const Plate: React.FC<{ position: V3; rotation?: V3 }> = ({ position, rotation }) => (
  <group position={position} rotation={rotation}>
    <mesh>
      <cylinderGeometry args={[0.36, 0.3, 0.05, 28]} />
      <Mat c="#f1f1ea" r={0.4} />
    </mesh>
    {[
      [0.08, 0.05, "#b5793c", 0.09],
      [-0.12, -0.04, "#7c9a3a", 0.06],
      [0.02, -0.12, "#d6b26a", 0.07],
      [-0.06, 0.12, "#9a4d33", 0.05],
    ].map(([x, z, c, r], i) => (
      <mesh key={i} position={[x as number, 0.05, z as number]} scale={[1, 0.5, 1]}>
        <sphereGeometry args={[r as number, 10, 8]} />
        <Mat c={c as string} />
      </mesh>
    ))}
  </group>
);

// Tiny rented room at night, rain on the window
export const RoomSet: React.FC<{ frame: number; warm?: number }> = ({ frame, warm = 0 }) => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <Mat c="#3a4048" r={0.95} />
    </mesh>
    <mesh position={[0, 3, -2]}>
      <planeGeometry args={[20, 8]} />
      <Mat c="#4b5b66" />
    </mesh>
    <mesh position={[-3, 3, 0]} rotation={[0, Math.PI / 2, 0]}>
      <planeGeometry args={[20, 8]} />
      <Mat c="#44525c" />
    </mesh>
    {/* window: dark night outside + streetlight */}
    <group position={[0.9, 2.9, -1.96]}>
      <RBox size={[1.9, 1.7, 0.08]} color="#0f1a2a" e="#0b1830" ei={1} r={0.04} />
      <Glow position={[0.45, 0.35, 0.05]} size={1.4} color="#ffb766" opacity={0.85} />
      <RBox size={[2.1, 0.12, 0.2]} position={[0, -0.9, 0.05]} color="#9aa3a8" r={0.03} />
      <RBox size={[0.07, 1.7, 0.12]} position={[0, 0, 0.04]} color="#9aa3a8" r={0.02} />
      <RBox size={[1.9, 0.07, 0.12]} position={[0, 0, 0.04]} color="#9aa3a8" r={0.02} />
      {/* rain streaks */}
      {Array.from({ length: 34 }).map((_, i) => {
        const x = ((i * 0.37) % 1.8) - 0.9;
        const sp = 0.8 + ((i * 7) % 5) * 0.12;
        const y = 0.85 - (((frame / 30) * sp * 1.3 + i * 0.173) % 1) * 1.7;
        return (
          <mesh key={i} position={[x, y, 0.07]}>
            <planeGeometry args={[0.012, 0.16]} />
            <meshBasicMaterial color="#cfe7ff" transparent opacity={0.45} toneMapped={false} />
          </mesh>
        );
      })}
    </group>
    <pointLight position={[1.4, 3.2, -1.4]} intensity={1.5 + warm * 5} distance={7} color="#ffb05e" />
    {/* thin mattress + crumpled blanket */}
    <RBox size={[2.6, 0.3, 1.5]} position={[-0.6, 0.15, -0.6]} color="#c9cdd0" r={0.12} />
    <RBox size={[1.2, 0.2, 1.4]} position={[-1.3, 0.38, -0.6]} rotation={[0, 0.2, 0.05]} color="#5c6f86" r={0.1} />
    {/* bare bulb, off */}
    <mesh position={[-0.4, 4.6, 0]}>
      <sphereGeometry args={[0.1, 10, 8]} />
      <Mat c="#888" />
    </mesh>
  </group>
);

// Bathroom with cracked mirror. Mirror is a window into a mirrored copy of the room.
export const BathroomSet: React.FC = () => (
  <group>
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[20, 20]} />
      <Mat c="#5d6a6f" />
    </mesh>
    {/* front wall with mirror opening: build as 4 panels around a hole x[-0.7,0.7] y[1.9,3.5] */}
    {[
      [[-5.35, 3, -1], [9.3, 8]],
      [[5.35, 3, -1], [9.3, 8]],
      [[0, 0.95, -1], [1.4, 1.9]],
      [[0, 5.25, -1], [1.4, 3.5]],
    ].map(([p, s], i) => (
      <TileWall key={i} position={p as V3} size={s as [number, number]} base="#9fb5b4" line="#7d9291" />
    ))}
    {/* frame */}
    <RBox size={[1.6, 0.1, 0.1]} position={[0, 3.52, -0.98]} color="#c5ccce" r={0.03} metal={0.6} rough={0.3} />
    <RBox size={[1.6, 0.1, 0.1]} position={[0, 1.88, -0.98]} color="#c5ccce" r={0.03} metal={0.6} rough={0.3} />
    <RBox size={[0.1, 1.74, 0.1]} position={[-0.75, 2.7, -0.98]} color="#c5ccce" r={0.03} metal={0.6} rough={0.3} />
    <RBox size={[0.1, 1.74, 0.1]} position={[0.75, 2.7, -0.98]} color="#c5ccce" r={0.03} metal={0.6} rough={0.3} />
    {/* glass tint + cracks */}
    <mesh position={[0, 2.7, -1.0]}>
      <planeGeometry args={[1.4, 1.6]} />
      <meshBasicMaterial color="#bfe6ea" transparent opacity={0.1} depthWrite={false} />
    </mesh>
    {[
      [0.35, 0.3, 0.5, 0.6],
      [0.35, 0.3, -0.4, 0.45],
      [0.35, 0.3, 0.2, -0.55],
      [0.35, 0.3, 0.66, -0.1],
      [0.35, 0.3, -0.1, 0.78],
    ].map(([x0, y0, x1, y1], i) => {
      const len = Math.hypot(x1 - x0, y1 - y0);
      return (
        <mesh key={i} position={[(x0 + x1) / 2, 2.7 + (y0 + y1) / 2, -0.99]} rotation={[0, 0, Math.atan2(y1 - y0, x1 - x0)]}>
          <planeGeometry args={[len, 0.012]} />
          <meshBasicMaterial color="#f4ffff" transparent opacity={0.8} toneMapped={false} />
        </mesh>
      );
    })}
    {/* mirrored room behind glass */}
    <TileWall position={[0, 3, -4.5]} size={[12, 8]} base="#8fa5a4" line="#71868a" />
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, -2.5]}>
      <planeGeometry args={[12, 3]} />
      <Mat c="#55636a" />
    </mesh>
    {/* sink */}
    <RBox size={[1.3, 0.25, 0.7]} position={[0, 1.45, -0.62]} color="#e7ecea" r={0.1} />
    <RBox size={[0.3, 1.35, 0.3]} position={[0, 0.68, -0.75]} color="#e0e6e4" r={0.08} />
    <mesh position={[0, 4.3, 0.5]}>
      <sphereGeometry args={[0.13, 10, 8]} />
      <meshBasicMaterial color="#e6f7ff" toneMapped={false} />
    </mesh>
    <pointLight position={[0, 4.0, 0.6]} intensity={4} distance={8} color="#d4ecf2" />
    <pointLight position={[0, 4.0, -2.6]} intensity={3} distance={6} color="#d4ecf2" />
  </group>
);

// Country world: road from near-right (city) curving to the house far-left (home)
export const ROAD_PTS: [number, number][] = [
  [30, 30],
  [14, 12],
  [6, 2],
  [0, -6],
  [-6, -16],
  [-12, -28],
  [-16, -40],
];
export const HOUSE_POS: V3 = [-19, 0, -46];
export const CountryWorld: React.FC<{ sky: [string, string, string]; sun: V3; sunColor?: string; grass?: string; houseGlow?: number }> = ({
  sky,
  sun,
  sunColor = "#ffd08a",
  grass = "#a39150",
  houseGlow = 1,
}) => (
  <group>
    <Sky top={sky[0]} mid={sky[1]} horizon={sky[2]} />
    <Glow position={sun} size={40} color={sunColor} opacity={0.9} />
    <mesh position={sun}>
      <sphereGeometry args={[4, 20, 12]} />
      <meshBasicMaterial color="#fff1c6" toneMapped={false} fog={false} />
    </mesh>
    <Ground color={grass} />
    <Hills color="#8e8046" color2="#7a6a4a" />
    <Road points={ROAD_PTS} />
    <House position={HOUSE_POS} rotation={[0, 0.55, 0]} glow={houseGlow} />
    <Tree position={[-25, 0, -42]} s={1.6} />
    <Tree position={[-13, 0, -50]} s={1.3} />
    <Tree position={[10, 0, -20]} s={1.4} leaf="#7d8a3a" />
    <Tree position={[-14, 0, -8]} s={1.2} leaf="#7d8a3a" />
    <Tree position={[20, 0, 2]} s={1.5} leaf="#6a7a36" />
    <Fence from={[9, 10]} to={[-3, -10]} n={9} />
    <Fence from={[-5, -9]} to={[-14, -32]} n={8} />
    {/* grass tufts */}
    {Array.from({ length: 70 }).map((_, i) => {
      const x = ((i * 53) % 60) - 30;
      const z = ((i * 37) % 70) - 50;
      return (
        <mesh key={i} position={[x, 0.15, z]} scale={[0.5, 0.3, 0.5]}>
          <sphereGeometry args={[0.6, 8, 6]} />
          <Mat c={i % 3 ? "#8d8a44" : "#9c9a50"} r={1} />
        </mesh>
      );
    })}
  </group>
);

// Point on the road curve (t in 0..1) and its heading
export const roadAt = (t: number) => {
  const curve = new THREE.CatmullRomCurve3(ROAD_PTS.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  const p = curve.getPoint(t);
  const tan = curve.getTangent(t);
  return { p: [p.x, 0, p.z] as V3, heading: Math.atan2(tan.x, tan.z) };
};
