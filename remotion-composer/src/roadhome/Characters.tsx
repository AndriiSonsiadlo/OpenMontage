// GoodSeed "The Road Home": procedural 3D characters with flat 2D faces.
// Bodies are soft rounded primitives; faces are flat shapes laid onto the head sphere.
import React, { useMemo } from "react";
import * as THREE from "three";

// ---------------------------------------------------------------------------
// Locked character palette (style pack)
// ---------------------------------------------------------------------------
export const COL = {
  skin: "#f2b98d",
  skinShade: "#e2a273",
  ink: "#1d1712",
  danielHair: "#4a2c1c",
  hoodie: "#d9a01e",
  hoodieDirty: "#a98536",
  jeans: "#26385c",
  sneaker: "#f4f1ea",
  fatherHair: "#bdb9b2",
  beard: "#cdc8bf",
  cardigan: "#2d4277",
  shirt: "#efe4cc",
  trousers: "#5b3b25",
  shoe: "#5a3420",
  tear: "#8fd4ff",
  mouthIn: "#7a2b26",
  tongue: "#d9645a",
};

// ---------------------------------------------------------------------------
// Expressions
// ---------------------------------------------------------------------------
export type Eyes = "dot" | "wide" | "closed" | "happy" | "down" | "squint";
export type Mouth = "smile" | "grin" | "frown" | "flat" | "open" | "o" | "talk" | "sob" | "smallSmile";
export type Expr = {
  eyes: Eyes;
  mouth: Mouth;
  brow: number; // -1 angry/inward-down, 0 neutral, +1 sad/worried (inner up)
  browY?: number; // raise
  tears?: number; // 0..1 progress of a tear track
  talk?: number; // 0..1 jaw open for talk mouth
  look?: [number, number]; // pupil offset
};
export const E = {
  neutral: { eyes: "dot", mouth: "smallSmile", brow: 0 } as Expr,
  warm: { eyes: "dot", mouth: "smile", brow: 0.2, browY: 0.02 } as Expr,
  hurt: { eyes: "dot", mouth: "frown", brow: 1, browY: 0.03 } as Expr,
  cocky: { eyes: "dot", mouth: "grin", brow: -0.5, browY: 0.02 } as Expr,
  reaching: { eyes: "dot", mouth: "flat", brow: -0.2 } as Expr,
  fun: { eyes: "happy", mouth: "grin", brow: 0.1, browY: 0.03 } as Expr,
  lost: { eyes: "dot", mouth: "flat", brow: 0.7 } as Expr,
  ashamed: { eyes: "down", mouth: "frown", brow: 0.9 } as Expr,
  realize: { eyes: "wide", mouth: "o", brow: 0.4, browY: 0.06 } as Expr,
  squint: { eyes: "squint", mouth: "flat", brow: -0.3 } as Expr,
  hope: { eyes: "wide", mouth: "o", brow: 0.6, browY: 0.07 } as Expr,
  pleading: { eyes: "dot", mouth: "open", brow: 1, browY: 0.04 } as Expr,
  crying: { eyes: "closed", mouth: "sob", brow: 1, browY: 0.03, tears: 1 } as Expr,
  joyTears: { eyes: "happy", mouth: "smile", brow: 0.8, browY: 0.04, tears: 1 } as Expr,
  tired: { eyes: "down", mouth: "flat", brow: 0.5 } as Expr,
};

// Place a flat feature on the sphere surface at angles (u = yaw, v = pitch).
const OnHead: React.FC<{ r: number; u: number; v: number; children: React.ReactNode; roll?: number }> = ({
  r,
  u,
  v,
  children,
  roll = 0,
}) => {
  const pos: [number, number, number] = [r * Math.sin(u) * Math.cos(v), r * Math.sin(v), r * Math.cos(u) * Math.cos(v)];
  return (
    <group position={pos} rotation={[-v, u, roll]}>
      {children}
    </group>
  );
};

const flat = (color: string) => <meshBasicMaterial color={color} side={THREE.DoubleSide} toneMapped={false} />;

// Arc stroke (used for brows, mouths, closed eyes). bend > 0 = smile shape (ends up).
const Arc: React.FC<{ w: number; bend: number; t: number; color?: string }> = ({ w, bend, t, color = COL.ink }) => {
  const geo = useMemo(() => {
    const curve = new THREE.QuadraticBezierCurve3(
      new THREE.Vector3(-w / 2, bend, 0),
      new THREE.Vector3(0, -bend, 0),
      new THREE.Vector3(w / 2, bend, 0),
    );
    return new THREE.TubeGeometry(curve, 20, t, 6, false);
  }, [w, bend, t]);
  return (
    <mesh geometry={geo} scale={[1, 1, 0.25]}>
      {flat(color)}
    </mesh>
  );
};

const Ellipse: React.FC<{ rx: number; ry: number; color: string; z?: number; y?: number; x?: number }> = ({
  rx,
  ry,
  color,
  z = 0,
  y = 0,
  x = 0,
}) => (
  <mesh position={[x, y, z]} scale={[rx, ry, 1]}>
    <circleGeometry args={[1, 32]} />
    {flat(color)}
  </mesh>
);

export const Face: React.FC<{ r: number; expr: Expr; blink?: boolean; frame: number; beardy?: boolean }> = ({
  r,
  expr,
  blink,
  frame,
  beardy,
}) => {
  const s = r; // feature scale
  const eyeV = 0.08;
  const eyeU = 0.3;
  const [lx, ly] = expr.look ?? [0, 0];
  const eye = (side: -1 | 1) => {
    const u = side * eyeU + lx * 0.05;
    const v = eyeV + ly * 0.05;
    let el: React.ReactNode;
    const mode = blink && (expr.eyes === "dot" || expr.eyes === "wide") ? "closed" : expr.eyes;
    switch (mode) {
      case "wide":
        el = (
          <>
            <Ellipse rx={s * 0.13} ry={s * 0.16} color="#ffffff" />
            <Ellipse rx={s * 0.075} ry={s * 0.09} color={COL.ink} z={0.002} />
          </>
        );
        break;
      case "closed":
        el = <Arc w={s * 0.2} bend={-s * 0.03} t={s * 0.018} />;
        break;
      case "happy":
        el = <Arc w={s * 0.2} bend={s * 0.045} t={s * 0.02} />;
        break;
      case "down":
        el = (
          <group position={[0, -s * 0.03, 0]}>
            <Ellipse rx={s * 0.075} ry={s * 0.05} color={COL.ink} />
          </group>
        );
        break;
      case "squint":
        el = <Ellipse rx={s * 0.08} ry={s * 0.025} color={COL.ink} />;
        break;
      default:
        el = <Ellipse rx={s * 0.065} ry={s * 0.085} color={COL.ink} />;
    }
    return (
      <OnHead key={side} r={r * 1.002} u={u} v={v}>
        {el}
      </OnHead>
    );
  };
  // Brows: inner end raised for sad (brow>0), lowered for angry (brow<0)
  const brow = (side: -1 | 1) => (
    <OnHead key={"b" + side} r={r * 1.003} u={side * 0.3} v={0.3 + (expr.browY ?? 0) * 3} roll={side * -expr.brow * 0.35}>
      <Arc w={s * 0.24} bend={s * 0.012} t={s * 0.022} />
    </OnHead>
  );
  const mouthV = beardy ? -0.36 : -0.27;
  let mouth: React.ReactNode;
  const talkOpen = expr.talk ?? 0;
  switch (expr.mouth) {
    case "smile":
      mouth = <Arc w={s * 0.42} bend={s * 0.06} t={s * 0.022} />;
      break;
    case "smallSmile":
      mouth = <Arc w={s * 0.26} bend={s * 0.03} t={s * 0.02} />;
      break;
    case "grin":
      mouth = (
        <group>
          <mesh scale={[s * 0.26, s * 0.14, 1]} position={[0, -s * 0.02, 0]}>
            <circleGeometry args={[1, 32, Math.PI, Math.PI]} />
            {flat(COL.ink)}
          </mesh>
          <mesh scale={[s * 0.22, s * 0.05, 1]} position={[0, -s * 0.025, 0.001]}>
            <circleGeometry args={[1, 32, Math.PI, Math.PI]} />
            {flat("#ffffff")}
          </mesh>
        </group>
      );
      break;
    case "frown":
      mouth = <Arc w={s * 0.3} bend={-s * 0.045} t={s * 0.02} />;
      break;
    case "flat":
      mouth = <Arc w={s * 0.24} bend={0} t={s * 0.02} />;
      break;
    case "o":
      mouth = (
        <>
          <Ellipse rx={s * 0.07} ry={s * 0.09} color={COL.ink} />
          <Ellipse rx={s * 0.05} ry={s * 0.065} color={COL.mouthIn} z={0.001} />
        </>
      );
      break;
    case "talk":
      mouth = (
        <>
          <Ellipse rx={s * 0.12} ry={s * (0.025 + talkOpen * 0.07)} color={COL.ink} />
          <Ellipse rx={s * 0.09} ry={s * (0.012 + talkOpen * 0.05)} color={COL.mouthIn} z={0.001} />
        </>
      );
      break;
    case "open":
      mouth = (
        <>
          <Ellipse rx={s * 0.14} ry={s * 0.11} color={COL.ink} />
          <Ellipse rx={s * 0.11} ry={s * 0.085} color={COL.mouthIn} z={0.001} />
          <Ellipse rx={s * 0.07} ry={s * 0.035} y={-s * 0.05} color={COL.tongue} z={0.002} />
        </>
      );
      break;
    case "sob":
      mouth = (
        <group>
          <mesh scale={[s * 0.2, s * 0.12, 1]} position={[0, -s * 0.05, 0]} rotation={[0, 0, Math.PI]}>
            <circleGeometry args={[1, 32, Math.PI, Math.PI]} />
            {flat(COL.ink)}
          </mesh>
          <mesh scale={[s * 0.15, s * 0.08, 1]} position={[0, -s * 0.06, 0.001]} rotation={[0, 0, Math.PI]}>
            <circleGeometry args={[1, 32, Math.PI, Math.PI]} />
            {flat(COL.mouthIn)}
          </mesh>
        </group>
      );
      break;
  }
  const tears = expr.tears ?? 0;
  const tear = (side: -1 | 1) => {
    const prog = ((frame / 30 + (side > 0 ? 0.4 : 0)) % 1.6) / 1.6; // repeating drip
    const v = eyeV - 0.12 - prog * 0.3;
    return (
      <OnHead key={"t" + side} r={r * 1.004} u={side * (eyeU + 0.04)} v={v}>
        <Ellipse rx={s * 0.035} ry={s * 0.055} color={COL.tear} />
        <OnHead r={0} u={0} v={0}>
          <mesh position={[0, s * 0.09, 0]} scale={[s * 0.02, s * 0.09, 1]}>
            <circleGeometry args={[1, 16]} />
            <meshBasicMaterial color={COL.tear} transparent opacity={0.55} toneMapped={false} />
          </mesh>
        </OnHead>
      </OnHead>
    );
  };
  return (
    <group>
      {eye(-1)}
      {eye(1)}
      {brow(-1)}
      {brow(1)}
      <OnHead r={r * (beardy ? 1.075 : 1.004)} u={0} v={mouthV}>
        {mouth}
      </OnHead>
      {tears > 0 && (
        <>
          {tear(-1)}
          {tear(1)}
        </>
      )}
    </group>
  );
};

// ---------------------------------------------------------------------------
// Rig
// ---------------------------------------------------------------------------
export type Pose = {
  // shoulder rotations (x = forward swing, z = out)
  armL?: [number, number, number];
  armR?: [number, number, number];
  elbowL?: number;
  elbowR?: number;
  legL?: number;
  legR?: number;
  kneeL?: number;
  kneeR?: number;
  lean?: number; // torso pitch forward
  headTilt?: [number, number, number];
  bob?: number;
  sit?: number; // 0 standing .. 1 seated
};

const Std: React.FC<{ color: string; rough?: number }> = ({ color, rough = 0.85 }) => (
  <meshStandardMaterial color={color} roughness={rough} metalness={0} />
);

const Limb: React.FC<{
  len: number;
  rad: number;
  color: string;
  rot?: [number, number, number];
  bend?: number;
  lower?: React.ReactNode;
  lowerColor?: string;
  end?: React.ReactNode;
}> = ({ len, rad, color, rot = [0, 0, 0], bend = 0, lowerColor, end }) => (
  <group rotation={rot}>
    <mesh position={[0, -len / 4, 0]}>
      <capsuleGeometry args={[rad, len / 2, 6, 14]} />
      <Std color={color} />
    </mesh>
    <group position={[0, -len / 2, 0]} rotation={[bend, 0, 0]}>
      <mesh position={[0, -len / 4, 0]}>
        <capsuleGeometry args={[rad * 0.92, len / 2, 6, 14]} />
        <Std color={lowerColor ?? color} />
      </mesh>
      <group position={[0, -len / 2 - rad * 0.4, 0]}>{end}</group>
    </group>
  </group>
);

const Hand: React.FC<{ r: number }> = ({ r }) => (
  <mesh scale={[1, 1.1, 0.85]}>
    <sphereGeometry args={[r, 16, 12]} />
    <Std color={COL.skin} />
  </mesh>
);

// Messy hair: deterministic clump of spheres on top/back of head
const MessyHair: React.FC<{ r: number; color?: string }> = ({ r, color = COL.danielHair }) => {
  const tufts = useMemo(() => {
    const out: { p: [number, number, number]; s: number; rz: number }[] = [];
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    for (let i = 0; i < 26; i++) {
      const th = rnd() * Math.PI * 2;
      const ph = 0.15 + rnd() * 0.75; // from top
      const front = Math.cos(th) > 0.55 && ph > 0.55; // keep forehead clear
      if (front) continue;
      const rr = r * (0.98 + rnd() * 0.08);
      out.push({
        p: [rr * Math.sin(ph) * Math.sin(th), rr * Math.cos(ph), rr * Math.sin(ph) * Math.cos(th)],
        s: r * (0.32 + rnd() * 0.18),
        rz: rnd() * 2,
      });
    }
    // fringe flicks over the forehead
    out.push({ p: [-r * 0.25, r * 0.78, r * 0.55], s: r * 0.3, rz: 0.5 });
    out.push({ p: [r * 0.12, r * 0.85, r * 0.5], s: r * 0.28, rz: -0.4 });
    out.push({ p: [r * 0.42, r * 0.7, r * 0.45], s: r * 0.24, rz: 1 });
    return out;
  }, [r]);
  return (
    <group>
      <mesh position={[0, r * 0.08, -r * 0.05]} scale={[1.04, 1.0, 1.04]}>
        <sphereGeometry args={[r, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.52]} />
        <Std color={color} />
      </mesh>
      {tufts.map((t, i) => (
        <mesh key={i} position={t.p} rotation={[0, 0, t.rz]} scale={[1, 0.75, 1]}>
          <sphereGeometry args={[t.s, 10, 8]} />
          <Std color={color} />
        </mesh>
      ))}
    </group>
  );
};

// Shared humanoid
const Body: React.FC<{
  who: "daniel" | "father";
  pose: Pose;
  expr: Expr;
  frame: number;
  dirty?: boolean;
  flap?: number;
  topOverride?: string;
  hairOverride?: string;
}> = ({ who, pose, expr, frame, dirty, flap = 0, topOverride, hairOverride }) => {
  const D = who === "daniel";
  const headR = D ? 0.42 : 0.44;
  const torsoW = D ? 0.36 : 0.47;
  const torsoH = D ? 0.55 : 0.5;
  const legLen = D ? 1.0 : 0.88;
  const top = topOverride ?? (D ? (dirty ? COL.hoodieDirty : COL.hoodie) : COL.cardigan);
  const bottom = D ? COL.jeans : COL.trousers;
  const shoe = D ? COL.sneaker : COL.shoe;
  const hipY = legLen + 0.12;
  const blink = frame % 97 < 4 || frame % 151 < 3;
  const sit = pose.sit ?? 0;
  const sitDrop = -0.45 * sit;
  return (
    <group position={[0, (pose.bob ?? 0) + sitDrop, 0]}>
      {/* legs */}
      {([-1, 1] as const).map((side) => (
        <group key={side} position={[side * torsoW * 0.42, hipY, 0]}>
          <Limb
            len={legLen}
            rad={D ? 0.12 : 0.15}
            color={bottom}
            rot={[(side < 0 ? pose.legL : pose.legR) ?? -1.5 * sit, 0, 0]}
            bend={(side < 0 ? pose.kneeL : pose.kneeR) ?? 1.5 * sit}
            end={
              <mesh position={[0, -0.02, 0.09]} scale={[1, 0.65, 1.55]}>
                <sphereGeometry args={[D ? 0.13 : 0.15, 16, 12]} />
                <Std color={shoe} rough={0.6} />
              </mesh>
            }
          />
        </group>
      ))}
      {/* torso */}
      <group position={[0, hipY, 0]} rotation={[pose.lean ?? 0, 0, 0]}>
        <mesh position={[0, torsoH / 2 + 0.12, 0]} scale={[1, 1, D ? 0.8 : 0.85]}>
          <capsuleGeometry args={[torsoW, torsoH, 8, 20]} />
          <Std color={top} rough={0.95} />
        </mesh>
        {D ? (
          <>
            {/* hood around neck + pocket + strings */}
            <mesh position={[0, torsoH + 0.38, -0.08]} rotation={[1.3, 0, 0]}>
              <torusGeometry args={[0.24, 0.09, 10, 24]} />
              <Std color={top} rough={0.95} />
            </mesh>
            <mesh position={[0, 0.22, torsoW * 0.8 - 0.01]} scale={[0.5, 0.17, 0.05]}>
              <boxGeometry args={[1, 1, 1]} />
              <Std color={dirty ? "#957431" : "#c48e17"} />
            </mesh>
            {[-0.07, 0.07].map((x) => (
              <mesh key={x} position={[x, torsoH + 0.05, torsoW * 0.8]}>
                <cylinderGeometry args={[0.012, 0.012, 0.22, 6]} />
                <Std color={dirty ? "#8e7232" : "#b98613"} />
              </mesh>
            ))}
            {dirty &&
              [
                [0.12, 0.45, 0.3],
                [-0.15, 0.2, 0.31],
                [0.2, 0.7, 0.24],
              ].map((p, i) => (
                <mesh key={i} position={p as [number, number, number]} scale={[0.09, 0.06, 0.02]}>
                  <sphereGeometry args={[1, 10, 8]} />
                  <Std color="#6e5a33" />
                </mesh>
              ))}
          </>
        ) : (
          <>
            {/* cream shirt V + collar + buttons + cardigan tails */}
            <mesh position={[0, torsoH + 0.08, torsoW * 0.85 + 0.012]} rotation={[0, 0, -Math.PI / 2]} scale={[0.3, 0.16, 1]}>
              <circleGeometry args={[1, 3]} />
              <meshStandardMaterial color={COL.shirt} side={THREE.DoubleSide} />
            </mesh>
            {[0.05, 0.24, 0.43].map((y) => (
              <mesh key={y} position={[0, y + 0.12, torsoW * 0.86]}>
                <sphereGeometry args={[0.028, 8, 6]} />
                <Std color="#6b4a2a" />
              </mesh>
            ))}
            {[-1, 1].map((side) => (
              <group key={side} position={[side * 0.24, 0.02, 0.18]} rotation={[-flap * (0.7 + side * 0.15), 0, side * flap * 0.3]}>
                <mesh position={[0, -0.12, 0]} scale={[0.26, 0.26, 0.06]}>
                  <boxGeometry args={[1, 1, 1]} />
                  <Std color={COL.cardigan} rough={0.95} />
                </mesh>
              </group>
            ))}
          </>
        )}
        {/* arms */}
        {([-1, 1] as const).map((side) => {
          const rot = (side < 0 ? pose.armL : pose.armR) ?? [0, 0, side * 0.12];
          return (
            <group key={side} position={[side * (torsoW + 0.07), torsoH + 0.18, 0]}>
              <Limb
                len={D ? 0.82 : 0.76}
                rad={D ? 0.11 : 0.13}
                color={top}
                rot={rot}
                bend={(side < 0 ? pose.elbowL : pose.elbowR) ?? -0.15}
                end={<Hand r={D ? 0.1 : 0.115} />}
              />
            </group>
          );
        })}
        {/* head */}
        <group position={[0, torsoH + 0.62 + headR * 0.6, 0]} rotation={pose.headTilt ?? [0, 0, 0]}>
          <mesh>
            <sphereGeometry args={[headR, 40, 30]} />
            <Std color={COL.skin} rough={0.7} />
          </mesh>
          {/* ears */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[side * headR * 0.98, -0.02, 0]} scale={[0.5, 1, 0.8]}>
              <sphereGeometry args={[headR * 0.2, 12, 10]} />
              <Std color={COL.skinShade} />
            </mesh>
          ))}
          {D ? (
            <MessyHair r={headR} color={hairOverride} />
          ) : (
            <>
              <mesh position={[0, headR * 0.1, -headR * 0.06]} scale={[1.05, 1, 1.05]}>
                <sphereGeometry args={[headR, 30, 20, 0, Math.PI * 2, 0, Math.PI * 0.42]} />
                <Std color={COL.fatherHair} />
              </mesh>
              {/* back/sides of hair */}
              <mesh position={[0, -headR * 0.05, -headR * 0.12]} scale={[1.05, 0.9, 0.95]}>
                <sphereGeometry args={[headR, 30, 20, Math.PI * 1.1, Math.PI * 0.8]} />
                <Std color={COL.fatherHair} />
              </mesh>
              {/* beard: lower front cap */}
              <mesh position={[0, -headR * 0.02, headR * 0.02]} scale={[1.05, 1.05, 1.05]}>
                <sphereGeometry args={[headR, 32, 24, Math.PI * 0.06, Math.PI * 0.88, Math.PI * 0.64, Math.PI * 0.3]} />
                <Std color={COL.beard} rough={1} />
              </mesh>
            </>
          )}
          <group position={[0, 0, 0]}>
            <Face r={D ? headR : headR * 1.04} expr={expr} blink={blink} frame={frame} beardy={!D} />
          </group>
        </group>
      </group>
    </group>
  );
};

export type CharProps = {
  pose?: Pose;
  expr?: Expr;
  frame: number;
  position?: [number, number, number];
  rotation?: [number, number, number];
  scale?: number;
  dirty?: boolean;
  flap?: number;
};
export const Daniel: React.FC<CharProps> = ({ pose = {}, expr = E.neutral, frame, position, rotation, scale = 1, dirty }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <Body who="daniel" pose={pose} expr={expr} frame={frame} dirty={dirty} />
  </group>
);
export const Father: React.FC<CharProps> = ({ pose = {}, expr = E.warm, frame, position, rotation, scale = 1, flap }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <Body who="father" pose={pose} expr={expr} frame={frame} flap={flap} />
  </group>
);

// Gait helpers ---------------------------------------------------------------
export const walkPose = (frame: number, speed = 1, amp = 0.45): Pose => {
  const p = (frame / 30) * Math.PI * 2 * 0.9 * speed;
  const s = Math.sin(p);
  return {
    legL: s * amp,
    legR: -s * amp,
    kneeL: Math.max(0, -Math.cos(p)) * 0.5,
    kneeR: Math.max(0, Math.cos(p)) * 0.5,
    armL: [-s * amp * 0.8, 0, -0.1],
    armR: [s * amp * 0.8, 0, 0.1],
    bob: Math.abs(Math.cos(p)) * 0.04,
  };
};
export const runPose = (frame: number): Pose => {
  const p = (frame / 30) * Math.PI * 2 * 1.7;
  const s = Math.sin(p);
  return {
    legL: s * 0.95 - 0.15,
    legR: -s * 0.95 - 0.15,
    kneeL: 0.3 + Math.max(0, -Math.cos(p)) * 1.2,
    kneeR: 0.3 + Math.max(0, Math.cos(p)) * 1.2,
    armL: [-s * 1.0, 0, -0.25],
    armR: [s * 1.0, 0, 0.25],
    elbowL: -1.2,
    elbowR: -1.2,
    lean: 0.28,
    bob: Math.abs(Math.cos(p)) * 0.12,
  };
};

// Background extra (club friends): same build as Daniel with a different top.
export const Extra: React.FC<CharProps & { top: string; hair?: string }> = ({ pose = {}, expr = E.fun, frame, position, rotation, scale = 1, top, hair }) => (
  <group position={position} rotation={rotation} scale={scale}>
    <Body who="daniel" pose={pose} expr={expr} frame={frame + 31} topOverride={top} hairOverride={hair} />
  </group>
);
