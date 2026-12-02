// One component per planned shot. Each receives local frame f, shot length d,
// and a helper to convert a spoken word into a local frame.
import React from "react";
import * as THREE from "three";
import { Easing, interpolate } from "remotion";
import { Daniel, Father, Extra, E, Expr, walkPose, runPose, Pose } from "./Characters";
import {
  Cam,
  Lights,
  KitchenSet,
  Envelope,
  ClubSet,
  BackKitchenSet,
  Plate,
  RoomSet,
  BathroomSet,
  CountryWorld,
  roadAt,
  HOUSE_POS,
  Blob,
  Glow,
  RBox,
  V3,
} from "./Sets";

export type ShotProps = { f: number; d: number; w: (line: string, word: string) => number; talk: (line: string, from?: string) => number };

const ez = Easing.inOut(Easing.cubic);
const lp = (f: number, a: number, b: number, x: number, y: number, easing = ez) =>
  interpolate(f, [a, b], [x, y], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing });
const mix = (a: V3, b: V3, t: number): V3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const pick = (f: number, at: number, a: Expr, b: Expr) => (f < at ? a : b);
// Head centre for a character placed at base (seated lowers it)
const headOf = (base: V3, who: "d" | "f", sit = 0): V3 => [base[0], base[1] + (who === "d" ? 2.54 : 2.384) - 0.45 * sit, base[2]];
// Camera in front of a face: yaw = character facing, off = orbit around the face
const faceCam = (head: V3, yaw: number, dist: number, off = 0, dy = 0.05, lookDy = -0.18): { pos: V3; look: V3 } => {
  const a = yaw + off;
  return { pos: [head[0] + Math.sin(a) * dist, head[1] + dy, head[2] + Math.cos(a) * dist], look: [head[0], head[1] + lookDy, head[2]] };
};

// House-local -> world (house is rotated 0.55 rad about Y)
const HR = 0.55;
const H = (x: number, y: number, z: number): V3 => [
  HOUSE_POS[0] + x * Math.cos(HR) + z * Math.sin(HR),
  y,
  HOUSE_POS[2] - x * Math.sin(HR) + z * Math.cos(HR),
];

const DUSK: [string, string, string] = ["#4d4a7a", "#e9875a", "#ffc58a"];
const GOLD: [string, string, string] = ["#7a6a9a", "#f4a25e", "#ffd796"];
const SUNSET: [string, string, string] = ["#3f3f6e", "#e07a52", "#ffbe7a"];

// ---------------------------------------------------------------------------
// 1-2: Kitchen (home, warm). Father seated screen-left, Daniel screen-right.
// ---------------------------------------------------------------------------
const FATHER_SEAT: V3 = [-1.65, 0, 0];
const DANIEL_SEAT: V3 = [1.65, 0, 0];

export const Sh01a: React.FC<ShotProps> = ({ f, d }) => {
  const reach = lp(f, 0, 30, 0, 1);
  const t = f / d;
  return (
    <>
      <Cam pos={mix([3.5, 3.05, 1.55], [3.25, 2.95, 1.4], t)} look={[-0.9, 1.45, -0.15]} fov={38} bg="#2a1a10" />
      <Lights mode="warm" />
      <KitchenSet />
      <Father frame={f} position={FATHER_SEAT} rotation={[0, Math.PI / 2, 0]} pose={{ sit: 1, armL: [-0.9, 0, 0], armR: [-0.9, 0, 0], elbowL: -0.6, elbowR: -0.6 }} expr={E.neutral} />
      <Daniel
        frame={f}
        position={DANIEL_SEAT}
        rotation={[0, -Math.PI / 2, 0]}
        pose={{ sit: 1, armR: [-0.6 - 0.75 * reach, 0, 0.1], elbowR: -0.2 * reach, armL: [-0.8, 0, 0], elbowL: -0.7, headTilt: [0.1, 0, 0] }}
        expr={E.reaching}
      />
    </>
  );
};

export const Sh01b: React.FC<ShotProps> = ({ f, d, w }) => {
  const swap = w("s01", "alive") - 6;
  const t = f / d;
  return (
    <>
      <Cam {...faceCam(headOf(FATHER_SEAT, "f", 1), Math.PI / 2 - 0.3, 5.0 - t * 0.4, 0.12, 0.1, -0.3)} fov={30} bg="#2a1a10" />
      <Lights mode="warm" intensity={lp(f, swap, swap + 20, 1, 0.8)} />
      <KitchenSet dim={lp(f, swap, swap + 25, 1, 0.75)} />
      <Father
        frame={f}
        position={FATHER_SEAT}
        rotation={[0, Math.PI / 2 - 0.3, 0]}
        pose={{ sit: 1, armL: [-0.9, 0, 0], armR: [-0.9, 0, 0], elbowL: -0.6, elbowR: -0.6, headTilt: [f > swap ? 0.08 : 0, 0, 0] }}
        expr={pick(f, swap, E.warm, E.hurt)}
      />
    </>
  );
};

// Insert: father's hand slides the envelope across (top-down)
export const Sh02a: React.FC<ShotProps> = ({ f, d }) => {
  const x = lp(f, 0, d - 4, -0.75, 0.35, Easing.out(Easing.cubic));
  return (
    <>
      <Cam pos={[x * 0.6 + 0.05, 3.9, 0.0]} look={[x * 0.6 + 0.05, 1.0, 0.0001]} up={[0, 0, -1]} fov={34} bg="#2a1a10" />
      <Lights mode="warm" />
      <pointLight position={[0, 2.4, 0.3]} intensity={4} distance={5} color="#ffc27a" />
      <KitchenSet noLamp />
      <Envelope position={[x, 1.1, 0.05]} rotation={[0, 0.08, 0]} />
      {/* father's sleeve + hand */}
      <group position={[x - 0.42, 1.14, 0.12]}>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.55, 0, 0]}>
          <capsuleGeometry args={[0.13, 0.9, 6, 12]} />
          <meshStandardMaterial color="#22315a" roughness={0.95} />
        </mesh>
        <mesh position={[0.05, 0, 0]} scale={[1.2, 0.6, 1]}>
          <sphereGeometry args={[0.13, 16, 12]} />
          <meshStandardMaterial color="#f2b98d" roughness={0.7} />
        </mesh>
      </group>
      {/* Daniel's waiting hand (right) */}
      <group position={[0.95, 1.13, -0.05]}>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[0.55, 0, 0]}>
          <capsuleGeometry args={[0.11, 0.9, 6, 12]} />
          <meshStandardMaterial color="#d9a01e" roughness={0.95} />
        </mesh>
        <mesh scale={[1.2, 0.55, 1]}>
          <sphereGeometry args={[0.11, 16, 12]} />
          <meshStandardMaterial color="#f2b98d" roughness={0.7} />
        </mesh>
      </group>
    </>
  );
};

export const Sh02b: React.FC<ShotProps> = ({ f, d }) => {
  const t = lp(f, 0, d, 0, 1, Easing.out(Easing.quad));
  return (
    <>
      <Cam {...faceCam(headOf(DANIEL_SEAT, "d", 1), -Math.PI / 2 + 0.75, 4.8 - t * 0.6, 0.12, 0.05, -0.4)} fov={32} bg="#2a1a10" />
      <Lights mode="warm" />
      <pointLight position={[3.5, 2.6, 1.5]} intensity={5} distance={6} color="#7fc0d6" />
      <KitchenSet />
      <Daniel
        frame={f}
        position={DANIEL_SEAT}
        rotation={[0, -Math.PI / 2 + 0.75, 0]}
        pose={{ sit: 1, armR: [-1.1, 0, 0.2], elbowR: -1.4, armL: [-0.7, 0, -0.1], elbowL: -0.6, headTilt: [0, 0, -0.08] }}
        expr={E.cocky}
      />
      <group position={[1.2, 1.55, 0.5]} rotation={[1.3, 0.5, 0.2]} scale={0.6}>
        <Envelope position={[0, 0, 0]} />
      </group>
    </>
  );
};

// ---------------------------------------------------------------------------
// 3: Club (city, cold)
// ---------------------------------------------------------------------------
const clubCam = (f: number, d: number, push = 0): { pos: V3; look: V3 } => {
  const t = f / d;
  return { pos: [-0.4 + t * 0.5, 2.3, 4.7 - push * t], look: [0, 1.8, 0] };
};
export const Sh03a: React.FC<ShotProps> = ({ f, d }) => {
  const c = clubCam(f, d);
  const clink = lp(f, 6, 22, 0, 1, Easing.out(Easing.back(1.4)));
  const toast: Pose = { sit: 1, armR: [-1.5 - 0.9 * clink, 0, 0.15], elbowR: -0.5, armL: [-0.6, 0, -0.1], elbowL: -0.5 };
  const glass = (
    <mesh>
      <cylinderGeometry args={[0.07, 0.055, 0.22, 12]} />
      <meshStandardMaterial color="#bde8f0" transparent opacity={0.6} />
    </mesh>
  );
  return (
    <>
      <Cam pos={c.pos} look={c.look} fov={44} bg="#0d0b14" />
      <Lights mode="club" intensity={1.7} />
      <ClubSet frame={f} />
      <Extra frame={f} top="#b04a6a" hair="#d9b36a" position={[-0.8, 0, -0.45]} rotation={[0, 0.3, 0]} pose={{ ...toast, armR: [-2.0 - 0.6 * clink, 0, 0.4] }} expr={E.fun} />
      <Extra frame={f + 9} top="#4a6ab0" hair="#1c1c22" position={[0.8, 0, -0.45]} rotation={[0, -0.3, 0]} pose={{ ...toast, armL: [-2.0 - 0.6 * clink, 0, -0.4], armR: [-0.4, 0, 0.1] }} expr={E.fun} />
      <Daniel frame={f} position={[0, 0, 0.05]} pose={toast} expr={E.fun} />
      <group position={[0.42, 2.25 + 0.4 * clink, 0.75]}>{glass}</group>
    </>
  );
};
export const Sh03b: React.FC<ShotProps> = ({ f, d }) => {
  const c = clubCam(f, d, 0.6);
  return (
    <>
      <Cam pos={c.pos} look={c.look} fov={44} bg="#0d0b14" />
      <Lights mode="club" intensity={1.3} />
      <ClubSet frame={f} empty />
      <Daniel frame={f} position={[0, 0, 0.05]} pose={{ sit: 1, armL: [-0.5, 0, -0.05], armR: [-0.5, 0, 0.05], elbowL: -0.6, elbowR: -0.6, headTilt: [0.15, 0, 0] }} expr={E.lost} />
    </>
  );
};
export const Sh03c: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  return (
    <>
      <Cam {...faceCam(headOf([0, 0, 0.05], "d", 1), 0, 4.6 - t * 0.3, 0.15, -0.2, -0.4)} fov={30} bg="#0d0b14" />
      <Lights mode="club" intensity={1.2} />
      <ClubSet frame={f} empty />
      <Daniel frame={f} position={[0, 0, 0.05]} pose={{ sit: 1, armL: [-0.9, 0, 0.2], armR: [-0.9, 0, -0.2], elbowL: -1.3, elbowR: -1.3, headTilt: [0.42, 0, 0] }} expr={{ ...E.lost, look: [0, -1] }} />
      {/* phone with glowing blank screen */}
      <group position={[0, 1.52, 0.72]} rotation={[-0.9, 0, 0]}>
        <RBox size={[0.24, 0.42, 0.03]} color="#111" r={0.03} />
        <mesh position={[0, 0, 0.018]}>
          <planeGeometry args={[0.2, 0.37]} />
          <meshBasicMaterial color="#9ff0ea" toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[0, 1.7, 0.85]} intensity={2.2} distance={1.6} color="#8ff0e6" />
    </>
  );
};

// ---------------------------------------------------------------------------
// 4: Back kitchen (cold). Daniel faces screen-right at the sink.
// ---------------------------------------------------------------------------
export const Sh04a: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  const scrub = Math.sin(f * 0.9);
  return (
    <>
      <Cam pos={[0.9 - t * 0.7, 2.4, 4.6]} look={[0.6 - t * 0.3, 1.8, -0.5]} fov={40} bg="#1b2326" />
      <Lights mode="cold" />
      <BackKitchenSet frame={f} />
      <Daniel
        frame={f}
        dirty
        position={[-0.25, 0, -0.55]}
        rotation={[0, Math.PI / 2 - 0.75, 0]}
        pose={{ armR: [-1.0 + scrub * 0.15, 0.2, 0.15], elbowR: -0.9 - scrub * 0.2, armL: [-1.1, 0, -0.1], elbowL: -0.8, lean: 0.12, headTilt: [0.25, 0, 0] }}
        expr={E.tired}
      />
      <Blob position={[-0.25, 0.01, -0.55]} />
    </>
  );
};
export const Sh04b: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  const bite = Math.max(0, Math.sin(f * 0.22));
  return (
    <>
      <Cam {...faceCam(headOf([0, 0, 0], "d"), 0, 5.0 - t * 0.4, 0.18, -0.1, -0.5)} fov={32} bg="#1b2326" />
      <Lights mode="cold" />
      <BackKitchenSet frame={f} />
      <Daniel
        frame={f}
        dirty
        position={[0, 0, 0]}
        pose={{ armL: [-1.1, 0, -0.2], elbowL: -0.9, armR: [-1.6 - bite * 0.3, 0, 0.35], elbowR: -1.7, headTilt: [0.22, 0, 0] }}
        expr={{ ...E.ashamed, mouth: bite > 0.6 ? "o" : "frown" }}
      />
      <Plate position={[-0.15, 1.6, 0.62]} rotation={[0.35, 0, 0]} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 5: Rented room, night, rain. Realization.
// ---------------------------------------------------------------------------
export const Sh05a: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  return (
    <>
      <Cam pos={mix([2.2, 2.6, 5.4], [1.7, 2.45, 4.4], t)} look={[-0.3, 1.5, -0.6]} fov={40} bg="#0c1119" />
      <Lights mode="night" intensity={1.3} />
      <pointLight position={[1.5, 2.2, 2.5]} intensity={2.5} distance={7} color="#7fa6d6" />
      <RoomSet frame={f} />
      <Daniel frame={f} dirty position={[-0.5, -0.32, -0.4]} rotation={[0, 0.25, 0]} pose={{ sit: 1, kneeL: 0.6, kneeR: 0.7, armL: [-0.7, 0, 0.1], armR: [-0.7, 0, -0.1], elbowL: -0.8, elbowR: -0.8, headTilt: [0.3, 0, 0] }} expr={E.tired} />
    </>
  );
};
export const Sh05b: React.FC<ShotProps> = ({ f, d, w }) => {
  const t = f / d;
  const swap = w("s05", "workers") - 4;
  const warm = lp(f, swap, swap + 30, 0, 1);
  return (
    <>
      <Cam {...faceCam(headOf([-0.5, -0.32, -0.4], "d", 1), 0.1, 5.0 - t * 0.9, 0.12, 0.05, -0.3)} fov={30} bg="#0c1119" />
      <Lights mode="night" intensity={1.3} />
      <pointLight position={[0.5, 2.0, 2.0]} intensity={2} distance={6} color="#7fa6d6" />
      <RoomSet frame={f} warm={warm} />
      <pointLight position={[0.6, 2.4, 0.4]} intensity={warm * 3.5} distance={3} color="#ffb45e" />
      <Daniel
        frame={f}
        dirty
        position={[-0.5, -0.32, -0.4]}
        rotation={[0, 0.1, 0]}
        pose={{ sit: 1, kneeL: 0.6, kneeR: 0.7, armL: [-0.7, 0, 0.1], armR: [-0.7, 0, -0.1], elbowL: -0.8, elbowR: -0.8, headTilt: [f < swap ? 0.25 : -0.05, 0, 0] }}
        expr={pick(f, swap, E.lost, E.realize)}
      />
    </>
  );
};

// ---------------------------------------------------------------------------
// 6: Mirror rehearsal
// ---------------------------------------------------------------------------
export const Sh06: React.FC<ShotProps> = ({ f, d, talk }) => {
  const t = f / d;
  const tk = talk("s06", "i'm");
  const expr: Expr = tk > 0 ? { ...E.ashamed, mouth: "talk", talk: tk, eyes: "down" } : E.ashamed;
  const pose: Pose = { armL: [-0.9, 0, 0.15], armR: [-0.9, 0, -0.15], elbowL: -0.5, elbowR: -0.5, headTilt: [0.18, 0, 0] };
  return (
    <>
      <Cam pos={mix([1.35, 2.95, 2.9], [1.15, 2.9, 2.5], t)} look={[-0.1, 2.6, -1.6]} fov={36} bg="#141c1f" />
      <Lights mode="cold" intensity={0.8} />
      <BathroomSet />
      {/* Daniel facing the mirror (back to camera) */}
      <Daniel frame={f} dirty position={[0, 0, 0.15]} rotation={[0, Math.PI, 0]} pose={pose} expr={expr} />
      {/* reflection: mirrored copy behind the glass */}
      <group position={[0, 0, -2.15]} scale={[-1, 1, 1]}>
        <Daniel frame={f} dirty position={[0, 0, 0]} pose={pose} expr={expr} />
      </group>
    </>
  );
};

// ---------------------------------------------------------------------------
// 7: The long road at dusk, Daniel walking LEFT toward home
// ---------------------------------------------------------------------------
export const Sh07: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  const r = roadAt(0.62 + t * 0.02);
  return (
    <>
      <Cam pos={[12 - t * 1.6, 3.6, 16]} look={[0 - t * 1.2, 3.2, -22]} fov={44} fog={["#f0a876", 25, 120]} />
      <Lights mode="warm" />
      <CountryWorld sky={DUSK} sun={[-60, 9, -120]} />
      <Daniel frame={f} dirty position={r.p} rotation={[0, r.heading, 0]} pose={walkPose(f, 0.8, 0.4)} expr={E.tired} />
      <Blob position={[r.p[0], 0.03, r.p[2]]} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 8: From the porch, the father sees him
// ---------------------------------------------------------------------------
const FATHER_PORCH = H(1.2, 0.25, 3.95);
const toRoad = (() => {
  const target = roadAt(0.3).p;
  return Math.atan2(target[0] - FATHER_PORCH[0], target[2] - FATHER_PORCH[2]);
})();
export const Sh08a: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  const stand = lp(f, 8, 34, 1, 0);
  const far = roadAt(0.22);
  const chair = H(1.2, 0.25, 3.8);
  return (
    <>
      <Cam pos={mix(H(0.45, 2.6, 0.4), H(0.5, 2.58, 0.8), t)} look={H(1.9, 1.6, 22)} fov={55} fog={["#f3ad7c", 30, 140]} />
      <Lights mode="warm" />
      <CountryWorld sky={DUSK} sun={[-80, 10, -60]} houseGlow={0} />
      {/* rocking chair */}
      <group position={chair} rotation={[0, toRoad, 0]}>
        <RBox size={[0.8, 0.1, 0.8]} position={[0, 0.62, 0]} color="#6e4429" r={0.04} />

      </group>
      <Father frame={f} position={FATHER_PORCH} rotation={[0, toRoad, 0]} pose={{ sit: stand, armL: [-0.4 * stand, 0, -0.1], armR: [-0.4 * stand, 0, 0.1] }} expr={E.neutral} />
      <Daniel frame={f} dirty position={far.p} rotation={[0, far.heading, 0]} pose={walkPose(f, 0.8, 0.4)} expr={E.tired} />
    </>
  );
};
export const Sh08b: React.FC<ShotProps> = ({ f, d, w }) => {
  const t = f / d;
  const saw = w("s08", "saw");
  const head = headOf(FATHER_PORCH, "f");
  const fwd: V3 = [Math.sin(toRoad), 0, Math.cos(toRoad)];
  return (
    <>
      <Cam {...faceCam(head, toRoad, 5.0 - t * 0.5, 0.2, 0.05, -0.3)} fov={30} fog={["#f3ad7c", 30, 140]} />
      <Lights mode="warm" />
      <directionalLight position={[FATHER_PORCH[0] + fwd[0] * 10, 6, FATHER_PORCH[2] + fwd[2] * 10]} intensity={1.2} color="#ffb070" />
      <CountryWorld sky={DUSK} sun={[-80, 10, -60]} />
      <Father frame={f} position={FATHER_PORCH} rotation={[0, toRoad, 0]} pose={{ headTilt: [-0.05, 0, 0] }} expr={pick(f, saw + 3, E.squint, E.hope)} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 9: HERO. The father runs (left -> right), cardigan flapping.
// ---------------------------------------------------------------------------
export const Sh09: React.FC<ShotProps> = ({ f, d }) => {
  const x = -3 + f * 0.13;
  const pose = runPose(f);
  const flap = 0.55 + 0.35 * Math.sin(f * 0.7);
  return (
    <>
      <Cam pos={[x + 1.0, 1.35, 4.6]} look={[x + 0.3, 2.0, 0]} fov={42} fog={["#f6b27c", 20, 110]} />
      <Lights mode="golden" />
      <group>
        {/* local running stage: road along X */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
          <planeGeometry args={[400, 400]} />
          <meshStandardMaterial color="#a39150" roughness={1} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
          <planeGeometry args={[400, 2.6]} />
          <meshStandardMaterial color="#b59a72" roughness={1} />
        </mesh>
        <CountrySky />
        {Array.from({ length: 30 }).map((_, i) => (
          <RBox key={i} size={[0.14, 1.1, 0.14]} position={[-10 + i * 2.2, 0.55, -2.2]} color="#7a5638" r={0.04} />
        ))}
        <mesh position={[0, 0.85, -2.2]}>
          <boxGeometry args={[80, 0.07, 0.05]} />
          <meshStandardMaterial color="#86603f" />
        </mesh>
        {Array.from({ length: 40 }).map((_, i) => (
          <mesh key={i} position={[-12 + ((i * 2.7) % 60), 0.15, 2.2 + ((i * 1.3) % 3)]} scale={[0.5, 0.3, 0.5]}>
            <sphereGeometry args={[0.6, 8, 6]} />
            <meshStandardMaterial color="#9c9a50" roughness={1} />
          </mesh>
        ))}
        {/* dust puffs behind */}
        {Array.from({ length: 8 }).map((_, i) => {
          const age = ((f + i * 4) % 32) / 32;
          const px = x - 0.4 - age * 1.6 - (i % 2) * 0.3;
          return (
            <mesh key={i} position={[px, 0.18 + age * 0.4, (i % 3) * 0.2 - 0.2]} scale={0.15 + age * 0.35}>
              <sphereGeometry args={[1, 10, 8]} />
              <meshBasicMaterial color="#e8cf9e" transparent opacity={0.4 * (1 - age)} depthWrite={false} />
            </mesh>
          );
        })}
        <Father frame={f} position={[x, 0, 0]} rotation={[0, Math.PI / 2 - 0.55, 0]} pose={pose} flap={flap} expr={{ eyes: "wide", mouth: "open", brow: 0.8, browY: 0.05 }} />
        <Blob position={[x, 0.03, 0]} size={1.6} />
      </group>
    </>
  );
};
const CountrySky: React.FC = () => (
  <>
    <mesh position={[0, 0, -60]}>
      <planeGeometry args={[1, 1]} />
      <meshBasicMaterial visible={false} />
    </mesh>
    <SkyLocal />
  </>
);
const SkyLocal: React.FC = () => {
  // reuse the global sky colors with a low sun to the right (toward the son)
  return (
    <>
      <mesh>
        <sphereGeometry args={[180, 24, 12]} />
        <meshBasicMaterial color="#f3a466" side={THREE.BackSide} fog={false} />
      </mesh>
      <Glow position={[80, 12, -100]} size={60} color="#ffd08a" opacity={0.9} />
      {[
        [-40, -70, 30, 6],
        [30, -80, 40, 9],
        [90, -75, 35, 7],
      ].map(([x, z, r, h], i) => (
        <mesh key={i} position={[x, -1, z]} scale={[1, h / r, 1]}>
          <sphereGeometry args={[r, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshStandardMaterial color="#8a7a4a" roughness={1} />
        </mesh>
      ))}
    </>
  );
};

// ---------------------------------------------------------------------------
// 10: HERO. The embrace. Father screen-left, Daniel screen-right.
// ---------------------------------------------------------------------------
const EmbraceStage: React.FC<{ f: number; danielExpr: Expr; fatherExpr: Expr; sway: number }> = ({ f, danielExpr, fatherExpr, sway }) => (
  <group rotation={[0, sway, 0]}>
    <Father
      frame={f}
      position={[-0.42, 0, 0]}
      rotation={[0, Math.PI / 2 - 0.95, 0]}
      pose={{ armL: [-1.35, 0, -0.55], armR: [-1.45, 0, 0.75], elbowL: -1.1, elbowR: -1.3, headTilt: [0, 0.15, 0.12] }}
      expr={fatherExpr}
    />
    <Daniel
      frame={f}
      dirty
      position={[0.44, 0, -0.08]}
      rotation={[0, -Math.PI / 2 + 0.95, 0]}
      pose={{ armL: [-1.3, 0, -0.6], armR: [-1.2, 0, 0.5], elbowL: -1.2, elbowR: -1.0, headTilt: [0.05, -0.1, -0.1] }}
      expr={danielExpr}
    />
  </group>
);
export const Sh10: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  const breakAt = Math.round(d * 0.45);
  return (
    <>
      <Cam pos={[0.05, 2.5, 4.6 - t * 0.6]} look={[0, 2.15, 0]} fov={36} fog={["#f6b27c", 20, 110]} />
      <Lights mode="golden" />
      <directionalLight position={[-3, 4, -6]} intensity={2.4} color="#ffcf8a" />
      <SkyLocal />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#a39150" roughness={1} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0.3]} position={[0, 0.02, 0]}>
        <planeGeometry args={[2.8, 400]} />
        <meshStandardMaterial color="#b59a72" roughness={1} />
      </mesh>
      <Glow position={[-1.5, 3.5, -12]} size={22} color="#ffcf7a" opacity={0.55} />
      <EmbraceStage
        f={f}
        sway={Math.sin(f * 0.08) * 0.04}
        danielExpr={pick(f, breakAt, { ...E.pleading, mouth: "open" }, E.crying)}
        fatherExpr={{ eyes: "closed", mouth: "smile", brow: 0.6, browY: 0.03 }}
      />
      <Blob position={[0, 0.03, 0]} size={2.4} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 11: Father close-up, tears of joy, golden light
// ---------------------------------------------------------------------------
export const Sh11: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  return (
    <>
      <Cam {...faceCam(headOf([-0.42, 0, 0], "f"), Math.PI / 2 - 0.95, 4.4 - t * 0.4, -0.55, 0.05, -0.25)} fov={28} fog={["#f6b27c", 20, 110]} />
      <Lights mode="golden" />
      <directionalLight position={[-3, 4, -6]} intensity={2.6} color="#ffcf8a" />
      <SkyLocal />
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial color="#a39150" roughness={1} />
      </mesh>
      {/* light rays */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-2.2, 3.4, -3]} rotation={[0, 0.3, -0.5 + i * 0.22 + Math.sin(f * 0.02 + i) * 0.03]}>
          <planeGeometry args={[0.35, 9]} />
          <meshBasicMaterial color="#ffd38a" transparent opacity={0.08} blending={THREE.AdditiveBlending} depthWrite={false} />
        </mesh>
      ))}
      <Glow position={[-2.6, 3.2, -4]} size={6} color="#ffcf7a" opacity={0.6} />
      <EmbraceStage f={f} sway={Math.sin(f * 0.06) * 0.025} danielExpr={E.crying} fatherExpr={E.joyTears} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 12: Walking home together (from behind), house screen-left
// ---------------------------------------------------------------------------
export const Sh12: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  const r = roadAt(0.86 + t * 0.03);
  const side: V3 = [Math.cos(r.heading), 0, -Math.sin(r.heading)];
  const fwd: V3 = [Math.sin(r.heading), 0, Math.cos(r.heading)];
  const at = (k: number, s: number, y: number): V3 => [r.p[0] + fwd[0] * k + side[0] * s, y, r.p[2] + fwd[2] * k + side[2] * s];
  const pw = walkPose(f, 0.75, 0.35);
  return (
    <>
      <Cam pos={at(-7 - t * 2.2, 0.8, 3.3 + t * 0.8)} look={at(8, -1.2, 3.6)} fov={44} fog={["#f3ad7c", 30, 140]} />
      <Lights mode="warm" />
      <CountryWorld sky={SUNSET} sun={[-90, 6, -80]} houseGlow={1.4} />
      <Father frame={f} position={at(0, -0.42, 0)} rotation={[0, r.heading, 0]} pose={{ ...pw, armL: [0, 0, -0.25], armR: [-0.2, 0, 1.25], elbowR: -0.4 }} />
      <Daniel frame={f + 7} dirty position={at(0, 0.42, 0)} rotation={[0, r.heading, 0]} pose={{ ...walkPose(f + 7, 0.75, 0.35), headTilt: [0, 0, -0.12] }} />
      <Blob position={at(0, 0, 0.03)} size={2.6} />
    </>
  );
};

// ---------------------------------------------------------------------------
// 13: The empty road at sunset
// ---------------------------------------------------------------------------
export const Sh13: React.FC<ShotProps> = ({ f, d }) => {
  const t = f / d;
  return (
    <>
      <Cam pos={[10 - t * 0.8, 2.6, 16]} look={[-8 - t * 0.5, 4.5, -30]} fov={46} fog={["#e9926a", 25, 130]} />
      <Lights mode="warm" intensity={0.85} />
      <CountryWorld sky={SUNSET} sun={[-55, 5, -110]} sunColor="#ffb070" houseGlow={1.5} />
    </>
  );
};

export const SHOTS: Record<string, React.FC<ShotProps>> = {
  sh01a: Sh01a,
  sh01b: Sh01b,
  sh02a: Sh02a,
  sh02b: Sh02b,
  sh03a: Sh03a,
  sh03b: Sh03b,
  sh03c: Sh03c,
  sh04a: Sh04a,
  sh04b: Sh04b,
  sh05a: Sh05a,
  sh05b: Sh05b,
  sh06: Sh06,
  sh07: Sh07,
  sh08a: Sh08a,
  sh08b: Sh08b,
  sh09: Sh09,
  sh10: Sh10,
  sh11: Sh11,
  sh12: Sh12,
  sh13: Sh13,
};
